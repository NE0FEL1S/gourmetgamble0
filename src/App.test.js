import { render, screen, within } from '@testing-library/react';
import App from './App';

// Firebase is replaced with empty stand-ins so the test never touches the
// real database: every query returns no documents and nobody is signed in.
// They are plain functions, not jest.fn, because CRA's Jest config resets
// mock implementations before each test.
jest.mock('./firebaseConfig', () => ({
  db: {},
  auth: { currentUser: null },
  getUserProfile: async () => null,
  registerUser: () => {},
  loginUser: () => {},
  signInWithGoogle: () => {},
  onAuthStateChanged: () => () => {},
}));

jest.mock('firebase/firestore', () => {
  const noDocs = { docs: [], empty: true, forEach: () => {} };
  return {
    collection: () => {},
    query: () => {},
    where: () => {},
    orderBy: () => {},
    doc: () => {},
    getDocs: async () => noDocs,
    getDoc: async () => ({ exists: () => false, data: () => ({}) }),
    onSnapshot: () => () => {},
    addDoc: () => {},
    setDoc: () => {},
    updateDoc: () => {},
    deleteDoc: () => {},
    arrayUnion: () => {},
    arrayRemove: () => {},
    serverTimestamp: () => {},
  };
});

jest.mock('firebase/auth', () => ({
  onAuthStateChanged: (auth, callback) => {
    callback(null);
    return () => {};
  },
  sendPasswordResetEmail: () => {},
  signOut: () => {},
}));

test('renders the navigation and the sign-in button for a signed-out visitor', async () => {
  render(<App />);

  const nav = screen.getByRole('navigation');
  for (const page of ['Home', 'Recipes', 'Community']) {
    expect(within(nav).getByRole('button', { name: page })).toBeInTheDocument();
  }
  expect(
    await within(nav).findByRole('button', { name: /sign in\/sign up/i })
  ).toBeInTheDocument();
});
