import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Route, Routes, NavLink, Link, useNavigate } from 'react-router-dom';
import Home from './Home';
import Recipes from './Recipes';
import PrivacyPolicyModal from './PrivacyPolicyModal';
import AuthModal from './AuthModal';
import AboutUsModal from './AboutUsModal';
import Community from './Community';
import Profile from './Profile';
import StalkProfile from './StalkProfile';
import ContactUsModal from './ContactUsModal';
import { auth, getUserProfile } from './firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';
import logoBadge from './assets/logo-badge.webp';
import defaultProfilePicture from './default-avatar.svg';
import './App.css';

function App() {
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showAboutUsModal, setShowAboutUsModal] = useState(false);
  const [showContactUsModal, setShowContactUsModal] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [profilePicture, setProfilePicture] = useState(defaultProfilePicture);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const userProfile = await getUserProfile(user.uid);
        setCurrentUser(user);
        setProfilePicture(userProfile?.profilePicture || defaultProfilePicture);
      } else {
        setCurrentUser(null);
        setProfilePicture(defaultProfilePicture);
      }
    });
    return () => unsubscribe();
  }, []);

  return (
    <Router>
      <div className="app-shell">
        <SiteNav
          currentUser={currentUser}
          profilePicture={profilePicture}
          onSignIn={() => setShowAuthModal(true)}
        />

        <div className="app-main">
          <Routes>
            <Route path="/" element={<Home onSignIn={() => setShowAuthModal(true)} />} />
            <Route path="/recipes" element={<Recipes />} />
            <Route path="/community" element={<Community onSignIn={() => setShowAuthModal(true)} />} />
            <Route path="/profile" element={<Profile onSignIn={() => setShowAuthModal(true)} />} />
            <Route path="/profile/:userId" element={<StalkProfile onSignIn={() => setShowAuthModal(true)} />} />
          </Routes>
        </div>

        <PrivacyPolicyModal showModal={showPrivacyModal} setShowModal={setShowPrivacyModal} />
        <AuthModal showModal={showAuthModal} setShowModal={setShowAuthModal} />
        <AboutUsModal showModal={showAboutUsModal} setShowModal={setShowAboutUsModal} />
        <ContactUsModal showModal={showContactUsModal} setShowModal={setShowContactUsModal} />

        <footer className="site-footer">
          <div className="site-footer-inner">
            <div className="footer-brand">
              <img src={logoBadge} alt="" width="56" height="56" />
              <div>
                <p className="footer-name">Gourmet Gamble</p>
                <p className="footer-line">Parlay your ingredients. Stake your meals.</p>
              </div>
            </div>
            <div className="footer-links">
              <button type="button" onClick={() => setShowAboutUsModal(true)}>About us</button>
              <button type="button" onClick={() => setShowContactUsModal(true)}>Contact</button>
              <button type="button" onClick={() => setShowPrivacyModal(true)}>Privacy policy</button>
            </div>
          </div>
          <p className="footer-credit">
            A 2024 team project by Khent, Elaisha, Arbien and Keith.{' '}
            <a href="https://github.com/NE0FEL1S/gourmetgamble0/blob/master/src/assets/recipes/CREDITS.md" target="_blank" rel="noreferrer">
              Stand-in photo credits
            </a>
          </p>
        </footer>
      </div>
    </Router>
  );
}

function SiteNav({ currentUser, profilePicture, onSignIn }) {
  const navigate = useNavigate();

  return (
    <header className="site-header">
      <nav className="site-nav" aria-label="Main">
        <Link to="/" className="brand" aria-label="Gourmet Gamble, home">
          <img src={logoBadge} alt="" className="brand-badge" width="44" height="44" />
          <span className="brand-name">Gourmet Gamble</span>
        </Link>

        <div className="nav-links">
          <NavLink to="/" end className="nav-link">Home</NavLink>
          <NavLink to="/recipes" className="nav-link">Recipes</NavLink>
          <NavLink to="/community" className="nav-link">Community</NavLink>
        </div>

        {currentUser ? (
          <button type="button" className="nav-avatar" onClick={() => navigate('/profile')}>
            <img src={profilePicture} alt="Profile" />
            <span className="visually-hidden">Your profile</span>
          </button>
        ) : (
          <button type="button" className="btn btn-primary nav-signin" data-cy="auth-modal-open" onClick={onSignIn}>
            Sign in
          </button>
        )}
      </nav>
    </header>
  );
}

export default App;
