import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { collection, addDoc, updateDoc, doc, onSnapshot, getDoc, deleteDoc, getDocs, query, where } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { formatDistanceToNow } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import { db, auth, getUserProfile } from './firebaseConfig';
import { isVisiblePost, visibleComments as realComments, withoutDuplicates } from './hiddenContent';
import Icon from './Icon';
import defaultProfilePicture from './default-avatar.svg';
import './Community.css';

const shuffle = (list) => {
  const array = [...list];
  for (let i = array.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
};

// the three newest posts first, then the rest by likes
const sortPosts = (posts) => {
  const byDate = posts
    .filter((post) => post.createdAt)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const rest = byDate.slice(3).sort((a, b) => (b.likes?.length || 0) - (a.likes?.length || 0));
  return [...byDate.slice(0, 3), ...rest];
};

const newestFirst = (comments) => [...comments].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

const ago = (date) => {
  try {
    return `${formatDistanceToNow(new Date(date))} ago`;
  } catch {
    return '';
  }
};

const FILTERS = [
  { id: 'all', label: 'All posts' },
  { id: 'myPosts', label: 'My posts' },
  { id: 'interactions', label: 'Liked or commented' },
];

function Community({ onSignIn }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newPost, setNewPost] = useState('');
  const [currentUser, setCurrentUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [whoToFollow, setWhoToFollow] = useState([]);
  const [following, setFollowing] = useState([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchWhoToFollow = useCallback(async (uid) => {
    try {
      const snap = await getDocs(collection(db, 'users'));
      const users = snap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((u) => u.uid && u.uid !== uid && u.name);
      setWhoToFollow(shuffle(users).slice(0, 5));
    } catch (err) {
      console.error('Error fetching users:', err);
    }
  }, []);

  const fetchFollowing = useCallback(async (uid) => {
    try {
      const snap = await getDocs(query(collection(db, 'users'), where('uid', '==', uid)));
      if (!snap.empty) setFollowing(snap.docs[0].data().following || []);
    } catch (err) {
      console.error('Error fetching following:', err);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'posts'), (snapshot) => {
      const data = snapshot.docs
        .map((d) => {
          const post = { id: d.id, likes: [], ...d.data() };
          return { ...post, comments: realComments(post.comments) };
        })
        .filter(isVisiblePost);
      setPosts(withoutDuplicates(sortPosts(data)));
      setLoading(false);
    });

    const authUnsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const profile = await getUserProfile(user.uid);
        setCurrentUser({
          uid: user.uid,
          name: profile?.name || user.email,
          profilePicture: profile?.profilePicture || defaultProfilePicture,
        });
        fetchWhoToFollow(user.uid);
        fetchFollowing(user.uid);
      } else {
        setCurrentUser(null);
        setWhoToFollow([]);
        setFollowing([]);
      }
    });

    return () => {
      unsubscribe();
      authUnsubscribe();
    };
  }, [fetchWhoToFollow, fetchFollowing]);

  const fail = (message) => (err) => {
    console.error(message, err);
    setError(`${message} Please try again.`);
  };

  const handleFollow = async (uid) => {
    if (!currentUser) return onSignIn?.();
    try {
      const snap = await getDocs(query(collection(db, 'users'), where('uid', '==', currentUser.uid)));
      if (snap.empty) return setError('We could not find your profile. Try signing out and in again.');
      const updated = following.includes(uid) ? following.filter((id) => id !== uid) : [...following, uid];
      await updateDoc(doc(db, 'users', snap.docs[0].id), { following: updated });
      setFollowing(updated);
    } catch (err) {
      fail('Could not update who you follow.')(err);
    }
  };

  // Photo uploads are off: Firebase Storage no longer serves this project on
  // the free plan, so posts are text only.
  const handleAddPost = async (event) => {
    event.preventDefault();
    if (!currentUser || !newPost.trim()) return;
    try {
      await addDoc(collection(db, 'posts'), {
        content: newPost.trim(),
        comments: [],
        likes: [],
        userName: currentUser.name,
        userProfilePicture: currentUser.profilePicture,
        createdAt: new Date().toISOString(),
        photoURL: null,
        userId: currentUser.uid,
      });
      setNewPost('');
      setError('');
    } catch (err) {
      fail('Could not publish your post.')(err);
    }
  };

  const updatePost = async (postId, change) => {
    const ref = doc(db, 'posts', postId);
    const snap = await getDoc(ref);
    if (snap.exists()) await updateDoc(ref, change(snap.data()));
  };

  const handleAddComment = (postId, text) =>
    updatePost(postId, (data) => ({
      comments: [...(data.comments || []), {
        id: uuidv4(),
        content: text,
        userName: currentUser.name,
        userProfilePicture: currentUser.profilePicture,
        createdAt: new Date().toISOString(),
        userId: currentUser.uid,
      }],
    })).catch(fail('Could not add your comment.'));

  const handleLike = (postId) => {
    if (!currentUser) return onSignIn?.();
    return updatePost(postId, (data) => {
      const likes = data.likes || [];
      return { likes: likes.includes(currentUser.uid) ? likes.filter((id) => id !== currentUser.uid) : [...likes, currentUser.uid] };
    }).catch(fail('Could not update your like.'));
  };

  const handleEditPost = (postId, content) =>
    updateDoc(doc(db, 'posts', postId), { content }).catch(fail('Could not save your edit.'));

  const handleDeletePost = (postId) =>
    deleteDoc(doc(db, 'posts', postId)).catch(fail('Could not delete the post.'));

  const handleEditComment = (postId, commentId, content) =>
    updatePost(postId, (data) => ({
      comments: (data.comments || []).map((c) => (c.id === commentId ? { ...c, content } : c)),
    })).catch(fail('Could not save your edit.'));

  const handleDeleteComment = (postId, commentId) =>
    updatePost(postId, (data) => ({
      comments: (data.comments || []).filter((c) => c.id !== commentId),
    })).catch(fail('Could not delete the comment.'));

  // Signed out, currentUser?.uid is undefined, which would match every old post
  // or comment saved without a userId; so ownership needs a signed-in user.
  const isMine = (uid) => Boolean(currentUser) && uid === currentUser.uid;

  const filteredPosts = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    const matches = posts.filter((post) =>
      !term
      || (post.userName || '').toLowerCase().includes(term)
      || (post.content || '').toLowerCase().includes(term));
    const uid = currentUser ? currentUser.uid : null;
    if (filter !== 'all' && !uid) return [];
    if (filter === 'myPosts') return matches.filter((post) => post.userId === uid);
    if (filter === 'interactions') {
      return matches.filter((post) => post.likes?.includes(uid) || post.comments?.some((c) => c.userId === uid));
    }
    return matches;
  }, [posts, searchQuery, filter, currentUser]);

  const mostLiked = useMemo(
    () => posts.filter((p) => p.likes?.length).sort((a, b) => b.likes.length - a.likes.length).slice(0, 4),
    [posts]
  );

  const openProfile = (uid) => uid && navigate(`/profile/${uid}`);

  const scrollToPost = (postId) => {
    setFilter('all');
    setSearchQuery('');
    setTimeout(() => document.getElementById(`post-${postId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
  };

  return (
    <div className="community-page">
      <header className="page-band">
        <div className="page-band-inner">
          <h1 className="page-title">Community</h1>
          <p className="page-lede">What home cooks are making, asking and sharing.</p>
        </div>
      </header>

      <div className="page community">

      <div className="community-layout">
        <div className="feed">
          {currentUser ? (
            <form className="composer" onSubmit={handleAddPost}>
              <img src={currentUser.profilePicture} alt="" className="avatar avatar-md" />
              <div className="composer-body">
                <label htmlFor="new-post" className="visually-hidden">New post</label>
                <textarea
                  id="new-post"
                  className="field composer-input"
                  rows={2}
                  value={newPost}
                  onChange={(e) => setNewPost(e.target.value)}
                  placeholder="What did you cook today?"
                />
                <div className="composer-actions">
                  <span className="composer-hint">Posting as {currentUser.name}</span>
                  <button type="submit" className="btn btn-primary" disabled={!newPost.trim()}>
                    <Icon name="send" size={16} />
                    Post
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <div className="composer composer-signed-out">
              <div>
                <h2 className="composer-title">Join the conversation</h2>
                <p>Sign in to post, like and comment. Reading is open to everyone.</p>
              </div>
              <button type="button" className="btn btn-dark" onClick={onSignIn}>Sign in</button>
            </div>
          )}

          {error && <p className="form-error" role="alert">{error}</p>}

          <div className="feed-tabs" role="tablist" aria-label="Show">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={filter === f.id}
                className={`feed-tab${filter === f.id ? ' is-on' : ''}`}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          {loading && Array.from({ length: 3 }, (_, i) => <div key={i} className="skeleton post-skeleton" />)}

          {!loading && filteredPosts.length === 0 && (
            <div className="empty-state">
              {filter !== 'all' && !currentUser ? (
                <>
                  <h3>Sign in to see your activity</h3>
                  <p>Your posts and the ones you liked or commented on show up here.</p>
                  <button type="button" className="btn btn-dark empty-action" onClick={onSignIn}>Sign in</button>
                </>
              ) : searchQuery ? (
                <>
                  <h3>No posts mention “{searchQuery}”</h3>
                  <p>Try another word or a cook’s name.</p>
                </>
              ) : filter === 'myPosts' ? (
                <>
                  <h3>You haven’t posted yet</h3>
                  <p>Share what you cooked today and it will show up here.</p>
                </>
              ) : (
                <>
                  <h3>Nothing here yet</h3>
                  <p>Like or comment on a post and it will show up here.</p>
                </>
              )}
            </div>
          )}

          {filteredPosts.map((post) => (
            <Post
              key={post.id}
              post={post}
              currentUser={currentUser}
              isMine={isMine}
              onOpenProfile={openProfile}
              onLike={handleLike}
              onEdit={handleEditPost}
              onDelete={handleDeletePost}
              onAddComment={handleAddComment}
              onEditComment={handleEditComment}
              onDeleteComment={handleDeleteComment}
              onSignIn={onSignIn}
            />
          ))}
        </div>

        <aside className="community-side">
          <label className="search-field">
            <span className="visually-hidden">Search posts</span>
            <Icon name="search" />
            <input
              className="field"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search posts and cooks"
            />
          </label>

          {mostLiked.length > 0 && (
            <section className="side-section" aria-labelledby="liked-title">
              <h2 id="liked-title" className="side-title">Most liked</h2>
              <ol className="liked-list">
                {mostLiked.map((post) => (
                  <li key={post.id}>
                    <button type="button" className="liked-item" onClick={() => scrollToPost(post.id)}>
                      <span className="liked-text">{post.content}</span>
                      <span className="liked-meta">
                        {post.userName} · <Icon name="heart" size={13} filled /> {post.likes.length}
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </section>
          )}

          <section className="side-section" aria-labelledby="follow-title">
            <h2 id="follow-title" className="side-title">Cooks to follow</h2>
            {!currentUser && <p className="side-note">Sign in to see cooks you can follow.</p>}
            <ul className="follow-list">
              {whoToFollow.map((user) => {
                const isFollowing = following.includes(user.uid);
                return (
                  <li key={user.uid} className="follow-item">
                    <button type="button" className="follow-who" onClick={() => openProfile(user.uid)}>
                      <img src={user.profilePicture || defaultProfilePicture} alt="" className="avatar avatar-sm" />
                      <span>{user.name}</span>
                    </button>
                    <button
                      type="button"
                      className={`btn ${isFollowing ? 'btn-secondary' : 'btn-dark'} follow-btn`}
                      aria-pressed={isFollowing}
                      onClick={() => handleFollow(user.uid)}
                    >
                      {isFollowing ? 'Following' : 'Follow'}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        </aside>
      </div>
      </div>
    </div>
  );
}

function OwnerMenu({ label, onEdit, onDelete }) {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    return (
      <div className="confirm-row" role="group" aria-label={`Delete this ${label}?`}>
        <span>Delete this {label}?</span>
        <button type="button" className="btn btn-danger btn-sm" onClick={() => { setConfirming(false); onDelete(); }}>Delete</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirming(false)}>Keep</button>
      </div>
    );
  }

  return (
    <div className="owner-menu">
      <button
        type="button"
        className="icon-btn"
        aria-label={`${label} options`}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <Icon name="more" />
      </button>
      {open && (
        <div className="owner-menu-list" role="menu">
          <button type="button" role="menuitem" onClick={() => { setOpen(false); onEdit(); }}>
            <Icon name="pencil" size={16} /> Edit
          </button>
          <button type="button" role="menuitem" className="danger" onClick={() => { setOpen(false); setConfirming(true); }}>
            <Icon name="trash" size={16} /> Delete
          </button>
        </div>
      )}
    </div>
  );
}

function InlineEditor({ initial, onSave, onCancel, label }) {
  const [text, setText] = useState(initial || '');
  return (
    <form
      className="inline-editor"
      onSubmit={(e) => {
        e.preventDefault();
        if (text.trim()) onSave(text.trim());
      }}
    >
      <label className="visually-hidden" htmlFor={`edit-${label}`}>Edit {label}</label>
      <textarea id={`edit-${label}`} className="field" value={text} onChange={(e) => setText(e.target.value)} rows={3} autoFocus />
      <div className="inline-editor-actions">
        <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-dark" disabled={!text.trim()}>Save</button>
      </div>
    </form>
  );
}

function Post({ post, currentUser, isMine, onOpenProfile, onLike, onEdit, onDelete, onAddComment, onEditComment, onDeleteComment, onSignIn }) {
  const [editing, setEditing] = useState(false);
  const [editingComment, setEditingComment] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [commenting, setCommenting] = useState(false);
  const [comment, setComment] = useState('');

  const liked = Boolean(currentUser) && post.likes?.includes(currentUser.uid);
  const comments = newestFirst(post.comments || []);
  const shown = showAll ? comments : comments.slice(0, 3);

  const submitComment = (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    onAddComment(post.id, comment.trim());
    setComment('');
  };

  return (
    <article className="post" id={`post-${post.id}`}>
      <header className="post-head">
        <button type="button" className="post-author" onClick={() => onOpenProfile(post.userId)}>
          <img src={post.userProfilePicture || defaultProfilePicture} alt="" className="avatar avatar-md" />
          <span>
            <span className="post-name">{post.userName}</span>
            {post.createdAt && (
              <time className="post-time" dateTime={post.createdAt} title={new Date(post.createdAt).toLocaleString()}>
                {ago(post.createdAt)}
              </time>
            )}
          </span>
        </button>
        {isMine(post.userId) && !editing && (
          <OwnerMenu label="post" onEdit={() => setEditing(true)} onDelete={() => onDelete(post.id)} />
        )}
      </header>

      {editing ? (
        <InlineEditor
          label={`post-${post.id}`}
          initial={post.content}
          onCancel={() => setEditing(false)}
          onSave={(text) => { onEdit(post.id, text); setEditing(false); }}
        />
      ) : (
        <p className="post-text">{post.content}</p>
      )}

      {post.photoURL && (
        <img loading="lazy" decoding="async" src={post.photoURL} alt="" className="post-photo" />
      )}

      <div className="post-actions">
        <button
          type="button"
          className={`post-action${liked ? ' is-liked' : ''}`}
          aria-pressed={liked}
          onClick={() => onLike(post.id)}
        >
          <Icon name="heart" size={18} filled={liked} />
          {post.likes?.length || 0}
          <span className="visually-hidden">{post.likes?.length === 1 ? 'like' : 'likes'}</span>
        </button>
        <button
          type="button"
          className="post-action"
          aria-expanded={commenting}
          onClick={() => (currentUser ? setCommenting((v) => !v) : onSignIn?.())}
        >
          <Icon name="message" size={18} />
          {comments.length}
          <span className="visually-hidden">comments, add a comment</span>
        </button>
      </div>

      {(shown.length > 0 || commenting) && (
        <div className="comments">
          {commenting && (
            <form className="comment-form" onSubmit={submitComment}>
              <img src={currentUser.profilePicture} alt="" className="avatar avatar-sm" />
              <label className="visually-hidden" htmlFor={`c-${post.id}`}>Write a comment</label>
              <input
                id={`c-${post.id}`}
                className="field"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Write a comment"
                autoFocus
              />
              <button type="submit" className="icon-btn comment-send" aria-label="Post comment" disabled={!comment.trim()}>
                <Icon name="send" size={18} />
              </button>
            </form>
          )}

          {shown.map((c, i) => (
            // most older comments were saved without an id
            <div key={c.id || `${c.userId}-${c.createdAt}-${i}`} className="comment">
              <button type="button" className="comment-avatar" onClick={() => onOpenProfile(c.userId)} aria-label={`${c.userName}'s profile`}>
                <img src={c.userProfilePicture || defaultProfilePicture} alt="" className="avatar avatar-sm" />
              </button>
              <div className="comment-body">
                {editingComment === c.id ? (
                  <InlineEditor
                    label={`comment-${c.id}`}
                    initial={c.content}
                    onCancel={() => setEditingComment(null)}
                    onSave={(text) => { onEditComment(post.id, c.id, text); setEditingComment(null); }}
                  />
                ) : (
                  <>
                    <p className="comment-text">
                      <span className="comment-name">{c.userName}</span> {c.content}
                    </p>
                    <time className="comment-time" dateTime={c.createdAt}>{ago(c.createdAt)}</time>
                  </>
                )}
              </div>
              {isMine(c.userId) && c.id && editingComment !== c.id && (
                <OwnerMenu label="comment" onEdit={() => setEditingComment(c.id)} onDelete={() => onDeleteComment(post.id, c.id)} />
              )}
            </div>
          ))}

          {comments.length > 3 && (
            <button type="button" className="btn btn-ghost comments-more" onClick={() => setShowAll((v) => !v)}>
              {showAll ? 'Show fewer comments' : `Show all ${comments.length} comments`}
            </button>
          )}
        </div>
      )}
    </article>
  );
}

export default Community;
