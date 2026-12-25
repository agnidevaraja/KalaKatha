/**
 * Checks firestore.rules against a local, throwaway Firestore emulator. It never touches live data.
 *
 *   npx firebase emulators:exec --only firestore --project demo-kalakatha "node scripts/security/firestoreRules.test.mjs"
 *
 * Needs Java 21. Every line says who tries what, and whether the rules must allow it.
 */
const HOST = process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080';
const PROJECT = 'demo-kalakatha';
const DB = `projects/${PROJECT}/databases/(default)/documents`;
const BASE = `http://${HOST}/v1/${DB}`;
const NOW = Symbol('server time');
const plus = (n) => ({ [NOW]: n });

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
function person(uid, { email, verified = true, provider = 'google.com' } = {}) {
  const now = Math.floor(Date.now() / 1000);
  const payload = {
    iss: `https://securetoken.google.com/${PROJECT}`, aud: PROJECT, sub: uid, user_id: uid,
    iat: now, exp: now + 3600, auth_time: now, firebase: { sign_in_provider: provider, identities: {} },
  };
  if (email) Object.assign(payload, { email, email_verified: verified });
  return { uid, email, token: `${b64({ alg: 'none', typ: 'JWT' })}.${b64(payload)}.` };
}

const nobody = { token: null };
const server = { token: 'owner' };
const asha = person('asha', { email: 'asha@example.test' });
const ravi = person('ravi', { email: 'ravi@example.test' });
const guest = person('guest1', { provider: 'anonymous' });
const guest2 = person('guest2', { provider: 'anonymous' });
const main = person('mainadmin', { email: 'agnidevaraja7@gmail.com' });
const fakeMain = person('fakemain', { email: 'agnidevaraja7@gmail.com', verified: false, provider: 'password' });
const facilitator = person('facilitator', { email: 'e.facilitator@gmail.com' });
const third = person('third', { email: 'achaleshramana@gmail.com' });
const curator = person('curator', { email: 'curator@example.test' });
const unconfirmedCurator = person('curator2', { email: 'curator2@example.test', verified: false, provider: 'password' });

function encode(v) {
  if (v === null) return { nullValue: null };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (typeof v === 'string') return { stringValue: v };
  if (v instanceof Date) return { timestampValue: v.toISOString() };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(encode) } };
  return { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, encode(x)])) } };
}

/** One write. `merge` changes only the given fields, like updateDoc. */
function write(path, data, { merge = false, exists } = {}) {
  const plain = {};
  const transforms = [];
  for (const [k, v] of Object.entries(data)) {
    if (v === NOW) transforms.push({ fieldPath: k, setToServerValue: 'REQUEST_TIME' });
    else if (v && typeof v === 'object' && NOW in v) transforms.push({ fieldPath: k, increment: encode(v[NOW]) });
    else plain[k] = v;
  }
  return {
    update: { name: `${DB}/${path}`, fields: encode(plain).mapValue.fields },
    ...(merge ? { updateMask: { fieldPaths: Object.keys(plain) } } : {}),
    ...(transforms.length ? { updateTransforms: transforms } : {}),
    ...(exists === undefined ? {} : { currentDocument: { exists } }),
  };
}
const remove = (path) => ({ delete: `${DB}/${path}` });

async function call(who, url, body, method = 'POST') {
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json', ...(who.token ? { Authorization: `Bearer ${who.token}` } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const text = await res.text();
  return { ok: res.ok, status: res.status, text };
}
const commit = (who, ...writes) => call(who, `${BASE}:commit`, { writes });
const read = (who, path) => call(who, `${BASE}/${path}`, null, 'GET');
const list = async (who, collectionId, where, allDescendants = false) => {
  const structuredQuery = { from: [{ collectionId, allDescendants }] };
  if (where) {
    structuredQuery.where = { fieldFilter: { field: { fieldPath: where[0] }, op: 'EQUAL', value: encode(where[1]) } };
  }
  return call(who, `${BASE}:runQuery`, { structuredQuery });
};

let passed = 0;
const failures = [];
async function expect(allowed, label, action) {
  const res = await action;
  const refused = res.status === 403;
  if (allowed ? res.ok : refused) passed += 1;
  else failures.push(`${allowed ? 'should be ALLOWED' : 'should be REFUSED'}: ${label} (got ${res.status} ${res.text.slice(0, 220).replace(/\s+/g, ' ')})`);
}
const yes = (label, action) => expect(true, label, action);
const no = (label, action) => expect(false, label, action);
async function seed(...writes) {
  const res = await commit(server, ...writes);
  if (!res.ok) throw new Error(`Could not prepare the test: ${res.text}`);
}

const profile = (p, extra = {}) => ({
  uid: p.uid, explorerId: p.uid, firstName: 'TEST', lastName: '', name: 'TEST person', email: p.email, grade: 'Grade 10',
  photoURL: null, authProvider: 'google', role: 'explorer', motifsExplored: [], quizzes: {}, sealsEarned: [],
  certificatesGenerated: {}, rasayanaExperiments: [], parallelComparisons: [], feedbackSubmitted: false,
  createdAt: NOW, lastActive: NOW, ...extra,
});
const artwork = (p, extra = {}) => ({
  title: 'TEST', artistName: 'TEST', traditionId: 'warli', motifs: [], swatches: [], status: 'published',
  imageUrl: 'data:image/webp;base64,AAAA', statement: 's', description: 'd', mediumUsed: 'm',
  ...(p ? { authorId: p.uid, explorerId: p.uid, userId: p.uid } : { privateOwner: true }),
  createdAt: NOW, updatedAt: NOW, ...extra,
});
const story = (p, extra = {}) => ({
  contributorName: 'TEST', location: 'TEST', category: 'Living Traditions', tradition: 'Warli', story: 'TEST',
  status: 'published', ...(p ? { userId: p.uid } : { privateOwner: true }), createdAt: NOW, updatedAt: NOW, ...extra,
});
const ownerOf = (p, kind, id, isGuest) => write(`post_owners/${kind}_${id}`, { ownerId: p.uid, kind, postId: id, isGuest, createdAt: NOW });
const settings = (data) => seed(write('app_settings/global', data));
const event = (p, name, extra = {}) => ({ event: name, actorId: p.uid, actorName: 'TEST', timestamp: NOW, isoTimestamp: 'x', ...extra });
let n = 0;
const id = () => `t${(n += 1)}`;

// ---------------------------------------------------------------- start
await fetch(`http://${HOST}/emulator/v1/${DB}`, { method: 'DELETE' });
await settings({});
await seed(
  write('users/mainadmin', profile(main, { role: 'admin' })),
  write('users/curator', profile(curator, { role: 'admin' })),
  write('users/curator2', profile(unconfirmedCurator, { role: 'admin' })),
  write('users/ravi', profile(ravi))
);

// ---------------------------------------------------------------- profiles and roles
await no('a stranger creates a profile', commit(nobody, write('users/asha', profile(asha))));
await no('a member creates a profile as admin', commit(asha, write('users/asha', profile(asha, { role: 'admin' }))));
await no('a member creates a profile with another email', commit(asha, write('users/asha', profile(asha, { email: main.email }))));
await no('a member creates a profile for someone else', commit(asha, write('users/other', profile(asha, { uid: 'other', explorerId: 'other' }))));
await yes('a member creates their own profile', commit(asha, write('users/asha', profile(asha))));
await no('an unconfirmed copy of the main admin email makes itself admin', commit(fakeMain, write('users/fakemain', profile(fakeMain, { role: 'admin' }))));
await no('an unconfirmed copy of the main admin email reads all profiles', list(fakeMain, 'users'));
await no('a guest creates a profile', commit(guest, write('users/guest1', profile({ ...guest, email: 'g@example.test' }))));
await no('a member makes themself admin', commit(asha, write('users/asha', { role: 'admin' }, { merge: true })));
await no('a member removes their role field', commit(asha, write('users/asha', profile(asha, { role: 'admin', createdAt: new Date() }))));
await no('a member changes their email', commit(asha, write('users/asha', { email: 'x@example.test' }, { merge: true })));
await no('a member reads another profile', read(asha, 'users/ravi'));
await no('a member lists all profiles', list(asha, 'users'));
await no('a stranger lists all profiles', list(nobody, 'users'));
await no('a guest lists all profiles', list(guest, 'users'));
await no('a member changes another profile', commit(asha, write('users/ravi', { firstName: 'X' }, { merge: true })));
await yes('a member reads their own profile', read(asha, 'users/asha'));
await yes('a member saves progress', commit(asha, write('users/asha', { motifsExplored: ['a'], lastActive: NOW }, { merge: true })));
await yes('a member stores 500 paint mixes', commit(asha, write('users/asha', { rasayanaExperiments: Array.from({ length: 500 }, (_, i) => `m${i}`) }, { merge: true })));
await no('a member stores 501 paint mixes', commit(asha, write('users/asha', { rasayanaExperiments: Array.from({ length: 501 }, (_, i) => `m${i}`) }, { merge: true })));
await no('a member stores 11 quizzes', commit(asha, write('users/asha', { quizzes: Object.fromEntries(Array.from({ length: 11 }, (_, i) => [`q${i}`, 1])) }, { merge: true })));

await yes('an admin reads all profiles', list(curator, 'users'));
await no('an admin with an unconfirmed email reads all profiles', list(unconfirmedCurator, 'users'));
await yes('an admin gives the admin role', commit(curator, write('users/ravi', { role: 'admin' }, { merge: true })));
await yes('the new admin reads all profiles', list(ravi, 'users'));
await yes('the main admin takes the role away', commit(main, write('users/ravi', { role: 'explorer' }, { merge: true })));
await no('the former admin reads all profiles', list(ravi, 'users'));
await no('an admin renames a member', commit(curator, write('users/ravi', { firstName: 'X' }, { merge: true })));
await no('an admin changes a member’s email', commit(curator, write('users/ravi', { email: 'x@example.test' }, { merge: true })));
await no('an admin takes the role from the main admin', commit(curator, write('users/mainadmin', { role: 'explorer' }, { merge: true })));
await no('an admin deletes the main admin', commit(curator, remove('users/mainadmin')));
await no('the main admin deletes their own profile', commit(main, remove('users/mainadmin')));
for (const [name, p] of [['e.facilitator', facilitator], ['achaleshramana', third]]) {
  await yes(`${name} makes their profile as admin`, commit(p, write(`users/${p.uid}`, profile(p, { role: 'admin' }))));
  await yes(`${name} reads all profiles`, list(p, 'users'));
  await no(`an admin takes the role from ${name}`, commit(curator, write(`users/${p.uid}`, { role: 'explorer' }, { merge: true })));
  await no(`another permanent admin takes the role from ${name}`, commit(main, write(`users/${p.uid}`, { role: 'explorer' }, { merge: true })));
  await no(`an admin deletes ${name}`, commit(curator, remove(`users/${p.uid}`)));
}
await no('a lookalike of a permanent admin makes itself admin', commit(person('fake2', { email: 'efacilitator@gmail.com' }), write('users/fake2', profile({ uid: 'fake2', email: 'efacilitator@gmail.com' }, { role: 'admin' }))));
await yes('the main admin updates their own profile', commit(main, write('users/mainadmin', { lastActive: NOW }, { merge: true })));

// ---------------------------------------------------------------- settings
await yes('anyone reads the settings', read(nobody, 'app_settings/global'));
await no('a member changes the settings', commit(asha, write('app_settings/global', { submissionsEnabled: false }, { merge: true })));
await no('a stranger changes the settings', commit(nobody, write('app_settings/global', { submissionsEnabled: false }, { merge: true })));
await yes('an admin changes the settings', commit(curator, write('app_settings/global', { requirePerspectiveApproval: false, storySubmissionsEnabled: true, updatedAt: NOW }, { merge: true })));
await no('an admin adds an unknown setting', commit(curator, write('app_settings/global', { other: 1 }, { merge: true })));

// ---------------------------------------------------------------- posts
for (const [kind, col, make] of [['tribute', 'community_tributes', artwork], ['perspective', 'living_perspectives', story]]) {
  const say = (text) => `${kind}: ${text}`;
  const approval = kind === 'tribute' ? 'requireTributeApproval' : 'requirePerspectiveApproval';
  const open = kind === 'tribute' ? 'submissionsEnabled' : 'storySubmissionsEnabled';
  await settings({});

  const named = id();
  await yes(say('a member publishes'), commit(asha, write(`${col}/${named}`, make(asha))));
  await no(say('a stranger publishes'), commit(nobody, write(`${col}/${id()}`, make(asha))));
  await no(say('a member publishes as someone else'), commit(asha, write(`${col}/${id()}`, make(ravi))));
  await no(say('a guest publishes with an account ID'), commit(guest, write(`${col}/${id()}`, make(guest))));
  await no(say('a member pins their own post'), commit(asha, write(`${col}/${id()}`, make(asha, { featured: true }))));
  await no(say('a member pins their post later'), commit(asha, write(`${col}/${named}`, { featured: true }, { merge: true })));
  await yes(say('the author edits'), commit(asha, write(`${col}/${named}`, { updatedAt: NOW, status: 'published' }, { merge: true })));
  await no(say('another member edits'), commit(ravi, write(`${col}/${named}`, { updatedAt: NOW }, { merge: true })));
  await no(say('another member deletes'), commit(ravi, remove(`${col}/${named}`)));
  await no(say('a stranger deletes'), commit(nobody, remove(`${col}/${named}`)));
  await yes(say('anyone reads a public post'), read(nobody, `${col}/${named}`));
  await no(say('a member lists every post, also hidden ones'), list(ravi, col));
  await yes(say('an admin lists every post'), list(curator, col));

  await yes(say('an admin turns it down'), commit(curator, write(`${col}/${named}`, { status: 'archived', updatedAt: NOW }, { merge: true })));
  await no(say('a visitor reads a turned-down post'), read(nobody, `${col}/${named}`));
  await no(say('the author publishes a turned-down post again'), commit(asha, write(`${col}/${named}`, { status: 'published' }, { merge: true })));
  await no(say('the author turns it into a draft first'), commit(asha, write(`${col}/${named}`, { status: 'draft' }, { merge: true })));
  await yes(say('the author deletes a turned-down post'), commit(asha, remove(`${col}/${named}`)));

  const anon = id();
  await no(say('a guest publishes without an owner record'), commit(guest, write(`${col}/${anon}`, make(null))));
  await yes(say('a guest publishes'), commit(guest, write(`${col}/${anon}`, make(null)), ownerOf(guest, kind, anon, true)));
  await no(say('another guest edits it'), commit(guest2, write(`${col}/${anon}`, { updatedAt: NOW }, { merge: true })));
  await no(say('another guest reads the owner record'), read(guest2, `post_owners/${kind}_${anon}`));
  await no(say('a visitor lists the owner records'), list(nobody, 'post_owners'));
  await no(say('a member lists the owner records'), list(asha, 'post_owners'));
  await no(say('someone claims an existing post'), commit(guest2, ownerOf(guest2, kind, anon, true)));
  await yes(say('an admin reads the owner record'), read(curator, `post_owners/${kind}_${anon}`));
  await yes(say('the guest deletes it'), commit(guest, remove(`${col}/${anon}`), remove(`post_owners/${kind}_${anon}`)));

  await settings({ requireGuestApproval: true });
  const g = id();
  await no(say('guest approval on: a guest publishes at once'), commit(guest, write(`${col}/${g}`, make(null)), ownerOf(guest, kind, g, true)));
  await yes(say('guest approval on: a guest sends it to the queue'), commit(guest, write(`${col}/${g}`, make(null, { status: 'pending' })), ownerOf(guest, kind, g, true)));
  await no(say('guest approval on: the guest approves it themself'), commit(guest, write(`${col}/${g}`, { status: 'published' }, { merge: true })));
  await yes(say('guest approval on: a member still publishes'), commit(asha, write(`${col}/${id()}`, make(asha))));

  await settings({});
  const later = id();
  await seed(write(`${col}/${later}`, make(asha)));
  await settings({ [approval]: true });
  await no(say('approval on: a member publishes at once'), commit(asha, write(`${col}/${id()}`, make(asha))));
  await yes(say('approval on: a member sends it to the queue'), commit(asha, write(`${col}/${id()}`, make(asha, { status: 'pending' }))));
  const hidden = id();
  await no(say('approval on: an anonymous member publishes at once'), commit(asha, write(`${col}/${hidden}`, make(null)), ownerOf(asha, kind, hidden, false)));
  await no(say('approval on: an author changes a public post without a new check'), commit(asha, write(`${col}/${later}`, { updatedAt: NOW }, { merge: true })));
  await yes(say('approval on: the change goes to the queue'), commit(asha, write(`${col}/${later}`, { status: 'pending' }, { merge: true })));
  await no(say('approval on: a guest publishes at once'), commit(guest, write(`${col}/${hidden}`, make(null)), ownerOf(guest, kind, hidden, true)));

  await settings({ [open]: false });
  const p = id();
  await no(say('paused: a member publishes'), commit(asha, write(`${col}/${id()}`, make(asha))));
  await no(say('paused: a guest publishes'), commit(guest, write(`${col}/${p}`, make(null)), ownerOf(guest, kind, p, true)));
  await no(say('paused: an anonymous member publishes'), commit(asha, write(`${col}/${p}`, make(null)), ownerOf(asha, kind, p, false)));
  const draft = id();
  await seed(write(`${col}/${draft}`, make(asha, { status: 'draft' })));
  await no(say('paused: an old draft is published'), commit(asha, write(`${col}/${draft}`, { status: 'published' }, { merge: true })));
  await no(say('a visitor reads a draft'), read(nobody, `${col}/${draft}`));
  await no(say('another member reads a draft'), read(ravi, `${col}/${draft}`));
}
await settings({});
await no('an artwork with a script as picture', commit(asha, write(`community_tributes/${id()}`, artwork(asha, { imageUrl: 'javascript:alert(1)' }))));
await no('an artwork with an SVG picture', commit(asha, write(`community_tributes/${id()}`, artwork(asha, { imageUrl: 'data:image/svg+xml;base64,AAAA' }))));
await yes('an artwork with a picture just below the limit', commit(asha, write(`community_tributes/${id()}`, artwork(asha, { imageUrl: `data:image/webp;base64,${'A'.repeat(399900)}` }))));
await no('an artwork with a picture above the limit', commit(asha, write(`community_tributes/${id()}`, artwork(asha, { imageUrl: `data:image/webp;base64,${'A'.repeat(400100)}` }))));
await yes('the fullest artwork a guest can send', (() => {
  const x = id();
  return commit(guest, write(`community_tributes/${x}`, artwork(null, {
    imageUrl: `data:image/webp;base64,${'A'.repeat(390000)}`, description: 'd'.repeat(600), statement: 's'.repeat(1200),
    motifs: Array.from({ length: 10 }, (_, i) => ({ id: i, title: 'motif', x: 1.5, y: 2.5 })),
    swatches: Array.from({ length: 10 }, () => ({ hex: '#ffffff', label: 'white' })),
  })), ownerOf(guest, 'tribute', x, true));
})());

// ---------------------------------------------------------------- drafts
await yes('a member saves a draft', commit(asha, write('users/asha/lineage_drafts/d1', { title: 'TEST', status: 'draft' })));
await no('another member reads it', read(ravi, 'users/asha/lineage_drafts/d1'));
await no('another member writes one there', commit(ravi, write('users/asha/lineage_drafts/d2', { title: 'TEST' })));

await no('a member lists the drafts of everybody', list(asha, 'lineage_drafts', null, true));
await yes('an admin lists the drafts of everybody', list(curator, 'lineage_drafts', null, true));
{
  const many = Array.from({ length: 30 }, () => id());
  await seed(...many.flatMap((x) => [write(`community_tributes/${x}`, artwork(null)), ownerOf(guest, 'tribute', x, true)]));
  await yes('an admin deletes many anonymous artworks at once', commit(curator, ...many.map((x) => remove(`community_tributes/${x}`))));
  await yes('an admin deletes their owner records', commit(curator, ...many.map((x) => remove(`post_owners/tribute_${x}`))));
}

// ---------------------------------------------------------------- feedback
const opinion = (p, extra = {}) => ({ explorerId: p.uid, name: 'TEST', grade: 'Guest', category: 'TEST', rating: 8, submittedAt: NOW, ...extra });
await yes('a guest sends feedback', commit(guest, write('feedback/f1', opinion(guest))));
await yes('a member sends feedback', commit(asha, write('feedback/f2', opinion(asha))));
await no('a stranger sends feedback', commit(nobody, write('feedback/f3', opinion(guest))));
await no('a member sends feedback as someone else', commit(asha, write('feedback/f4', opinion(ravi))));
await no('a member lists all feedback', list(asha, 'feedback'));
await no('someone changes sent feedback', commit(asha, write('feedback/f2', { rating: 1 }, { merge: true })));
await no('a member deletes other feedback', commit(ravi, remove('feedback/f2')));
await yes('a member finds their own feedback', list(asha, 'feedback', ['explorerId', 'asha']));
await yes('a member deletes their own feedback', commit(asha, remove('feedback/f2')));
await yes('an admin lists all feedback', list(curator, 'feedback'));

// ---------------------------------------------------------------- activity log
await yes('a member logs a quiz', commit(asha, write('telemetry/e1', event(asha, 'quiz_completed', { score: 3, total: 5, attempt: 2, missed: '1,4' }))));
await no('a member logs for someone else', commit(asha, write('telemetry/e2', event(ravi, 'quiz_completed'))));
await no('a member fakes an admin action', commit(asha, write('telemetry/e3', event(asha, 'role_updated', { newRole: 'admin' }))));
await no('a member fakes an old date', commit(asha, write('telemetry/e4', event(asha, 'quiz_completed', { timestamp: new Date(0) }))));
await no('a member logs a quiz without a name', commit(asha, write('telemetry/e5', { event: 'quiz_completed', timestamp: NOW })));
await yes('an anonymous post is logged without an ID', commit(asha, write('telemetry/e6', { event: 'tribute_published', timestamp: NOW, title: 'TEST' })));
await no('a guest writes to the log', commit(guest, write('telemetry/e7', event(guest, 'motif_explored'))));
await no('a stranger writes to the log', commit(nobody, write('telemetry/e8', event(asha, 'motif_explored'))));
await no('a member lists the whole log', list(asha, 'telemetry'));
await yes('an admin logs an action', commit(curator, write('telemetry/e9', event(curator, 'role_updated', { targetExplorerId: 'ravi', newRole: 'admin' }))));
await no('an admin logs an action as someone else', commit(curator, write('telemetry/e10', event(main, 'role_updated'))));
await no('someone changes the log', commit(curator, write('telemetry/e1', { score: 5 }, { merge: true })));
await yes('a member finds their own events', list(asha, 'telemetry', ['actorId', 'asha']));
await no('a member deletes an admin’s event', commit(asha, remove('telemetry/e9')));
await yes('a member deletes their own event', commit(asha, remove('telemetry/e1')));

// ---------------------------------------------------------------- Ask AI
const chat = (p, s, extra = {}) => ({ sessionId: s, userId: p.uid, userQuery: 'TEST', botResponse: 'TEST', answeredBy: 'ai', timestamp: NOW, ...extra });
const session = (p, s) => write(`chatbot_sessions/${s}`, { sessionId: s, userId: p.uid, updatedAt: NOW }, { merge: true });
await yes('a member saves a chat', commit(asha, session(asha, 's1'), write('chatbot_sessions/s1/messages/m1', chat(asha, 's1'))));
await yes('a member goes on with it', commit(asha, session(asha, 's1'), write('chatbot_sessions/s1/messages/m2', chat(asha, 's1'))));
await no('a member writes into another chat', commit(ravi, write('chatbot_sessions/s1/messages/m3', chat(ravi, 's1'))));
await no('a member takes over another chat', commit(ravi, session(ravi, 's1')));
await no('a message without its chat', commit(asha, write('chatbot_sessions/s9/messages/m1', chat(asha, 's9'))));
await no('a member reads another chat', read(ravi, 'chatbot_sessions/s1/messages/m1'));
await no('a member lists all chats', list(ravi, 'messages', null, true));
await no('a guest saves a chat', commit(guest, session(guest, 's2'), write('chatbot_sessions/s2/messages/m1', chat(guest, 's2'))));
await yes('an admin lists all chats', list(curator, 'messages', null, true));
await yes('a member finds their own messages', list(asha, 'messages', ['userId', 'asha'], true));
await yes('a member deletes their own message', commit(asha, remove('chatbot_sessions/s1/messages/m1')));
await no('a member deletes another chat', commit(ravi, remove('chatbot_sessions/s1')));

// ---------------------------------------------------------------- totals, errors, questions
const dayKey = (offset = 0, platform = 'web') => `${new Date(Date.now() + offset * 864e5).toISOString().slice(0, 10)}_${platform}`;
const usage = (data, day = dayKey()) => write(`usage_daily/${day}`, { ...data, updatedAt: NOW }, { merge: true });
await yes('a visit is counted', commit(nobody, usage({ visits: plus(1), view_home: plus(1) })));
await yes('a second visit is counted', commit(nobody, usage({ visits: plus(1), view_warli: plus(2), guest_motifs: plus(3) })));
await yes('every total at once', commit(guest, usage(Object.fromEntries([
  'visits', 'view_home', 'view_warli', 'view_kalamkari', 'view_phad', 'view_gond', 'view_madhubani', 'view_lineage', 'view_perspectives',
  'view_rasayana', 'view_parallel', 'view_magazines', 'view_archives', 'view_share_artwork', 'view_share_story', 'guest_motifs',
  'guest_quizzes', 'guest_seals', 'guest_certificates', 'guest_mixes', 'guest_comparisons'].map((k) => [k, plus(1)])))));
await no('a total is made very large', commit(nobody, usage({ visits: plus(1000) })));
await no('a total is lowered', commit(nobody, usage({ visits: plus(-1) })));
await no('a total is overwritten', commit(nobody, write(`usage_daily/${dayKey()}`, { visits: 1, updatedAt: NOW })));
await no('an unknown total', commit(nobody, usage({ name: plus(1) })));
await no('a name inside the totals', commit(nobody, usage({ visits: 'TEST' })));
await no('a total for last year', commit(nobody, usage({ visits: plus(1) }, dayKey(-300))));
await no('a total under a free name', commit(nobody, usage({ visits: plus(1) }, 'anything')));
await no('a visitor reads the totals', read(nobody, `usage_daily/${dayKey()}`));
await no('a member reads the totals', list(asha, 'usage_daily'));
await yes('an admin reads the totals', list(curator, 'usage_daily'));

const quiz = (art, data) => write(`quiz_totals/${art}`, { ...data, updatedAt: NOW }, { merge: true });
await yes('a quiz is counted', commit(nobody, quiz('warli', { taken: plus(1), points: plus(4), miss_2: plus(1) })));
await yes('a second quiz is counted', commit(nobody, quiz('warli', { taken: plus(1), points: plus(0), miss_1: plus(1), miss_2: plus(1), miss_3: plus(1), miss_4: plus(1), miss_5: plus(1) })));
await no('a quiz with 6 points', commit(nobody, quiz('warli', { taken: plus(1), points: plus(6) })));
await no('a quiz for an unknown art', commit(nobody, quiz('other', { taken: plus(1) })));
await no('a visitor reads the quiz totals', list(nobody, 'quiz_totals'));

const problem = (extra = {}) => ({ area: 'artwork', code: 'permission-denied', platform: 'web', who: 'guest', createdAt: NOW, ...extra });
await yes('a failed save is reported', commit(nobody, write('app_errors/x1', problem())));
await no('a report with free text', commit(nobody, write('app_errors/x2', problem({ code: 'My name is TEST' }))));
await no('a report with an extra field', commit(nobody, write('app_errors/x3', problem({ email: 'a' }))));
await no('a visitor reads the reports', list(nobody, 'app_errors'));
await yes('an admin reads the reports', list(curator, 'app_errors'));
await yes('an admin clears a report', commit(curator, remove('app_errors/x1')));

const question = (extra = {}) => ({ question: 'TEST', reason: 'ai_unavailable', createdAt: NOW, ...extra });
await yes('an unanswered question is kept', commit(nobody, write('unanswered_questions/q1', question())));
await no('a question with an account ID', commit(asha, write('unanswered_questions/q2', question({ userId: 'asha' }))));
await no('a very long question', commit(nobody, write('unanswered_questions/q3', question({ question: 'x'.repeat(501) }))));
await no('a member reads the questions', list(asha, 'unanswered_questions'));
await yes('an admin reads the questions', list(curator, 'unanswered_questions'));

// ---------------------------------------------------------------- everything else, and leaving
await no('a stranger writes anywhere else', commit(nobody, write('anything/x', { a: 1 })));
await no('an admin writes anywhere else', commit(curator, write('anything/x', { a: 1 })));
await yes('a member deletes their own profile', commit(asha, remove('users/asha')));
await no('a member deletes another profile', commit(asha, remove('users/ravi')));
await yes('an admin deletes a member’s profile', commit(curator, remove('users/ravi')));

console.log(`${passed} checks passed, ${failures.length} failed`);
failures.forEach((f) => console.log(' -', f));
process.exitCode = failures.length ? 1 : 0;
