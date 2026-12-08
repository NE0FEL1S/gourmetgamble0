import React, { useState, useEffect } from 'react';
import recipePhoto from './recipePhotos';
import Modal from 'react-modal';
import { auth, db, getUserProfile } from './firebaseConfig';
import defaultAvatar from './user.png';
import { collection, getDocs, query, where, updateDoc, doc, getDoc } from 'firebase/firestore';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { useParams, Link } from 'react-router-dom';
import AddRecipeModal from './AddRecipeModal';
import DishDetails from './DishDetails';
import './Profile.css';

function Profile() {
  const { userId } = useParams();
  const [profileUser, setProfileUser] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [profilePicture, setProfilePicture] = useState('');
  const [recipes, setRecipes] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [following, setFollowing] = useState([]);
  const [followers, setFollowers] = useState([]);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [showFollowing, setShowFollowing] = useState(false);
  const [showFollowers, setShowFollowers] = useState(false);
  const [showAddRecipeModal, setShowAddRecipeModal] = useState(false);
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProfileData = async (uid) => {
      try {
        const userProfile = await getUserProfile(uid);
        if (userProfile) {
          setProfileUser({
            uid: uid,
            name: userProfile.name || '',
            email: userProfile.email || '',
            profilePicture: userProfile.profilePicture || '',
            nickname: userProfile.nickname || '',
          });
          setProfilePicture(userProfile.profilePicture || '');

          // Fetch user recipes
          const recipeQuery = query(collection(db, 'recipes'), where('userId', '==', uid));
          const recipeQuerySnapshot = await getDocs(recipeQuery);
          const userRecipes = recipeQuerySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          setRecipes(userRecipes);

          // Fetch user favorites
          if (userProfile.favorites) {
            const favoriteRecipes = [];
            for (const favoriteId of userProfile.favorites) {
              const favoriteDoc = await getDoc(doc(db, 'recipes', favoriteId));
              if (favoriteDoc.exists()) {
                favoriteRecipes.push({ id: favoriteDoc.id, ...favoriteDoc.data() });
              }
            }
            setFavorites(favoriteRecipes);
          }

          // Fetch following users
          if (userProfile.following && userProfile.following.length > 0) {
            const followingQuery = query(collection(db, 'users'), where('uid', 'in', userProfile.following));
            const followingSnapshot = await getDocs(followingQuery);
            const followingUsers = followingSnapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() }));
            setFollowing(followingUsers);
          } else {
            setFollowing([]);
          }

          // Fetch followers
          fetchFollowers(uid);

        } else {
          setError('User profile not found.');
        }
      } catch (error) {
        console.error('Error fetching user data:', error);
        setError('Error fetching user data. Please try again later.');
      }
    };

    const fetchFollowers = async (uid) => {
      try {
        const followersQuery = query(collection(db, 'users'), where('following', 'array-contains', uid));
        const followersSnapshot = await getDocs(followersQuery);
        const userFollowers = followersSnapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() }));

        // Check if the current user is following each of these followers
        const updatedFollowers = userFollowers.map(follower => ({
          ...follower,
          isFollowing: following.some(followingUser => followingUser.uid === follower.uid)
        }));

        setFollowers(updatedFollowers);
      } catch (error) {
        console.error('Error fetching followers:', error);
        setError('Error fetching followers. Please try again later.');
      }
    };

    if (userId) {
      fetchProfileData(userId);
    } else {
      onAuthStateChanged(auth, async (user) => {
        if (user) {
          setCurrentUser(user);
          fetchProfileData(user.uid);
        } else {
          setCurrentUser(null);
        }
      });
    }
  }, [userId, following]);

  const handleNicknameChange = async (e) => {
    if (currentUser) {
      const newNickname = e.target.value;
      try {
        const q = query(collection(db, 'users'), where('uid', '==', currentUser.uid));
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
          const userDoc = querySnapshot.docs[0];
          const userRef = doc(db, 'users', userDoc.id);
          await updateDoc(userRef, { nickname: newNickname });
          setProfileUser((prev) => ({ ...prev, nickname: newNickname }));
          setError('');
        } else {
          setError('User document does not exist. Please ensure your user profile is set up correctly.');
        }
      } catch (error) {
        setError('Error updating nickname. Please try again.');
      }
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  const openModal = (recipe) => {
    setSelectedRecipe(recipe);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedRecipe(null);
  };

  const handleSimilarDishClick = (id) => {
    const selected = recipes.find(recipe => recipe.id === id);
    if (selected) {
      setSelectedRecipe(selected);
    }
  };

  const handleFollow = async (followedUserId) => {
    if (!currentUser) {
      setError('You need to be logged in to follow users.');
      return;
    }

    try {
      const userQuery = query(collection(db, 'users'), where('uid', '==', currentUser.uid));
      const userSnapshot = await getDocs(userQuery);
      if (!userSnapshot.empty) {
        const userDoc = userSnapshot.docs[0];
        const userData = userDoc.data();
        let updatedFollowing;

        if (following.some(followingUser => followingUser.uid === followedUserId)) {
          updatedFollowing = userData.following.filter(id => id !== followedUserId);
        } else {
          updatedFollowing = [...userData.following, followedUserId];
        }

        await updateDoc(doc(db, 'users', userDoc.id), { following: updatedFollowing });
        setFollowing(updatedFollowing); // Update the following state

        // Update the followers state
        setFollowers(prevState => 
          prevState.map(user => 
            user.uid === followedUserId ? { ...user, isFollowing: !user.isFollowing } : user
          )
        );

      } else {
        setError('User profile not found.');
      }
    } catch (error) {
      console.error('Error following user:', error);
      setError('Error following user. Please try again later.');
    }
  };

  return (
    <div className="profile-container">
      {error && <div className="error-bar">{error}</div>}
      {profileUser ? (
        <>
          <div className="profile-header">
            <img
              src={profilePicture || defaultAvatar}
              alt="Profile"
              className="profile-picture"
            />
            <div className="profile-details">
              <div className="nickname">{profileUser.nickname || 'Nickname'}</div>
              <div className="name">{profileUser.name}</div>
              <div className="profile-stats">
                <span>{recipes.length} Uploads</span>
                <span onClick={() => setShowFollowers(!showFollowers)}>{followers.length} Followers</span>
                <span onClick={() => setShowFollowing(!showFollowing)}>{following.length} Following</span>
              </div>
              {!userId && (
                <div className="profile-actions">
                  <button className="edit-profile-button" onClick={() => setShowEditProfileModal(true)}>Edit Profile</button>
                  <button onClick={handleLogout} className="logout-button">Logout</button>
                </div>
              )}
            </div>
          </div>

          <div className="upload-recipe-button-container">
            <button className="upload-recipe-button" onClick={() => setShowAddRecipeModal(true)}>Upload Recipe</button>
          </div>

          <h2>Saved Recipes</h2>
          <div className="recipes-container-profile">
            {favorites.map(recipe => (
              <div key={recipe.id} className="recipe-card" onClick={() => openModal(recipe)}>
                <img loading="lazy" decoding="async" src={recipePhoto(recipe)} alt={recipe.nameOfDish} className="recipe-photo" />
                <p>{recipe.nameOfDish}</p>
              </div>
            ))}
          </div>

          <h2>My Recipes</h2>
          <div className="recipes-container-profile">
            {recipes.map(recipe => (
              <div key={recipe.id} className="recipe-card" onClick={() => openModal(recipe)}>
                <img loading="lazy" decoding="async" src={recipePhoto(recipe)} alt={recipe.nameOfDish} className="recipe-photo" />
                <p>{recipe.nameOfDish}</p>
              </div>
            ))}
          </div>

          {showFollowing && (
            <>
              <h2>Following ({following.length})</h2>
              {following.length > 0 ? (
                <div className="recipes-container-profile">
                  {following.map(user => (
                    <div key={user.uid} className="recipe-card">
                      <Link to={`/profile/${user.uid}`}>
                        <img src={user.profilePicture || defaultAvatar} alt="Profile" className="profile-picture" />
                        <p className="Username">{user.name}</p>
                      </Link>
                      <button className="follow-button" onClick={() => handleFollow(user.uid)}>
                        Unfollow
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p>You are not following anyone yet.</p>
              )}
            </>
          )}

          {showFollowers && (
            <>
              <h2>Followers ({followers.length})</h2>
              {followers.length > 0 ? (
                <div className="recipes-container-profile">
                  {followers.map(user => (
                    <div key={user.uid} className="recipe-card">
                      <Link to={`/profile/${user.uid}`}>
                        <img src={user.profilePicture || defaultAvatar} alt="Profile" className="profile-picture" />
                        <p>{user.name}</p>
                      </Link>
                      <button className="follow-button" onClick={() => handleFollow(user.uid)}>
                        {user.isFollowing ? 'Unfollow' : 'Follow'}
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p>You don't have any followers yet.</p>
              )}
            </>
          )}

          <Modal
            isOpen={isModalOpen}
            onRequestClose={closeModal}
            contentLabel="Recipe Details"
            style={{
              overlay: {
                backgroundColor: 'rgba(0, 0, 0, 0.75)',
              },
              content: {
                top: '50%',
                left: '50%',
                right: 'auto',
                bottom: 'auto',
                marginRight: '-50%',
                transform: 'translate(-50%, -50%)',
                maxWidth: '90%',
                maxHeight: '90%',
                padding: '0px',
                borderRadius: '20px',
              },
            }}
          >
            {selectedRecipe && (
              <DishDetails
                recipe={selectedRecipe}
                closeModal={closeModal}
                onSimilarDishClick={handleSimilarDishClick}
              />
            )}
          </Modal>

          <AddRecipeModal
            showModal={showAddRecipeModal}
            setShowModal={setShowAddRecipeModal}
            onAddRecipe={(added) => setRecipes((prev) => [...prev, added])}
          />
          <EditProfileModal
            showModal={showEditProfileModal}
            setShowModal={setShowEditProfileModal}
            profilePicture={profilePicture}
            handleNicknameChange={handleNicknameChange}
            profileUser={profileUser}
          />
        </>
      ) : (
        <div className="profile-signed-out">
          <h2>Your profile</h2>
          <p>Sign in with the button at the top right to see your recipes, favourites and the cooks you follow.</p>
        </div>
      )}
    </div>
  );
}

function EditProfileModal({
  showModal,
  setShowModal,
  profilePicture,
  handleNicknameChange,
  profileUser,
}) {
  if (!showModal) return null;

  return (
    <div className="modalBackground">
      <div className="modalContainer">
        <h2>Edit Profile</h2>
        <div className="profile-edit">
          <img
            src={profilePicture || defaultAvatar}
            alt="Profile"
            className="profile-picture-edit"
          />
          {/* Firebase Storage no longer serves this project on the free plan,
              so a new picture could not be saved. Said plainly instead of
              letting the upload fail. */}
          <p className="upload-paused">Profile picture uploads are paused for now.</p>
          <h2 className="nickname">Nickname</h2>
          <input
            type="text"
            id="nickname"
            placeholder="Set Nickname"
            defaultValue={profileUser.nickname}
            onBlur={handleNicknameChange}
          />
          <div className="button-container">
            <button onClick={() => setShowModal(false)} className="button save-button">Done</button>
            <button onClick={() => setShowModal(false)} className="button closeModalButton">Close</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
