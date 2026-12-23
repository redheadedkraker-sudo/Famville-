import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "firebase/auth";
import { getDatabase, ref, get, set, push, remove, onValue, onChildAdded, onDisconnect, serverTimestamp } from "firebase/database";

const app = initializeApp({
  apiKey: "AIzaSyBxBUGUIEDT82acBtNtm3n49J67MH-IycY",
  authDomain: "famville-20b99.firebaseapp.com",
  databaseURL: "https://famville-20b99-default-rtdb.firebaseio.com",
  projectId: "famville-20b99",
  storageBucket: "famville-20b99.firebasestorage.app",
  messagingSenderId: "736303823060",
  appId: "1:736303823060:web:416b9748e8927dddd92341"
});
const auth = getAuth(app), db = getDatabase(app);
const $ = id => document.getElementById(id);
const WALLS = ["#e8604c", "#f2b134", "#4aa58c", "#7d8fe0", "#d987b0", "#9bbf5a"];
let stops = [], members = {}, live = {}, me = null, toastTimer;

function toast(t) {
  $("toast").textContent = t; $("toast").classList.add("on");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => $("toast").classList.remove("on"), 3500);
}
function check(id, state, text) {
  const li = $(id); li.dataset.state = state; li.querySelector("span").textContent = text;
}
function why(e) {
  const c = String(e && (e.code || e.message) || e);
  if (/invalid-credential|wrong-password|user-not-found|invalid-login/.test(c)) return "That email and password don't match. Check for typos and try again.";
  if (/invalid-email/.test(c)) return "That doesn't look like a full email address.";
  if (/too-many/.test(c)) return "Too many tries. Wait a few minutes, then try again.";
  if (/network/.test(c)) return "Can't reach the server. Check your internet, then try again.";
  if (/operation-not-allowed|configuration-not-found/.test(c)) return "Email/Password sign-in isn't turned on in Firebase yet.";
  if (/user-disabled/.test(c)) return "This login has been turned off in Firebase.";
  return "Something went wrong: " + c;
}
const within = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r({ code: "network-timeout" }), ms))]);
const denied = e => /permission.denied/i.test(String(e && (e.code || e.message)));

function drawStreet() {
  const box = $("street"); box.replaceChildren();
  Object.entries(members).forEach(([uid, name], i) => {
    const on = !!(live[uid] && live[uid].on), mine = uid === me;
    const b = document.createElement("button");
    b.className = "house" + (on ? " lit" : ""); b.style.setProperty("--wall", WALLS[i % WALLS.length]);
    b.innerHTML = `<svg viewBox="0 0 150 140" aria-hidden="true">
      <rect x="103" y="20" width="14" height="30" fill="#6b4a52"/>
      <rect x="22" y="58" width="106" height="78" fill="var(--wall)"/>
      <path d="M10 62 75 14l65 48z" fill="#4a3142"/>
      <circle cx="75" cy="44" r="8" class="win"/>
      <rect x="34" y="74" width="26" height="26" rx="3" class="win"/><path d="M47 74v26M34 87h26" stroke="#4a3142" stroke-width="3"/>
      <rect x="90" y="74" width="26" height="26" rx="3" class="win"/><path d="M103 74v26M90 87h26" stroke="#4a3142" stroke-width="3"/>
      <rect x="64" y="98" width="22" height="38" rx="3" fill="#4a3142"/><circle cx="81" cy="118" r="2.2" fill="#ffd98a"/></svg>`;
    const n = document.createElement("strong"); n.textContent = name;
    const s = document.createElement("small"); s.textContent = mine ? "That's you" : on ? "Home now. Tap to wave" : "Out. Tap to leave a wave";
    b.append(n, s); b.disabled = mine; if (!mine) b.onclick = () => wave(uid, name);
    box.append(b);
  });
}
async function wave(uid, name) {
  try { await within(set(push(ref(db, "mail/" + uid)), { from: me, type: "wave", at: serverTimestamp() }), 10000); toast("You waved at " + name + "!"); }
  catch (e) { toast(denied(e) ? "The server refused that wave. Check the rules." : why(e)); }
}
function stopAll() { stops.forEach(f => f()); stops = []; }

async function enter(user) {
  stopAll(); me = user.uid; live = {}; members = {};
  $("signin").hidden = true; $("town").hidden = false; $("street").replaceChildren();
  $("hello").textContent = "Knocking on the door…";
  check("c1", "ok", "Signed in"); for (const [c, t] of [["c2", "Checking the family list"], ["c3", "Checking that saving works"], ["c4", "Checking that houses are locked"]]) check(c, "wait", t);
  try { members = (await within(get(ref(db, "members")), 12000)).val() || {}; }
  catch (e) {
    $("hello").textContent = "Not in yet";
    check("c2", "bad", denied(e) ? "This login isn't on the family list, or the rules aren't published" : why(e));
    check("c3", "bad", "Skipped"); check("c4", "bad", "Skipped"); return;
  }
  if (me !== user.uid) return;
  check("c2", "ok", "On the family list as " + members[me]); $("hello").textContent = "Welcome home, " + members[me] + "!";
  drawStreet();
  const mine = ref(db, "town/live/" + me);
  stops.push(onValue(ref(db, ".info/connected"), async s => {
    if (s.val() !== true) return;
    try { await onDisconnect(mine).set({ on: false, at: serverTimestamp() }); await set(mine, { on: true, at: serverTimestamp() }); check("c3", "ok", "Saving works"); }
    catch (e) { check("c3", "bad", "Saving was refused. Check the rules"); }
  }));
  stops.push(onValue(ref(db, "town/live"), s => { live = s.val() || {}; drawStreet(); }, () => {}));
  stops.push(onChildAdded(ref(db, "mail/" + me), s => {
    const m = s.val() || {}; if (m.type !== "wave") return;
    toast((members[m.from] || "Someone") + " waved at you!"); remove(s.ref).catch(() => {});
  }, () => {}));
  const other = Object.keys(members).find(u => u !== me);
  if (!other) return check("c4", "ok", "No other houses to check yet");
  const probe = ref(db, "town/houses/" + other + "/_lockTest");
  try { await within(set(probe, true), 12000); await remove(probe).catch(() => {}); check("c4", "bad", "Other houses are NOT locked. Check the rules"); }
  catch (e) { denied(e) ? check("c4", "ok", "Nobody can change someone else's house") : check("c4", "bad", why(e)); }
}

$("form").onsubmit = async e => {
  e.preventDefault(); $("err").textContent = ""; $("go").disabled = true; $("go").textContent = "Signing in…";
  try { await within(signInWithEmailAndPassword(auth, $("email").value.trim(), $("pw").value), 20000); $("pw").value = ""; }
  catch (x) { $("err").textContent = why(x); }
  $("go").disabled = false; $("go").textContent = "Sign in";
};
$("out").onclick = async () => {
  if (me) await within(set(ref(db, "town/live/" + me), { on: false, at: serverTimestamp() }), 3000).catch(() => {});
  stopAll(); await signOut(auth);
};
onAuthStateChanged(auth, u => { if (u) enter(u); else { me = null; $("town").hidden = true; $("signin").hidden = false; } });
