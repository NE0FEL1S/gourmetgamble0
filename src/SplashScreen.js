import React, { useEffect, useState } from 'react';
import logoBadge from './assets/logo-badge.webp';
import './SplashScreen.css';

// Shown once per session: the badge lands like a chip on the table.
function SplashScreen({ onComplete }) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const leave = setTimeout(() => setLeaving(true), 1900);
    const done = setTimeout(onComplete, 2350);
    return () => {
      clearTimeout(leave);
      clearTimeout(done);
    };
  }, [onComplete]);

  return (
    <div
      className={`splash-screen${leaving ? ' is-leaving' : ''}`}
      onClick={onComplete}
      role="presentation"
    >
      <img src={logoBadge} alt="Gourmet Gamble" className="splash-badge" width="220" height="220" />
      <p className="splash-text">Parlay your ingredients. Stake your meals.</p>
    </div>
  );
}

export default SplashScreen;
