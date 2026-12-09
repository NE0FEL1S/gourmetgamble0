// Test posts and comments left in the shared database during development.
// This copy of the site has no access to delete them, so they are filtered
// out on display instead. Matching is on the exact text, so a real post that
// happens to say something else is never caught.

const HIDDEN_POSTS = new Set([
  'qng aqouh nlang deay hehe xd ,,, maze youh beybi b@liK k4 nah sakehn',
  '132132',
  'HI THIS IS A NEW POST',
  'EY MUNA JAN EEYYYYY',
  'HI PO',
  'this is a post with photo',
  'This is a test post',
  'henlow',
]);

const HIDDEN_COMMENTS = new Set([
  't#$t c0mMenTt >.<',
  'wtf',
  'gadfg',
  'le fhbdn fbsd',
  'sekr8',
  'HEHE',
  '2',
  'This is a test comment',
  'hi po @Test User!',
]);

// accounts created by the automated tests and by hand while testing; matched
// by name, since the sample cooks added for the demo also use example.com
const TEST_ACCOUNT = /^(test user|demo cook|newuser_\d+@example\.com)$/i;

// whitespace is normalised the way the page displays it, so a stray double
// space or line break in the stored text cannot slip past
const clean = (s) => (s || '').replace(/\s+/g, ' ').trim();

// a user document from a test account; kept out of suggestions and people lists
export const isTestAccount = (user) => TEST_ACCOUNT.test(clean(user?.name)) || TEST_ACCOUNT.test(clean(user?.email));

export const isVisiblePost = (post) =>
  !HIDDEN_POSTS.has(clean(post.content)) && !TEST_ACCOUNT.test(clean(post.userName));

export const visibleComments = (comments) =>
  (comments || []).filter(
    (c) => !HIDDEN_COMMENTS.has(clean(c.content)) && !TEST_ACCOUNT.test(clean(c.userName))
  );

// The same person posting the same text twice shows once.
export const withoutDuplicates = (posts) => {
  const seen = new Set();
  return posts.filter((p) => {
    const key = `${p.userId}|${clean(p.content)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};
