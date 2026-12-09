import React, { useState, useEffect, useCallback } from 'react';
import Modal from 'react-modal';
import { Link } from 'react-router-dom';
import { collection, getDocs, query, where, updateDoc, doc, getDoc } from 'firebase/firestore';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth, db } from './firebaseConfig';
import recipePhoto from './recipePhotos';
import AddRecipeModal from './AddRecipeModal';
import DishDetails from './DishDetails';
import Icon from './Icon';
import defaultAvatar from './default-avatar.svg';
import Avatar from './Avatar';
import { isTestAccount } from './hiddenContent';
import './Profile.css';

// a cook's users document, found by their auth uid
async function findUserDoc(uid) {
  const snap = await getDocs(query(collection(db, 'users'), where('uid', '==', uid)));
  return snap.empty ? null : snap.docs[0];
}

async function loadProfile(uid) {
  const userDoc = await findUserDoc(uid);
  if (!userDoc) return null;
  const data = userDoc.data();

  const [recipeSnap, favorites, following, followerSnap] = await Promise.all([
    getDocs(query(collection(db, 'recipes'), where('userId', '==', uid))),
    Promise.all((data.favorites || []).map(async (id) => {
      const recipe = await getDoc(doc(db, 'recipes', id));
      return recipe.exists() ? { id: recipe.id, ...recipe.data() } : null;
    })),
    (data.following || []).length
      ? getDocs(query(collection(db, 'users'), where('uid', 'in', data.following.slice(0, 30))))
      : Promise.resolve({ docs: [] }),
    getDocs(query(collection(db, 'users'), where('following', 'array-contains', uid))),
  ]);

  return {
    docId: userDoc.id,
    uid,
    name: data.name || data.email || 'Home cook',
    nickname: data.nickname || '',
    profilePicture: data.profilePicture || '',
    recipes: recipeSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
    favorites: favorites.filter(Boolean),
    following: following.docs.map((d) => d.data()).filter((u) => !isTestAccount(u)),
    followers: followerSnap.docs.map((d) => d.data()).filter((u) => !isTestAccount(u)),
  };
}

const TABS = [
  { id: 'recipes', own: 'My recipes', other: 'Recipes' },
  { id: 'favorites', own: 'Saved', other: 'Saved' },
  { id: 'followers', own: 'Followers', other: 'Followers' },
  { id: 'following', own: 'Following', other: 'Following' },
];

// One profile page for everyone: `uid` is the cook to show; without it, the
// signed-in cook's own profile.
export function ProfilePage({ uid: requestedUid, onSignIn }) {
  const [viewer, setViewer] = useState(undefined); // undefined while auth loads
  const [viewerFollowing, setViewerFollowing] = useState([]);
  const [profile, setProfile] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | ready | missing | error
  const [tab, setTab] = useState('recipes');
  const [openRecipe, setOpenRecipe] = useState(null);
  const [showAddRecipe, setShowAddRecipe] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setViewer(user ? { uid: user.uid } : null);
      if (user) {
        const mine = await findUserDoc(user.uid).catch(() => null);
        setViewerFollowing(mine?.data().following || []);
      } else {
        setViewerFollowing([]);
      }
    });
    return () => unsubscribe();
  }, []);

  const uid = requestedUid || viewer?.uid || null;
  const isOwn = Boolean(viewer) && viewer.uid === uid;

  const refresh = useCallback(async () => {
    if (!uid) {
      setProfile(null);
      return;
    }
    try {
      const data = await loadProfile(uid);
      setProfile(data);
      setStatus(data ? 'ready' : 'missing');
    } catch (error) {
      console.error('Error loading profile:', error);
      setStatus('error');
    }
  }, [uid]);

  useEffect(() => {
    setStatus('loading');
    setProfile(null);
    setTab('recipes');
    refresh();
  }, [refresh]);

  const toggleFollow = async (targetUid) => {
    if (!viewer) return onSignIn?.();
    try {
      const mine = await findUserDoc(viewer.uid);
      if (!mine) return setNotice('We could not find your profile. Try signing out and in again.');
      const current = mine.data().following || [];
      const updated = current.includes(targetUid) ? current.filter((id) => id !== targetUid) : [...current, targetUid];
      await updateDoc(doc(db, 'users', mine.id), { following: updated });
      setViewerFollowing(updated);
      refresh();
    } catch (error) {
      console.error('Error following user:', error);
      setNotice('Could not update who you follow. Please try again.');
    }
  };

  const saveNickname = async (nickname) => {
    try {
      await updateDoc(doc(db, 'users', profile.docId), { nickname });
      setProfile((p) => ({ ...p, nickname }));
      setShowEdit(false);
    } catch (error) {
      console.error('Error updating nickname:', error);
      return 'Could not save your nickname. Please try again.';
    }
    return null;
  };

  // own profile, signed out
  if (!requestedUid && viewer === null) {
    return (
      <div className="page">
        <div className="profile-signed-out">
          <img src={defaultAvatar} alt="" className="avatar profile-avatar" />
          <h1 className="page-title">Your profile</h1>
          <p className="page-lede">Sign in to see your recipes, the dishes you saved and the cooks you follow.</p>
          <button type="button" className="btn btn-primary btn-lg" onClick={onSignIn}>Sign in</button>
        </div>
      </div>
    );
  }

  if (status === 'missing' || status === 'error') {
    return (
      <div className="page">
        <div className="empty-state">
          <h3>{status === 'missing' ? 'We couldn’t find that cook' : 'This profile didn’t load'}</h3>
          <p>{status === 'missing' ? 'The link may be old, or the account was removed.' : 'Check your connection and try again.'}</p>
          <Link to="/community" className="btn btn-dark empty-action">Back to Community</Link>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="page-band">
        <div className="page-band-inner">
          <div className="profile-head">
            <div className="skeleton profile-avatar" style={{ borderRadius: '50%' }} />
            <div className="profile-id">
              <div className="skeleton" style={{ height: 44, width: 280 }} />
              <div className="skeleton" style={{ height: 18, width: 180, marginTop: 12 }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const viewerFollowsThem = viewerFollowing.includes(profile.uid);
  const counts = {
    recipes: profile.recipes.length,
    favorites: profile.favorites.length,
    followers: profile.followers.length,
    following: profile.following.length,
  };
  const firstName = profile.name.split(' ')[0];

  const people = tab === 'followers' ? profile.followers : profile.following;
  const recipes = tab === 'favorites' ? profile.favorites : profile.recipes;

  return (
    <div className="profile-page">
      <div className="page-band">
      <div className="page-band-inner">
      <header className="profile-head">
        <Avatar src={profile.profilePicture} name={profile.name} className="profile-avatar" />
        <div className="profile-id">
          <h1 className="profile-name">{profile.name}</h1>
          {profile.nickname && <p className="profile-nickname">“{profile.nickname}”</p>}
          <p className="profile-stats">
            <span><strong>{counts.recipes}</strong> {counts.recipes === 1 ? 'recipe' : 'recipes'}</span>
            <span><strong>{counts.followers}</strong> {counts.followers === 1 ? 'follower' : 'followers'}</span>
            <span><strong>{counts.following}</strong> following</span>
          </p>
        </div>
        <div className="profile-actions">
          {isOwn ? (
            <>
              <button type="button" className="btn btn-primary" onClick={() => setShowAddRecipe(true)}>
                <Icon name="plus" size={18} /> Share a recipe
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowEdit(true)}>
                <Icon name="pencil" size={16} /> Edit profile
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => signOut(auth)}>
                <Icon name="logOut" size={18} /> Sign out
              </button>
            </>
          ) : (
            <button
              type="button"
              className={`btn ${viewerFollowsThem ? 'btn-secondary' : 'btn-dark'}`}
              aria-pressed={viewerFollowsThem}
              onClick={() => toggleFollow(profile.uid)}
            >
              {viewerFollowsThem ? <><Icon name="check" size={16} /> Following</> : `Follow ${firstName}`}
            </button>
          )}
        </div>
      </header>
      </div>
      </div>

      <div className="page profile">
      {notice && <p className="form-error" role="alert">{notice}</p>}

      <div className="profile-tabs" role="tablist" aria-label="Profile sections">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={`feed-tab${tab === t.id ? ' is-on' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {isOwn ? t.own : t.other}
            <span className="tab-count">{counts[t.id]}</span>
          </button>
        ))}
      </div>

      <div className="profile-panel" role="tabpanel">
        {(tab === 'recipes' || tab === 'favorites') && (
          recipes.length ? (
            <div className="recipe-grid">
              {recipes.map((recipe) => (
                <button key={recipe.id} type="button" className="recipe-tile" onClick={() => setOpenRecipe(recipe)}>
                  <div className="photo-frame">
                    <img src={recipePhoto(recipe)} alt="" loading="lazy" decoding="async" />
                  </div>
                  <span className="recipe-tile-name">{recipe.nameOfDish}</span>
                  <span className="recipe-tile-meta">{recipe.origin}</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              {tab === 'recipes' ? (
                <>
                  <h3>{isOwn ? 'No recipes shared yet' : `${firstName} hasn’t shared a recipe yet`}</h3>
                  {isOwn && <p>Share one and it lands here and in everyone’s ingredient matches.</p>}
                  {isOwn && (
                    <button type="button" className="btn btn-primary empty-action" onClick={() => setShowAddRecipe(true)}>
                      Share a recipe
                    </button>
                  )}
                </>
              ) : (
                <>
                  <h3>{isOwn ? 'Nothing saved yet' : `${firstName} hasn’t saved any recipes`}</h3>
                  {isOwn && <p>Open any recipe and choose “Save to favourites” to keep it here.</p>}
                </>
              )}
            </div>
          )
        )}

        {(tab === 'followers' || tab === 'following') && (
          people.length ? (
            <ul className="people-grid">
              {people.map((person) => {
                const followsThem = viewerFollowing.includes(person.uid);
                const isViewer = viewer && person.uid === viewer.uid;
                return (
                  <li key={person.uid} className="person">
                    <Link to={`/profile/${person.uid}`} className="person-link">
                      <Avatar src={person.profilePicture} name={person.name} className="avatar-md" />
                      <span>{person.name || 'Home cook'}</span>
                    </Link>
                    {viewer && !isViewer && (
                      <button
                        type="button"
                        className={`btn ${followsThem ? 'btn-secondary' : 'btn-dark'} follow-btn`}
                        aria-pressed={followsThem}
                        onClick={() => toggleFollow(person.uid)}
                      >
                        {followsThem ? 'Following' : 'Follow'}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="empty-state">
              <h3>
                {tab === 'followers'
                  ? (isOwn ? 'No followers yet' : `No one follows ${firstName} yet`)
                  : (isOwn ? 'You’re not following anyone yet' : `${firstName} isn’t following anyone yet`)}
              </h3>
              {isOwn && tab === 'following' && (
                <Link to="/community" className="btn btn-dark empty-action">Find cooks in Community</Link>
              )}
            </div>
          )
        )}
      </div>
      </div>

      <Modal
        isOpen={!!openRecipe}
        onRequestClose={() => setOpenRecipe(null)}
        contentLabel={openRecipe ? openRecipe.nameOfDish : 'Recipe'}
        className="gg-modal gg-modal-wide"
        overlayClassName="gg-overlay"
      >
        {openRecipe && (
          <DishDetails
            recipe={openRecipe}
            closeModal={() => setOpenRecipe(null)}
            onSimilarDishClick={async (id) => {
              const snap = await getDoc(doc(db, 'recipes', id));
              if (snap.exists()) setOpenRecipe({ id: snap.id, ...snap.data() });
            }}
          />
        )}
      </Modal>

      {isOwn && (
        <>
          <AddRecipeModal
            showModal={showAddRecipe}
            setShowModal={setShowAddRecipe}
            onAddRecipe={(added) => setProfile((p) => ({ ...p, recipes: [...p.recipes, added] }))}
            onSignIn={onSignIn}
          />
          <EditProfileModal
            isOpen={showEdit}
            onClose={() => setShowEdit(false)}
            profile={profile}
            onSave={saveNickname}
          />
        </>
      )}
    </div>
  );
}

function EditProfileModal({ isOpen, onClose, profile, onSave }) {
  const [nickname, setNickname] = useState(profile.nickname);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setNickname(profile.nickname);
      setError('');
    }
  }, [isOpen, profile.nickname]);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const problem = await onSave(nickname.trim());
    setSaving(false);
    if (problem) setError(problem);
  };

  return (
    <Modal isOpen={isOpen} onRequestClose={onClose} contentLabel="Edit profile" className="gg-modal" overlayClassName="gg-overlay">
      <button type="button" className="icon-btn gg-modal-close" onClick={onClose} aria-label="Close">
        <Icon name="x" />
      </button>
      <h2 className="gg-modal-title">Edit profile</h2>
      <form className="edit-profile" onSubmit={submit}>
        <div className="edit-profile-photo">
          <Avatar src={profile.profilePicture} name={profile.name} />
          {/* Firebase Storage no longer serves this project on the free plan,
              so a new picture could not be saved. Said plainly instead of
              letting the upload fail. */}
          <p>Photo uploads are paused for now. Your current picture stays.</p>
        </div>
        <div>
          <label className="field-label" htmlFor="nickname">Nickname</label>
          <input
            id="nickname"
            className="field"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="What should other cooks call you?"
            maxLength={40}
          />
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="edit-profile-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </Modal>
  );
}

export default function Profile({ onSignIn }) {
  return <ProfilePage onSignIn={onSignIn} />;
}
