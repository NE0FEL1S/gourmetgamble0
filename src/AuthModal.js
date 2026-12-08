import React, { useState, useEffect } from 'react';
import Modal from 'react-modal';
import { collection, addDoc } from 'firebase/firestore';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth, registerUser, loginUser, signInWithGoogle, db, getUserProfile } from './firebaseConfig';
import Icon from './Icon';
import googleLogo from './google.png';
import './AuthModal.css';

const COPY = {
  signIn: { title: 'Welcome back', lede: 'Sign in to save recipes, post and follow other cooks.', submit: 'Sign in' },
  signUp: { title: 'Create your account', lede: 'Share your recipes and keep the ones you love.', submit: 'Create account' },
  reset: { title: 'Reset your password', lede: 'We’ll email you a link to choose a new one.', submit: 'Send reset link' },
};

// Firebase's error codes, said the way a person would say them
function explain(error) {
  switch (error?.code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
    case 'auth/invalid-login-credentials':
      return 'That email and password don’t match. Try again, or reset your password.';
    case 'auth/email-already-in-use':
      return 'That email already has an account. Sign in instead.';
    case 'auth/weak-password':
      return 'Use at least 6 characters for your password.';
    case 'auth/invalid-email':
    case 'auth/missing-email':
      return 'That doesn’t look like an email address.';
    case 'auth/too-many-requests':
      return 'Too many tries. Wait a minute, then try again.';
    case 'auth/network-request-failed':
      return 'No connection. Check your internet and try again.';
    case 'auth/unauthorized-domain':
      return 'Google sign-in isn’t available on this address yet. Use email and password instead.';
    default:
      return 'Something went wrong. Please try again.';
  }
}

const AuthModal = ({ showModal, setShowModal }) => {
  const [view, setView] = useState('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [culinaryExperience, setCulinaryExperience] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (showModal) {
      setView('signIn');
      setError('');
      setSuccess('');
    }
  }, [showModal]);

  const switchTo = (next) => {
    setView(next);
    setError('');
    setSuccess('');
  };

  const close = () => setShowModal(false);

  const finish = (message) => {
    setSuccess(message);
    setTimeout(() => {
      setShowModal(false);
      setEmail('');
      setPassword('');
      setName('');
      setCulinaryExperience('');
      setSuccess('');
    }, 1100);
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (view === 'signUp' && !name.trim()) return setError('Add your name so other cooks know who you are.');
    setBusy(true);
    try {
      if (view === 'signIn') {
        await loginUser(email, password);
        finish('Signed in. Welcome back!');
      } else if (view === 'signUp') {
        const { user } = await registerUser(email, password);
        await addDoc(collection(db, 'users'), {
          uid: user.uid,
          name: name.trim(),
          email: user.email,
          culinaryExperience,
        });
        finish('Account created. Welcome!');
      } else {
        await sendPasswordResetEmail(auth, email);
        setSuccess(`Check ${email} for a link to reset your password.`);
      }
    } catch (err) {
      setError(explain(err));
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    setError('');
    try {
      const { user } = await signInWithGoogle();
      const profile = await getUserProfile(user.uid);
      if (!profile) {
        await addDoc(collection(db, 'users'), {
          uid: user.uid,
          name: user.displayName || user.email,
          email: user.email,
        });
      }
      finish('Signed in with Google.');
    } catch (err) {
      if (err.code !== 'auth/popup-closed-by-user' && err.code !== 'auth/cancelled-popup-request') {
        setError(explain(err));
      }
    }
  };

  const copy = COPY[view];

  return (
    <Modal
      isOpen={showModal}
      onRequestClose={close}
      contentLabel={copy.title}
      className="gg-modal auth"
      overlayClassName="gg-overlay"
    >
      <button type="button" className="icon-btn gg-modal-close" onClick={close} aria-label="Close">
        <Icon name="x" />
      </button>

      {view === 'reset' && (
        <button type="button" className="btn btn-ghost auth-back" onClick={() => switchTo('signIn')}>
          <Icon name="chevronLeft" size={18} /> Back to sign in
        </button>
      )}

      <h2 className="gg-modal-title">{copy.title}</h2>
      <p className="gg-modal-lede">{copy.lede}</p>

      {view !== 'reset' && (
        <>
          <button type="button" className="btn btn-secondary btn-block btn-lg auth-google" onClick={google}>
            <img src={googleLogo} alt="" width="20" height="20" />
            Continue with Google
          </button>
          <p className="auth-divider"><span>or with email</span></p>
        </>
      )}

      <form className="auth-form" onSubmit={submit} noValidate>
        {view === 'signUp' && (
          <>
            <div>
              <label className="field-label" htmlFor="auth-name">Name</label>
              <input id="auth-name" className="field" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
            </div>
            <div>
              <label className="field-label" htmlFor="auth-exp">Do you cook professionally?</label>
              <select id="auth-exp" className="field" value={culinaryExperience} onChange={(e) => setCulinaryExperience(e.target.value)}>
                <option value="">Choose one (optional)</option>
                <option value="yes">Yes, I have culinary experience</option>
                <option value="no">No, I cook at home</option>
              </select>
            </div>
          </>
        )}

        <div>
          <label className="field-label" htmlFor="auth-email">Email</label>
          <input id="auth-email" className="field" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </div>

        {view !== 'reset' && (
          <div>
            <div className="auth-label-row">
              <label className="field-label" htmlFor="auth-password">Password</label>
              {view === 'signIn' && (
                <button type="button" className="auth-link" onClick={() => switchTo('reset')}>Forgot password?</button>
              )}
            </div>
            <input
              id="auth-password"
              className="field"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={view === 'signUp' ? 'new-password' : 'current-password'}
            />
          </div>
        )}

        {error && <p className="form-error" role="alert">{error}</p>}
        {success && <p className="form-note" role="status">{success}</p>}

        <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={busy || !email}>
          {busy ? 'One moment…' : copy.submit}
        </button>
      </form>

      {view === 'signIn' && (
        <p className="auth-switch">
          New here? <button type="button" className="auth-link" onClick={() => switchTo('signUp')}>Create an account</button>
        </p>
      )}
      {view === 'signUp' && (
        <p className="auth-switch">
          Already have an account? <button type="button" className="auth-link" onClick={() => switchTo('signIn')}>Sign in</button>
        </p>
      )}
    </Modal>
  );
};

export default AuthModal;
