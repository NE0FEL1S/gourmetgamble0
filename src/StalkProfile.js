// Another cook's profile, at /profile/:userId
import React from 'react';
import { useParams } from 'react-router-dom';
import { ProfilePage } from './Profile';

export default function StalkProfile({ onSignIn }) {
  const { userId } = useParams();
  return <ProfilePage uid={userId} onSignIn={onSignIn} />;
}
