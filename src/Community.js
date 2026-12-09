import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { collection, addDoc, updateDoc, doc, onSnapshot, getDoc, deleteDoc, getDocs, query, where } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { formatDistanceToNow } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import { db, auth, getUserProfile } from './firebaseConfig';
import { isVisiblePost, isTestAccount, visibleComments as realComments, withoutDuplicates } from './hiddenContent';
import Icon from './Icon';
import Avatar from './Avatar';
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

// comments read top to bottom like a conversation, so oldest first
const oldestFirst = (comments) => [...comments].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
// how many of the latest comments show before "View earlier comments"
const COMMENT_PREVIEW = 3;

// Most older comments were saved without an id, so a comment is known by its
// id when it has one, or else by who wrote it and when.
const commentKey = (c) => c.id || `${c.userId}|${c.createdAt}`;

// Facebook-style short age for comments: now, 5m, 3h, 2d, 4w, 2y
const shortAgo = (date) => {
  const seconds = (Date.now() - new Date(date).getTime()) / 1000;
  if (!Number.isFinite(seconds)) return '';
  if (seconds < 60) return 'now';
  const units = [['y', 31536000], ['w', 604800], ['d', 86400], ['h', 3600], ['m', 60]];
  const [unit, size] = units.find(([, n]) => seconds >= n);
  return `${Math.floor(seconds / size)}${unit}`;
};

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
      const users = snap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((u) => u.uid && u.uid !== uid && u.name && !isTestAccount(u));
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
          profilePicture: profile?.profilePicture || '',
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

  // A reply is an ordinary comment that also names the comment it answers
  // (replyTo) and, when it answers a reply, whose (replyToName).
  const handleAddComment = (postId, text, reply) =>
    updatePost(postId, (data) => ({
      comments: [...(data.comments || []), {
        id: uuidv4(),
        content: text,
        userName: currentUser.name,
        userProfilePicture: currentUser.profilePicture,
        createdAt: new Date().toISOString(),
        userId: currentUser.uid,
        ...(reply?.replyTo ? { replyTo: reply.replyTo } : {}),
        ...(reply?.replyToName ? { replyToName: reply.replyToName } : {}),
      }],
    })).catch(fail(reply ? 'Could not add your reply.' : 'Could not add your comment.'));

  const handleLikeComment = (postId, key) => {
    if (!currentUser) return onSignIn?.();
    return updatePost(postId, (data) => ({
      comments: (data.comments || []).map((c) => {
        if (commentKey(c) !== key) return c;
        const likes = c.likes || [];
        return { ...c, likes: likes.includes(currentUser.uid) ? likes.filter((id) => id !== currentUser.uid) : [...likes, currentUser.uid] };
      }),
    })).catch(fail('Could not update your like.'));
  };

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
      // deleting a comment takes its replies with it, as on Facebook
      comments: (data.comments || []).filter((c) => c.id !== commentId && c.replyTo !== commentId),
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
              <Avatar src={currentUser.profilePicture} name={currentUser.name} className="avatar-md" />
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
              <button type="button" className="btn btn-primary" onClick={onSignIn}>Sign in</button>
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
              onLikeComment={handleLikeComment}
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
                      <Avatar src={user.profilePicture} name={user.name} className="avatar-sm" />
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

function Post({ post, currentUser, isMine, onOpenProfile, onLike, onEdit, onDelete, onAddComment, onEditComment, onDeleteComment, onLikeComment, onSignIn }) {
  const [editing, setEditing] = useState(false);
  const [editingComment, setEditingComment] = useState(null);
  const [open, setOpen] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [comment, setComment] = useState('');
  const inputRef = useRef(null);

  const liked = Boolean(currentUser) && post.likes?.includes(currentUser.uid);
  const likeCount = post.likes?.length || 0;
  const [expanded, setExpanded] = useState(() => new Set()); // threads whose replies show
  const [replying, setReplying] = useState(null); // { root, name, mention }
  const [replyText, setReplyText] = useState('');
  const replyRef = useRef(null);

  const comments = useMemo(() => oldestFirst(post.comments || []), [post.comments]);
  // One level of replies, as on Facebook: a reply to a reply joins the thread
  // of the comment it all started from. A reply whose comment is gone (or
  // hidden) shows as a comment of its own.
  const { topLevel, repliesOf } = useMemo(() => {
    const byKey = new Map(comments.map((c) => [commentKey(c), c]));
    const rootOf = (c) => {
      let at = c;
      for (let hops = 0; at.replyTo && byKey.has(at.replyTo) && hops < 50; hops += 1) at = byKey.get(at.replyTo);
      return at;
    };
    const top = [];
    const replies = new Map();
    comments.forEach((c) => {
      const root = rootOf(c);
      if (root === c) { top.push(c); return; }
      const key = commentKey(root);
      replies.set(key, [...(replies.get(key) || []), c]);
    });
    return { topLevel: top, repliesOf: replies };
  }, [comments]);
  const earlier = showAll ? 0 : Math.max(0, topLevel.length - COMMENT_PREVIEW);
  const shown = topLevel.slice(earlier);
  const commentsId = `comments-${post.id}`;

  const showReplies = (root) => setExpanded((prev) => new Set(prev).add(root));

  // Reply opens the thread and a box under it; answering a reply tags its author
  const startReply = (root, target) => {
    if (!currentUser) return onSignIn?.();
    showReplies(root);
    const answersReply = commentKey(target) !== root;
    setReplying({
      root,
      name: target.userName,
      mention: answersReply && target.userId !== currentUser.uid ? target.userName : null,
    });
    setReplyText('');
    requestAnimationFrame(() => replyRef.current?.focus());
  };

  const submitReply = (e) => {
    e.preventDefault();
    if (!replyText.trim() || !replying) return;
    onAddComment(post.id, replyText.trim(), { replyTo: replying.root, replyToName: replying.mention });
    setReplyText('');
    setReplying(null);
  };

  // "Comment" opens the thread and puts the cursor in the box, as on Facebook
  const startComment = () => {
    setOpen(true);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  // closing a long thread from its bottom would leave the reader below the
  // post, so bring the post back into view if its top went off screen
  const articleRef = useRef(null);
  const closeComments = () => {
    setOpen(false);
    setShowAll(false);
    requestAnimationFrame(() => {
      const el = articleRef.current;
      if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' });
    });
  };

  const submitComment = (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    onAddComment(post.id, comment.trim());
    setComment('');
  };

  return (
    <article className="post" id={`post-${post.id}`} ref={articleRef}>
      <header className="post-head">
        <button type="button" className="post-author" onClick={() => onOpenProfile(post.userId)}>
          <Avatar src={post.userProfilePicture} name={post.userName} className="avatar-md" />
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

      {(likeCount > 0 || comments.length > 0) && (
        <div className="post-stats">
          {likeCount > 0 ? (
            <span className="post-likes">
              <Icon name="heart" size={16} filled />
              {likeCount} {likeCount === 1 ? 'like' : 'likes'}
            </span>
          ) : <span />}
          {comments.length > 0 && (
            <button
              type="button"
              className="post-comment-count"
              aria-expanded={open}
              aria-controls={commentsId}
              onClick={() => (open ? closeComments() : setOpen(true))}
            >
              {comments.length} {comments.length === 1 ? 'comment' : 'comments'}
            </button>
          )}
        </div>
      )}

      <div className="post-actions">
        <button
          type="button"
          className={`post-action${liked ? ' is-liked' : ''}`}
          aria-pressed={liked}
          onClick={() => onLike(post.id)}
        >
          <Icon name="heart" size={20} filled={liked} />
          {liked ? 'Liked' : 'Like'}
        </button>
        <button type="button" className="post-action" aria-controls={commentsId} onClick={startComment}>
          <Icon name="message" size={20} />
          Comment
        </button>
      </div>

      {open && (
        <div className="comments" id={commentsId}>
          {earlier > 0 && (
            <button type="button" className="comments-more" onClick={() => setShowAll(true)}>
              View {earlier} earlier {earlier === 1 ? 'comment' : 'comments'}
            </button>
          )}

          {shown.map((c) => {
            const key = commentKey(c);
            const replies = repliesOf.get(key) || [];
            const open = expanded.has(key);
            const itemProps = {
              currentUser,
              isMine,
              onOpenProfile,
              editingId: editingComment,
              onStartEdit: setEditingComment,
              onCancelEdit: () => setEditingComment(null),
              onSaveEdit: (id, text) => { onEditComment(post.id, id, text); setEditingComment(null); },
              onDelete: (id) => onDeleteComment(post.id, id),
              onLike: (target) => onLikeComment(post.id, commentKey(target)),
              onReply: (target) => startReply(key, target),
            };
            return (
              <div key={key} className="comment-thread">
                <CommentItem c={c} {...itemProps} />

                {replies.length > 0 && !open && (
                  <button type="button" className="replies-toggle" onClick={() => showReplies(key)}>
                    <span className="replies-hook" aria-hidden="true" />
                    View {replies.length} {replies.length === 1 ? 'reply' : 'replies'}
                  </button>
                )}

                {open && (replies.length > 0 || replying?.root === key) && (
                  <div className="replies">
                    {replies.map((r) => (
                      <CommentItem key={commentKey(r)} c={r} isReply {...itemProps} />
                    ))}
                    {replying?.root === key && (
                      <form className="comment-form is-reply" onSubmit={submitReply}>
                        <Avatar src={currentUser.profilePicture} name={currentUser.name} className="avatar-sm" />
                        <label className="visually-hidden" htmlFor={`r-${post.id}`}>Reply to {replying.name}</label>
                        <input
                          ref={replyRef}
                          id={`r-${post.id}`}
                          className="field"
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          onKeyDown={(e) => { if (e.key === 'Escape') setReplying(null); }}
                          onBlur={() => { if (!replyText.trim()) setReplying(null); }}
                          placeholder={`Reply to ${replying.name}`}
                        />
                        <button type="submit" className="icon-btn comment-send" aria-label="Post reply" disabled={!replyText.trim()}>
                          <Icon name="send" size={18} />
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {currentUser ? (
            <form className="comment-form" onSubmit={submitComment}>
              <Avatar src={currentUser.profilePicture} name={currentUser.name} className="avatar-sm" />
              <label className="visually-hidden" htmlFor={`c-${post.id}`}>Write a comment</label>
              <input
                ref={inputRef}
                id={`c-${post.id}`}
                className="field"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder={comments.length ? 'Write a comment' : 'Be the first to comment'}
              />
              <button type="submit" className="icon-btn comment-send" aria-label="Post comment" disabled={!comment.trim()}>
                <Icon name="send" size={18} />
              </button>
            </form>
          ) : (
            <p className="comment-signin">
              <button type="button" className="comment-signin-btn" onClick={onSignIn}>Sign in</button> to join the conversation.
            </p>
          )}

          <button type="button" className="comments-hide" aria-controls={commentsId} onClick={closeComments}>
            <Icon name="chevronUp" size={16} />
            Hide comments
          </button>
        </div>
      )}
    </article>
  );
}

// One comment or reply: a bubble with the name and text, and
// "age · Like · Reply · likes" underneath.
function CommentItem({ c, isReply = false, currentUser, isMine, onOpenProfile, editingId, onStartEdit, onCancelEdit, onSaveEdit, onDelete, onLike, onReply }) {
  const likes = c.likes?.length || 0;
  const liked = Boolean(currentUser) && c.likes?.includes(currentUser.uid);
  const editing = Boolean(c.id) && editingId === c.id;

  return (
    <div className={`comment${isReply ? ' is-reply' : ''}`}>
      <button type="button" className="comment-avatar" onClick={() => onOpenProfile(c.userId)} aria-label={`${c.userName}'s profile`}>
        <Avatar src={c.userProfilePicture} name={c.userName} className="avatar-sm" />
      </button>
      <div className="comment-body">
        {editing ? (
          <InlineEditor
            label={`comment-${c.id}`}
            initial={c.content}
            onCancel={onCancelEdit}
            onSave={(text) => onSaveEdit(c.id, text)}
          />
        ) : (
          <>
            <div className="comment-bubble">
              <span className="comment-name">{c.userName}</span>
              <p className="comment-text">
                {c.replyToName && <span className="comment-mention">{c.replyToName}</span>}
                {c.replyToName && ' '}
                {c.content}
              </p>
            </div>
            <div className="comment-meta">
              <time dateTime={c.createdAt} title={c.createdAt ? new Date(c.createdAt).toLocaleString() : undefined}>
                {shortAgo(c.createdAt)}
              </time>
              <button
                type="button"
                className={`comment-act${liked ? ' is-liked' : ''}`}
                aria-pressed={liked}
                onClick={() => onLike(c)}
              >
                {liked ? 'Liked' : 'Like'}
              </button>
              <button type="button" className="comment-act" onClick={() => onReply(c)}>
                Reply<span className="visually-hidden"> to {c.userName}</span>
              </button>
              {likes > 0 && (
                <span className="comment-likes">
                  <Icon name="heart" size={12} filled />
                  {likes}
                  <span className="visually-hidden">{likes === 1 ? 'like' : 'likes'}</span>
                </span>
              )}
            </div>
          </>
        )}
      </div>
      {isMine(c.userId) && c.id && !editing && (
        <OwnerMenu label={isReply ? 'reply' : 'comment'} onEdit={() => onStartEdit(c.id)} onDelete={() => onDelete(c.id)} />
      )}
    </div>
  );
}

export default Community;
