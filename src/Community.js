import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { collection, addDoc, updateDoc, doc, onSnapshot, getDoc, deleteDoc, getDocs, query, where } from 'firebase/firestore';
import { db, auth, getUserProfile } from './firebaseConfig';
import { isVisiblePost, visibleComments as realComments, withoutDuplicates } from './hiddenContent';
import { onAuthStateChanged } from 'firebase/auth';
import { formatDistanceToNow } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import './Community.css';

import defaultProfilePicture from './user.png';
import likeIcon from './Icons/like.png'; // Import the like icon
import likedIcon from './Icons/liked.png'; // Import the liked icon

const shuffleArray = (array) => {
  let currentIndex = array.length, randomIndex;

  while (currentIndex !== 0) {
    randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;

    [array[currentIndex], array[randomIndex]] = [
      array[randomIndex], array[currentIndex]];
  }

  return array;
};

const getTopPostsWithMostLikes = (posts, count = 5) => {
  return posts
    .filter(post => post.likes && post.likes.length > 0)
    .sort((a, b) => b.likes.length - a.likes.length)
    .slice(0, count);
};

const sortPosts = (posts) => {
  const sortedByRecency = posts
    .filter(post => post.createdAt)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const top3RecentPosts = sortedByRecency.slice(0, 3);
  const remainingPosts = sortedByRecency.slice(3);

  const sortedByLikes = remainingPosts.sort((a, b) => {
    return (b.likes ? b.likes.length : 0) - (a.likes ? a.likes.length : 0);
  });

  return [...top3RecentPosts, ...sortedByLikes];
};

const sortComments = (comments) => {
  return comments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
};

function Community() {
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState('');
  const [currentUser, setCurrentUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [whoToFollow, setWhoToFollow] = useState([]);
  const [following, setFollowing] = useState([]);
  const [error, setError] = useState('');
  const [mostLikedPosts, setMostLikedPosts] = useState([]);
  const [visibleComments, setVisibleComments] = useState({});
  const [commentInputVisibility, setCommentInputVisibility] = useState({});
  const postCardRefs = useRef({});
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'posts'), (snapshot) => {
      const postsData = snapshot.docs
        .map(doc => {
          const data = { id: doc.id, likes: [], ...doc.data() };
          return { ...data, comments: realComments(data.comments) };
        })
        .filter(isVisiblePost);
      const sortedPosts = withoutDuplicates(sortPosts(postsData));
      setPosts(sortedPosts);
      setMostLikedPosts(getTopPostsWithMostLikes(sortedPosts, 5));
    });

    const authUnsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const userProfile = await getUserProfile(user.uid);
        if (userProfile) {
          setCurrentUser({
            uid: user.uid,
            name: userProfile.name || user.email,
            profilePicture: userProfile.profilePicture || defaultProfilePicture,
          });
        } else {
          setCurrentUser({
            uid: user.uid,
            name: user.email,
            profilePicture: defaultProfilePicture,
          });
        }
        fetchWhoToFollow(user.uid);
        fetchFollowing(user.uid);
      } else {
        setCurrentUser(null);
      }
    });

    return () => {
      unsubscribe();
      authUnsubscribe();
    };
    // subscribes once on mount; the fetch helpers are declared below and are stable
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchWhoToFollow = useCallback(async (currentUserId) => {
    try {
      const querySnapshot = await getDocs(collection(db, 'users'));
      const usersData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      const filteredUsers = usersData.filter(user => user.uid !== currentUserId);
      setWhoToFollow(shuffleArray(filteredUsers).slice(0, 5));
    } catch (error) {
      console.error('Error fetching users:', error);
      setError('Error fetching users. Please try again later.');
    }
  }, []);

  const fetchFollowing = useCallback(async (currentUserId) => {
    try {
      const userQuery = query(collection(db, 'users'), where('uid', '==', currentUserId));
      const querySnapshot = await getDocs(userQuery);
      if (!querySnapshot.empty) {
        const userDoc = querySnapshot.docs[0];
        const userData = userDoc.data();
        setFollowing(userData.following || []);
      }
    } catch (error) {
      console.error('Error fetching following:', error);
      setError('Error fetching following. Please try again later.');
    }
  }, []);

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
        let updatedFollowing;
        if (following.includes(followedUserId)) {
          updatedFollowing = following.filter(id => id !== followedUserId);
        } else {
          updatedFollowing = [...following, followedUserId];
        }

        await updateDoc(doc(db, 'users', userDoc.id), { following: updatedFollowing });
        setFollowing(updatedFollowing);

      } else {
        setError('User profile not found.');
      }
    } catch (error) {
      console.error('Error following user:', error);
      setError('Error following user. Please try again later.');
    }
  };

  // Photo uploads are off: Firebase Storage no longer serves this project on
  // the free plan, so an attached photo would fail to upload and the post
  // with it. Posts are text only until storage is back.
  const handleAddPost = async () => {
    if (!currentUser) {
      setError('Sign in to post.');
      return;
    }
    if (newPost.trim()) {
      const photoURL = null;
      const newPostData = {
        content: newPost,
        comments: [],
        likes: [],
        userName: currentUser.name,
        userProfilePicture: currentUser.profilePicture,
        createdAt: new Date().toISOString(),
        photoURL,
        userId: currentUser.uid,
      };

      await addDoc(collection(db, 'posts'), newPostData);
      setNewPost('');
    }
  };

  const handleAddComment = async (postId, comment) => {
    if (comment.trim() && currentUser) {
      const postRef = doc(db, 'posts', postId);
      const postDoc = await getDoc(postRef);
      if (postDoc.exists()) {
        const postData = postDoc.data();
        const newComment = {
          id: uuidv4(),
          content: comment,
          userName: currentUser.name,
          userProfilePicture: currentUser.profilePicture,
          createdAt: new Date().toISOString(),
          userId: currentUser.uid,
        };
        await updateDoc(postRef, { comments: [...postData.comments, newComment] });
      } else {
        console.error('Post does not exist!');
      }
    }
  };
  

  const handleLike = async (postId) => {
    if (currentUser) {
      const postRef = doc(db, 'posts', postId);
      const postDoc = await getDoc(postRef);
      if (postDoc.exists()) {
        const postData = postDoc.data();
        const likes = postData.likes || [];
        if (likes.includes(currentUser.uid)) {
          await updateDoc(postRef, { likes: likes.filter(uid => uid !== currentUser.uid) });
        } else {
          await updateDoc(postRef, { likes: [...likes, currentUser.uid] });
        }
      }
    }
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };

  const handleEditPost = async (postId, newContent) => {
    if (newContent) {
      const postRef = doc(db, 'posts', postId);
      await updateDoc(postRef, { content: newContent });
    }
  };

  const handleDeletePost = async (postId) => {
    const postRef = doc(db, 'posts', postId);
    await deleteDoc(postRef);
  };

  const handleEditComment = async (postId, commentId, newContent) => {
    if (newContent) {
      const postRef = doc(db, 'posts', postId);
      const postDoc = await getDoc(postRef);
      if (postDoc.exists()) {
        const postData = postDoc.data();
        const updatedComments = postData.comments.map(comment =>
          comment.id === commentId ? { ...comment, content: newContent } : comment
        );
        await updateDoc(postRef, { comments: updatedComments });
      }
    }
  };
  

  const handleDeleteComment = async (postId, commentId) => {
    const postRef = doc(db, 'posts', postId);
    const postDoc = await getDoc(postRef);
    if (postDoc.exists()) {
      const postData = postDoc.data();
      const updatedComments = postData.comments.filter(comment => comment.id !== commentId);
      await updateDoc(postRef, { comments: updatedComments });
    }
  };
  

  const toggleMoreLessComment = (postId) => {
    setVisibleComments(prevState => ({
      ...prevState,
      [postId]: !prevState[postId],
    }));
  };

  const toggleCommentInput = (postId) => {
    setCommentInputVisibility(prevState => ({
      ...prevState,
      [postId]: !prevState[postId],
    }));

    if (!commentInputVisibility[postId] && postCardRefs.current[postId]) {
      setTimeout(() => {
        postCardRefs.current[postId].scrollIntoView({ behavior: 'smooth', block: 'end' });
      }, 0);
    }
  };

  // Signed out, currentUser?.uid is undefined, which would match every old post
  // or comment saved without a userId; so ownership needs a signed-in user.
  const isMine = (uid) => Boolean(currentUser) && uid === currentUser.uid;

  const getFilteredPosts = useMemo(() => {
    const filteredPosts = posts.filter(post =>
      (post.userName && post.userName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (post.content && post.content.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  
    const uid = currentUser ? currentUser.uid : null;
    if (filter !== 'all' && !uid) return [];

    switch (filter) {
      case 'myPosts':
        return filteredPosts.filter(post => post.userId === uid);
      case 'interactions':
        return filteredPosts.filter(post => post.likes?.includes(uid) || post.comments?.some(comment => comment.userId === uid));
      default:
        return filteredPosts;
    }
  }, [posts, searchQuery, filter, currentUser]);

  const scrollToPost = (postId) => {
    const postElement = document.getElementById(postId);
    if (postElement) {
      postElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleUserClick = (uid) => {
    navigate(`/profile/${uid}`);
  };

  return (
    <div className="community-container">
      {error && <div className="error-bar">{error}</div>}
      <div className="post-input-container">
        <img src={currentUser?.profilePicture || defaultProfilePicture} alt="Profile" className="community-profile-picture" />
        <input
          type="text"
          value={newPost}
          onChange={(e) => setNewPost(e.target.value)}
          placeholder={currentUser ? "What's on your mind?" : 'Sign in to share a post'}
          aria-label="New post"
          className="new-post-input"
        />
        <button onClick={handleAddPost} className="new-post-button">Post</button>
      </div>
  
      <div className="filter-buttons">
        <button className={`filter-button ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>All Posts</button>
        <button className={`filter-button ${filter === 'myPosts' ? 'active' : ''}`} onClick={() => setFilter('myPosts')}>My Posts</button>
        <button className={`filter-button ${filter === 'interactions' ? 'active' : ''}`} onClick={() => setFilter('interactions')}>Interactions</button>
      </div>
  
      <div className="main-content">
        <div className="posts-container">
          {getFilteredPosts.map(post => (
            <div key={post.id} id={post.id} ref={(el) => (postCardRefs.current[post.id] = el)} className="post-card">
              <div className="post-header">
                <img src={post.userProfilePicture || defaultProfilePicture} alt="Profile" className="post-profile-picture"  onClick={() => handleUserClick(post.userId)}/>
                <div>
                  <p className="post-user-name" onClick={() => handleUserClick(post.userId)}><strong>{post.userName}</strong></p>
                  {post.createdAt && (
                    <p className="post-timestamp" title={new Date(post.createdAt).toLocaleString()}  onClick={() => handleUserClick(post.userId)}>
                      {formatDistanceToNow(new Date(post.createdAt))} ago
                    </p>
                  )}
                </div>
                {isMine(post.userId) && (
                  <div className="post-options">
                    <button className="options-button">⋮</button>
                    <div className="options-menu">
                      <button onClick={() => handleEditPost(post.id, prompt('Edit post:', post.content))}>Edit</button>
                      <button onClick={() => handleDeletePost(post.id)}>Delete</button>
                    </div>
                  </div>
                )}
              </div>
              <p className="postCaption">{post.content}</p>
              {post.photoURL && <img loading="lazy" decoding="async" src={post.photoURL} alt="Post" className="post-photo" />}
              <div className="likes-comments-container">
                <div className="like-comment-buttons">
                  <button onClick={() => handleLike(post.id)} className="like-button">
                    <img
                      src={post.likes && post.likes.includes(currentUser?.uid) ? likedIcon: likeIcon}
                      alt={post.likes && post.likes.includes(currentUser?.uid) ? 'Liked' : 'Like'}
                      className="like-icon"
                    />
                  </button>
                  <button onClick={() => toggleCommentInput(post.id)} className="comment-toggle-button">
                    {commentInputVisibility[post.id] ? 'Hide Comment' : 'Comment'}
                  </button>
                </div>
                <span className="like-count">{post.likes ? post.likes.length : 0} Likes</span>
                <div className="comments-container">
                {sortComments(post.comments).slice(0, visibleComments[post.id] ? post.comments.length : 3).map((comment, i) => (
                  // most older comments were saved without an id
                  <div key={comment.id || `${comment.userId}-${comment.createdAt}-${i}`} className="comment" title={new Date(comment.createdAt).toLocaleString()}>
                  <img
                    src={comment.userProfilePicture || defaultProfilePicture}
                    alt="Profile"
                    className="comment-profile-picture"
                    onClick={() => handleUserClick(comment.userId)}
                  />
                  <p className="commentContent"><strong>{comment.userName}</strong>: {comment.content}</p>
                  <p className="comment-timestamp">{formatDistanceToNow(new Date(comment.createdAt))} ago</p>
                  {isMine(comment.userId) && (
                    <div className="comment-options">
                      <button className="options-button">⋮</button>
                      <div className="options-menu">
                        <button onClick={() => handleEditComment(post.id, comment.id, prompt('Edit comment:', comment.content))}>Edit</button>
                        <button onClick={() => handleDeleteComment(post.id, comment.id)}>Delete</button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
                  {post.comments.length > 3 && (
                    <button onClick={() => toggleMoreLessComment(post.id)} className="show-more-less-button">
                      {visibleComments[post.id] ? 'Show Less' : 'Show More'}
                    </button>
                  )}
                </div>
                {commentInputVisibility[post.id] && (
                  <AddComment
                    postId={post.id}
                    onAddComment={handleAddComment}
                  />
                )}
              </div>
            </div>
          ))}
        </div>
  
        <div className="sidebar">
          <div className="search-bar-container">
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder="Search"
              className="search-bar"
            />
          </div>
          <div className="sidebar-section">
            <h3>Trends for you</h3>
            {mostLikedPosts.length > 0 && mostLikedPosts.map(post => (
              <div key={post.id} className="trending-post" onClick={() => scrollToPost(post.id)}>
                <img src={post.userProfilePicture || defaultProfilePicture} alt="Profile" className="trending-profile-picture" />
                <div>
                  <p className="trending-user-name"><strong>{post.userName}</strong></p>
                  <p className="trending-content">{post.content}</p>
                  <p className="trending-likes">{post.likes.length} Likes</p>
                </div>
              </div>
            ))}
          </div>
          <div className="sidebar-section">
            <h3>Who to follow</h3>
            {!currentUser && <p className="sidebar-note">Sign in to see cooks you can follow.</p>}
            <ul className="who-to-follow-list">
              {whoToFollow.map(user => (
                <li key={user.uid} className="who-to-follow-item">
                  <img src={user.profilePicture || defaultProfilePicture} alt="Profile" className="who-to-follow-profile-picture" />
                  <div className="who-to-follow-info">
                    <p><strong>{user.name}</strong></p>
                  </div>
                  <button className="follow-button" onClick={() => handleFollow(user.uid)}>
                    {following.includes(user.uid) ? 'Unfollow' : 'Follow'}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
  }
  
  const AddComment = ({ postId, onAddComment }) => {
  const [comment, setComment] = useState('');
  
  const handleAddComment = () => {
    onAddComment(postId, comment);
    setComment('');
  };
  
  return (
    <div className="add-comment-container">
      <input
        type="text"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Write a comment..."
        className="comment-input"
      />
      <button onClick={handleAddComment} className="post-comment-button">Post Comment</button>
    </div>
  );
  };
  
  export default Community;