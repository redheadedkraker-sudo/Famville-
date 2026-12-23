/* Two ways to store the game: Famville (Firebase), or practice mode kept in this browser only. Both offer the same few calls. */
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut, createUserWithEmailAndPassword, inMemoryPersistence, initializeAuth } from 'firebase/auth';
import { getDatabase, ref, get, set, update, push, remove, onValue, onDisconnect, serverTimestamp } from 'firebase/database';

/* players added inside the game sign in with a name instead of an email */
export const loginFor = e => e.includes('@') ? e.trim() : e.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') + '@famville.example';

export function famville() {
  const cfg = {
    apiKey: 'AIzaSyBxBUGUIEDT82acBtNtm3n49J67MH-IycY', authDomain: 'famville-20b99.firebaseapp.com',
    databaseURL: 'https://famville-20b99-default-rtdb.firebaseio.com', projectId: 'famville-20b99',
    storageBucket: 'famville-20b99.firebasestorage.app', messagingSenderId: '736303823060', appId: '1:736303823060:web:416b9748e8927dddd92341'
  }, app = initializeApp(cfg);
  const auth = getAuth(app), db = getDatabase(app); let offset = 0;
  onValue(ref(db, '.info/serverTimeOffset'), s => { offset = s.val() || 0; });
  return {
    live: true, uid: null, now: () => Date.now() + offset, stamp: serverTimestamp,
    onUser: cb => onAuthStateChanged(auth, u => cb(u && u.uid)),
    /* The new login is made on a side connection, so the person adding it stays signed in. Only the admin may add to the list. */
    addPlayer: async (name, pw) => { const a = initializeAuth(initializeApp(cfg, 'add' + Date.now()), { persistence: inMemoryPersistence }), u = await createUserWithEmailAndPassword(a, loginFor(name), pw); await set(ref(db, 'members/' + u.user.uid), name); await signOut(a); },
    signIn: (e, p) => signInWithEmailAndPassword(auth, loginFor(e), p), signOut: () => signOut(auth),
    get: p => get(ref(db, p)).then(s => s.val()),
    on: (p, cb, err) => onValue(ref(db, p), s => cb(s.val()), err || (() => {})),
    onLink: cb => onValue(ref(db, '.info/connected'), s => cb(s.val() === true)),
    set: (p, v) => set(ref(db, p), v), update: (p, v) => update(ref(db, p), v),
    push: (p, v) => { const r = push(ref(db, p)); return set(r, v).then(() => r.key); }, remove: p => remove(ref(db, p)),
    bye: (p, v) => onDisconnect(ref(db, p)).update(v)
  };
}

export function practice(uid) {
  const KEY = 'famlife-practice', subs = []; let mem = null;
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return mem || {}; } };
  const at = (o, p) => p.split('/').reduce((a, k) => (a == null ? null : a[k] ?? null), o);
  const put = (p, v) => { const o = load(), ks = p.split('/'), l = ks.pop(); let a = o; for (const k of ks) a = a[k] = a[k] || {}; if (v === null) delete a[l]; else a[l] = JSON.parse(JSON.stringify(v)); mem = o; try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} };
  const tell = () => { const o = load(); for (const s of subs) { const j = JSON.stringify(at(o, s.p)); if (j !== s.j) { s.j = j; s.cb(j ? JSON.parse(j) : null); } } };
  addEventListener('storage', e => { if (e.key === KEY) tell(); });
  const log = window.__writes = [];
  const w = (p, v) => { log.push([uid, p, v]); put(p, v); setTimeout(tell, 0); return Promise.resolve(); };
  if (!load().members) put('members', { you: 'Robin', pal: 'Pat', bud: 'Sam' });
  return {
    live: false, uid, now: () => Date.now(), stamp: () => Date.now(), onUser: cb => cb(uid), signIn: async () => {}, signOut: async () => location.reload(),
    addPlayer: async name => { await w('members/p' + Date.now(), name); },
    get: async p => at(load(), p), on: (p, cb) => { const s = { p, cb, j: undefined }; subs.push(s); setTimeout(tell, 0); return () => subs.splice(subs.indexOf(s), 1); },
    onLink: cb => cb(true), set: w, update: async (p, v) => { for (const k in v) w(p + '/' + k, v[k]); },
    push: async (p, v) => { const k = 'k' + Date.now() + Math.random().toString(36).slice(2, 6); w(p + '/' + k, v); return k; }, remove: p => w(p, null),
    bye: (p, v) => addEventListener('pagehide', () => { for (const k in v) put(p + '/' + k, v[k]); })
  };
}
