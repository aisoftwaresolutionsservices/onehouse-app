// One House · the screens. They only draw and react; every rule is checked again by the database.
// AHLIY IMAM SOFTWARE SOLUTIONS (A.I. Software Solutions)
// Safety rule for this file: text that people typed (names, messages, file names) is ALWAYS put on the
// screen as text (textContent), never as HTML, so a message cannot run code on another phone.
import * as OH from './onehouse-core.js?v=136';
import { HA as HA1, HA_PRE as HA1_PRE } from './i18n-ha.js?v=136';
import { HA2, HA2_PRE } from './i18n-ha-admin.js?v=136';
const HA = { ...HA2, ...HA1 }, HA_PRE = [...HA1_PRE, ...HA2_PRE];   // admin screens added 27 Dec 2026

// 27 Dec 2026 (Imam): English | Hausa for the app's own words, chosen on each phone (English first).
// What people type is never translated: message bodies and chat previews are put on the screen as they are.
const LANG = localStorage.getItem('onehouse-lang') === 'ha' ? 'ha' : 'en';
const HA_PRE_LONG = [...HA_PRE].sort((x, y) => y[0].length - x[0].length);
function tr(s) {
  if (LANG !== 'ha' || !s) return s;
  if (Object.hasOwn(HA, s)) return HA[s];
  for (const [en, ha] of HA_PRE_LONG) if (s.length > en.length && s.startsWith(en)) return ha + s.slice(en.length);
  return s;
}
const raw = s => document.createTextNode(s == null ? '' : String(s));   // text that must stay exactly as typed
function setLang(l) { localStorage.setItem('onehouse-lang', l); location.reload(); }
if (LANG === 'ha') document.documentElement.lang = 'ha';

// ---------- small helpers ----------
const $ = sel => document.querySelector(sel);
function h(tag, attrs = {}, ...kids) {                       // build an element safely
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : (k === 'placeholder' || k === 'aria-label' || k === 'title') ? tr(String(v)) : v);
  }
  put(e, kids);
  return e;
}
// Line icons like WhatsApp's (Material icon shapes, drawn by the app; no emoji in the chat bars). 18 Dec 2026.
const ICONS = {
  back: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
  call: 'M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1C10.61 21 3 13.39 3 4c0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z',
  video: 'M17 10.5V7c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1v10c0 .55.45 1 1 1h12c.55 0 1-.45 1-1v-3.5l4 4v-11l-4 4z',
  mic: 'M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z',
  send: 'M2.01 21 23 12 2.01 3 2 10l15 2-15 2z',
  clip: 'M16.5 6v11.5c0 2.21-1.79 4-4 4s-4-1.79-4-4V5c0-1.38 1.12-2.5 2.5-2.5s2.5 1.12 2.5 2.5v10.5c0 .55-.45 1-1 1s-1-.45-1-1V6H10v9.5c0 1.38 1.12 2.5 2.5 2.5s2.5-1.12 2.5-2.5V5c0-2.21-1.79-4-4-4S7 2.79 7 5v12.5c0 3.04 2.46 5.5 5.5 5.5s5.5-2.46 5.5-5.5V6h-1.5z',
  smile: 'M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z',
  keyboard: 'M20 5H4c-1.1 0-1.99.9-1.99 2L2 17c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm-9 3h2v2h-2V8zm0 3h2v2h-2v-2zM8 8h2v2H8V8zm0 3h2v2H8v-2zm-1 2H5v-2h2v2zm0-3H5V8h2v2zm9 7H8v-2h8v2zm0-4h-2v-2h2v2zm0-3h-2V8h2v2zm3 3h-2v-2h2v2zm0-3h-2V8h2v2z',
  search: 'M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
  play: 'M8 5v14l11-7z',
  pause: 'M6 19h4V5H6v14zm8-14v14h4V5h-4z'
};
function icon(name) {                                           // <svg> with one fixed path from ICONS above
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg'); svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('class', 'ic');
  const path = document.createElementNS(ns, 'path'); path.setAttribute('d', ICONS[name]); path.setAttribute('fill', 'currentColor');
  svg.append(path); return svg;
}
function put(e, kids, replace = false) {                     // add children, skipping empty ones
  const keep = e.classList?.contains('body');                     // a message body stays as it was typed
  const list = kids.flat(Infinity).filter(k => k != null && k !== false).map(k => k instanceof Node ? k : document.createTextNode(keep ? String(k) : tr(String(k))));
  if (replace) e.replaceChildren(...list); else e.append(...list);
}
const ROLE = { owner: 'Principal', admin: 'Admin', bursar: 'Bursar', teacher: 'Teacher', parent: 'Parent', member: 'Member' };
const initials = n => {                                           // letters only: "Principal (test)" -> "PT", never "P("
  const w = String(n || '').split(/\s+/).map(x => x.replace(/[^\p{L}\p{N}]/gu, '')).filter(Boolean);
  return w.slice(0, 2).map(x => [...x][0].toUpperCase()).join('') || '?';
};
// A person's round picture, like WhatsApp: their initials at once, then their profile photo once it loads
// (18 Dec 2026, Imam: photos must show on the other phone too). The photo link is private and lasts 1 hour.
function avatar(p, name, opts = {}) {
  const el = h('span', { class: 'av' + (opts.big ? ' big' : ''), style: opts.bg ? 'background:' + opts.bg : null }, initials(name || p?.display_name));
  if (p?.photo_path) OH.photoLink(p.photo_path).then(url => {
    if (!url) return;
    const img = h('img', { class: 'avimg', src: url, alt: '' });
    img.onload = () => { el.replaceChildren(img); el.classList.add('hasimg'); };
  }).catch(() => {});
  return el;
}
const timeOf = iso => new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const dayOf = iso => new Date(iso).toLocaleDateString([], { day: 'numeric', month: 'short' });
// The day label between messages, like WhatsApp: Today, Yesterday, the weekday this week, else the full date.
function dayChip(iso) {
  const d = new Date(iso), t = new Date(); t.setHours(0, 0, 0, 0);
  const days = Math.round((t - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5);
  return days === 0 ? 'Today' : days === 1 ? 'Yesterday' : days < 7 ? d.toLocaleDateString([], { weekday: 'long' })
       : d.toLocaleDateString([], { day: 'numeric', month: 'long', year: 'numeric' });
}
function withDays(msgs) {                                          // messages with a day chip wherever the day changes
  const out = []; let last = '', prev = null;
  for (const m of msgs) {
    const key = new Date(m.created_at).toDateString();
    const newDay = key !== last;
    if (newDay) { out.push(h('div', { class: 'daychip' }, h('span', {}, dayChip(m.created_at)))); last = key; }
    m.first = newDay || prev?.sender_id !== m.sender_id;          // first of a run from one person, like WhatsApp
    out.push(drawMessage(m)); prev = m;
  }
  return out;
}
const sizeText = b => b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
const safeHttps = u => { try { const x = new URL(u); return x.protocol === 'https:' ? x.href : null; } catch { return null; } };

function toast(text, bad = false, o = {}) {                     // o.ms: how long; o.top: show near the top (calls)
  document.querySelectorAll('.toast.top').forEach(x => x.remove());
  const t = h('div', { class: 'toast' + (bad ? ' bad' : '') + (o.top ? ' top' : ''), role: 'status' }, text);
  document.body.append(t);
  setTimeout(() => t.classList.add('fade'), (o.ms || 4200) - 400); setTimeout(() => t.remove(), o.ms || 4200);
}
function ask(question, yes = 'Yes', danger = false) {        // "are you sure" box; resolves true or false
  return new Promise(resolve => {
    const close = v => { box.remove(); resolve(v); };
    const box = h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true' },
      h('div', { class: 'sheet' }, h('p', {}, question),
        h('div', { class: 'acts' },
          h('button', { class: 'btn ghost', onclick: () => close(false) }, 'Cancel'),
          h('button', { class: 'btn' + (danger ? ' danger' : ''), onclick: () => close(true) }, yes))));
    document.body.append(box); box.querySelector('.btn:last-child').focus();
  });
}
async function busy(btn, job) {                                // disable a button while it works, show errors
  if (btn) { btn.disabled = true; btn.classList.add('busy'); }
  try { return await job(); } catch (e) { toast(e.message, true); } finally { if (btn) { btn.disabled = false; btn.classList.remove('busy'); } }
}

// ---------- state ----------
const S = { houses: [], house: null, me: null, members: new Map(), chats: [], unread: {}, tab: 'chats', ticks: {}, tickTimer: 0, listTicks: {},
            chat: null, msgs: [], unlisten: null, recorder: null,
            online: new Set(), here: new Set(), typers: new Map(), staffLive: null, live: null, chatPeople: [], subBase: '',
            ringLive: null, call: null, incoming: null };
const isAdmin = () => OH.isAdminRole(S.me?.role);
// 26 Dec 2026 (Imam): class teachers (class masters) register the pupils of their own class
const myClassNames = () => (S.chats || []).filter(c => c.class_name && c.class_master && c.class_master === S.me?.user_id).map(c => c.class_name);
const isClassTeacher = () => !isParent() && myClassNames().length > 0;
const isParent = () => S.me?.role === 'parent';
// Class groups (18 Dec 2026, Imam): the class master runs the class group; school admins run every group.
const isGroupAdmin = c => !!c && c.kind === 'group' && (isAdmin() || (!!c.class_name && c.class_master === S.me?.user_id && !isParent())
  || (!!c.everyone && !!S.me && (c.pta_chair === S.me.user_id || c.pta_secretary === S.me.user_id)));   // PTA chairman and secretary run the PTA forum
const person = id => S.members.get(id) || S.groupPeople?.get(id);   // names inside an open group too
// How a person is shown: names only. Staff also see which child a parent belongs to.
const labelFor = p => p.role === 'parent' && S.kids?.get(p.user_id) ? 'Parent of ' + S.kids.get(p.user_id) : (ROLE[p.role] || p.role) + (p.title ? ' · ' + p.title : '') + (p.staff_id ? ' · Staff ID ' + p.staff_id : '');
const chatName = c => c.kind === 'direct' ? (c.name.split(' and ').find(n => n !== S.me?.display_name) || c.name) : c.name;
const root = () => $('#app');
function show(...nodes) {
  const r = root(); put(r, nodes, true); r.scrollTop = 0;
  // A page opened without go() (Members list, forms, sheets) that has a ‹ arrow is one more back step (22 Dec 2026, Imam)
  if (!inGo && S.me && !r.classList.contains('chatmode')) SUB = r.querySelector('header.ab .back') ? 1 : 0;
  setTimeout(syncBack, 0);
}
let inGo = false, SUB = 0;
const spinner = (cls = '') => h('span', { class: 'spinner ' + cls, 'aria-hidden': 'true' });

// ---------- online dots and typing ----------
const isOnline = uid => uid !== S.me?.user_id && (S.online.has(uid) || S.here.has(uid));
function dotFor(uid) { return h('span', { class: 'dot' + (isOnline(uid) ? ' on' : ''), 'data-uid': uid, 'aria-hidden': 'true' }); }
function refreshOnline() {                                     // called whenever presence changes
  for (const d of document.querySelectorAll('.dot[data-uid]')) d.classList.toggle('on', isOnline(d.dataset.uid));
  chatHeader();
}
function chatHeader() {                                        // the line under the chat name
  const sub = document.querySelector('.ab .s'); if (!S.chat || !sub) return;
  const typers = [...S.typers.keys()];
  sub.classList.toggle('live', !!typers.length);
  if (typers.length) {
    if (S.chat.kind === 'direct') sub.textContent = 'typing…';
    else sub.textContent = (person(typers[0])?.display_name?.split(' ')[0] || 'Someone') + (typers.length > 1 ? ' and others are' : ' is') + ' typing…';
    return;
  }
  const others = S.chatPeople.filter(u => u !== S.me.user_id);
  if (S.chat.kind === 'direct') { sub.textContent = others.some(isOnline) ? 'online' : S.subBase; sub.classList.toggle('live', others.some(isOnline)); return; }
  const n = others.filter(isOnline).length;
  sub.textContent = S.subBase + (n ? ' · ' + n + ' online' : '');
}
function typingBubble() {                                      // three moving dots at the bottom of the chat
  const box = document.querySelector('.typing-row'); if (!box) return;
  const typers = [...S.typers.keys()];
  if (!typers.length) return box.replaceChildren();
  const name = S.chat?.kind === 'direct' ? null : (person(typers[0])?.display_name || 'Someone');
  box.replaceChildren(h('div', { class: 'msg typing', 'aria-label': (name || 'They') + ' typing' },
    name && h('div', { class: 'who' }, name), h('span', { class: 'dots' }, h('i'), h('i'), h('i'))));
  const m = $('.bd'); if (m && m.scrollHeight - m.scrollTop - m.clientHeight < 160) m.scrollTop = m.scrollHeight;
}
function someoneTyping(uid) {
  clearTimeout(S.typers.get(uid));
  S.typers.set(uid, setTimeout(() => { S.typers.delete(uid); typingBubble(); chatHeader(); }, 4000));
  typingBubble(); chatHeader();
}
function stopTyping(uid) { if (S.typers.has(uid)) { clearTimeout(S.typers.get(uid)); S.typers.delete(uid); typingBubble(); chatHeader(); } }

// ---------- App lock: PIN or fingerprint, like WhatsApp (18 Dec 2026) ----------
// Each person can switch it on in Settings. It lives only on this phone (localStorage), so it protects
// One House from someone who picks up an unlocked phone. The PIN itself is never kept: only a salted
// PBKDF2 fingerprint of it. Fingerprint or face unlock uses the phone's own sensor through WebAuthn;
// One House never sees the fingerprint. Forgot PIN = sign out and sign in again with Google.
const LOCK_KEY = 'onehouse-lock', TE = new TextEncoder();
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const unb64 = t => Uint8Array.from(atob(t), ch => ch.charCodeAt(0));
const LOCK_AFTER = [[0, 'Immediately'], [60000, 'After 1 minute'], [1800000, 'After 30 minutes']];
function lockRead() { try { return JSON.parse(localStorage.getItem(LOCK_KEY) || 'null'); } catch { return null; } }
function lockSave(L) { localStorage.setItem(LOCK_KEY, JSON.stringify(L)); }
function lockClear() { localStorage.removeItem(LOCK_KEY); hideLock(); }
function lockFor(uid) {                                          // the lock belongs to the person who set it
  const L = lockRead(); if (!L) return null;
  if (L.uid !== uid) { localStorage.removeItem(LOCK_KEY); return null; }
  return L;
}
async function pinHash(pin, salt, iter) {
  const key = await crypto.subtle.importKey('raw', TE.encode(pin), 'PBKDF2', false, ['deriveBits']);
  return b64(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: unb64(salt), iterations: iter }, key, 256));
}
async function pinMatches(L, pin) { return (await pinHash(pin, L.salt, L.iter)) === L.hash; }
async function bioAvailable() {
  try { return !!window.PublicKeyCredential && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable(); } catch { return false; }
}
async function bioRegister() {                                   // asks the phone for fingerprint or face, returns the key id
  const cred = await navigator.credentials.create({ publicKey: {
    challenge: crypto.getRandomValues(new Uint8Array(32)),
    rp: { name: 'One House' },
    user: { id: crypto.getRandomValues(new Uint8Array(16)), name: 'One House lock', displayName: S.me?.display_name || 'One House' },
    pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
    authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' },
    timeout: 60000, attestation: 'none' } });
  return b64(cred.rawId);
}
async function bioCheck(L) {                                     // true only when the phone confirmed the owner's finger or face
  try {
    const r = await navigator.credentials.get({ publicKey: {
      challenge: crypto.getRandomValues(new Uint8Array(32)),
      allowCredentials: [{ type: 'public-key', id: unb64(L.bio) }],
      userVerification: 'required', timeout: 60000 } });
    return !!r && b64(r.rawId) === L.bio;
  } catch { return false; }
}
function pinPrompt(title, note) {                                // a small box that asks for 4 to 6 numbers
  return new Promise(resolve => {
    const input = h('input', { type: 'password', inputmode: 'numeric', autocomplete: 'off', maxlength: '6', class: 'pinin', 'aria-label': 'PIN' });
    const err = h('p', { class: 'note bad', 'aria-live': 'polite' });
    const close = v => { box.remove(); resolve(v); };
    const ok = () => { const v = input.value.trim(); if (!/^\d{4,6}$/.test(v)) { err.textContent = 'Use 4 to 6 numbers.'; return; } close(v); };
    input.addEventListener('keydown', e => { if (e.key === 'Enter') ok(); });
    const box = h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true' },
      h('div', { class: 'sheet' }, h('h3', {}, title), note && h('p', { class: 'note' }, note), input, err,
        h('div', { class: 'acts' }, h('button', { class: 'btn ghost', onclick: () => close(null) }, 'Cancel'), h('button', { class: 'btn', onclick: ok }, 'OK'))));
    document.body.append(box); input.focus();
  });
}
async function proveOwner(L) {                                   // before turning the lock off or changing the PIN
  if (L.bio && await bioCheck(L)) return true;
  const pin = await pinPrompt('Type your PIN'); if (!pin) return false;
  if (await pinMatches(L, pin)) return true;
  toast('Wrong PIN.', true); return false;
}
async function setNewPin(old) {
  const pin = await pinPrompt(old ? 'Choose a new PIN' : 'Choose a PIN', '4 to 6 numbers. Do not use your birthday or 1234.');
  if (!pin) return null;
  if (/^(\d)\1+$/.test(pin) || '0123456789'.includes(pin) || '9876543210'.includes(pin)) { toast('That PIN is too easy to guess. Choose another.', true); return null; }
  const again = await pinPrompt('Type the same PIN again');
  if (again !== pin) { if (again) toast('The two PINs were different. Nothing changed.', true); return null; }
  const salt = b64(crypto.getRandomValues(new Uint8Array(16))), iter = 150000;
  return { ...(old || { uid: S.me.user_id, after: 60000, bio: null }), salt, iter, hash: await pinHash(pin, salt, iter), len: pin.length, fails: 0, waitUntil: 0 };
}

let lockBox = null, hiddenAt = 0, awayOk = 0;
function awayOnPurpose() { awayOk = Date.now() + 180000; }      // picking a file or opening the school app is not "leaving"
function hideLock() { lockBox?.remove(); lockBox = null; }
function showLock() {
  const L = lockRead(); if (!L || lockBox) return;
  document.activeElement?.blur?.();
  const input = h('input', { type: 'password', inputmode: 'numeric', autocomplete: 'off', maxlength: String(L.len || 6), class: 'pinin', 'aria-label': 'PIN' });
  const msg = h('p', { class: 'note', 'aria-live': 'polite' }, 'Type your PIN' + (L.bio ? ' or use your fingerprint.' : '.'));
  const unlock = () => { const x = lockRead(); if (x) { x.fails = 0; x.waitUntil = 0; lockSave(x); } hideLock(); };
  const tryPin = async () => {
    const x = lockRead(); if (!x) return hideLock();
    if (Date.now() < (x.waitUntil || 0)) { msg.textContent = 'Too many wrong tries. Wait ' + Math.ceil((x.waitUntil - Date.now()) / 1000) + ' seconds.'; input.value = ''; return; }
    if (await pinMatches(x, input.value)) return unlock();
    x.fails = (x.fails || 0) + 1;
    if (x.fails >= 5) x.waitUntil = Date.now() + Math.min(30000 * 2 ** (x.fails - 5), 600000);
    lockSave(x); input.value = '';
    lockBox?.querySelector('.lockcard')?.classList.remove('shake'); void lockBox?.offsetWidth; lockBox?.querySelector('.lockcard')?.classList.add('shake');
    msg.textContent = x.fails >= 5 ? 'Wrong PIN. Wait ' + Math.ceil((x.waitUntil - Date.now()) / 1000) + ' seconds before trying again.' : 'Wrong PIN. Try again.';
  };
  input.addEventListener('input', () => { input.value = input.value.replace(/\D/g, ''); if (input.value.length === (L.len || 6)) tryPin(); });
  input.addEventListener('keydown', e => { if (e.key === 'Enter') tryPin(); });
  const bioBtn = L.bio ? h('button', { class: 'btn', onclick: async () => { if (await bioCheck(lockRead())) unlock(); } }, '👆 Use fingerprint or face') : null;
  const forgot = h('button', { class: 'link', onclick: async () => {
    if (!await ask('Forgot your PIN? One House will sign you out on this phone. Sign in again with your Google account, then set a new PIN in Settings. Your messages stay safe.', 'Sign out', true)) return;
    lockClear(); await signOutHere();
  } }, 'Forgot PIN?');
  lockBox = h('div', { id: 'oh-lock', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'One House is locked' },
    h('div', { class: 'lockcard' }, logoBig(), h('h2', {}, '🔒 One House is locked'), msg, input, bioBtn, forgot));
  document.body.append(lockBox);
  if (L.bio && !document.hidden) setTimeout(() => bioBtn?.click(), 350); else setTimeout(() => input.focus(), 100);
}
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && S.me && S.house) OH.markDelivered();   // back on screen: senders get their second tick
  const L = S.me && lockFor(S.me.user_id); if (!L) return;
  if (document.hidden) {
    hiddenAt = Date.now();
    if (L.after === 0 && Date.now() > awayOk && !S.call) showLock();   // also hides the chat in the recent-apps view
  } else {
    const purposely = Date.now() < awayOk; awayOk = 0;
    if (!purposely && !S.call && hiddenAt && Date.now() - hiddenAt >= L.after) showLock();
    hiddenAt = 0;
  }
});
async function signOutHere() {                                   // used by Sign out and by Forgot PIN
  S.staffLive?.stop(); S.staffLive = null; S.call?.hangUp(); S.ringLive?.stop(); S.ringLive = null;
  lockClear();
  await OH.signOut().catch(() => {}); entering = null; localStorage.removeItem('onehouse-house'); show(screenSignIn());
}
function ringSetting() {                                         // ringtone for calls: on by default (20 Dec 2026, Imam)
  const box = h('label', { class: 'card tickrow' });
  const tick = h('input', { type: 'checkbox' }); tick.checked = ringOn();
  tick.onchange = () => { localStorage.setItem('oh-ring', tick.checked ? 'on' : 'off'); toast(tick.checked ? 'Ringtone on for calls' : 'Ringtone off: calls only vibrate'); };
  box.append(tick, ' Ringtone for calls (when One House is open)');
  return box;
}
function lockBoxSettings() {                                     // the "App lock" card in Settings
  const card = h('div', { class: 'card lockset' });
  const draw = async () => {
    const L = lockFor(S.me.user_id), bioOk = await bioAvailable();
    if (!L) return put(card, [h('strong', {}, '🔒 App lock is off'),
      h('p', { class: 'note' }, 'Ask for a PIN' + (bioOk ? ' or your fingerprint' : '') + ' when One House opens. It works on this phone only.'),
      h('button', { class: 'btn', onclick: () => busy(null, async () => {
        const N = await setNewPin(null); if (!N) return;
        lockSave(N);
        if (bioOk && await ask('Also unlock with your fingerprint or face on this phone?', 'Yes')) {
          try { N.bio = await bioRegister(); lockSave(N); } catch { toast('Fingerprint was not set. The PIN works.', true); }
        }
        toast('App lock is on. It locks after 1 minute away; you can change that below.'); draw();
      }) }, 'Turn on app lock')], true);
    const sel = h('select', { 'aria-label': 'Lock after', onchange: () => { const x = lockRead(); x.after = Number(sel.value); lockSave(x); toast('Saved'); } },
      LOCK_AFTER.map(([ms, t]) => h('option', { value: String(ms), selected: ms === L.after }, t)));
    put(card, [h('strong', {}, '🔒 App lock is on'),
      h('label', { class: 'row' }, h('span', { class: 'grow' }, 'Lock'), sel),
      bioOk ? h('button', { class: 'btn ghost wide', onclick: () => busy(null, async () => {
        const x = lockRead();
        if (x.bio) { if (!await proveOwner(x)) return; x.bio = null; lockSave(x); toast('Fingerprint unlock is off. The PIN still works.'); }
        else { if (!await proveOwner(x)) return; try { x.bio = await bioRegister(); lockSave(x); toast('Fingerprint unlock is on.'); } catch { toast('Fingerprint was not set.', true); } }
        draw();
      }) }, L.bio ? 'Stop using fingerprint' : 'Use fingerprint or face too') : null,
      h('button', { class: 'btn ghost wide', onclick: () => busy(null, async () => {
        const x = lockRead(); if (!await proveOwner(x)) return;
        const N = await setNewPin(x); if (!N) return; lockSave(N); toast('PIN changed.'); draw();
      }) }, 'Change PIN'),
      h('button', { class: 'btn ghost wide danger', onclick: () => busy(null, async () => {
        const x = lockRead(); if (!await proveOwner(x)) return;
        lockClear(); toast('App lock is off.'); draw();
      }) }, 'Turn off app lock')], true);
  };
  draw();
  return card;
}

// ---------- phone back button (18 Dec 2026; rebuilt 20 Dec 2026, Imam) ----------
// Back closes what is open first (menu, question box, photo, video, emoji, search), then goes back one page
// (chat -> Chats, Member -> Members -> Chats). Only on the Chats home page does back close One House.
// How: the app keeps one browser history step for every page or box you opened. Chrome on phones ignores
// history steps that a page adds without a tap, so steps are only ever added straight after one of your taps
// (sync after each tap); extra steps are taken away quietly. NAV is the list of pages above Chats.
let NAV = [], G = 0, popping = 0;
function navTo(tab) {                                              // called by go(): keep NAV in step with the page
  if (tab === 'chats') NAV = [];
  else if (NAV.includes(tab)) NAV = NAV.slice(0, NAV.indexOf(tab) + 1);
  else if (tab === 'videos' || tab === 'calls') NAV = [tab];
  else NAV.push(tab);
}
function openBoxes() {
  let n = document.querySelectorAll('.modal').length;
  for (const sel of ['#cardsheet', '.viewer', '.menu-cover', '.vplayer', 'header.ab input.find']) if (document.querySelector(sel)) n++;
  if (S.closeEmoji) n++;
  return n;
}
function syncBack() {
  if (popping) return;
  // 22 Dec 2026 (Imam): away from Chats, keep 2 spare steps. Some pages open inside others (group info inside a chat,
  // a card screen inside Join cards) or load slowly after the tap; without spares the phone's back closed One House there.
  // On Chats the spares are taken away, so back closes One House only from the Chats home page.
  const depth = S.me && S.house ? NAV.length + SUB : 0;
  const want = Math.min((depth ? depth + 2 : 0) + openBoxes(), 12);
  const tapped = navigator.userActivation ? navigator.userActivation.isActive : true;
  if (G < want && tapped) { try { while (G < want) { history.pushState({ onehouse: G + 1 }, '', location.href); G++; } } catch {} }
  else if (G > want) { popping = G - want; G = want; history.go(-popping); }
}
function onPhoneBack() {
  if (popping) { popping = 0; return; }                          // our own quiet clean-up, not the phone's back
  G = Math.max(0, G - 1);
  if (lockBox || document.querySelector('.callscr')) {             // lock screen or a call: back does nothing
    try { history.pushState({ onehouse: G + 1 }, '', location.href); G++; } catch {}
    return;
  }
  const viewer = document.querySelector('.viewer');
  if (document.getElementById('cardsheet')) document.getElementById('cardsheet').remove();   // join cards sheet closes
  else if (viewer) viewer.click();                                      // photo viewer closes
  else if (document.querySelector('.vplayer .back')) document.querySelector('.vplayer .back').click();   // video closes
  else if (document.querySelector('.menu-cover')) document.querySelector('.menu-cover').click();          // ⋮ menu closes
  else if (document.querySelector('.modal')) {                     // a question box: same as Cancel
    const modal = [...document.querySelectorAll('.modal')].pop();
    const cancel = modal.querySelector('.btn.ghost') || modal.querySelector('.btn');
    cancel ? cancel.click() : modal.remove();
  }
  else if (S.closeEmoji) S.closeEmoji();                           // emoji panel closes
  else if (document.querySelector('header.ab .back')) document.querySelector('header.ab .back').click();  // same as the ‹ arrow
  else if (S.house && S.me && S.tab && S.tab !== 'chats') go('chats');
  setTimeout(syncBack, 700);
}
addEventListener('popstate', onPhoneBack);
// An alert tapped while One House is already open only changes the link's #part: follow it here too.
addEventListener('hashchange', () => {
  if (!S.me || !S.house) return;
  const m = location.hash.match(/^#c=([0-9a-f-]{36})$/i), open = location.hash === '#open=members';
  if (!m && !open) return;
  history.replaceState(null, '', location.pathname);
  if (open && isAdmin()) go('members');
  else if (m && S.chats.some(c => c.id === m[1])) openChat(S.chats.find(c => c.id === m[1]));
});
for (const ev of ['click', 'pointerup', 'keydown']) addEventListener(ev, () => { for (const ms of [0, 300, 800, 1500, 2500, 3500, 4600]) setTimeout(syncBack, ms); }, true);   // a tap allows history steps for about 5 seconds

const CARDS_ONLY = true;                                       // 22 Dec 2026 (Imam): join by DSN + PIN card only; set false to bring back join links and add by Gmail
// ---------- install One House on the phone (18 Dec 2026, Imam) ----------
// Android Chrome: the browser hands us an install offer (beforeinstallprompt); our button shows it.
// iPhone: Safari has no install offer, so the button shows the two steps (Share, then Add to Home Screen).
// Once One House is open from the home screen (standalone), the button hides itself.
let installOffer = window.__ohInstall || null;                    // caught early by splash.js (20 Dec 2026 fix)
let onPhoneAlready = false;                                       // One House is installed, but this is a Chrome tab
try { navigator.getInstalledRelatedApps?.().then(list => { if (list?.length) { onPhoneAlready = true; refreshInstall(); } }).catch(() => {}); } catch {}
const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const onIphone = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const onAndroid = () => /Android/.test(navigator.userAgent);
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installOffer = e; refreshInstall(); });
addEventListener('appinstalled', () => { installOffer = null; refreshInstall(); toast('One House is now on your home screen.'); });
function refreshInstall() { document.querySelectorAll('.install-slot').forEach(fillInstall); }
function installButton() { const slot = h('div', { class: 'install-slot' }); fillInstall(slot); return slot; }
function fillInstall(slot) {                                     // 22 Dec 2026 (Imam): the button always shows until
  slot.replaceChildren();                                         // One House is opened as the installed app itself
  if (installed()) return;
  slot.append(h('button', { class: 'btn install wide', onclick: installFromMenu }, '⬇️ Install One House app'));
}
// Install help for phones where the browser gives no install offer (20 Dec 2026, Imam): the link opened inside
// WhatsApp or another app, an iPhone, or a browser other than Chrome. Short steps for that phone.
const inAppBrowser = () => /WhatsApp|FBAN|FBAV|FB_IAB|Instagram|Snapchat|Line\/|MicroMessenger|; wv\)/i.test(navigator.userAgent);
function installHelp() {
  if (onIphone()) return iphoneSteps();
  const ua = navigator.userAgent, samsung = /SamsungBrowser/.test(ua);
  const chrome = /Chrome\//.test(ua) && !/EdgA|OPR|Opera|SamsungBrowser|UCBrowser|YaBrowser|MiuiBrowser|HeyTap|; wv\)/.test(ua);
  const steps = inAppBrowser()
    ? [['This link opened inside another app (like WhatsApp). Tap ', h('b', {}, '⋮'), ' at the top right.'],
       ['Tap ', h('b', {}, 'Open in Chrome'), ' (or "Open in browser").'],
       ['In Chrome, tap ', h('b', {}, '⋮'), ', then ', h('b', {}, 'Install app'), ' or ', h('b', {}, 'Add to Home screen'), '.']]
    : samsung
    ? [['Tap the menu ', h('b', {}, '≡'), ' at the bottom right.'], ['Tap ', h('b', {}, 'Add page to'), ', then ', h('b', {}, 'Home screen'), '.'],
       ['Or open this link in ', h('b', {}, 'Chrome'), ' and tap ', h('b', {}, 'Install app'), '.']]
    : chrome
    ? [['Tap ', h('b', {}, '⋮'), ' at the top right of Chrome.'], ['Tap ', h('b', {}, 'Install app'), ' or ', h('b', {}, 'Add to Home screen'), '.'],
       ['Tap ', h('b', {}, 'Install'), '. Then open One House from its icon.'],
       ['If Chrome shows ', h('b', {}, 'Open app'), ' instead, One House is already installed. Look for its icon on your home screen.']]
    : [['Copy this link and open it in ', h('b', {}, 'Chrome'), '.'], ['In Chrome, tap ', h('b', {}, '⋮'), ' at the top right.'],
       ['Tap ', h('b', {}, 'Install app'), ' or ', h('b', {}, 'Add to Home screen'), '.']];
  const close = () => box.remove();
  const box = h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', onclick: e => { if (e.target === box) close(); } },
    h('div', { class: 'sheet' },
      h('h3', {}, 'Put One House on your home screen'),
      h('ol', { class: 'steps' }, steps.map(parts => h('li', {}, ...parts))),
      h('div', { class: 'acts' },
        inAppBrowser() || !chrome ? h('button', { class: 'btn ghost', onclick: async () => {
          try { await navigator.clipboard.writeText(location.origin + location.pathname); toast('Link copied. Open Chrome and paste it.'); } catch { toast(location.origin + location.pathname); }
        } }, 'Copy link') : null,
        h('button', { class: 'btn', onclick: close }, 'OK')),
      onAndroid() ? h('p', { class: 'apk-line' }, 'Or get the One House Android app: ',
        h('a', { href: './OneHouse.apk', download: 'OneHouse.apk', type: 'application/vnd.android.package-archive' }, '⬇️ Download Android app')) : null));
  document.body.append(box); box.querySelector('.acts .btn:last-child').focus();
}
// "Install app" in the ⋮ menu (20 Dec 2026, Imam): always there for every member.
// Chrome's real install box when the browser offers one; "already installed" when it is; otherwise the steps.
function installFromMenu() {
  installOffer = installOffer || window.__ohInstall || null;
  if (installed()) return infoBox('One House is already installed', 'You are using the installed One House app now. Its icon is on your home screen.');
  if (installOffer) return installNow();
  if (onPhoneAlready) return infoBox('One House is already on this phone', 'Open it from the One House icon on your home screen. You can close this browser tab.');
  installHelp();
}
function infoBox(title, text) {
  const close = () => box.remove();
  const box = h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', onclick: e => { if (e.target === box) close(); } },
    h('div', { class: 'sheet' }, h('h3', {}, title), h('p', {}, text),
      h('div', { class: 'acts' }, h('button', { class: 'btn', onclick: close }, 'OK'))));
  document.body.append(box); box.querySelector('.btn').focus();
}
function iphoneSteps() {
  const inSafari = /Safari/.test(navigator.userAgent) && !/CriOS|FxiOS|EdgiOS|GSA/.test(navigator.userAgent);
  const close = () => box.remove();
  const box = h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', onclick: e => { if (e.target === box) close(); } },
    h('div', { class: 'sheet' },
      h('h3', {}, 'Add One House to your home screen'),
      inSafari ? null : h('p', { class: 'banner b-warn' }, 'This opened inside another app, like WhatsApp. First tap the ⋯ or Share button there, then "Open in Safari".'),
      h('ol', { class: 'steps' },
        h('li', {}, 'Tap the Share button ', h('b', {}, '⬆️'), ' at the bottom of Safari (on iPad, at the top).'),
        h('li', {}, 'Scroll down and tap ', h('b', {}, 'Add to Home Screen'), '.'),
        h('li', {}, 'Tap ', h('b', {}, 'Add'), '. Then open One House from its icon.')),
      h('div', { class: 'acts' }, h('button', { class: 'btn', onclick: close }, 'OK'))));
  document.body.append(box); box.querySelector('.btn').focus();
}

// ---------- start ----------
async function boot() {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
  addEventListener('online', async () => { const n = await OH.flushOutbox(); if (n) { toast(n + ' waiting message(s) sent'); if (S.chat) openChat(S.chat); } });
  if (!OH.configured) return show(screenSetupNeeded());
  OH.rememberJoinCode();                                       // opened from a school's join link?
  OH.rememberInviteCode();                                     // opened from a personal invite link? (step 22)
  if (location.hash === '#superadmin') { sessionStorage.setItem('oh-go', 'superadmin'); history.replaceState(null, '', location.pathname + location.search); }   // 26 Dec 2026: direct link
  const scanned = /[?&]dsn=/i.test(location.search);           // opened just now from a card's QR
  OH.rememberCardDsn();                                        // opened from a printed join card's QR? (step 23)
  // 1 Jan 2027 (Imam): a client's own app (e.g. AJC Customers app) opens One House with ?house=<id>, so its
  // Chat and Call buttons land in that company's house, not in the house last opened on this phone.
  const wantHouse = new URLSearchParams(location.search).get('house');
  if (wantHouse && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(wantHouse)) {
    localStorage.setItem('onehouse-house', wantHouse);
    const q = new URLSearchParams(location.search); q.delete('house');
    history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
  }
  OH.onSignedIn(() => enter());
  const user = await OH.currentUser();
  if (user && lockFor(user.id)) showLock();                     // app lock: cover everything until unlocked
  // 26 Dec 2026 (Imam): a card scanned on a phone where someone is already signed in asks which Gmail joins first
  if (user && scanned && OH.cardDsn()) return show(screenCardWho(user));
  if (user) enter(); else show(screenSignIn());
}

function screenSetupNeeded() {
  return h('main', { class: 'center' }, logoBig(),
    h('h1', {}, 'One House'),
    h('p', { class: 'note' }, 'This copy is not connected yet. Fill in config.js with your Supabase project URL and publishable key (guide step 3.9), then upload again.'));
}
function logoBig() { return h('img', { class: 'big-logo', src: 'icons/icon-192.png', alt: 'One House' }); }
// Company logo at the foot of the opening screens, the way WhatsApp shows "from Meta".
// 18 Dec 2026, Imam: bigger logo, and "Powered by" instead of "from".
function fromBrand() {
  return h('div', { class: 'from-brand' },
    h('img', { src: 'img/ais-logo-264.webp', alt: 'AHLIY IMAM Software Solutions logo', width: '88', height: '91' }),
    h('span', { class: 'fb-name' }, 'Powered by AHLIY IMAM Software Solutions'));
}

function screenSignIn(errorText) {
  const btn = h('button', { class: 'btn google', onclick: () => busy(btn, OH.signIn) }, 'Continue with Google');
  return h('main', { class: 'center' }, logoBig(),
    h('h1', {}, 'One House'),
    h('p', { class: 'lead' }, 'Private messaging for your school. Only your school admin can add people.'),
    errorText && h('p', { class: 'banner b-bad', role: 'alert' }, errorText),
    OH.cardDsn() ? h('p', { class: 'banner b-info' }, 'Join card ' + OH.cardDsn() + '. Sign in with your Gmail, then type the PIN from your card.')
      : OH.inviteCode() ? h('p', { class: 'banner b-info' }, 'Your personal invite is ready. Sign in with your Gmail, then tap Join. No waiting.') : joinLine(),
    btn,
    h('button', { class: 'link', onclick: () => setLang(LANG === 'ha' ? 'en' : 'ha') }, raw(LANG === 'ha' ? '🌐 English' : '🌐 Hausa')),
    installButton(),
    h('p', { class: 'note' }, OH.joinCode() || OH.inviteCode() || OH.cardDsn() ? 'Sign in with your own Gmail. One House keeps no phone numbers.'
                                           : 'Use the exact Gmail your school invited. One House keeps no phone numbers.'), fromBrand());
}
// Card scanned on a phone that is already signed in: continue as this Gmail, or sign in with another (the mother's, for example)
function screenCardWho(user) {
  const nm = user.user_metadata?.full_name || user.email;
  const goOn = h('button', { class: 'btn wide', onclick: () => enter() }, 'Continue as ' + nm);
  const other = h('button', { class: 'btn google wide', onclick: () => busy(other, async () => { await OH.signOut(); await OH.signIn(); }) }, 'Use another Gmail');
  return h('main', { class: 'center' }, logoBig(),
    h('h1', {}, 'Join card ' + OH.cardDsn()),
    h('p', { class: 'lead' }, 'Who is joining with this card?'),
    h('p', { class: 'banner b-info' }, 'This phone is signed in as ' + nm + (user.email && nm !== user.email ? ' (' + user.email + ')' : '') + '.'),
    goOn, other,
    h('p', { class: 'note' }, 'Each parent joins with their own Gmail. "Use another Gmail" signs this phone out of ' + nm + ' only; nothing of theirs is lost, and they sign in again with their Gmail any time.'),
    fromBrand());
}
function joinLine() {                                          // "You are asking to join <school>" on the sign-in screen
  const code = OH.joinCode(); if (!code) return null;
  const line = h('p', { class: 'banner b-info' }, 'Checking the join link…');
  OH.joinInfo(code).then(info => {
    if (info) line.textContent = 'You are asking to join ' + info.house_name + '. Sign in, then the school approves you.';
    else { OH.forgetJoinCode(); line.textContent = 'This join link is not working any more. Ask the school for a new one.'; line.className = 'banner b-bad'; }
  }).catch(() => line.remove());
  return line;
}

// Google's return can start enter() twice at once: once from the page start (the session is already there)
// and once from the sign-in event. Two runs at once redrew the screen twice, which showed as a short blank
// flash after the first sign-in notice. Now a second call joins the run already going.
let entering = null;
function enter() { if (!entering) entering = doEnter(); return entering; }
function opening() {                                             // loading screen: the school's big logo and welcome
  let saved = null; try { saved = JSON.parse(localStorage.getItem('oh-splash') || 'null'); } catch {}
  const logo = saved && safeHttps(saved.logo);
  show(h('main', { class: 'center splash' }, h('img', { class: 'splash-logo', src: logo || 'icons/icon-192.png', alt: '' }),
    h('p', { class: 'splash-hi' }, saved?.name ? 'Welcome to ' + saved.name : 'Opening your house…'), spinner('big'),
    h('div', { class: 'splash-foot' }, h('img', { src: 'img/ais-logo-264.webp', alt: 'AHLIY IMAM Software Solutions logo', width: '56', height: '58' }),
      h('span', {}, 'Powered by AHLIY IMAM Software Solutions'))));
}
async function doEnter() {
  opening();
  let res;
  try { res = await OH.afterSignIn(); }
  catch (e) { entering = null; return show(screenSignIn(e.message)); }   // allow a fresh try after an error
  S.houses = res.houses;
  if (res.isNewDevice) toast('New phone noted. Your school admin can see it in the security log.');
  if (res.cardDsn) { entering = null; return show(screenCode({ dsn: res.cardDsn })); }   // printed join card (step 23)
  if (res.card) { entering = null; return show(screenCode(res.card)); }        // personal invite code (step 22)
  if (res.needCode) { entering = null; return show(screenCode(null)); }      // signed in, no house yet: type the school's code
  if (res.join && !res.houses.length) { entering = null; return show(screenJoin(res.join)); }
  if (res.join) { entering = null; return show(screenJoin(res.join, true)); }   // in a house already, asking to join another
  if (!localStorage.getItem('onehouse-consent')) return show(screenConsent());
  chooseHouse();
}
// ---------- Personal invite code (19 Dec 2026, Imam): the school adds people first ----------
// The card shows the school, the name and the children the school added. One tap and they are in.
function screenCode(card) {
  const back = S.houses.length ? h('button', { class: 'btn ghost wide', onclick: () => { OH.forgetInviteCode(); OH.forgetCardDsn(); entering = null; enter(); } }, 'Back to my chats') : null;
  const out = h('button', { class: 'link', onclick: leave }, 'Sign out');
  if (card?.ok && card.kind === 'card') return screenCardJoin(card, back, out);
  if (card?.ok) {
    const who = card.role === 'parent'
      ? (card.children?.length ? 'as the parent of ' + card.children.join(', ') : 'as a parent')
      : 'as a teacher' + (card.title ? ' (' + card.title + ')' : '');
    const join = h('button', { class: 'btn wide', onclick: () => busy(join, async () => {
      const r = await OH.inviteClaim(card.code);
      if (!r?.ok) { OH.forgetInviteCode(); return show(screenCode({ ok: false, message: r?.message })); }
      OH.forgetInviteCode(); localStorage.setItem('onehouse-consent', new Date().toISOString());
      if (r.house_id) localStorage.setItem('onehouse-house', r.house_id);
      if (card.role === 'parent' && !card.children?.length) sessionStorage.setItem('oh-after-join', 'child');
      toast('Welcome to ' + r.house_name);
      entering = null; enter();
    }) }, 'Join ' + card.house_name);
    return h('main', { class: 'center' }, houseLogo(card, 'big-logo'),
      h('h1', {}, 'Salam, ' + card.full_name),
      h('p', { class: 'lead' }, card.house_name + ' has added you to One House ' + who + '.'),
      h('p', { class: 'note' }, 'Tap Join and you are in. The school sees your name, your Gmail and your messages. One House keeps no phone numbers.'),
      join, h('button', { class: 'link', onclick: () => { OH.forgetInviteCode(); show(screenCode(null)); } }, 'This is not me'),
      back, out, fromBrand());
  }
  // Type the DSN and PIN from a printed join card (step 23). A 10-letter personal code still works in the first box.
  const dsn = h('input', { class: 'codebox', placeholder: '1H00000', maxlength: '14', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', 'aria-label': 'DSN' });
  const pin = h('input', { class: 'codebox', placeholder: '0000000000', maxlength: '14', inputmode: 'numeric', autocomplete: 'off', 'aria-label': 'PIN' });
  if (card?.dsn) dsn.value = card.dsn;
  if (card?.pin) pin.value = card.pin;
  // 20 Dec 2026, Imam: joining made simple. Card number, PIN and name on one screen, one Join button.
  const name = h('input', { maxlength: '80', autocomplete: 'name', placeholder: 'e.g. Abubakar Musa Ibrahim', 'aria-label': 'Your full name', value: card?.name || '' });
  // 22 Dec 2026 (Imam): a staff card (1S) also asks for the Staff ID the school gave
  const staffId = h('input', { maxlength: '30', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', placeholder: 'e.g. STAFF/004', 'aria-label': 'Your Staff ID' });
  const staffBox = h('label', { class: 'fl', hidden: true }, 'Your Staff ID', staffId);
  // 26 Dec 2026 (Imam): a parent types their phone number once, only so the school finds their children. Other members never see it.
  const phone = h('input', { inputmode: 'tel', maxlength: '20', autocomplete: 'tel', placeholder: 'e.g. 08061234567', 'aria-label': 'Your phone number' });
  const phoneBox = h('label', { class: 'fl', hidden: true }, 'Your phone number', phone, h('small', { class: 'note' }, 'The number the school has for you. It only helps the school find your children; other parents never see it.'));
  const iAm = whoPicker(v => { staffBox.hidden = v !== 'staff'; phoneBox.hidden = v !== 'parent'; });   // 22 Dec 2026 (Imam): one card for everyone, pick Parent or Staff
  if (!name.value) OH.currentUser().then(u => { if (!name.value) name.value = u?.user_metadata?.full_name || ''; }).catch(() => {});
  const check = h('button', { class: 'btn wide', onclick: () => busy(check, async () => {
    const d = dsn.value.toUpperCase().replace(/[^A-Z0-9]/g, ''), p = pin.value.replace(/\D/g, '');
    if (!p && d.length === 10 && !/^1[HS]\d+$/.test(d)) {                    // a personal code from step 22
      const r = await OH.invitePeek(d);
      return show(screenCode(r?.ok ? { code: d, ...r } : { ok: false, message: r?.message, dsn: '' }));
    }
    if (!/^1[HS]\d{4,}$/.test(d)) throw new Error('The DSN starts with 1H, then the serial number, like 1H00123.');
    if (!iAm.value) throw new Error('Tap Parent or Staff first.');
    if (iAm.value === 'staff' && staffId.value.trim().length < 2) throw new Error('Please type your Staff ID, as the school gave it to you.');
    if (p.length !== 10) throw new Error('The PIN has 10 numbers. Check your card.');
    if (name.value.trim().length < 3) throw new Error('Please type your full name.');
    if (iAm.value === 'parent' && phone.value.replace(/\D/g, '').length < 10) throw new Error('Please type your phone number in full, like 08061234567.');
    const r = await OH.cardPeek(d, p);
    if (!r?.ok) return show(screenCode({ ok: false, message: r?.message, dsn: d, name: name.value }));
    if (r.already) return show(screenCode({ ok: false, message: 'You are already in ' + r.house_name + '. Keep this card for someone else.', dsn: '' }));
    const j = await OH.cardClaim(d, p, name.value.trim(), iAm.value === 'staff' ? staffId.value.trim() : null, iAm.value === 'parent' ? phone.value.trim() : null);
    if (!j?.ok) { OH.forgetCardDsn(); return show(screenCode({ ok: false, message: j?.message, dsn: d, name: name.value })); }
    OH.forgetCardDsn(); localStorage.setItem('onehouse-consent', new Date().toISOString());
    if (j.house_id) localStorage.setItem('onehouse-house', j.house_id);
    if (j.role === 'parent') sessionStorage.setItem('oh-after-join', 'child');      // next: add your child
    if (j.pending && j.role === 'teacher') return screenStaffForm({ house_id: j.house_id, house_name: j.house_name || r.house_name, role: j.role });   // new staff fill their details (26 Dec 2026)
    if (j.pending) return show(screenWaiting({ house_name: j.house_name || r.house_name, role: j.role }));   // the admin approves first (22 Dec 2026)
    toast('Welcome to ' + (j.house_name || r.house_name));
    entering = null; enter();
  }) }, 'Join');
  pin.addEventListener('keydown', e => { if (e.key === 'Enter') check.click(); });
  return h('main', { class: 'center' }, logoBig(),
    h('h1', {}, 'Join with your card'),
    card?.message ? h('p', { class: 'banner b-bad', role: 'alert' }, card.message) : null,
    h('p', { class: 'lead' }, 'Type the DSN and PIN from your card, check your name, then tap Join. The school approves you, then you are in.'),
    h('label', { class: 'fl codefl' }, 'DSN', dsn), h('label', { class: 'fl codefl' }, 'PIN', pin),
    iAm, h('label', { class: 'fl' }, 'Your full name', name), staffBox, phoneBox, check,
    h('p', { class: 'note' }, 'The school sees your name, your Gmail and the messages you send. Nobody in One House sees your phone number except the school admins.'),
    h('p', { class: 'note' }, CARDS_ONLY ? 'No card? Get a One House card (DSN and PIN) from your school. One card for each parent (not for each child) or staff member.' : 'No card? Ask your school. If the school added your Gmail instead, sign out and sign in with that exact Gmail.'),
    back, out, fromBrand());
}
// Parent or Staff, two big buttons (22 Dec 2026, Imam). The school's approval stops a parent from joining as staff.
function whoPicker(onPick) {
  const wrap = h('div', { class: 'acts', role: 'radiogroup', 'aria-label': 'I am a', style: 'justify-content:stretch;margin:6px 0' });
  const pick = v => { wrap.value = v; for (const b of wrap.children) b.className = 'btn ' + (b.dataset.v === v ? '' : 'ghost'); onPick(v); };
  wrap.value = '';
  for (const [v, t] of [['parent', '👪 I am a parent'], ['staff', '🧑‍🏫 I am staff']])
    wrap.append(h('button', { class: 'btn ghost', type: 'button', 'data-v': v, role: 'radio', style: 'flex:1', onclick: () => pick(v) }, t));
  return wrap;
}
function screenCardJoin(card, back, out) {
  const name = h('input', { maxlength: '80', autocomplete: 'name', placeholder: 'e.g. Abubakar Musa Ibrahim', 'aria-label': 'Your full name' });
  const staffId = h('input', { maxlength: '30', autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', placeholder: 'e.g. STAFF/004', 'aria-label': 'Your Staff ID' });
  const staffBox = h('label', { class: 'fl', hidden: true }, 'Your Staff ID', staffId);
  const phone = h('input', { inputmode: 'tel', maxlength: '20', autocomplete: 'tel', placeholder: 'e.g. 08061234567', 'aria-label': 'Your phone number' });
  const phoneBox = h('label', { class: 'fl', hidden: true }, 'Your phone number', phone, h('small', { class: 'note' }, 'The number the school has for you. It only helps the school find your children; other parents never see it.'));
  const iAm = whoPicker(v => { staffBox.hidden = v !== 'staff'; phoneBox.hidden = v !== 'parent'; });
  const join = h('button', { class: 'btn wide', onclick: () => busy(join, async () => {
    if (name.value.trim().length < 3) throw new Error('Please type your full name.');
    if (!iAm.value) throw new Error('Tap Parent or Staff first.');
    if (iAm.value === 'staff' && staffId.value.trim().length < 2) throw new Error('Please type your Staff ID, as the school gave it to you.');
    if (iAm.value === 'parent' && phone.value.replace(/\D/g, '').length < 10) throw new Error('Please type your phone number in full, like 08061234567.');
    const r = await OH.cardClaim(card.dsn, card.pin, name.value.trim(), iAm.value === 'staff' ? staffId.value.trim() : null, iAm.value === 'parent' ? phone.value.trim() : null);
    if (!r?.ok) { OH.forgetCardDsn(); return show(screenCode({ ok: false, message: r?.message, dsn: card.dsn })); }
    OH.forgetCardDsn();
    if (r.house_id) localStorage.setItem('onehouse-house', r.house_id);
    if (r.pending && r.role === 'teacher') return screenStaffForm({ house_id: r.house_id, house_name: r.house_name, role: r.role });
    if (r.pending) return show(screenWaiting({ house_name: r.house_name, role: r.role }));
    toast(r.role === 'parent' ? 'Welcome. Now add your child.' : 'Welcome to ' + r.house_name);
    entering = null; enter();
  }) }, 'Join ' + card.house_name);
  return h('main', { class: 'center' }, houseLogo(card, 'big-logo'),
    h('h1', {}, 'Welcome to ' + card.house_name),
    h('p', { class: 'lead' }, 'Tap Parent or Staff. Parents type their phone number, so the school finds their children. Staff type the Staff ID the school gave them.'),
    iAm, h('label', { class: 'fl' }, 'Your full name', name), staffBox, phoneBox,
    h('p', { class: 'note' }, 'The school sees this name. After you join, the card works only for this Gmail.'),
    join, back, out, fromBrand());
}
// ---------- Join link: ask to join, then wait for the school ----------
function screenJoin(j, hasHouse = false) {
  const pending = j.requests.find(r => r.status === 'pending');
  if (pending && !j.code) return screenWaiting(pending);
  if (!j.code) {                                                // only a refused request is left
    const r = j.requests[0];
    return h('main', { class: 'center' }, logoBig(), h('h1', {}, 'Not approved'),
      h('p', { class: 'banner b-bad' }, (r?.house_name || 'The school') + ' did not approve your request. Ask the school if you think this is a mistake.'),
      h('button', { class: 'btn ghost', onclick: leave }, 'Sign out'));
  }
  return screenJoinForm(j, pending, hasHouse);
}
// ---------- Own photo rule (18 Dec 2026, Imam) ----------
// One House is for safety, so everyone shows a clear photo of their own face. The admin checks it
// when approving. Where the phone has a free built-in face finder (FaceDetector), it gives a soft
// warning for no face or several faces; the admin's eye is the real check.
const PHOTO_RULE = 'Upload a clear photo of your own face, alone. No group, family, cartoon or other people\'s pictures. If you use a picture that is not yours, the admin can suspend you or remove you from the house.';
async function facesIn(file) {                                   // number of faces, or null when the phone cannot tell
  if (!('FaceDetector' in window)) return null;
  try { const bmp = await createImageBitmap(file); return (await new FaceDetector({ maxDetectedFaces: 5, fastMode: true }).detect(bmp)).length; }
  catch { return null; }
}
function ownPhotoCard(onSaved) {                                 // pick, check, preview and save my photo
  const preview = h('div', { class: 'ownpic' });
  const showMine = async () => {
    const path = S.me?.photo_path || S.myPhoto;
    const url = path ? await OH.photoLink(path).catch(() => null) : null;
    preview.replaceChildren(url ? h('img', { src: url, alt: 'Your photo' }) : h('span', {}, '🙂'));
  };
  const selfie = h('input', { type: 'file', accept: 'image/*', capture: 'user', hidden: true });   // opens the front camera
  const pick = h('input', { type: 'file', accept: 'image/*', hidden: true });                        // the gallery
  const use = input => () => busy(btn, async () => {
    const f = input.files[0]; input.value = ''; if (!f) return;
    const n = await facesIn(f);
    if (n === 0 && !await ask('I could not find a face in this photo. Use it anyway? The school may ask you for a clearer one.', 'Use it')) return;
    if (n > 1 && !await ask('This photo seems to have ' + n + ' people. It must be you alone. Use it anyway? The school may reject it.', 'Use it')) return;
    const path = await OH.setMyPhoto(f);
    S.myPhoto = path; if (S.me) S.me.photo_path = path;
    toast('Photo saved'); await showMine(); onSaved?.(path);
  });
  selfie.onchange = use(selfie); pick.onchange = use(pick);
  const btn = h('button', { class: 'btn', onclick: () => { awayOnPurpose(); selfie.click(); } }, '📷 Take selfie');
  const gal = h('button', { class: 'link', onclick: () => { awayOnPurpose(); pick.click(); } }, 'or choose from the gallery');
  showMine();
  return h('div', { class: 'card ownphoto' }, preview, h('p', { class: 'note' }, PHOTO_RULE), btn, gal, selfie, pick);
}
// Join first, photo later (18 Dec 2026, Imam): nobody is stopped for a photo. A member with none
// sees this screen from the yellow line on Chats, takes a selfie, and goes back to the chats.
function screenNeedPhoto() {
  return h('main', { class: 'pad' }, h('div', { class: 'center' }, houseLogo(S.house, 'big-logo')),
    h('h1', {}, 'Add your photo'),
    h('p', { class: 'note' }, 'A photo of your face helps everyone in ' + S.house.name + ' know who they are talking to.'),
    ownPhotoCard(() => go('chats')),
    h('button', { class: 'btn ghost wide', onclick: () => go('chats') }, 'Not now'));
}
function installLine() {                                        // small tap line on Chats until One House is installed
  if (installed() || localStorage.getItem('onehouse-install-hide')) return null;
  installOffer = installOffer || window.__ohInstall || null;
  if (!installOffer && !onIphone() && !onAndroid()) return null;
  return h('button', { class: 'banner b-info tapline', onclick: e => { const line = e.currentTarget; if (installOffer) installNow().then(() => { if (!installOffer) line.remove(); }); else installHelp(); } },
    '⬇️ Put One House on your home screen so it opens like an app. Tap to install.');
}
async function installNow() { const o = installOffer || window.__ohInstall; if (!o) return installHelp(); installOffer = null; window.__ohInstall = null; o.prompt(); try { await o.userChoice; } catch {} refreshInstall(); }
function noPhotoBanner() {                                       // yellow line on Chats until I add my photo
  if (S.me.photo_path) return null;
  return h('button', { class: 'banner b-warn tapline', onclick: () => show(screenNeedPhoto()) },
    '📷 Add your photo so people know it is you. Tap to take a selfie.');
}

function screenJoinForm(j, pending, hasHouse = false) {
  const name = h('input', { maxlength: '80', autocomplete: 'name', value: pending?.full_name || '' });
  OH.currentUser().then(u => { if (!name.value) name.value = u?.user_metadata?.full_name || ''; });
  OH.myPhotoPath().then(p => { if (p) S.myPhoto = p; }).catch(() => {});
  // 20 Dec 2026, Imam: the join link is for parents only (the admin adds teachers directly), and the school links
  // the children when approving, so the page asks only for the name and a photo.
  const role = j.info?.role === 'teacher' ? 'teacher' : 'parent';   // the link decides: Staff link or Parent link
  const send = h('button', { class: 'btn wide', onclick: () => busy(send, async () => {
    if (name.value.trim().length < 2) throw new Error('Type your full name.');
    await OH.requestJoin(j.code, name.value.trim(), role, '');
    OH.forgetJoinCode(); localStorage.setItem('onehouse-consent', new Date().toISOString());
    if (hasHouse) { toast('Request sent to ' + (j.info?.house_name || 'the school') + '.'); return afterJoinSkip(); }
    show(screenWaiting({ house_name: j.info?.house_name, role }));
  }) }, 'Send my request');
  return h('main', { class: 'pad' }, h('div', { class: 'center' }, j.info?.logo_url ? houseLogo(j.info, 'big-logo') : logoBig()),
    h('h1', {}, 'Join ' + (j.info?.house_name || 'the school')),
    h('p', { class: 'lead' }, role === 'teacher' ? 'You are joining as staff (teacher).' : 'You are joining as a parent.'),
    h('p', { class: 'note' }, (role === 'teacher' ? 'The school checks every request.' : 'The school checks every request and links your children.') +
      ' You see no chat until they approve you. The school sees your name, your Gmail and your messages. One House keeps no phone numbers.'),
    h('label', { class: 'fl' }, 'Your full name', name),
    h('div', { class: 'fl' }, 'Your photo (you can add it later)', ownPhotoCard()),
    send,
    installButton(),
    hasHouse ? h('button', { class: 'btn ghost wide', onclick: () => { OH.forgetJoinCode(); afterJoinSkip(); } }, 'Not now, open my house')
             : h('button', { class: 'btn ghost wide', onclick: leave }, 'Cancel and sign out'));
}
function afterJoinSkip() { opening(); if (!localStorage.getItem('onehouse-consent')) return show(screenConsent()); chooseHouse(); }
function screenWaiting(r) {                                      // clearer, and checks by itself (22 Dec 2026, Imam)
  const again = h('button', { class: 'btn wide', onclick: () => busy(again, () => enter()) }, 'Check again');
  const box = h('main', { class: 'center' }, logoBig(), h('h1', {}, 'Request sent ✅'),
    h('p', { class: 'banner b-info' }, 'Your request to join ' + (r.house_name || 'the school') + ' as ' + (ROLE[r.role] || r.role).toLowerCase() +
      ' has reached the school admin, who has been alerted.'),
    h('p', { class: 'note' }, 'Please wait. One House opens by itself as soon as the admin approves you. You can also close it and open it again later.'),
    h('p', { class: 'note waitdots' }, spinner(), ' Waiting for approval…'),
    r.role === 'teacher' && r.house_id ? h('button', { class: 'btn ghost wide', onclick: () => screenStaffForm(r) }, '🧑‍🏫 My staff details') : null,
    again, installButton(), h('button', { class: 'btn ghost wide', onclick: leave }, 'Sign out'));
  const tick = setInterval(async () => {                          // look every 20 seconds while this screen is open
    if (!box.isConnected) return clearInterval(tick);
    const mine = await OH.myJoinRequests().catch(() => null);
    if (mine && !mine.some(x => x.status === 'pending')) { clearInterval(tick); enter(); }
  }, 20000);
  return box;
}
// The "New Staff" form, in the Minhaj column names. Used by a new staff member, and by the admin to check and correct it.
async function staffFields(v = {}) {
  const states = await OH.rootsStates().catch(() => ({}));
  const inp = (k, o = {}) => h('input', { maxlength: o.max || '80', value: v[k] || '', ...o.attrs });
  const pick = (k, opts) => h('select', {}, h('option', { value: '' }, 'Pick'), ...opts.map(x => h('option', { value: x, selected: v[k] === x }, x)));
  const f = {
    'Staff Name': inp('Staff Name', { attrs: { placeholder: 'e.g. Malam Sani Bello Ahmad' } }), Gender: pick('Gender', ['Male', 'Female']),
    DateOfBirth: inp('DateOfBirth', { attrs: { placeholder: 'e.g. 04-Oct-90' } }),
    'WhatsApp GSM': inp('WhatsApp GSM', { max: '20', attrs: { inputmode: 'tel' } }), GSM: inp('GSM', { max: '20', attrs: { inputmode: 'tel' } }),
    Address: inp('Address', { max: '160' }), State: pick('State', Object.keys(states).sort()), 'Local Govt Area': h('select', {}),
    'Last Qualification': inp('Last Qualification', { attrs: { placeholder: 'e.g. NCE, B.Ed, B.Sc' } }),
    StaffRole: inp('StaffRole', { attrs: { placeholder: 'e.g. Teacher, Bursar, Secretary', list: 'staffroles' } }), 'Staff Status': pick('Staff Status', ['Academic', 'Non-Academic']),
    BankName: inp('BankName'), BankAccountNo: inp('BankAccountNo', { max: '12', attrs: { inputmode: 'numeric' } })
  };
  const lga = () => { const l = states[f.State.value] || []; f['Local Govt Area'].replaceChildren(h('option', { value: '' }, 'Pick'), ...l.map(x => h('option', { value: x, selected: v['Local Govt Area'] === x }, x))); };
  f.State.addEventListener('change', lga); lga();
  const labels = { 'Staff Name': 'Full name', Gender: 'Gender', DateOfBirth: 'Date of birth', 'WhatsApp GSM': 'WhatsApp number', GSM: 'Other phone', Address: 'Home address', State: 'State',
    'Local Govt Area': 'Local government', 'Last Qualification': 'Last qualification', StaffRole: 'Your work at the school', 'Staff Status': 'Academic or non-academic', BankName: 'Bank name', BankAccountNo: 'Bank account number' };
  return [f, [h('datalist', { id: 'staffroles' }, ...['Teacher', 'Bursar', 'Secretary', 'Head Teacher', 'Security', 'Cleaner', 'Driver'].map(x => h('option', { value: x }))),
    ...Object.keys(f).map(k => h('label', { class: 'fl' }, labels[k], f[k]))]];
}
async function screenStaffForm(r) {
  const v = await OH.staffGet(r.house_id).catch(() => null) || {};
  if (!v['Staff Name']) { const u = await OH.currentUser().catch(() => null); v['Staff Name'] = u?.user_metadata?.full_name || ''; }
  const [f, rows] = await staffFields(v);
  const photo = stuPhotoField(v.thumb ? { full_name: v['Staff Name'] || '', thumb: v.thumb } : null);
  const save = h('button', { class: 'btn wide', onclick: () => busy(save, async () => {
    if (!v.thumb && !photo.file()) throw new Error('Please add your passport photo.');
    await OH.staffSelf(r.house_id, fieldVals(f), photo.file());
    toast('Your staff details are saved. The school admin checks them and approves you.');
    show(screenWaiting(r));
  }) }, 'Save my details');
  show(h('main', { class: 'pad' }, h('h1', {}, 'Your staff details'),
    h('p', { class: 'banner b-info' }, 'Welcome to ' + (r.house_name || 'the school') + '. Fill in your details for the school\'s staff list. The admin checks them, can correct them, and approves you.'),
    photo, ...rows, h('p', { class: 'note' }, 'Only the school admins see these details. Your bank details are for the school\'s salary records.'), save,
    h('button', { class: 'btn ghost wide', onclick: () => show(screenWaiting(r)) }, 'Later'), fromBrand()));
}
// Add a class (26 Dec 2026, Imam): the Minhaj "Create Classroom" row; its class group is made at once
async function addClassForm() {
  if (!isAdmin()) throw new Error('Only the school admins can add a class.');
  const people = [...(S.members?.values() || [])].filter(p => p.status === 'active' && p.role !== 'parent').sort((a, b) => a.display_name.localeCompare(b.display_name));
  const f = { 'Class Name': h('input', { maxlength: '40', placeholder: 'e.g. Primary 6 or JSS 1A' }),
    ClassType: h('select', {}, ...[['Nursery', 'Nursery'], ['Primary', 'Primary'], ['Junior', 'Junior secondary (JSS)'], ['Senior', 'Senior secondary (SS)']].map(([v, t]) => h('option', { value: v }, t))),
    ClassArm: h('input', { maxlength: '10', placeholder: 'e.g. A (leave empty if none)' }), 'Class Short': h('input', { maxlength: '12', placeholder: 'e.g. PRI 6' }) };
  const master = h('select', {}, h('option', { value: '' }, 'Choose later'), ...people.map(p => h('option', { value: p.user_id }, p.display_name)));
  const save = h('button', { class: 'btn wide', onclick: () => busy(save, async () => {
    const cid = await OH.rootsAddClass(S.house.id, fieldVals(f), master.value);
    toast(f['Class Name'].value.trim() + ' added (ClassID ' + cid + '), with its class group.'); await refreshChats(); go('classes');
  }) }, 'Add class');
  show(...frame('Add a class', S.house.name, [h('label', { class: 'fl' }, 'Class name', f['Class Name']), h('label', { class: 'fl' }, 'Class type', f.ClassType),
    h('label', { class: 'fl' }, 'Arm', f.ClassArm), h('label', { class: 'fl' }, 'Short name', f['Class Short']), h('label', { class: 'fl' }, 'Class teacher (optional)', master),
    h('p', { class: 'note' }, 'The class gets its own class group straight away. Promotion follows the class type and number, so Primary 6 comes after Primary 5.'), save], () => go('classes')));
}
async function leave() { OH.forgetJoinCode(); OH.forgetInviteCode(); OH.forgetCardDsn(); lockClear(); await OH.signOut().catch(() => {}); entering = null; show(screenSignIn()); }

function screenConsent() {
  return h('main', { class: 'center' }, logoBig(), h('h1', {}, 'Before you start'),
    h('ul', { class: 'plain' },
      h('li', {}, 'Your school sees your name, your Gmail and the messages you send in its house.'),
      h('li', {}, 'One House keeps no phone numbers.'),
      h('li', {}, 'Files and voice notes stay inside your school\'s house. Links to them work for 5 minutes only.'),
      h('li', {}, 'Never pay money to any account except the official one shown by your school.')),
    h('button', { class: 'btn', onclick: () => { localStorage.setItem('onehouse-consent', new Date().toISOString()); opening(); chooseHouse(); } }, 'I understand'));
}
function chooseHouse() {
  const last = localStorage.getItem('onehouse-house');
  const pick = S.houses.find(x => x.id === last) || (S.houses.length === 1 ? S.houses[0] : null);
  if (pick) return openHouse(pick.id);
  show(h('main', { class: 'pad' }, h('h1', {}, 'Choose a house'),
    S.houses.map(x => h('button', { class: 'row', onclick: () => openHouse(x.id) }, houseLogo(x), h('span', { class: 'n' }, x.name)))));
}
// The PTA forum has its own round picture in every house (23 Dec 2026, Imam approved the redrawn PTA Forum icon)
const PTA_PIC = 'img/pta-forum.webp';
const ptaPic = (cls = 'av avlogo') => h('img', { class: cls, src: PTA_PIC, alt: 'PTA Forum' });
function houseLogo(x, cls = 'crest') {
  const src = safeHttps(x.logo_url) || 'icons/icon-192.png';
  return h('img', { class: cls, src, alt: '' });
}

async function openHouse(id) {
  localStorage.setItem('onehouse-house', id);
  try {
    S.house = await OH.house(id);
    try { localStorage.setItem('oh-splash', JSON.stringify({ name: S.house.name, logo: safeHttps(S.house.logo_url) || '' })); } catch {}   // loading screen remembers the school
    S.me = await OH.myMembership(id);
    S.cardMaster = await OH.isCardMaster().catch(() => false);
    S.staffLive?.stop(); S.online = new Set();
    S.staffLive = OH.staffOnline(id, S.me.user_id, S.me.role !== 'parent', set => { S.online = set; refreshOnline(); });
    if (!S.ringLive) S.ringLive = OH.listenForCalls(S.me.user_id, incomingCall, callCancelled);   // my own ring, one per phone
    const people = await OH.listMembers(id);
    S.members = new Map(people.map(p => [p.user_id, p]));
    S.kids = new Map();                                            // parent id -> 'Child (Class)' for staff
    if (S.me.role !== 'parent') for (const r of await OH.parentOf(id).catch(() => []))
      S.kids.set(r.parent_id, [S.kids.get(r.parent_id), r.child_name + ' (' + r.class_name + ')'].filter(Boolean).join(', '));
    await refreshChats();
  } catch (e) { return show(screenSignIn(e.message)); }
  if (sessionStorage.getItem('oh-go') === 'superadmin') {          // the company's direct link (26 Dec 2026, Imam)
    sessionStorage.removeItem('oh-go');
    if (S.cardMaster) return go('superadmin');
    toast('The super-admin page is only for the AHLIY IMAM Software Solutions company Gmail.', true);
  }
  if (location.hash === '#open=members') {                         // approval alert: straight to Members
    history.replaceState(null, '', location.pathname);
    if (isAdmin()) return go('members');
  }
  const m = location.hash.match(/^#c=([0-9a-f-]{36})$/i);          // opened from a phone alert
  if (m && S.chats.some(c => c.id === m[1])) { history.replaceState(null, '', location.pathname); return openChat(S.chats.find(c => c.id === m[1])); }
  if (sessionStorage.getItem('oh-after-join') === 'child') {        // just joined as a parent: add your child next
    sessionStorage.removeItem('oh-after-join');
    if (isParent()) return go('children');
  }
  // Pull down to refresh (20 Dec 2026, Imam): come back to the same chat or page, not the start.
  let was = null; try { was = JSON.parse(sessionStorage.getItem('oh-where') || 'null'); } catch {}
  if (was?.house === S.house.id) {
    if (was.chat && S.chats.some(c => c.id === was.chat)) return openChat(S.chats.find(c => c.id === was.chat));
    if (was.tab === 'child' && was.child) { S.childId = was.child; return go('child'); }
    if (['attendance', 'attreport', 'schoolsettings', 'staffpay', 'payroll', 'cardsview', 'superadmin', 'dashboard', 'students', 'parents', 'children', 'videos', 'calls', 'members', 'classes', 'joining', 'joincards', 'invitecards', 'videoqueue', 'videochannels', 'security', 'plan', 'me'].includes(was.tab)) return go(was.tab);
  }
  go('chats');
}
function remember(where) { try { if (S.house) sessionStorage.setItem('oh-where', JSON.stringify({ house: S.house.id, ...where })); } catch {} }
async function refreshChats() {
  S.chats = await OH.listChats(S.house.id);
  OH.markDelivered();                                             // this phone has the chats now: second tick for senders
  [S.unread, S.previews, S.listTicks] = await Promise.all([OH.unreadCounts().catch(() => ({})), OH.chatPreviews(S.house.id).catch(() => ({})), OH.chatTicks(S.house.id).catch(() => ({}))]);
}

// ---------- frame: top bar, school app button, tabs ----------
function schoolAppButton(big = false) {
  const url = safeHttps(S.house?.portal_url);
  if (!url) return null;
  return h('a', { class: big ? 'btn ghost wide' : 'appbtn', href: url, target: '_blank', rel: 'noopener noreferrer',
                  title: 'Results, attendance and fees are in the school app' }, big ? 'Open the school app (results, attendance, fees)' : 'School app ↗');
}
// Styles for the newer pieces (photo previews, the three-dot menu, the round new-chat button) ship with
// this file, so a phone that still holds an older index.html never shows them unstyled (18 Dec 2026 fix).
(function uiStyle() {
  if (document.getElementById('oh-ui')) return;
  const st = document.createElement('style'); st.id = 'oh-ui';
  st.textContent = `
.pic{width:min(260px,100%);border-radius:10px;overflow:hidden}.pic.loading{height:170px;display:grid;place-items:center;background:rgba(127,127,127,.15)}
.pic .photo{width:100%;max-height:320px;object-fit:cover}
.viewer{position:fixed;inset:0;z-index:10;background:rgba(0,0,0,.92);display:grid;place-items:center;padding:12px;cursor:zoom-out}.viewer img{max-width:100%;max-height:100%;object-fit:contain}
.viewer-save{position:absolute;bottom:calc(22px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);background:#fff;color:#1b1430;border-radius:99px;padding:12px 26px;font:700 16px Roboto,system-ui,-apple-system,'Segoe UI',sans-serif;text-decoration:none;box-shadow:0 4px 16px rgba(0,0,0,.4)}
.viewer-x{position:absolute;top:14px;right:14px;width:44px;height:44px;border-radius:50%;border:0;background:rgba(255,255,255,.18);color:#fff;font-size:20px}
.ab .kebab{flex:none;background:none;border:0;color:#fff;width:40px;height:44px;padding:0;border-radius:50%;font-size:26px;line-height:44px;text-align:center;margin-right:-6px;-webkit-appearance:none;appearance:none}
.ab .kebab:active{background:rgba(255,255,255,.18)}
.menu-cover{position:fixed;inset:0;z-index:9;background:transparent}
.menu{position:absolute;top:calc(10px + env(safe-area-inset-top));right:max(8px,calc(50vw - 312px));min-width:210px;background:var(--bg,#fff);color:var(--ink,#1b1430);border-radius:10px;box-shadow:0 8px 28px rgba(0,0,0,.28);padding:6px 0;display:flex;flex-direction:column;max-height:calc(100dvh - 24px - env(safe-area-inset-top));max-height:calc(100vh - 24px);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
@supports (height:100dvh){.menu{max-height:calc(100dvh - 24px - env(safe-area-inset-top))}}
.menu>*{flex-shrink:0}
.menu button{display:block;width:100%;background:none;border:0;border-radius:0;color:inherit;text-align:left;font:16px/1.3 Roboto,system-ui,-apple-system,'Segoe UI',sans-serif;padding:13px 20px;min-height:48px;-webkit-appearance:none;appearance:none}
.menu button:active,.menu button:focus-visible{background:rgba(127,127,127,.14);outline:none}
.fab{position:fixed;bottom:calc(22px + env(safe-area-inset-bottom));right:max(18px,calc(50vw - 302px));width:58px;height:58px;border-radius:50%;border:0;padding:0;background:var(--p,#5b2fd4);color:#fff;font-size:26px;line-height:58px;text-align:center;box-shadow:0 4px 14px rgba(0,0,0,.3);z-index:3;-webkit-appearance:none;appearance:none}
.fab:active{filter:brightness(.92)}
.bd:has(.fab){padding-bottom:96px}
.from-brand{margin-top:auto;padding-top:28px;display:flex;flex-direction:column;align-items:center;gap:8px;color:var(--mute,#6b6480);font-size:13px;line-height:1.3;text-align:center}
.from-brand img{width:88px;height:auto}.from-brand .fb-name{font-weight:600;letter-spacing:.02em}
.about{display:flex;align-items:center;gap:14px;margin:14px 0 6px;padding:12px;border-radius:12px;background:var(--card,#fff)}
.about img{width:64px;height:auto;flex:none}.about .l{font-size:13px;color:var(--mute,#6b6480)}
.ab .tt{min-width:0}.ab .t{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
.ab:has(~.bd.home) .t{font-size:15.5px;line-height:1.2}
.ab .ico{flex:none;background:none;border:0;color:#fff;width:40px;height:44px;padding:0;border-radius:50%;font-size:20px;line-height:44px;text-align:center;-webkit-appearance:none;appearance:none}
.ab .ico:active{background:rgba(255,255,255,.18)}
.ab .appbtn{padding:6px 10px;font-size:12px}
.ab input.find{flex:1;min-width:0;height:40px;border:0;border-radius:20px;padding:0 14px;font:16px Roboto,system-ui,-apple-system,'Segoe UI',sans-serif;background:#fff;color:#1b1430}
.bd.home{padding:0 6px}
.crow{display:flex;gap:12px;align-items:center;width:100%;background:none;border:0;border-radius:0;color:var(--ink,#1b1430);text-align:left;padding:0 6px;min-height:74px;font:inherit;-webkit-appearance:none;appearance:none}
.crow:active{background:rgba(127,127,127,.12)}
.crow .av{width:50px;height:50px}
.cmain{flex:1;min-width:0;align-self:stretch;display:flex;flex-direction:column;justify-content:center;gap:4px;border-bottom:1px solid var(--line,#e4def5);padding:8px 0}
.crow:last-of-type .cmain{border-bottom:0}
.ctop,.cbot{display:flex;align-items:center;gap:6px;min-width:0}
.cn{min-width:0;font-weight:600;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ctop .sp{flex:1}
.ct{font-size:12px;color:var(--mute,#6b6480);flex:none}.ct.new{color:var(--p,#5b34d6);font-weight:700}
.cp{flex:1;min-width:0;font-size:14px;color:var(--mute,#6b6480);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cp.miss{color:var(--red,#d93f25)}
.tag{flex:none;font-size:10.5px;font-weight:700;letter-spacing:.02em;padding:2px 7px;border-radius:99px;background:var(--pl,#efe9ff);color:var(--p,#5b34d6)}
.tag.t-parent{background:rgba(23,138,85,.14);color:var(--ok,#178a55)}.tag.t-admin{background:rgba(245,179,1,.22);color:#7a5600}
.tag.t-off{background:var(--deep,#2b1673);color:#fff}
.tag.t-warn{background:rgba(214,69,65,.14);color:#b3261e}
.ab .tt.tap{cursor:pointer}
.install-slot:empty{display:none}
.install-slot{margin:8px 0}
.btn.install{background:#0a8f4f}
.install-note{text-align:left;font-size:.92em}
.steps{text-align:left;margin:8px 0 12px 20px;line-height:1.6}
.banner.tapline{display:block;width:calc(100% - 16px);margin:8px;text-align:left;border:0;font:inherit;cursor:pointer}
.classrow .grow select{display:block;margin-top:6px;width:100%;max-width:340px;padding:8px;border-radius:10px;border:1px solid var(--line,#ddd);font:inherit;background:#fff}
.sec{font-size:13px;font-weight:700;color:var(--mute,#6b6480);margin:14px 8px 4px;text-transform:none}
.tabs{position:sticky;bottom:0;z-index:2;display:flex;background:var(--bg,#fff);border-top:1px solid var(--line,#e4def5);padding-bottom:env(safe-area-inset-bottom)}
.tabs button{flex:1;min-height:60px;border:0;border-radius:0;background:none;color:var(--mute,#6b6480);font:600 13px/1.2 Roboto,system-ui,-apple-system,'Segoe UI',sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;-webkit-appearance:none;appearance:none}
.tabs button .ti{font-size:20px;line-height:1;padding:3px 16px;border-radius:99px}
.tabs button[aria-current=true]{color:var(--ink,#1b1430)}.tabs button[aria-current=true] .ti{background:var(--pl,#efe9ff)}
.tabs .tb-n{position:absolute;top:5px;left:calc(50% + 12px);min-width:18px;height:18px;line-height:18px;border-radius:99px;background:var(--p,#5b34d6);color:#fff;font-size:11px;padding:0 5px}
.tabs button{position:relative}
.fab.up{bottom:calc(84px + env(safe-area-inset-bottom))}
.callrow .cb{flex:none;background:none;border:0;font-size:20px;width:44px;height:44px;border-radius:50%;color:var(--p,#5b34d6)}
.callrow .cb:active{background:rgba(127,127,127,.14)}
.ab .callbtn{background:#fff;color:var(--p,#5b34d6);width:40px;height:40px;font-size:18px;box-shadow:0 1px 4px rgba(0,0,0,.25)}
.ab .callbtn:active{background:#ece6f6}
#app.chatmode{height:var(--vvh,100dvh);min-height:0;overflow:hidden}
#app.chatmode .bd{min-height:0;overscroll-behavior:contain}
.av{overflow:hidden}.av .avimg{width:100%;height:100%;object-fit:cover;display:block}.av.hasimg{background:#ddd}
.quote{display:block;border-left:4px solid #1f9d63;background:rgba(127,127,127,.14);border-radius:8px;padding:5px 9px;margin:2px 0 6px;font-size:.86em;line-height:1.3;cursor:pointer;overflow:hidden}
.quote strong{display:block;color:#1a8a55;font-size:.95em}
.quote span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;white-space:pre-wrap;word-break:break-word;opacity:.85}
.quote.mine{border-left-color:#6d4ee0}.quote.mine strong{color:#6d4ee0}
.comp.hasreply{flex-wrap:wrap}
.replybar{flex-basis:100%;display:flex;align-items:center;gap:6px;order:-1}
.replybar[hidden],.comp .icon[hidden]{display:none}
.comp textarea{min-width:0}
.comp.emoopen{flex-wrap:wrap}
.emo-wrap{flex:0 0 100%;order:9}
.emo-wrap[hidden]{display:none}
.emo-panel{display:flex;flex-direction:column;height:min(300px,42vh);background:var(--bg);border-top:1px solid var(--line);margin:6px -8px calc(-8px - env(safe-area-inset-bottom));padding-bottom:env(safe-area-inset-bottom)}
.emo-grid{flex:1;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(44px,1fr));align-content:start;padding:4px 6px}
.emo-head{grid-column:1/-1;font-size:.85em;color:var(--mute);padding:6px 4px 2px}
.emo{font-size:28px;line-height:1;height:46px;border:0;background:none;border-radius:10px;cursor:pointer}
.emo:active{background:var(--soft)}
.tick.t1,.tick.t2,.tick.t0{color:var(--mute)}.tick.t3{color:light-dark(#0a9c4a,#5ee08c)}
.tick.t2,.tick.t3{letter-spacing:-.42em;margin-right:.42em}.cbot .tick{margin:0 5px 0 0;flex:none}
.emo-tabs{display:flex;justify-content:space-around;border-top:1px solid var(--line);padding:4px 0}
.emo-tab{font-size:22px;border:0;background:none;width:40px;height:40px;border-radius:50%;cursor:pointer;opacity:.55}
.emo-tab[aria-selected="true"]{opacity:1;background:var(--soft)}
.msg{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.msg.picked{filter:brightness(.92);box-shadow:0 0 0 3px rgba(91,52,214,.35)}
.menu-cover.dim{background:rgba(0,0,0,.18)}
.menu.msgmenu{top:auto;bottom:calc(96px + env(safe-area-inset-bottom));left:50%;right:auto;transform:translateX(-50%);min-width:240px}
.menu.msgmenu button.danger{color:var(--red,#c62828)}
.replybar .quote{flex:1;margin:0;cursor:default}
.replybar .rx{flex:none}
#app.chatmode .bd{overflow-x:hidden}
.msgs article.msg{touch-action:pan-y;position:relative}
.msg.swiping::before{content:'↩';position:absolute;left:-32px;top:50%;transform:translateY(-50%);width:26px;height:26px;border-radius:50%;background:rgba(127,127,127,.25);display:grid;place-items:center;font-size:15px;color:var(--ink)}
.msg.flash{animation:ohflash 1.7s ease-out}
#oh-lock{position:fixed;inset:0;z-index:9999;background:var(--bg);display:grid;place-items:center;padding:24px}
#oh-lock .lockcard{display:flex;flex-direction:column;align-items:center;gap:12px;max-width:320px;width:100%;text-align:center}
#oh-lock h2{margin:0;font-size:1.2em}
.pinin{font-size:1.6em;letter-spacing:.5em;text-align:center;width:100%;max-width:240px;padding:10px;border-radius:12px;border:1px solid var(--line);background:var(--soft);color:var(--ink)}
.sheet .pinin{display:block;margin:8px auto}
.note.bad{color:#c0392b}
.lockset select{padding:8px;border-radius:10px;border:1px solid var(--line);background:var(--soft);color:var(--ink)}
.shake{animation:ohshake .35s}
@keyframes ohshake{20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}
.ownphoto{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center}
.ownpic{width:120px;height:120px;border-radius:50%;overflow:hidden;background:var(--soft);display:grid;place-items:center;font-size:48px;border:3px solid var(--line)}
.ownpic img{width:100%;height:100%;object-fit:cover}
.reqpic{display:grid;place-items:center;margin:8px 0}
.reqpic img{width:220px;height:220px;max-width:70vw;max-height:70vw;border-radius:16px;object-fit:cover;box-shadow:0 2px 10px rgba(0,0,0,.2)}
@keyframes ohflash{0%,45%{box-shadow:0 0 0 3px rgba(31,157,99,.6)}100%{box-shadow:0 0 0 0 rgba(31,157,99,0)}}
.ab .av.head{width:38px;height:38px;font-size:14px;background:rgba(255,255,255,.25);margin-right:-2px;border:0;padding:0;cursor:pointer}
/* WhatsApp's font, sizes and weights (18 Dec 2026, Imam): the phone's own font (Roboto on Android, like WhatsApp),
   message text 15.5px normal, time 11px grey on the same line when it fits, names medium not bold. */
html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
body,button,input,select,textarea{font-family:Roboto,system-ui,-apple-system,'Segoe UI',sans-serif}
h1,h3{font-family:Roboto,system-ui,-apple-system,'Segoe UI',sans-serif;font-weight:500}
.msg{display:flex;flex-wrap:wrap;align-items:flex-end;column-gap:10px;max-width:82%;width:fit-content;border-radius:8px;padding:5px 8px 5px 9px;margin:0 0 4px;font-size:15.5px;line-height:1.35;font-weight:400}
.msg.me{margin-left:auto}
.msg>*{flex:1 1 100%;min-width:0}
.msg>.body{flex:0 1 auto;margin:1px 0;font-size:15.5px;font-weight:400}
.msg>.tm{flex:0 0 auto;margin:0 0 -2px auto;font-size:11px;line-height:1.6;font-weight:400;color:var(--mute);white-space:nowrap}
.msg>.del{flex:0 1 auto;margin:1px 0}
.who{font-size:13px;font-weight:500;margin-bottom:1px}
.role{font-size:11px;font-weight:400;padding:0 6px}
.msg+.daychip,.daychip:first-child{margin-top:6px}
.daychip{display:flex;justify-content:center;margin:10px 0 8px}
.daychip span{background:light-dark(#ffffff,#2a2050);color:var(--mute);font-size:12.5px;font-weight:400;padding:4px 12px;border-radius:8px;box-shadow:0 1px 1px rgba(27,20,48,.12)}
.filebtn{font-size:15px}
.ab .t{font-size:18px;font-weight:500;line-height:1.2}.ab .s{font-size:13px;font-weight:400}
.ab:has(~.bd.home) .t{font-size:18px}
.cn{font-size:16.5px;font-weight:500}.cp{font-size:14px;font-weight:400}.ct{font-size:12px}
.comp textarea{font-size:16px;font-weight:400;line-height:1.35;padding:10px 14px}
/* v27 One House look beside WhatsApp (18 Dec 2026) */
.ic{width:24px;height:24px;display:block;margin:auto;pointer-events:none}
.back .ic{width:24px;height:24px}.ab .ico .ic{width:22px;height:22px}
.ab .callbtn{background:none;color:#fff;box-shadow:none;width:44px;height:44px;border-radius:50%}
.ab .callbtn:active,.back:active{background:rgba(255,255,255,.18)}
.callbtns{gap:2px}
.chatmode .comp{background:light-dark(#ece6f6,#120a2e);border-top:0;align-items:flex-end;gap:6px;padding:6px 6px calc(6px + env(safe-area-inset-bottom))}
.comp .pill{flex:1;min-width:0;display:flex;align-items:flex-end;background:light-dark(#fff,#2a2050);border-radius:24px;box-shadow:0 1px 1px rgba(27,20,48,.14);padding:0 4px}
.comp .pill textarea{flex:1;border:0;background:transparent;border-radius:0;padding:12px 4px;outline:none;box-shadow:none}
.comp .icon.in{width:42px;height:48px;background:none;color:var(--mute);border-radius:50%}
.comp .icon.in .ic{width:24px;height:24px}
.comp .icon.send{width:48px;height:48px;background:var(--p);color:#fff}
.comp .icon.send .ic{width:22px;height:22px}
.msg{margin:0 0 2px}
.msg.first{margin-top:8px}
.msg.first:not(.me){border-top-left-radius:0}
.msg.first.me{border-top-right-radius:0}
.msg.media{padding:3px;position:relative}
.msg.media .att{margin:0}.msg.media .pic{width:min(270px,70vw);border-radius:6px}.msg.media .photo{max-height:340px}
.msg.media>.tm{position:absolute;right:9px;bottom:7px;color:#fff;text-shadow:0 0 3px rgba(0,0,0,.6);margin:0}
.msg.media>.tm .tick{color:#fff}
.msg.media>.who{padding:3px 6px 2px}
.att.voice{display:flex;align-items:center;gap:6px;width:min(290px,68vw);padding:4px 0 0}
.vplay{width:36px;height:40px;flex:none;border:0;background:none;color:var(--mute);padding:0;cursor:pointer}
.vplay .ic{width:34px;height:34px}
.vmid{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px;padding-top:12px}
.vtrack{position:relative;height:26px;display:flex;align-items:center;gap:2px;cursor:pointer}
.vtrack i{flex:1;min-width:2px;border-radius:2px;background:light-dark(#c7bedc,#5b4d8a)}
.vtrack i.done{background:var(--p)}
.vdot{position:absolute;top:50%;left:0;width:13px;height:13px;margin:-6.5px 0 0 -3px;border-radius:50%;background:var(--ok)}
.vtime{font-size:12px;color:var(--mute);line-height:1}
.vface{position:relative;flex:none;margin-left:6px}
.vface .av{width:52px;height:52px;font-size:18px}
.vmic{position:absolute;left:-6px;bottom:-2px;width:20px;height:20px;color:var(--ok)}
.vmic .ic{width:20px;height:20px}
.msg:has(.att.voice)>.tm{margin-top:-15px}
/* Videos (18 Dec 2026) */
#app.vmode{height:var(--vvh,100dvh);min-height:0;overflow:hidden}
#app.vmode .bd{flex:1;min-height:0;padding:0;overflow:hidden;background:#0d0820;position:relative}
.vwrap{position:absolute;inset:0;color:#fff}
.vfeed{position:absolute;inset:0;overflow-y:auto;scroll-snap-type:y mandatory;overscroll-behavior:contain;scrollbar-width:none}
.vfeed::-webkit-scrollbar{display:none}
.vchips{position:absolute;top:0;left:0;right:0;z-index:4;display:flex;gap:6px;overflow-x:auto;padding:10px 8px 16px;background:linear-gradient(rgba(13,8,32,.7),rgba(13,8,32,0));scrollbar-width:none}
.vchips::-webkit-scrollbar{display:none}
.vchips button{flex:none;border:0;border-radius:99px;padding:7px 13px;background:rgba(255,255,255,.18);color:#fff;font-size:13.5px;font-weight:500}
.vchips button[aria-pressed=true]{background:#fff;color:#2b1673}
.vchips .vwait{background:#f5b301;color:#1b1430;font-weight:600}
.vslide{position:relative;height:100%;scroll-snap-align:start;scroll-snap-stop:always;overflow:hidden;background:#0d0820}
.vbg{position:absolute;inset:-30px;background-size:cover;background-position:center;filter:blur(26px) brightness(.45)}
.vstage{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);aspect-ratio:16/9;background:#000}
.vslide.short .vstage{top:0;bottom:0;transform:none;aspect-ratio:auto}
.vstage img,.vstage iframe{position:absolute;inset:0;width:100%;height:100%;border:0;object-fit:cover}
.vposter{position:absolute;inset:0;margin:auto;width:72px;height:72px;border-radius:50%;border:0;background:rgba(0,0,0,.45);color:#fff}
.vposter .ic{width:40px;height:40px}
.vrail{position:absolute;right:6px;bottom:96px;z-index:3;display:flex;flex-direction:column;gap:14px;align-items:center}
.vrail button,.vrail .vstat{border:0;background:none;color:#fff;display:flex;flex-direction:column;align-items:center;gap:3px;font-size:12.5px;font-weight:500;text-shadow:0 1px 3px rgba(0,0,0,.6);padding:0}
.vrail .rb{width:46px;height:46px;border-radius:50%;background:rgba(255,255,255,.16);display:grid;place-items:center}
.vrail .on .rb{color:#ff4d6d}.vrail .vadd .rb{background:var(--p)}
.vinfo{position:absolute;left:0;right:64px;bottom:0;z-index:2;padding:40px 12px 16px;background:linear-gradient(rgba(13,8,32,0),rgba(13,8,32,.85))}
.vcat{display:inline-block;background:var(--p);border-radius:6px;padding:3px 8px;font-size:12px;font-weight:600}
.vtest{display:inline-block;margin-left:6px;background:#f5b301;color:#1b1430;border-radius:4px;padding:2px 6px;font-size:11px;font-weight:700}
.vtt{font-size:16px;font-weight:500;margin:6px 0 3px}.vby{font-size:13px;opacity:.82;margin:0}
.vempty{height:100%;display:grid;place-content:center;gap:10px;text-align:center;padding:70px 26px 20px;color:#fff}
.vempty .vbig{font-size:19px;font-weight:500;margin:0}.vempty p{margin:0;opacity:.85}
.vsheet-cover{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.5);display:flex;align-items:flex-end;justify-content:center}
.vsheet{width:100%;max-width:640px;background:var(--bg);color:var(--ink);border-radius:18px 18px 0 0;padding:12px 16px calc(18px + env(safe-area-inset-bottom));max-height:88dvh;overflow:auto}
.vsheet .grab{width:40px;height:4px;border-radius:2px;background:var(--line);margin:0 auto 8px}
.vsheet h2{font-size:18px;font-weight:500;margin:2px 0 10px}
.vsheet .lbl{display:block;font-size:13px;color:var(--mute);margin:10px 0 4px}
.vsheet input,.vsheet select{width:100%}
.vsheet .btn{width:100%;margin-top:12px}
.vlevels{display:grid;grid-template-columns:1fr 1fr;gap:2px 10px}
.vprev{display:flex;gap:10px;align-items:center;margin-top:8px}.vprev img{width:120px;aspect-ratio:16/9;object-fit:cover;border-radius:8px}
.note.bad{color:var(--red)}
.vrow{display:flex;align-items:center;gap:12px;width:100%;border:0;background:none;color:var(--ink);padding:9px 2px;border-bottom:1px solid var(--line);text-align:left;font-size:15.5px}
.vrow .av{width:42px;height:42px;flex:none}
.vplayer{position:fixed;inset:0;z-index:70;background:#000;display:flex;flex-direction:column;justify-content:center;color:#fff}
.vplayer .back{position:absolute;top:calc(8px + env(safe-area-inset-top));left:8px;z-index:2}
.vpframe{width:100%;aspect-ratio:16/9}.vpframe.short{aspect-ratio:9/16;max-height:80dvh;margin:0 auto;width:auto;height:80dvh}
.vpframe iframe{width:100%;height:100%;border:0}
.vptitle{padding:12px 16px;font-size:15px}
.vqtop{display:flex;gap:8px;padding:6px 8px;flex-wrap:wrap}.vqtop select{flex:1;min-width:180px}
.vq{display:flex;gap:10px;padding:10px 8px;border-bottom:1px solid var(--line)}
.vqthumb{position:relative;flex:none;width:128px;aspect-ratio:16/9;border:0;padding:0;border-radius:8px;overflow:hidden;background:#000;color:#fff}
.vqthumb img{width:100%;height:100%;object-fit:cover;display:block}.vqthumb .ic{position:absolute;inset:0;width:34px;height:34px}
.vqmain{min-width:0;flex:1}.vqt{margin:0;font-size:14.5px;font-weight:500}.vqs{margin:3px 0 6px;font-size:12.5px;color:var(--mute)}
.vqb{display:flex;gap:6px}.btn.sm{min-height:34px;padding:4px 14px;font-size:14px}
.vcardmsg{display:block;width:min(260px,70vw);border:0;padding:0;background:none;color:inherit;text-align:left;font:inherit;cursor:pointer}
.vcth{position:relative;display:block;aspect-ratio:16/9;border-radius:6px;overflow:hidden;background:#000;color:#fff}
.vcth img{width:100%;height:100%;object-fit:cover;display:block}.vcth .ic{position:absolute;inset:0;width:44px;height:44px;filter:drop-shadow(0 1px 3px rgba(0,0,0,.6))}
.vctt{display:block;font-weight:500;margin:5px 0 1px}.vcsub{display:block;font-size:12px;color:var(--mute)}
/* Child profiles (18 Dec 2026) */
.bbtn{display:block;width:calc(100% - 16px);margin:8px;text-align:left;border:0;font:inherit;cursor:pointer}
.pf-head{display:flex;gap:14px;align-items:center;padding:16px 12px}
.pf-head .av.big{width:64px;height:64px;font-size:22px}
.pf-name{font-size:19px;font-weight:500}.pf-sub{font-size:13.5px;color:var(--mute);margin-top:2px}
.pf{padding:10px 12px;border-bottom:1px solid var(--line);background:var(--bg)}
.pf-l{font-size:12.5px;color:var(--mute)}.pf-v{font-size:16px;margin-top:2px}
.pf-empty{color:var(--mute);font-style:italic}
.pf-open,.pf-waiting{background:light-dark(#fff8e1,#3a2f10)}
.pf-note{font-size:13.5px;margin:6px 0}
.pf input,.pf select{width:100%;margin:2px 0 8px}
.pf-ask{border:0;background:none;color:var(--p);font:500 13.5px Roboto,system-ui,sans-serif;padding:6px 0 0;cursor:pointer}
/* Premium child card (18 Dec 2026, Imam: "the photos looking premium") */
.pf-card{margin:12px;padding:24px 16px 20px;border-radius:26px;text-align:center;color:#fff;background:radial-gradient(120% 90% at 50% 0%,#7a54f0 0%,var(--p) 45%,var(--deep) 100%);box-shadow:0 10px 28px rgba(43,22,115,.28)}
.pf-photo{display:block;margin:0 auto 14px;width:176px;height:176px;border-radius:36px;object-fit:cover;border:4px solid rgba(255,255,255,.92);box-shadow:0 8px 22px rgba(0,0,0,.28);background:#fff;cursor:zoom-in}
.pf-ini{display:grid;place-items:center;font-size:52px;font-weight:600;color:var(--p);cursor:default}
.pf-card .pf-name{font-size:22px;font-weight:600;letter-spacing:.2px}
.pf-chips{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin:8px 0 4px}
.pf-chips span{background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.28);border-radius:99px;padding:4px 12px;font-size:13px}
.pf-card .pf-sub{color:rgba(255,255,255,.85);margin-top:6px}
.pf-sec{padding:14px 18px 6px;font-size:13px;font-weight:600;color:var(--p);text-transform:uppercase;letter-spacing:.6px}
.pf-list{margin:0 12px 6px;border-radius:18px;overflow:hidden;background:var(--bg);box-shadow:0 1px 3px rgba(27,20,48,.12)}
.pf-list .pf:last-child{border-bottom:0}
.kidav{object-fit:cover;padding:0;border-radius:14px!important}
.kidgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;padding:12px}
.kidcard{display:flex;flex-direction:column;align-items:center;gap:4px;border:0;border-radius:22px;padding:14px 10px 14px;background:var(--bg);box-shadow:0 2px 10px rgba(43,22,115,.14);color:var(--ink);font:inherit;cursor:pointer}
.kidpic{width:120px;height:120px;border-radius:28px;object-fit:cover;border:3px solid #fff;box-shadow:0 4px 14px rgba(43,22,115,.25);margin-bottom:6px;background:var(--pl)}
.kidini{display:grid;place-items:center;font-size:36px;font-weight:600;color:var(--p)}
.kidname{font-weight:600;font-size:15px;text-align:center}.kidclass{font-size:13px;color:var(--mute)}
/* Personal invite codes (19 Dec 2026) */
.row.dim{opacity:.55}
.codefl{max-width:320px;margin:0 auto;text-align:left}.codebox.small{max-width:140px;height:50px;font-size:22px;margin:0}
.addrow{display:flex;gap:10px;align-items:center}.addrow .btn{flex:1}.picks{margin-top:10px}.mono{font-family:'Roboto Mono',ui-monospace,monospace;letter-spacing:.5px}
.codebox{width:100%;max-width:320px;height:58px;border:2px solid var(--p);border-radius:16px;text-align:center;font:600 24px/1 'Roboto Mono',ui-monospace,monospace;letter-spacing:3px;text-transform:uppercase;margin:6px auto 12px;display:block}
.codeshow{margin:8px auto 14px;padding:14px 18px;border-radius:16px;background:var(--bg);border:2px dashed var(--p);color:var(--deep);text-align:center;font:700 26px/1 'Roboto Mono',ui-monospace,monospace;letter-spacing:3px}
/* Premium front page (19 Dec 2026, Imam: bolder, bigger, premium) */
.ab{background:linear-gradient(135deg,var(--deep) 0%,var(--p) 70%,#7a54f0 100%);box-shadow:0 2px 10px rgba(43,22,115,.25)}
.bd.home ~ .tabs,.tabs{box-shadow:0 -1px 6px rgba(27,20,48,.08)}
.ab .t{font-size:20px;font-weight:700;letter-spacing:.1px}
.ab .crest{width:46px;height:46px;border-radius:50%;background:#fff;box-shadow:0 0 0 2px rgba(255,255,255,.5)}
.searchbar{display:flex;align-items:center;gap:12px;width:calc(100% - 20px);margin:12px 10px 6px;padding:0 18px;height:50px;border:0;border-radius:26px;background:light-dark(#efeaf9,#241a4d);color:var(--mute);font:400 16px Roboto,system-ui,sans-serif;text-align:left;cursor:text}
.searchbar .ic{width:24px;height:24px;margin:0;color:var(--mute)}
.crow{min-height:82px;padding:0 10px;gap:14px}
.crow .av,.crow .avw .av{width:56px;height:56px;font-size:19px;font-weight:600}
.av.avlogo{object-fit:cover;background:#fff;padding:2px;border:1px solid var(--line);border-radius:50%}
.cn{font-size:17px;font-weight:600}
.cp{font-size:14.5px}
.ct{font-size:12.5px}.ct.new{color:#1fa855;font-weight:700}
.ub{background:#1fa855;min-width:24px;height:24px;line-height:24px;font-size:12.5px}
.tabs .tb-n{background:#1fa855;font-weight:700}
.pin{flex:none;width:20px;height:20px;color:var(--mute);transform:rotate(30deg)}.pin .ic{width:20px;height:20px}
.cbot{gap:6px}
/* v41 (19 Dec 2026, Imam): softer text than before, white top bar so the school name and logo show clearly */
.ab .t{font-weight:500;font-size:19px;letter-spacing:.2px}.ab .s{font-weight:400}
.cn,.n,.kidname{font-weight:500}.cn{font-size:16.5px}.cp{font-size:14px}
.av,.crow .av,.crow .avw .av,.kidini{font-weight:500}
.ct.new,.ub,.tabs .tb-n,.tick{font-weight:500}
.tb button,.who,.link,.fl,.btn,.ab .s.live{font-weight:500}
.cv-name,.card .big{font-weight:600}
@media (prefers-color-scheme:light){
.ab{background:#fff;color:var(--ink);box-shadow:0 1px 0 var(--line)}
.ab .t{color:var(--deep)}.ab .s{opacity:1;color:var(--mute)}
.ab .kebab,.ab .ico,.ab .back,.ab .callbtn{color:#3d3656}
.ab .kebab:active,.ab .ico:active,.ab .callbtn:active,.ab .back:active{background:rgba(27,20,48,.08)}
.ab .av.head{background:var(--pl);color:var(--p)}
.ab input.find{background:#f1eef8}
.ab .crest{box-shadow:0 0 0 1px var(--line)}
}
.fab.ext{width:64px;height:64px;padding:0;border-radius:18px;font-size:11.5px;font-weight:500;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;line-height:1}
.fab.ext span{font-size:22px;line-height:1}
.toast{transition:opacity .4s}.toast.fade{opacity:0}
.toast.top{top:calc(18px + env(safe-area-inset-top));bottom:auto;z-index:30;background:rgba(20,14,40,.82);font-size:14px;text-align:center}
.mtabs{display:flex;gap:8px;margin:6px 0 8px;overflow-x:auto}
.mtabs button{flex:none;border:0;border-radius:18px;padding:8px 14px;background:var(--soft);color:var(--ink);font:500 14px Roboto,system-ui,sans-serif}
.mtabs button[aria-selected="true"]{background:var(--p);color:#fff}
.cv-dir{font-size:13px;opacity:.85;letter-spacing:.3px;margin-bottom:6px}
input.find.inline{width:100%;height:44px;border:1px solid #cfc6ea;border-radius:22px;padding:0 16px;margin:4px 0 8px;background:#fff;color:#1b1430;font:16px Roboto,system-ui,sans-serif}`;
  document.head.append(st);
})();

// Chat screen like WhatsApp (18 Dec 2026, Imam): the app is exactly as tall as the visible screen, so when
// the phone keyboard opens the newest message stays just above the typing box instead of hiding behind it.
function toBottom() { const b = $('.bd'); if (b) b.scrollTop = b.scrollHeight; }
(function fitScreen() {
  const vv = window.visualViewport;
  const fit = () => {
    const nearEnd = (() => { const b = $('.bd'); return !!b && b.scrollHeight - b.scrollTop - b.clientHeight < 200; })();
    document.documentElement.style.setProperty('--vvh', Math.round(vv ? vv.height : innerHeight) + 'px');
    if (root()?.classList.contains('chatmode')) {
      if (scrollY) scrollTo(0, 0);                                // the page itself never scrolls in a chat
      if (nearEnd || document.activeElement?.matches?.('.comp textarea')) requestAnimationFrame(toBottom);
    }
  };
  fit();
  (vv || window).addEventListener('resize', fit);
  vv?.addEventListener('scroll', () => { if (root()?.classList.contains('chatmode') && scrollY) scrollTo(0, 0); });
})();

// Laid out like WhatsApp (18 Dec 2026, Imam): Chats is the home screen; everything else, the admin
// pages included, sits in the three-dot menu at the top right and opens with a back arrow.
// Home (Chats and Calls) is like WhatsApp's first screen: school logo and name on one line, search,
// three dots, and the Chats / Calls tabs at the bottom (18 Dec 2026, Imam).
const HOME = ['chats', 'videos', 'calls'];
function frame(title, sub, body, backTo) {
  if (!backTo && !HOME.includes(S.tab)) backTo = () => go('chats');
  const home = !backTo && S.house && S.me;
  const bar = h('header', { class: 'ab' },
    backTo ? h('button', { class: 'back', 'aria-label': 'Back', onclick: backTo }, icon('back')) : houseLogo(S.house),
    h('div', { class: 'tt' }, h('div', { class: 't', title }, title), sub && h('div', { class: 's' }, sub)),
    home ? h('button', { class: 'ico', 'aria-label': 'Search', title: 'Search', onclick: () => openSearch(bar) }, icon('search')) : null,
    home ? h('button', { class: 'kebab', 'aria-label': 'Menu', 'aria-haspopup': 'menu', onclick: openMenu }, '⋮') : null);
  const main = h('main', { class: 'bd' + (home ? ' home' : '') }, body);
  if (!home) return [bar, main];
  main.querySelector('.fab')?.classList.add('up');
  const unread = Object.values(S.unread || {}).filter(n => n > 0).length;
  const tab = (id, icon, label, n, what) => h('button', { 'aria-current': String(S.tab === id), onclick: () => S.tab !== id && go(id) },
    h('span', { class: 'ti', 'aria-hidden': 'true' }, icon), label, n ? h('span', { class: 'tb-n', 'aria-label': n + ' ' + what }, n > 99 ? '99+' : n) : null);
  return [bar, main, h('nav', { class: 'tabs', 'aria-label': 'Home' }, tab('chats', '💬', 'Chats', unread, 'chats unread'),
    tab('videos', '🎬', 'Videos', S.tab === 'videos' ? 0 : S.videoNew, 'new videos'), tab('calls', '📞', 'Calls'))];
}
// Search, like WhatsApp: the top bar turns into a search box that filters chats and people.
function openSearch(bar) {
  const old = [...bar.childNodes];
  const list = $('.bd');
  const kept = list ? [...list.childNodes] : [];
  const what = isParent() ? 'Search chats, people and my children' : 'Search chats, people and pupils';
  const box = h('input', { class: 'find', type: 'search', placeholder: what, 'aria-label': what, enterkeyhint: 'search' });
  let ask = 0, pupils = [], wait;
  const close = () => { bar.replaceChildren(...old); list?.replaceChildren(...kept); };
  bar.replaceChildren(h('button', { class: 'back', 'aria-label': 'Close search', onclick: close }, icon('back')), box);
  box.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  const draw = () => {
    const q = box.value.trim().toLowerCase();
    if (!q) return list?.replaceChildren(...kept);
    const chats = S.chats.filter(c => (chatName(c) + ' ' + previewText(c)).toLowerCase().includes(q));
    const inChat = new Set(S.chats.filter(c => c.kind === 'direct').map(c => chatName(c)));
    const people = [...S.members.values()].filter(p => p.user_id !== S.me.user_id && p.status === 'active' &&
      (!isParent() || p.role !== 'parent') && !inChat.has(p.display_name) &&
      (p.display_name + ' ' + labelFor(p)).toLowerCase().includes(q));
    list?.replaceChildren(
      chats.length ? h('div', { class: 'sec' }, 'Chats') : null, ...chats.map(chatRow),
      people.length ? h('div', { class: 'sec' }, 'People') : null,
      ...people.map(p => h('button', { class: 'crow', onclick: () => busy(null, () => messagePerson(p)) },
        avatar(p, null, { bg: 'var(--p)' }),
        h('span', { class: 'cmain' }, h('span', { class: 'ctop' }, h('span', { class: 'cn' }, p.display_name), roleTag(p.role)),
          h('span', { class: 'cbot' }, h('span', { class: 'cp' }, labelFor(p)))))),
      pupils.length ? h('div', { class: 'sec' }, isParent() ? 'My children' : 'Pupils') : null,
      ...pupils.map(pupilRow),
      !chats.length && !people.length && !pupils.length ? h('p', { class: 'note', style: 'padding:16px' }, 'Nothing matches "' + box.value.trim() + '".') : null);
  };
  // Pupils come from the database, which decides who may see whom: admins every pupil, teachers the pupils
  // of their class groups, parents only their own children (pupil_search, v41).
  const findPupils = () => {
    clearTimeout(wait); const q = box.value.trim(), me = ++ask;
    if (q.length < 2) { pupils = []; return draw(); }
    draw();
    wait = setTimeout(async () => {
      const found = await OH.pupilSearch(S.house.id, q).catch(() => []);
      if (me === ask) { pupils = found; draw(); }
    }, 250);
  };
  const pupilRow = c => h('button', { class: 'crow', onclick: () => {
      if (c.can_open) { S.childId = c.id; return go('child'); }
      const chat = S.chats.find(x => x.id === c.class_chat); if (chat) openChat(chat);
    } },
    h('span', { class: 'av', style: 'background:var(--gold);color:#241000' }, initials(c.full_name)),
    h('span', { class: 'cmain' }, h('span', { class: 'ctop' }, h('span', { class: 'cn' }, c.full_name), h('span', { class: 'tag t-off' }, 'Pupil')),
      h('span', { class: 'cbot' }, h('span', { class: 'cp' }, [c.class_name, c.admission_no].filter(Boolean).join(' · ')))));
  box.addEventListener('input', findPupils);
  box.focus();
}
function openMenu() {
  const open = document.querySelector('.menu-cover');
  if (open) { open.remove(); return; }                            // a second tap on the three dots closes it
  // 27 Dec 2026 (Imam): every item has an icon, in one order: chats, school records, add-ons, settings.
  // An add-on that is off still shows for the school admins with a padlock, so they know it exists.
  const H = S.house || {};
  // 27 Dec 2026 (Imam): the company Gmail's own tools come first, with ID cards one tap away
  const items = [...(S.cardMaster ? [['🛡', 'Super admin', () => go('superadmin')], ['🪪', 'ID cards (pupils and staff)', idCardsMenu]] : []),
    ['💬', 'Members (start a chat)', newChatForm],
    ...(isAdmin() ? [['👥', 'New group', newGroupForm]] : []),
    ...(isParent() ? [['👨‍👩‍👧', 'My children', () => go('children')]] : []),
    ...(isAdmin() ? [['🧑‍💼', 'Manage members', () => go('members')], ['📊', 'School dashboard', () => go('dashboard')], ['🎒', 'Students register', () => go('students')],
      ['🏫', 'Classes and class teachers', () => go('classes')], ['➕', 'Add a class', addClassForm], ['🧒', 'Pupils\' profiles', () => go('children')], ['🎫', 'Join cards (used and unused)', () => go('cardsview')]] : []),
    ...(!isAdmin() && isClassTeacher() ? [['🎒', 'Students register (my class)', () => go('students')]] : []),
    ...(isStaff() && H.addon_student_att ? [['📋', 'Student attendance', () => { S.attPart = 'pupils'; go('attendance'); }, 'pro']] : []),
    ...(isStaff() && H.addon_staff_att ? [['🕘', 'Staff attendance', () => { S.attPart = 'staff'; go('attendance'); }, 'pro']] : []),
    ...(isAdmin() && H.addon_payroll ? [['💰', 'Staff payroll', () => go('payroll'), 'pro']] : []),
    ...(H.addon_assignments ? [['📝', 'Assignments', () => go('assignments'), 'pro']] : []),
    ...(isAdmin() ? [['student_att', 'Student attendance'], ['staff_att', 'Staff attendance'], ['payroll', 'Staff payroll'], ['pta', 'PTA forum'], ['assignments', 'Assignments']]
      .filter(([k]) => !({ student_att: H.addon_student_att, staff_att: H.addon_staff_att, payroll: H.addon_payroll, pta: H.pta_forum, assignments: H.addon_assignments })[k])
      .map(([k, t]) => ['🔒', t, () => lockedAddon(k), 'pro']) : []),
    ...(isAdmin() && (attOn() || H.addon_payroll) ? [['⚙️', 'School settings (attendance, payroll)', () => go('schoolsettings')]] : []),
    ...(isAdmin() ? [['🎬', 'Video channels', () => go('videochannels')], ['🔐', 'Security', () => go('security')], ['📅', 'Plan', () => go('plan')]] : []),
    ...(safeHttps(H.portal_url) ? [['🌐', 'School app (results, attendance, fees)', () => awayOnPurpose() || window.open(safeHttps(H.portal_url), '_blank', 'noopener,noreferrer')]] : []),
    ['🌐', LANG === 'ha' ? raw('English') : raw('Hausa'), () => setLang(LANG === 'ha' ? 'en' : 'ha')],
    ['📲', 'Install app', installFromMenu],                            // every member, every phone (20 Dec 2026, Imam)
    ['⚙️', 'Settings', () => go('me')],
    ['🚪', 'Sign out', async () => { if (!await ask('Sign out of One House on this phone? Alerts stop on this phone. The app lock is switched off too.', 'Sign out')) return; await signOutHere(); }]];
  const key = e => { if (e.key === 'Escape') close(); };
  const menu = h('div', { class: 'menu', role: 'menu' },
    items.map(([ic, label, act, pro]) => h('button', { role: 'menuitem', class: ic === '🔒' ? 'locked' : null, onclick: e => { e.stopPropagation(); close(); act(); } }, h('span', { class: 'mi', 'aria-hidden': 'true' }, ic), label, pro ? proBadge() : null)));
  // 27 Dec 2026 (Imam): the signed-in Gmail at the top of the menu (like AppSheet shows it), so it's clear which account this phone uses
  const who = h('div', { class: 'menu-who', 'aria-label': 'Signed in account' }, h('b', {}, S.me?.display_name || ''),
    h('span', {}, (S.cardMaster ? 'Super admin · ' : '') + (ROLE[S.me?.role] || S.me?.role || '') + (S.house ? ' · ' + S.house.name : '')), h('small', {}, '…'));
  OH.currentUser().then(u => { who.querySelector('small').textContent = u?.email || ''; }).catch(() => {});
  menu.prepend(who);
  const cover = h('div', { class: 'menu-cover', onclick: () => close() }, menu);
  const close = () => { cover.remove(); document.removeEventListener('keydown', key); };
  document.addEventListener('keydown', key); document.body.append(cover); menu.querySelector('button')?.focus();
}
async function go(tab) {
  stopChat(); stopVideos(); stopScan(); S.tab = tab; navTo(tab); remember({ tab, child: tab === 'child' ? S.childId : null }); document.querySelector('.menu-cover')?.remove();
  const screens = { attendance: tabAttendance, attscan: tabAttScan, attreport: tabAttReport, schoolsettings: tabSchoolSettings, staffpay: tabStaffPay, payroll: tabPayroll, cardsview: tabCardsView, superadmin: tabSuperAdmin, assignments: tabAssignments, dashboard: tabDashboard, students: tabStudents, parents: tabParents, children: tabChildren, child: tabChild, chats: tabChats, joining: tabJoining, videos: tabVideos, videoqueue: tabVideoQueue, videochannels: tabVideoChannels, calls: tabCalls, members: tabMembers, invitecards: tabInviteCards, joincards: tabJoinCards, classes: tabClasses, security: tabSecurity, plan: tabPlan, me: tabMe };
  try { const view = await screens[tab](); inGo = true; SUB = 0; show(...view); } catch (e) { toast(e.message, true); } finally { inGo = false; }
}


// A locked add-on (27 Dec 2026, Imam): say what it does, and let the school admin ask to switch it on. Nothing is sent outside One House.
const ADDON_INFO = {
  student_att: ['Student attendance', 'Take the register by scanning pupils\' ID cards, by ticking names, or "mark all present". Parents get a One House message when their child arrives, leaves or is absent. Includes printable pupil ID cards and a report with PDF.'],
  staff_att: ['Staff attendance', 'Staff scan their own ID card in and out. Late arrivals and absences are counted for each month, and admins can excuse a day (sick or permission). Includes staff ID cards.'],
  payroll: ['Staff payroll', 'Monthly payroll: earnings, deductions (lateness, absence, advance, tax, pension, cooperative) and net pay. Approve, print payslips and one bank transfer list, and send each staff member their own payslip in One House.'],
  assignments: ['Assignments', 'Teachers post homework for a class with a due date. Parents see it for each of their children and tick it when it is done, and the teacher sees who has finished.'],
  pta: ['PTA forum', 'One forum for every parent and staff member, run by the PTA chairman, the secretary and the school admins. They open it when a matter comes up and close it as a notice board.'] };
const proBadge = () => h('span', { class: 'pro-b', title: 'One House Pro' }, 'PRO');
function lockedAddon(k) {
  const [t, what] = ADDON_INFO[k];
  const b = h('button', { class: 'btn wide', onclick: () => busy(b, async () => {
    const r = await OH.addonRequest(S.house.id, k);
    toast(r === 'already' ? 'You already asked. AHLIY IMAM Software Solutions will switch it on for you.' : 'Request sent to AHLIY IMAM Software Solutions.');
    b.disabled = true; b.textContent = 'Asked';
  }) }, 'Ask to switch on');
  // The super admin (company Gmail) switches it on right here instead of asking
  const now = S.cardMaster ? h('button', { class: 'btn wide', onclick: () => busy(now, async () => {
    if (k === 'pta') await OH.setPtaFeature(S.house.id, true); else await OH.setAddon(S.house.id, k, true);
    S.house[{ student_att: 'addon_student_att', staff_att: 'addon_staff_att', payroll: 'addon_payroll', pta: 'pta_forum' }[k]] = true;
    toast(t + ' switched on for ' + S.house.name); setTimeout(() => location.reload(), 700);
  }) }, '✅ Switch on now (super admin)') : null;
  show(...frame('🔒 ' + t, 'One House Pro add-on, not switched on', [h('div', { class: 'card' }, h('p', {}, what),
    h('p', { class: 'note' }, 'This add-on is part of One House Pro. Only AHLIY IMAM Software Solutions switches it on. Your request goes to them inside One House.')), now || b], () => go('chats')));
}
async function addonRequestsCard() {
  const list = await OH.addonRequestsOpen().catch(() => []);
  return h('div', { class: 'card' }, h('h3', {}, '📥 Add-on requests from schools: ' + list.length),
    ...(list.length ? list.map(r => h('div', { class: 'row' }, h('span', { class: 'grow' }, h('span', { class: 'n' }, r.house + ': ' + (ADDON_INFO[r.addon]?.[0] || r.addon)),
      h('span', { class: 'l' }, 'Asked by ' + (r.by || 'an admin') + ' on ' + dayOf(r.at) + '. Switching it on closes the request.')),
      h('button', { class: 'link', onclick: e => busy(e.currentTarget, async () => { await OH.addonRequestClose(r.id); toast('Request closed'); go('superadmin'); }) }, 'Close'))) : [h('p', { class: 'note' }, 'No school is waiting for an add-on.')]));
}

// Pinned attendance card for parents (27 Dec 2026, Imam): one ring per child at the top of the chat with the school,
// this term's attendance %, updated from the register. Tap for the breakdown. The server gives each parent only their own children.
let ATTKIDS = { at: 0, list: [] };
async function attKids() {
  if (Date.now() - ATTKIDS.at > 60000) ATTKIDS = { at: Date.now(), list: await OH.attMyChildren(S.house.id).catch(() => []) };
  return ATTKIDS.list;
}
const attPct = k => { const n = k.present + k.absent + k.sick + k.permission; return n ? Math.round(100 * k.present / n) : null; };
function attRing(pct, size = 40) {
  const r = 15, L = 2 * Math.PI * r, v = pct ?? 0, col = pct === null ? '#9aa3b2' : pct >= 90 ? '#1fa855' : pct >= 75 ? '#e08a00' : '#d0202a';
  const el = h('span', { class: 'att-ring', style: 'width:' + size + 'px;height:' + size + 'px' });
  el.innerHTML = `<svg viewBox="0 0 40 40" width="${size}" height="${size}"><circle cx="20" cy="20" r="${r}" fill="none" stroke="#e4def5" stroke-width="5"/><circle cx="20" cy="20" r="${r}" fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(L * v / 100).toFixed(1)} ${L.toFixed(1)}" transform="rotate(-90 20 20)"/><text x="20" y="24" text-anchor="middle" font-size="11" font-weight="700" fill="${col}">${pct === null ? '–' : pct + '%'}</text></svg>`;
  return el;
}
async function attPin(c) {
  const kids = await attKids();
  if (!kids.length) return null;
  return h('div', { class: 'att-pin', role: 'region', 'aria-label': 'Attendance this term' }, h('span', { class: 'att-pin-t' }, '📌 Attendance'),
    ...kids.map(k => h('button', { class: 'att-kid', onclick: () => attBreakdown(k, c) }, attRing(attPct(k)),
      h('span', { class: 'att-kid-n' }, h('b', {}, k.name.split(' ')[0]), h('small', {}, (k.class || '') + ' · ' + k.present + ' of ' + (k.present + k.absent + k.sick + k.permission) + ' days')))));
}
function attBreakdown(k, c) {
  const L = { present: ['Present', '#1fa855'], absent: ['Absent', '#d0202a'], sick: ['Sick', '#e08a00'], permission: ['Permission', '#5b34d6'] };
  const fromTxt = new Date(k.from + 'T12:00').toLocaleDateString([], { day: 'numeric', month: 'short' });
  const tile = (n, t, col) => h('div', { class: 'dash-card', style: col ? 'border-top:3px solid ' + col : '' }, h('b', {}, String(n)), h('span', {}, t));
  show(...frame(k.name, (k.class || '') + ' · attendance since ' + fromTxt, [
    h('div', { style: 'display:flex;justify-content:center;margin:8px 0' }, attRing(attPct(k), 120)),
    h('div', { class: 'dash-cards' }, tile(k.present, 'Present', '#1fa855'), tile(k.absent, 'Absent', '#d0202a'), tile(k.sick, 'Sick', '#e08a00'), tile(k.permission, 'Permission', '#5b34d6'), tile(k.late, 'Late arrivals', '#f5b301')),
    h('p', { class: 'note' }, 'The percentage is the days present out of the days the register was taken. It updates by itself from the school register.'),
    ...(k.days || []).map(d => { const [t, col] = L[d.status] || [d.status, '#9aa3b2'];
      return h('div', { class: 'row' }, h('span', { class: 'av', style: 'color:#fff;background:' + col }, t[0]),
        h('span', { class: 'grow' }, h('span', { class: 'n' }, new Date(d.day + 'T12:00').toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' }) + ' · ' + t + (d.late ? ' (late)' : '')),
          h('span', { class: 'l' }, [d.in ? 'in ' + tmOf(d.in) : '', d.out ? 'out ' + tmOf(d.out) : ''].filter(Boolean).join(' · ') || ' '))); })],
    () => openChat(c)));
}

// School admins (27 Dec 2026, Imam): only the super admin gives or removes school-admin access; 2 per house.
async function schoolAdminsScreen() {
  const d = await OH.saAdminList(S.house.id);
  const admins = d.people.filter(p => (p.role === 'owner' || p.role === 'admin') && !p.company);
  const row = p => {
    const is = p.role === 'owner' || p.role === 'admin';
    const b = p.company ? h('span', { class: 'tag t-admin' }, 'Super admin') : h('button', { class: is ? 'link danger' : 'btn ghost', onclick: () => busy(b, async () => {
      if (!await ask(is ? 'Remove ' + p.name + ' as a school admin of ' + S.house.name + '? They stay in the school as staff.' : 'Make ' + p.name + ' a school admin of ' + S.house.name + '? They will see everything the school admins see.', is ? 'Remove' : 'Make admin', is)) return;
      await OH.saSetAdmin(S.house.id, p.user, !is); toast(is ? p.name + ' is no longer an admin' : p.name + ' is now a school admin'); schoolAdminsScreen();
    }) }, is ? 'Remove' : 'Make admin');
    return h('div', { class: 'row' }, h('span', { class: 'grow' }, h('span', { class: 'n' }, p.name, ' ', is && !p.company ? h('span', { class: 'tag t-admin' }, 'School admin') : null),
      h('span', { class: 'l' }, (ROLE[p.role] || p.role) + (p.title ? ' · ' + p.title : ''))), b);
  };
  show(...frame('School admins', S.house.name, [h('p', { class: 'note' }, admins.length + ' of ' + d.limit + ' school admins. Both admins see everything the same. Only AHLIY IMAM Software Solutions gives or removes this access; the PTA chairman and secretary are chosen inside the PTA forum.'),
    ...d.people.map(row)], () => go('superadmin')));
}
// ---------- Attendance and payroll add-ons (27 Dec 2026, Imam) ----------
// Three paid extras, each switched on by AHLIY IMAM Software Solutions only: student attendance, staff attendance, staff payroll.
// The server checks every rule (who may mark, who may see salaries); these screens only show what the server allows.
const naira = n => '₦' + Number(n || 0).toLocaleString('en-NG', { maximumFractionDigits: 2 });
const tmOf = iso => iso ? new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '';
const lagosDay = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Lagos' });
const attOn = () => !!(S.house?.addon_student_att || S.house?.addon_staff_att);
const monthName = ym => new Date(ym + '-01T12:00').toLocaleDateString([], { month: 'long', year: 'numeric' });

function addonsCard() {
  const row = (key, field, title, note) => {
    const on = !!S.house[field];
    const b = h('button', { class: 'btn' + (on ? ' ghost' : ''), onclick: () => busy(b, async () => {
      if (!await ask((on ? 'Switch off ' : 'Switch on ') + title + ' for ' + S.house.name + '?' + (on ? ' It disappears from the app; what was saved is kept.' : ' It is a paid extra for the school.'), on ? 'Switch off' : 'Switch on', false)) return;
      await OH.setAddon(S.house.id, key, !on); S.house[field] = !on; toast(title + (on ? ' switched off' : ' switched on')); go('superadmin');
    }) }, on ? 'Switch off' : 'Switch on');
    return h('div', { class: 'row' }, h('span', { class: 'grow' }, h('span', { class: 'n' }, title + ': ' + (on ? 'ON' : 'OFF'), proBadge()), h('span', { class: 'l' }, note)), b);
  };
  return h('div', { class: 'card' }, h('h3', {}, '🧩 One House Pro add-ons for this school'),
    h('p', { class: 'note' }, 'Paid extras. Only AHLIY IMAM Software Solutions sees these switches; the server refuses everyone else.'),
    row('student_att', 'addon_student_att', 'Student attendance', 'ID card scan or tick list; parents get a message'),
    row('staff_att', 'addon_staff_att', 'Staff attendance', 'Staff scan in and out; late and absent days counted'),
    row('payroll', 'addon_payroll', 'Staff payroll', 'Payslips, bank list, payslips sent to each staff'),
    row('assignments', 'addon_assignments', 'Assignments', 'Homework with a due date; parents tick it done'));
}

// ---------- Assignments (27 Dec 2026, Imam) ----------
// Staff post homework for a class with a due date. Parents see it for each of their own children and tick it done.
// Nothing is sent out: the list is only in One House.
const lagosToday = () => new Date(Date.now() + 3600e3).toISOString().slice(0, 10);   // Africa/Lagos is UTC+1
const dueText = d => { const t = lagosToday(); const day = new Date(d + 'T12:00:00Z').toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' });
  return d < t ? 'Was due ' + day : d === t ? 'Due today' : 'Due ' + day; };
async function tabAssignments() {
  if (!S.house?.addon_assignments) throw new Error('Assignments are not switched on for this school.');
  const list = await OH.asgList(S.house.id);
  const t = lagosToday();
  const head = a => h('span', { class: 'grow' }, h('span', { class: 'n' }, a.title),
    h('span', { class: 'l' }, [a.subject, a.class_name, dueText(a.due_on)].filter(Boolean).join(' · ')),
    a.details ? h('span', { class: 'l', style: 'white-space:pre-wrap' }, a.details) : null,
    h('span', { class: 'l' }, 'Set by ' + (a.by || 'a teacher')));
  const body = [];
  if (isStaff()) {
    body.push(h('button', { class: 'btn wide', onclick: e => busy(e.currentTarget, assignmentForm) }, '➕ New assignment'));
    // 27 Dec 2026 (Imam): at 4 PM each day, parents of pupils who have not finished an assignment due tomorrow get a reminder
    body.push(h('p', { class: 'note' }, tr('At 4 PM the day before an assignment is due, parents of pupils who have not marked it done get a reminder from the teacher who posted it.')));
    if (isAdmin()) body.push(h('button', { class: 'btn ghost wide', onclick: e => busy(e.currentTarget, async () => {
      const n = await OH.asgRemindNow(S.house.id); toast(n ? n + (n === 1 ? ' reminder sent' : ' reminders sent') : 'Nothing to send: no parent is waiting for a reminder for tomorrow'); }) }, '🔔 Send tomorrow\'s reminders now'));
    if (!list.length) body.push(h('p', { class: 'note' }, 'No assignments yet. Post one, and parents of that class see it with its due date.'));
    for (const a of list) {
      const del = (a.mine || isAdmin()) ? h('button', { class: 'btn ghost', onclick: e => busy(e.currentTarget, async () => {
        if (!await ask('Remove "' + a.title + '" for ' + a.class_name + '? Parents stop seeing it.', 'Remove')) return;
        await OH.asgDelete(S.house.id, a.id); toast('Assignment removed'); go('assignments'); }) }, 'Remove') : null;
      const who = h('button', { class: 'btn ghost', onclick: e => busy(e.currentTarget, () => assignmentPupils(a)) }, a.done + ' of ' + a.pupils + ' done');
      body.push(h('div', { class: 'card' }, h('div', { class: 'row' }, head(a)), h('div', { class: 'acts' }, who, del)));
    }
  } else {
    if (!list.length) body.push(h('p', { class: 'note' }, 'No assignments for your children yet. When a teacher posts one, it shows here with its due date.'));
    for (const a of list) {
      const kids = (a.kids || []).map(k => {
        const b = h('button', { class: 'btn' + (k.done ? ' ghost' : ''), onclick: () => busy(b, async () => {
          await OH.asgMark(S.house.id, a.id, k.child_id, !k.done); toast(k.done ? 'Marked not done' : k.name.split(' ')[0] + ': done'); go('assignments'); }) },
          k.done ? '✓ Done' : 'Mark done');
        return h('div', { class: 'row' }, h('span', { class: 'grow' }, h('span', { class: 'n' }, k.name)), b);
      });
      const late = a.due_on < t && (a.kids || []).some(k => !k.done);
      body.push(h('div', { class: 'card' + (late ? ' b-warn' : '') }, h('div', { class: 'row' }, head(a)), ...kids));
    }
  }
  return frame('Assignments', S.house.name, body);
}
async function assignmentForm() {
  if (!isStaff()) throw new Error('Only teachers and school admins can post assignments.');
  const classes = await OH.classList(S.house.id);
  const mine = myClassNames();
  const cls = h('select', {}, h('option', { value: '' }, '— Choose the class —'), ...classes.map(r => h('option', { value: r.class_name }, r.class_name)));
  if (mine.length === 1) cls.value = mine[0];
  const subject = h('input', { maxlength: '60', placeholder: 'e.g. Mathematics' });
  const title = h('input', { maxlength: '120', placeholder: 'e.g. Exercise 4, page 23' });
  const details = h('textarea', { maxlength: '2000', rows: '4', placeholder: 'What to do (optional)' });
  const tomorrow = new Date(Date.now() + 3600e3 + 86400e3).toISOString().slice(0, 10);
  const due = h('input', { type: 'date', min: lagosToday(), value: tomorrow });
  const save = h('button', { class: 'btn wide', onclick: () => busy(save, async () => {
    if (!cls.value) throw new Error('Choose the class.');
    await OH.asgAdd(S.house.id, cls.value, subject.value.trim(), title.value.trim(), details.value.trim(), due.value);
    toast('Assignment posted for ' + cls.value); go('assignments');
  }) }, 'Post assignment');
  show(...frame('New assignment', S.house.name, [h('label', { class: 'fl' }, 'Class', cls), h('label', { class: 'fl' }, 'Subject', subject),
    h('label', { class: 'fl' }, 'Title', title), h('label', { class: 'fl' }, 'Details', details), h('label', { class: 'fl' }, 'Due date', due),
    h('p', { class: 'note' }, 'Parents of this class see it in Assignments and tick it when their child has done it.'), save], () => go('assignments')));
}
async function assignmentPupils(a) {
  const rows = await OH.asgPupils(S.house.id, a.id);
  const done = rows.filter(r => r.done_at), notyet = rows.filter(r => !r.done_at);
  show(...frame(a.title, a.class_name + ' · ' + dueText(a.due_on), [
    h('div', { class: 'card' }, h('h3', {}, '✓ Done (' + done.length + ')'), ...(done.length ? done.map(r => h('div', { class: 'row' }, h('span', { class: 'grow n' }, r.name), h('span', { class: 'l' }, dayOf(r.done_at)))) : [h('p', { class: 'note' }, 'Nobody yet.')])),
    h('div', { class: 'card' }, h('h3', {}, 'Not yet (' + notyet.length + ')'), ...(notyet.length ? notyet.map(r => h('div', { class: 'row' }, h('span', { class: 'grow n' }, r.name))) : [h('p', { class: 'note' }, 'Everyone is done.')]))],
    () => go('assignments')));
}
async function tabAttendance() {
  if (!isStaff() || !attOn()) throw new Error('Attendance is not switched on for this school.');
  // 27 Dec 2026 (Imam): two menu items, each with its own add-on and padlock. Each opens only its own part.
  if (S.attPart === 'staff' && !S.house.addon_staff_att) S.attPart = 'pupils';
  if (S.attPart !== 'staff' && !S.house.addon_student_att) S.attPart = 'staff';
  const part = S.attPart === 'staff' ? 'staff' : 'pupils';
  const body = [];
  if (part === 'staff') {
    const [me, geo] = await Promise.all([OH.attMyStaff(S.house.id).catch(() => null), OH.attGeoGet(S.house.id).catch(() => null)]);
    const st = !me || !me.time_in ? (me?.status === 'excused' ? 'Excused today.' : me?.status === 'absent' ? 'Marked absent today.' : 'Not signed in yet today.')
      : 'In at ' + tmOf(me.time_in) + (me.late ? ' (late)' : ' (on time)') + (me.time_out ? ' · out at ' + tmOf(me.time_out) : '');
    body.push(h('div', { class: 'card' }, h('h3', {}, '🧑‍🏫 My attendance'), h('p', {}, st),
      h('p', { class: 'note' }, 'Late after ' + (me?.late_time || '08:00') + '. This month: ' + (me?.month_present || 0) + ' days in, ' + (me?.month_late || 0) + ' late. Scan in when you arrive and again when you leave.'),
      h('button', { class: 'btn wide', onclick: () => { S.scanMode = 'staff'; go('attscan'); } }, '📷 Scan my staff ID card'),
      geo?.on ? h('div', { class: 'acts' }, h('button', { class: 'btn', disabled: !!me?.time_in, onclick: () => selfieClock('in') }, '🤳 Clock in'),
        h('button', { class: 'btn', disabled: !me?.time_in || !!me?.time_out, onclick: () => selfieClock('out') }, '🤳 Clock out')) : null,
      geo?.on ? h('p', { class: 'note' }, 'Selfie clock-in works only within ' + geo.radius_m + ' m of the school. Your location is read once when you tap, never tracked.') : null));
    body.push(h('button', { class: 'btn ghost wide', onclick: () => staffDaysScreen(null, 'My attendance') }, '🗓 My days: in, out and hours'));
    if (isAdmin() && geo?.on) body.push(h('div', { class: 'card' }, h('h3', {}, '🤳 Selfie clock-ins today'),
      h('button', { class: 'btn ghost wide', onclick: () => selfiesScreen() }, 'See today\'s selfies')));
  }
  if (part === 'pupils') {
    const classes = isAdmin() ? (await OH.rootsClasses(S.house.id)).map(c => c['Class Title']) : myClassNames();
    body.push(h('div', { class: 'card' }, h('h3', {}, '🎒 Pupils\' register'),
      classes.length ? h('div', { class: 'acts', style: 'justify-content:flex-start;flex-wrap:wrap' }, ...classes.map(c => h('button', { class: 'btn ghost', onclick: () => registerScreen(c) }, c)))
        : h('p', { class: 'note' }, 'You are not a class teacher, so there is no register for you to take. You can still scan pupils\' ID cards at the gate.'),
      h('button', { class: 'btn wide', onclick: () => { S.scanMode = 'pupils'; go('attscan'); } }, '📷 Scan pupils\' ID cards'),
      h('p', { class: 'note' }, 'First scan of the day = arrived, the next scan = left. Parents get a One House message each time, and when a child is marked absent.')));
  }
  if (isAdmin()) body.push(h('div', { class: 'card' }, h('h3', {}, 'For the school admins'),
    h('button', { class: 'btn ghost wide', onclick: () => { ATT.view = part; go('attreport'); } }, part === 'staff' ? '📊 Staff attendance report and PDF' : '📊 Pupils\' attendance report and PDF'),
    part === 'staff' ? h('button', { class: 'btn ghost wide', onclick: () => go('schoolsettings') }, '⚙️ Late time and excused days') : null));
  return frame(part === 'staff' ? 'Staff attendance' : 'Student attendance', new Date().toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' }), body);
}

// 27 Dec 2026 (Imam): selfie + location clock-in for staff, beside the card scan. Location is read once at the tap.
function hereNow() {
  return new Promise((ok, no) => {
    if (!navigator.geolocation) return no(new Error('This phone cannot give a location.'));
    navigator.geolocation.getCurrentPosition(p => ok(p.coords), e => no(new Error(e.code === 1 ? 'Allow One House to use your location, then try again.' : 'Your phone could not find its location. Switch on Location and try again.')),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
  });
}
async function selfieClock(side) {
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 640 } }, audio: false }); }
  catch { return toast('Allow One House to use the camera, then try again.', true); }
  const video = h('video', { autoplay: true, playsinline: true, muted: true, style: 'width:100%;max-width:360px;aspect-ratio:1;object-fit:cover;border-radius:50%;transform:scaleX(-1);display:block;margin:8px auto;background:#000' });
  video.srcObject = stream;
  const stop = () => stream.getTracks().forEach(t => t.stop());
  const res = h('p', { class: 'note', style: 'text-align:center' }, 'Look at the camera, then tap the button. Your location is checked at the same moment.');
  const snap = h('button', { class: 'btn wide' }, side === 'in' ? '📸 Take selfie and clock in' : '📸 Take selfie and clock out');
  snap.onclick = () => busy(snap, async () => {
    const cv = document.createElement('canvas'), side = Math.min(video.videoWidth, video.videoHeight) || 480, sz = 360;
    cv.width = cv.height = sz;
    cv.getContext('2d').drawImage(video, (video.videoWidth - side) / 2, (video.videoHeight - side) / 2, side, side, 0, 0, sz, sz);
    let photo = cv.toDataURL('image/webp', 0.7); if (!photo.startsWith('data:image/webp')) photo = cv.toDataURL('image/jpeg', 0.7);
    res.textContent = 'Checking your location…';
    const c = await hereNow();
    const r = await OH.attSelfieClock(S.house.id, side, c.latitude, c.longitude, c.accuracy, photo.split(',')[1]);
    stop();
    const msg = r.action === 'in' ? '✅ Clocked in at ' + tmOf(r.at) + (r.late ? ' (late, after ' + r.late_time + ')' : ' (on time)')
      : '👋 Clocked out at ' + tmOf(r.at) + (r.time_in ? ' · ' + hrs((new Date(r.at) - new Date(r.time_in)) / 3600000) + ' at school today' : '');
    toast(msg); go('attendance');
  }).catch(() => {});
  window.addEventListener('popstate', stop, { once: true });
  show(...frame(side === 'in' ? 'Clock in' : 'Clock out', S.house.name, [video, res, snap], () => { stop(); go('attendance'); }));
}
const hrs = n => { const m = Math.round(n * 60); return Math.floor(m / 60) + 'h ' + String(m % 60).padStart(2, '0') + 'm'; };
async function staffDaysScreen(user, title) {
  await busy(null, async () => {
    const list = await OH.attStaffDays(S.house.id, user, null, null);
    const tot = list.reduce((a, d) => a + (d.hours || 0), 0), n = list.filter(d => d.hours).length;
    show(...frame(title || 'Attendance', 'Last 30 days', [h('p', { class: 'note' }, n ? n + ' full days, ' + hrs(tot) + ' in all, about ' + hrs(tot / n) + ' a day.' : 'No full day (in and out) yet in the last 30 days.'),
      ...(list.length ? list.map(d => h('div', { class: 'row' }, h('span', { class: 'av', style: 'color:#fff;background:' + (d.in ? (d.late ? '#e08a00' : '#1fa855') : d.status === 'excused' ? '#5b34d6' : '#d0202a') }, d.in ? (d.how === 'selfie' ? '🤳' : '✓') : d.status === 'excused' ? 'E' : '✕'),
        h('span', { class: 'grow' }, h('span', { class: 'n' }, new Date(d.day + 'T12:00').toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' })),
          h('span', { class: 'l' }, d.in ? 'In ' + tmOf(d.in) + (d.late ? ' (late)' : '') + ' · ' + (d.out ? 'out ' + tmOf(d.out) + ' · ' + hrs(d.hours) : 'not clocked out') + ' · ' + (d.how === 'selfie' ? 'selfie' : 'card')
            : d.status === 'excused' ? 'Excused' + (d.reason ? ': ' + d.reason : '') : 'Absent'))))
        : [h('p', { class: 'note' }, 'Nothing recorded yet.')])], () => user ? go('attreport') : go('attendance')));
  });
}
async function selfiesScreen() {
  await busy(null, async () => {
    const list = await OH.attSelfies(S.house.id, null);
    show(...frame('Selfie clock-ins', 'Today', [h('p', { class: 'note' }, 'Check that each face is the staff member. Distance is how far from the school\'s saved spot the phone said it was.'),
      ...(list.length ? list.map(x => h('div', { class: 'row' }, h('img', { src: 'data:image/webp;base64,' + x.photo, style: 'width:64px;height:64px;border-radius:50%;object-fit:cover;flex:none', alt: '' }),
        h('span', { class: 'grow' }, h('span', { class: 'n' }, x.name), h('span', { class: 'l' }, (x.side === 'in' ? 'In at ' : 'Out at ') + tmOf(x.at) + ' · ' + x.dist_m + ' m from school'))))
        : [h('p', { class: 'note' }, 'Nobody has clocked in with a selfie today.')])], () => go('attendance')));
  });
}
async function registerScreen(cls, day) {
  await busy(null, async () => {
    const today = lagosDay(); day = day && day <= today ? day : today;
    const list = await OH.attClassList(S.house.id, cls, day);
    // 27 Dec 2026 (Imam): date (today by default; admins pick an earlier day), time (now by default), and four marks.
    // Sick and Permission mean the parent already told the school, so no alarm goes to the parent.
    const ST = { present: ['✓', '#1fa855', 'Present'], absent: ['✕', '#d0202a', 'Absent'], sick: ['S', '#e08a00', 'Sick'], permission: ['P', '#5b34d6', 'Permission'] };
    const NEXT = { undefined: 'present', present: 'absent', absent: 'sick', sick: 'permission', permission: 'present' };
    const mark = new Map(list.filter(r => r.status).map(r => [r.sid, r.status]));
    const dateIn = h('input', { type: 'date', value: day, max: today, 'aria-label': 'Register date' });
    if (!isAdmin()) dateIn.disabled = true;
    dateIn.addEventListener('change', () => { if (dateIn.value && dateIn.value !== day) registerScreen(cls, dateIn.value); });
    const nowT = new Date().toLocaleTimeString('en-GB', { timeZone: 'Africa/Lagos', hour: '2-digit', minute: '2-digit' });
    const timeIn = h('input', { type: 'time', value: nowT, 'aria-label': 'Register time' });
    const dayText = new Date(day + 'T12:00').toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const box = h('div', {}), count = h('p', { class: 'note' });
    const typed = h('input', { class: 'find inline', placeholder: 'Type a Student ID and press Enter to mark present', 'aria-label': 'Student ID' });
    const tally = () => { const t = { present: 0, absent: 0, sick: 0, permission: 0 }; for (const v of mark.values()) t[v]++; t.none = list.length - mark.size; return t; };
    const draw = () => {
      const t = tally();
      count.textContent = list.length + ' pupils · ' + t.present + ' present · ' + t.absent + ' absent · ' + t.sick + ' sick · ' + t.permission + ' permission · ' + t.none + ' not marked. Tap a name to change it: Present, Absent, Sick, Permission.';
      box.replaceChildren(...(list.length ? list.map(r => { const m = mark.get(r.sid), st = ST[m] || ['?', '#9aa3b2', 'Not marked'];
        return h('button', { class: 'row pp-hit', onclick: () => { mark.set(r.sid, NEXT[m]); draw(); } },
          h('span', { class: 'av', style: 'color:#fff;background:' + st[1] }, st[0]),
          h('span', { class: 'grow' }, h('span', { class: 'n' }, r.name), h('span', { class: 'l' }, r.sid + ' · ' + st[2]
            + (r.time_in ? ' · in ' + tmOf(r.time_in) : '') + (r.time_out ? ' · out ' + tmOf(r.time_out) : '')))); }) : [h('p', { class: 'note' }, 'No pupil is registered in ' + cls + ' this term.')]));
    };
    typed.addEventListener('keydown', e => { if (e.key !== 'Enter') return; const r = list.find(x => x.sid === typed.value.trim());
      if (!r) return toast('No pupil in ' + cls + ' has that ID', true); mark.set(r.sid, 'present'); typed.value = ''; toast(r.name + ': present'); draw(); });
    const saveIt = async btn => busy(btn, async () => {
      const items = [...mark].map(([sid, status]) => ({ sid, status }));
      if (!items.length) throw new Error('Mark at least one pupil first.');
      const t = tally();
      if (t.none && !await ask(t.none + (t.none === 1 ? ' pupil is' : ' pupils are') + ' not marked yet, so they are not counted at all, not even as absent. Save the others anyway?', 'Save anyway', false)) return;
      if (day !== today && !await ask('Save the register for ' + dayText + '? Parents are not sent messages for an earlier day.', 'Save', false)) return;
      const r = await OH.attMark(S.house.id, cls, items, 'tick', day, timeIn.value || null);
      toast('Saved: ' + r.present + ' present, ' + r.absent + ' absent, ' + r.sick + ' sick, ' + r.permission + ' permission.' + (r.messages ? ' ' + r.messages + (r.messages === 1 ? ' parent' : ' parents') + ' told.' : ''));
      go('attendance');
    });
    const save1 = h('button', { class: 'btn', onclick: () => saveIt(save1) }, 'Save register');
    const save2 = h('button', { class: 'btn wide', onclick: () => saveIt(save2) }, 'Save register');
    const all = h('button', { class: 'btn ghost', onclick: () => { list.forEach(r => mark.set(r.sid, 'present')); draw(); toast('All marked present. Now tap the ones who are absent, sick or on permission.'); } }, '✓ Mark all present');
    draw();
    show(...frame('Register: ' + cls, dayText, [h('div', { class: 'acts' }, h('label', { class: 'fl' }, 'Date', dateIn), h('label', { class: 'fl' }, 'Time', timeIn)),
      h('p', { class: 'note' }, day === today ? 'Parents get a message for Present and Absent when you save. Sick and Permission send no alarm.' + (isAdmin() ? ' To mark or correct an earlier day, change the date.' : ' Only the school admins can change an earlier day.') : 'Earlier day: saving corrects that day; parents are not sent messages.'),
      count, h('div', { class: 'acts' }, all, save1), typed, box, save2], () => go('attendance')));
  });
}

// The scanner: the phone camera reads the QR on a pupil's or staff ID card. Works with BarcodeDetector, or jsQR where that is missing.
let SCAN = null;
function stopScan() { if (!SCAN) return; SCAN.live = false; SCAN.stream?.getTracks().forEach(t => t.stop()); SCAN = null; }
const SCAN_SEEN = new Map();   // card + action -> when it was last read, kept across scanner screens
let SCAN_BUSY = false;          // one card is handled at a time, whichever scanner screen read it
async function tabAttScan() {
  if (!isStaff() || !attOn()) throw new Error('Attendance is not switched on for this school.');
  const staff = S.scanMode === 'staff';
  stopScan();
  const me = { live: true, last: '', lastAt: 0, busy: false, face: staff ? 'user' : 'environment' };
  SCAN = me;
  const video = h('video', { class: 'scan-v', playsinline: '', muted: '', autoplay: '' });
  // 27 Dec 2026 (Imam): the camera shows it is scanning (frame, moving line, label), flashes green with a beep when it reads a card,
  // pauses so the same card is not read again and again, and shows one big result. One in and one out a day (the server refuses more).
  // 27 Dec 2026 (Imam): in a house set to Buttons, staff pick Clock in or Clock out before scanning (super admin chooses the mode)
  const mode = staff ? await OH.attScanMode(S.house.id).catch(() => 'auto') : 'auto';
  me.side = mode === 'buttons' ? (S.scanSide || 'in') : null;
  const sideBtns = mode === 'buttons' ? h('div', { class: 'acts seg' }) : null;
  const drawSide = () => sideBtns?.replaceChildren(...[['in', '🟢 Clock in'], ['out', '🔵 Clock out']].map(([k, t]) => h('button', { class: 'btn' + (me.side === k ? '' : ' ghost'), 'aria-pressed': String(me.side === k),
    onclick: () => { me.side = S.scanSide = k; me.last = ''; SCAN_SEEN.clear(); drawSide(); label.textContent = (k === 'in' ? 'Clock in: ' : 'Clock out: ') + 'hold the card inside the box'; } }, t)));
  const label = h('div', { class: 'scan-lab' }, me.side ? (me.side === 'in' ? 'Clock in: ' : 'Clock out: ') + 'hold the card inside the box' : 'Scanning… hold the card inside the box');
  drawSide();
  const wrapV = h('div', { class: 'scan-wrap' }, video, h('div', { class: 'scan-box' }, h('i'), h('i'), h('i'), h('i'), h('div', { class: 'scan-line' })), label);
  const res = h('div', { class: 'scan-res' }, staff ? 'Hold your staff ID card in front of the camera.' : 'Hold a pupil\'s ID card in front of the camera.');
  const log = h('div', { class: 'scan-log' });
  const typed = h('input', { class: 'find inline', placeholder: staff ? 'Or type your Staff ID and press Enter' : 'Or type a Student ID and press Enter', 'aria-label': 'Type an ID' });
  const beep = ok => { try { const A = me.ac ||= new (window.AudioContext || window.webkitAudioContext)(), o = A.createOscillator(), g = A.createGain();
    o.frequency.value = ok ? 1250 : 380; g.gain.value = 0.18; o.connect(g); g.connect(A.destination); o.start(); o.stop(A.currentTime + (ok ? 0.15 : 0.35)); } catch { /* no sound */ } };
  const pic = b64 => b64 ? h('img', { src: 'data:' + (b64.startsWith('/9j/') ? 'image/jpeg' : 'image/webp') + ';base64,' + b64, alt: '', style: 'width:72px;height:72px;border-radius:50%;object-fit:cover;float:left;margin:0 12px 4px 0;border:3px solid #fff' }) : '';
  const show2 = (cls, big, small, photo) => { res.className = 'scan-res big ' + cls; res.replaceChildren(pic(photo), h('b', {}, big), small ? h('small', {}, small) : '', h('div', { style: 'clear:both' })); };
  const handle = async code => {
    // the same card for the same action is ignored for 60 seconds, even if the scanner screen was opened again (27 Dec 2026, Imam)
    const key = code + '|' + (me.side || ''), seen = SCAN_SEEN.get(key);
    if (me.busy || SCAN_BUSY || (seen && Date.now() - seen < 60000)) return;
    me.busy = SCAN_BUSY = true; me.last = code; me.lastAt = Date.now(); SCAN_SEEN.set(key, Date.now());
    wrapV.classList.add('hit'); label.textContent = 'Card read ✓'; navigator.vibrate?.(120); beep(true);
    try {
      const r = await OH.attScan(S.house.id, code, me.side);
      const who = r.name + (r.class ? ' · ' + r.class : ''), tin = r.time_in ? tmOf(r.time_in) : '', tout = r.time_out ? tmOf(r.time_out) : '';
      if (r.action === 'again') { show2('again', '🟡 ' + who, r.time_out ? 'Already ' + (r.kind === 'pupil' ? 'left' : 'clocked out') + ' at ' + tout + ' (in at ' + tin + '). Nothing saved.'
          : 'Already ' + (r.kind === 'pupil' ? 'arrived' : 'clocked in') + ' at ' + tin + '. ' + (me.side ? 'Tap Clock out to clock out.' : 'Scan again after 10 minutes to ' + (r.kind === 'pupil' ? 'mark leaving' : 'clock out') + '.') + ' Nothing saved.', r.photo); beep(false); }
      else if (r.action === 'in') show2(r.late ? 'late' : 'ok', (r.late ? '🟠 ' : '🟢 ') + who, (r.kind === 'pupil' ? 'Arrived at ' : 'Clocked in at ') + tmOf(r.at) + (r.late ? ' (late, after ' + r.late_time + ')' : r.kind === 'staff' ? ' (on time)' : '') + (r.told ? ' · parent told' : ''), r.photo);
      else show2('out', '🔵 ' + who, (r.kind === 'pupil' ? 'Left at ' : 'Clocked out at ') + tmOf(r.at) + (tin ? ' · in at ' + tin : '') + (r.told ? ' · parent told' : ''), r.photo);
      if (r.action !== 'again') log.prepend(h('div', { class: 'l' }, res.textContent));
    } catch (e) { show2('bad', '⛔ ' + e.message, ''); navigator.vibrate?.([60, 60, 60]); beep(false); }
    finally { SCAN_BUSY = false; setTimeout(() => { me.busy = false; wrapV.classList.remove('hit'); label.textContent = me.side ? (me.side === 'in' ? 'Clock in: ' : 'Clock out: ') + 'hold the card inside the box' : 'Scanning… hold the card inside the box'; }, 2500); }   // pause after each read
  };
  typed.addEventListener('keydown', e => { if (e.key === 'Enter' && typed.value.trim()) { me.last = ''; SCAN_SEEN.delete(typed.value.trim() + '|' + (me.side || '')); handle(typed.value.trim()); typed.value = ''; } });
  const start = async () => {
    me.stream?.getTracks().forEach(t => t.stop());
    try {
      me.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: me.face }, audio: false });
      if (!me.live) return me.stream.getTracks().forEach(t => t.stop());
      video.srcObject = me.stream; await video.play().catch(() => {});
    } catch (e) { res.className = 'scan-res bad'; res.textContent = 'The camera did not open (' + (e.message || e) + '). Allow the camera for One House, or type the ID below.'; label.textContent = 'Camera off'; }
  };
  const flip = h('button', { class: 'btn ghost', onclick: () => { me.face = me.face === 'user' ? 'environment' : 'user'; start(); } }, '🔄 Switch camera');
  (async () => {
    await start();
    let detect = null;
    if ('BarcodeDetector' in window) { try { const bd = new BarcodeDetector({ formats: ['qr_code'] }); detect = async () => (await bd.detect(video))[0]?.rawValue; } catch { detect = null; } }
    if (!detect) {
      try {
        const { default: jsQR } = await import('https://esm.sh/jsqr@1.4.0');
        const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
        detect = async () => { if (!video.videoWidth) return null; const w = 480, hh = Math.round(480 * video.videoHeight / video.videoWidth);
          cv.width = w; cv.height = hh; cx.drawImage(video, 0, 0, w, hh); return jsQR(cx.getImageData(0, 0, w, hh).data, w, hh)?.data; };
      } catch { res.textContent = 'This phone can\'t read QR codes offline. Type the ID below.'; return; }
    }
    while (me.live) { try { const v = await detect(); if (v) handle(v); } catch { /* next frame */ } await new Promise(r => setTimeout(r, 250)); }
  })();
  return frame(staff ? 'Scan my staff card' : 'Scan pupils\' ID cards', S.house.name, [sideBtns, wrapV, res, h('div', { class: 'acts' }, flip), typed, log], () => go('attendance'));
}

const COMPANY_SITE = 'https://ais-company-website.aisoftwaressolutions.workers.dev/';
async function idCardsMenu() {
  if (!S.cardMaster) throw new Error('ID cards are issued by AHLIY IMAM Software Solutions only.');
  show(...frame('ID cards', S.house.name, [h('p', { class: 'note' }, 'Issued by AHLIY IMAM Software Solutions only: 10 per A4 page, the size of a bank card, with photo and QR for attendance scanning.'),
    h('button', { class: 'btn wide', onclick: e => busy(e.currentTarget, idCardsChoose) }, '🎒 Pupils\' ID cards (choose a class)'),
    h('button', { class: 'btn wide', onclick: e => busy(e.currentTarget, () => idCardsPrint(true, null)) }, '🧑‍🏫 Staff ID cards')], () => go('chats')));
}
// Pupil and staff ID cards: 85.6 × 54 mm (bank-card size), 10 on an A4 page, with photo and QR.
async function idCardsChoose() {
  const classes = (await OH.rootsClasses(S.house.id)).map(c => c['Class Title']);
  if (!S.cardMaster) throw new Error('ID cards are issued by AHLIY IMAM Software Solutions only.');
  show(...frame('Pupils\' ID cards', 'Choose a class', [h('p', { class: 'note' }, '10 cards on each A4 page, the size of a bank card. A pupil with no passport photo gets an empty photo box: the school adds photos in the Students register.'),
    h('button', { class: 'btn wide', onclick: () => busy(null, () => idCardsPrint(false, null)) }, 'Whole school'),
    ...classes.map(c => h('button', { class: 'btn ghost wide', onclick: () => busy(null, () => idCardsPrint(false, c)) }, c))], () => go('superadmin')));
}
// 27 Dec 2026 (Imam): choose who gets cards first: tick names, or give a number range, then make the PDF or card printer files
async function idCardsPrint(staff, cls) {
  const [all, tot] = await Promise.all([OH.attIdCards(S.house.id, cls, staff), OH.dashTotals(S.house.id).catch(() => ({}))]);
  if (!all.length) throw new Error('Nobody to print here.');
  const boxes = all.map(() => h('input', { type: 'checkbox', checked: true }));
  const count = h('b', {}, ''), go2 = h('button', { class: 'btn wide' }, '');
  const upd = () => { const n = boxes.filter(b => b.checked).length; count.textContent = n + ' of ' + all.length + ' ticked'; go2.textContent = '🪪 Make ' + n + ' card' + (n === 1 ? '' : 's') + ': both-sides printing'; go2.disabled = !n; go3.textContent = '🪪 Make ' + n + ': front and back side by side'; go3.disabled = !n; };
  boxes.forEach(b => b.addEventListener('change', upd));
  const from = h('input', { type: 'number', min: '1', max: String(all.length), value: '1', inputmode: 'numeric', style: 'width:5.5em' });
  const to = h('input', { type: 'number', min: '1', max: String(all.length), value: String(all.length), inputmode: 'numeric', style: 'width:5.5em' });
  const range = h('button', { class: 'btn ghost', onclick: () => { const a = Math.max(1, +from.value || 1), z = Math.min(all.length, +to.value || all.length);
    boxes.forEach((b, i) => { b.checked = i + 1 >= a && i + 1 <= z; }); upd(); } }, 'Tick only these');
  const allBtn = h('button', { class: 'link', onclick: () => { boxes.forEach(b => { b.checked = true; }); upd(); } }, 'Select all');
  const none = h('button', { class: 'link', onclick: () => { boxes.forEach(b => { b.checked = false; }); upd(); } }, 'Clear');
  const go3 = h('button', { class: 'btn ghost wide' }, '');
  go2.onclick = e => busy(e.currentTarget, () => idCardsMake(staff, cls, all.filter((_, i) => boxes[i].checked), tot, 'duplex'));
  go3.onclick = e => busy(e.currentTarget, () => idCardsMake(staff, cls, all.filter((_, i) => boxes[i].checked), tot, 'pairs'));
  upd();
  show(...frame(staff ? 'Staff ID cards' : 'Pupils\' ID cards' + (cls ? ': ' + cls : ''), S.house.name, [
    h('p', { class: 'note' }, 'Tick who should get a card, or give a number range from the list. Then make them: you get an A4 PDF (front and back pages) and, for plastic card printers, a picture of each side.'),
    h('div', { class: 'acts', style: 'justify-content:flex-start;align-items:center;gap:8px' }, 'From number', from, 'to', to, range),
    h('div', { class: 'acts', style: 'justify-content:space-between' }, count, h('span', {}, allBtn, ' · ', none)), go2, go3,
    h('p', { class: 'note' }, 'Both-sides printing: fronts on one page, backs on the next. Side by side: each card\'s front and back next to each other on one page, for print shops.'),
    ...all.map((r, i) => h('label', { class: 'row', style: 'cursor:pointer' }, boxes[i], h('span', { class: 'av', style: 'background:var(--p);color:#fff' }, String(i + 1)),
      h('span', { class: 'grow' }, h('span', { class: 'n' }, r.name), h('span', { class: 'l' }, [r.idn, r.line1].filter(Boolean).join(' · ') + (r.photo ? '' : ' · no photo')))))],
    () => staff ? idCardsMenu() : busy(null, idCardsChoose)));
}
async function idCardsMake(staff, cls, list, tot, layout = 'duplex') {
  if (!list.length) throw new Error('Tick at least one person.');
  const sc = tot.school || {}, logo = safeHttps(sc.logo) || safeHttps(S.house.logo_url) || '', base = new URL('./', location.href).href;
  const site = safeHttps(await OH.houseWebsite(S.house.id).catch(() => null)) || COMPANY_SITE;
  const issuedShort = new Date().toISOString().slice(5, 7) + '/' + new Date().toISOString().slice(2, 4);
  let qrSvg = () => '';
  try { const { default: qrcode } = await import('https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/+esm');
    qrSvg = t => { const q = qrcode(0, 'M'); q.addData(t); q.make(); return q.createSvgTag({ cellSize: 2, margin: 0, scalable: true }); }; } catch { /* no QR offline */ }
  // 27 Dec 2026 (Imam): bank-card style like the hospital patient card. Pupils lie down (landscape), staff stand up (portrait).
  // Gold chip, raised-look ID number, school crest, ais mark; the small QR on the front is the attendance scan code.
  const SN = escH((sc.name || S.house.name).toUpperCase()), MO = escH(sc.motto || ''), AIS = escH(base) + 'img/ais-logo-264.webp';
  const crest = logo ? `<img class="ac-lg" src="${escH(logo)}" crossorigin="anonymous">` : '';
  const wm = logo ? `<img class="ac-wm" src="${escH(logo)}" crossorigin="anonymous">` : '';
  const chip = '<span class="ac-chip"><i></i><i></i><i></i></span><span class="ac-nfc">)))</span>';
  const photo = r => `<div class="ac-ph">${r.photo ? `<img src="data:${r.photo.startsWith('/9j/') ? 'image/jpeg' : 'image/webp'};base64,${r.photo}">` : '<span>PHOTO</span>'}</div>`;
  const num = r => escH(String(r.idn || '').toUpperCase().replace(/[\/_-]+/g, ' '));
  const card = r => `<div class="ic ac" data-idn="${escH(r.idn || r.name)}">${wm}<div class="ac-hd">${crest}<div class="ac-sn"><b>${SN}</b><small>${MO}</small></div></div>
<div class="ac-mid"><div class="ac-l"><div class="ac-kind">STUDENT ID CARD<small>${escH(r.line1 || '')}</small></div><div class="ac-cr">${chip}</div>
<div class="ac-no">${num(r)}</div><div class="ac-meta"><div><small>CLASS</small>${escH(r.line1 || '')}</div><div><small>ISSUED</small>${escH(issuedShort)}</div></div><div class="ac-nm">${escH(r.name)}</div></div>
<div class="ac-r">${photo(r)}<div class="ac-qa"><div class="ac-qr">${qrSvg(r.code)}</div><img class="ac-ais" src="${AIS}"></div></div></div></div>`;
  const cardV = r => `<div class="ic ac icv acv" data-idn="${escH(r.idn || r.name)}">${wm}<div class="ac-hd">${crest}<div class="ac-sn"><b>${SN}</b><small>${MO}</small></div></div>
<div class="ac-kind">STAFF ID CARD</div><div class="acv-row"><div class="ac-cr">${chip}</div>${photo(r)}<img class="ac-ais" src="${AIS}"></div>
<div class="ac-nm">${escH(r.name)}</div><div class="acv-rl">${escH(r.line1 || '')}</div><div class="ac-no">${num(r)}</div>
<div class="acv-bt"><div class="ac-meta"><div><small>ISSUED</small>${escH(issuedShort)}</div>${r.line2 ? `<div><small>DEPT</small>${escH(r.line2)}</div>` : ''}</div><div class="ac-qr">${qrSvg(r.code)}</div></div></div>`;
  // The back: magnetic-stripe look, signature box, owner and return lines, QR to the school's website
  const siteQr = qrSvg(site), siteTxt = site.replace(/^https:\/\//, '').replace(/\/$/, '');
  const back = r => `<div class="ic ab${staff ? ' icv abv' : ''}" data-idn="${escH(r.idn || r.name)}"><div class="ab-mag"></div><div class="ab-body"><div class="ab-l">
<div class="ab-cap">AUTHORISED SIGNATURE</div><div class="ab-sig"></div>
<div class="ab-t">${staff ? 'STAFF' : 'STUDENT'} IDENTITY CARD</div>
<p>This card belongs to <b>${escH(sc.name || S.house.name)}</b>. It is for identification and attendance only, and is not transferable.</p>
<p class="ab-ret">If found, please return to ${escH(sc.address || S.house.name)}.</p></div>
<div class="ab-q">${siteQr}<small>Scan for our website</small><b>${escH(String(r.idn || ''))}</b></div></div>
<div class="ab-ft"><span>${SN} · NOT TRANSFERABLE</span><span>POWERED BY AHLIY IMAM SOFTWARE SOLUTIONS</span></div></div>`;
  // Front page, then its back page mirrored so each back lands behind its front when printed on both sides (flip on the long edge)
  const pages = [];
  if (layout === 'pairs') {
    // 27 Dec 2026 (Imam): for print shops, each card's front and back side by side on one sheet (one-sided printing)
    const per = staff ? 3 : 5;
    for (let i = 0; i < list.length; i += per)
      pages.push('<div class="jc-page icp icp2' + (staff ? ' icpv' : '') + '">' + list.slice(i, i + per).map(r => '<div class="icpair">' + (staff ? cardV : card)(r) + back(r) + '</div>').join('') + '</div>');
  } else {
    const per = staff ? 9 : 10;
    for (let i = 0; i < list.length; i += per) {
      const part = list.slice(i, i + per), cls2 = 'jc-page icp' + (staff ? ' icpv' : '');
      pages.push('<div class="' + cls2 + '">' + part.map(staff ? cardV : card).join('') + '</div>', '<div class="' + cls2 + ' icpb">' + part.map(back).join('') + '</div>');
    }
  }
  const css = `#cardsheet .icp,#cardsheet .icp *{box-sizing:border-box;margin:0;padding:0}#cardsheet .icp{background:#fff;padding:7mm 15mm;display:flex;flex-wrap:wrap;align-content:flex-start;gap:3mm 8mm;font-family:Arial,Helvetica,sans-serif;color:#1f1640}
#cardsheet .ic{width:85.6mm;height:54mm;border:.3mm solid #c9c0e8;border-radius:3mm;overflow:hidden;display:flex;flex-direction:column;background:#fff}
#cardsheet .ic-top{display:flex;align-items:center;gap:2mm;padding:1.6mm 2.5mm;background:#2b1673;color:#fff;height:11mm}#cardsheet .ic-lg{width:8mm;height:8mm;object-fit:contain;background:#fff;border-radius:1.2mm}
#cardsheet .ic-sn b{display:block;font-size:2.9mm;line-height:1.1}#cardsheet .ic-sn small{display:block;font-size:1.9mm;opacity:.9;font-style:italic}
#cardsheet .ic-band{background:#f5b301;color:#2b1673;font-weight:800;font-size:2.3mm;text-align:center;padding:.6mm 0;letter-spacing:.4mm}
#cardsheet .ic-body{flex:1;display:flex;gap:2mm;padding:2mm 2.5mm}#cardsheet .ic-ph{width:21mm;height:25mm;border:.3mm solid #c9c0e8;border-radius:1.5mm;overflow:hidden;display:flex;align-items:center;justify-content:center;color:#b0a8cc;font-size:2mm}
#cardsheet .ic-ph img{width:100%;height:100%;object-fit:cover}#cardsheet .ic-tx{flex:1;font-size:2.3mm;line-height:1.45;min-width:0}#cardsheet .ic-tx i{font-style:normal;color:#6b6480;display:inline-block;width:8mm}
#cardsheet .ic-nm{font-weight:800;font-size:2.9mm;color:#2b1673;line-height:1.2;margin-bottom:.8mm}#cardsheet .ic-qr{width:17mm;height:17mm;align-self:center}#cardsheet .ic-qr svg{width:17mm;height:17mm}
#cardsheet .ic-ft{display:flex;align-items:center;gap:1mm;justify-content:center;font-size:1.7mm;color:#6b6480;padding:.6mm 0 1mm;border-top:.2mm solid #e4def5}#cardsheet .ic-ft img{width:3mm;height:3mm;border-radius:.6mm}
#cardsheet .icpv{padding:8mm 15mm;gap:4mm 8mm}#cardsheet .icv{width:54mm;height:85.6mm;align-items:stretch}#cardsheet .icv .ic-top{flex-direction:column;justify-content:center;height:15mm;gap:.8mm;text-align:center;padding:1.4mm 2mm}
#cardsheet .icv .ic-lg{width:7mm;height:7mm}#cardsheet .icv .ic-sn b{font-size:2.5mm}#cardsheet .icv .ic-sn small{font-size:1.7mm}
#cardsheet .icv-ph{width:22mm;height:26mm;margin:2mm auto 1.2mm;border:.4mm solid #2b1673;border-radius:1.8mm;overflow:hidden;display:flex;align-items:center;justify-content:center;color:#b0a8cc;font-size:2mm}#cardsheet .icv-ph img{width:100%;height:100%;object-fit:cover}
#cardsheet .icv-nm{font-weight:800;font-size:2.8mm;color:#2b1673;text-align:center;line-height:1.15;padding:0 2mm}#cardsheet .icv-rl{font-size:2.3mm;text-align:center;color:#4a4360;margin-top:.4mm}
#cardsheet .icv-id{font-size:2.2mm;text-align:center;color:#6b6480;margin-top:.3mm}#cardsheet .icv-id b{color:#1f1640;letter-spacing:.2mm}#cardsheet .icv-l2{font-size:1.9mm;text-align:center;color:#6b6480}
#cardsheet .icv-qr{width:16mm;height:16mm;margin:auto auto 1mm}#cardsheet .icv-qr svg{width:16mm;height:16mm}#cardsheet .icv .ic-ft{font-size:1.5mm}
#cardsheet .icpb{flex-direction:row-reverse}#cardsheet .ib{background:linear-gradient(180deg,#fff,#f5f2ff)}
#cardsheet .ib-top{background:#2b1673;color:#fff;font-weight:800;font-size:2.4mm;text-align:center;padding:1.4mm 2mm;letter-spacing:.2mm;border-bottom:.8mm solid #f5b301}
#cardsheet .ib-body{flex:1;padding:1.6mm 2.6mm;font-size:2mm;line-height:1.35;display:flex;flex-direction:column;gap:1mm}#cardsheet .ib-own{color:#4a4360}#cardsheet .ib-ret{color:#1f1640}
#cardsheet .ib-row{display:flex;gap:2mm;align-items:flex-end;margin-top:auto}#cardsheet .ib-who{flex:1;font-size:1.95mm;min-width:0}#cardsheet .ib-who i{font-style:normal;color:#6b6480;display:inline-block;width:8.5mm}
#cardsheet .ib-sig{margin-top:1.4mm;font-size:1.7mm;color:#6b6480}#cardsheet .ib-sig span{display:block;border-bottom:.25mm solid #1f1640;width:24mm;height:3.5mm;margin-bottom:.4mm}
#cardsheet .ib-qr{width:15mm;text-align:center}#cardsheet .ib-qr svg{width:15mm;height:15mm}#cardsheet .ib-qr small{display:block;font-size:1.4mm;color:#6b6480;margin-top:.3mm}
#cardsheet .ib-ft{font-size:1.6mm;color:#fff;background:#2b1673;text-align:center;padding:.8mm 1mm}
#cardsheet .ib.icv .ib-body{font-size:2.05mm;gap:1.6mm;padding:2.4mm}#cardsheet .ib.icv .ib-row{flex-direction:column;align-items:center}#cardsheet .ib.icv .ib-who{width:100%}
#cardsheet .ib.icv .ib-qr{width:18mm}#cardsheet .ib.icv .ib-qr svg{width:18mm;height:18mm}#cardsheet .ib.icv .ib-top{padding:2.4mm 2mm}
#cardsheet .ac{position:relative;background:radial-gradient(120% 90% at 85% 10%,#3a5ce0 0,#1a2f9a 45%,#0b1a5e 100%);color:#fff;border:0;border-radius:3.2mm;box-shadow:inset 0 0 0 .5mm #0b1a5e,inset 0 0 0 .8mm #d6b25e88}
#cardsheet .ac-wm{position:absolute;right:-8mm;bottom:-8mm;width:42mm;height:42mm;object-fit:cover;border-radius:50%;opacity:.07}
#cardsheet .ac-hd{display:flex;align-items:center;gap:2mm;padding:2.4mm 3mm 0;position:relative}#cardsheet .ac-lg{width:8.5mm;height:8.5mm;border-radius:50%;background:#fff;object-fit:contain;padding:.3mm;box-shadow:0 0 0 .4mm #d6b25e}
#cardsheet .ac-sn b{display:block;font-size:2.9mm;letter-spacing:.25mm;line-height:1.1}#cardsheet .ac-sn small{display:block;font-size:1.8mm;color:#f2c65a;letter-spacing:.3mm;margin-top:.3mm}
#cardsheet .ac-mid{display:flex;flex:1;padding:1mm 3mm 2.4mm;gap:2mm;position:relative}#cardsheet .ac-l{flex:1;min-width:0;display:flex;flex-direction:column}
#cardsheet .ac-kind{font-size:2mm;font-weight:800;color:#f2c65a;letter-spacing:.45mm}#cardsheet .ac-kind small{display:block;font-size:1.6mm;color:#dfe4ff;font-weight:600;letter-spacing:.3mm}
#cardsheet .ac-cr{display:flex;align-items:center;gap:1mm;margin:1.4mm 0 .8mm}#cardsheet .ac-chip{position:relative;width:10mm;height:7.6mm;border-radius:1.4mm;background:linear-gradient(135deg,#f7dc8a,#c9993b 55%,#f1d27a);box-shadow:inset 0 0 0 .25mm #9c7426;display:block}
#cardsheet .ac-chip i{position:absolute;background:#9c742699}#cardsheet .ac-chip i:nth-child(1){left:3.3mm;right:3.3mm;top:0;bottom:0;border-left:.2mm solid #8a651f;border-right:.2mm solid #8a651f;background:none}
#cardsheet .ac-chip i:nth-child(2){left:0;right:0;top:2.5mm;height:.2mm}#cardsheet .ac-chip i:nth-child(3){left:0;right:0;bottom:2.5mm;height:.2mm}
#cardsheet .ac-nfc{font-size:2.6mm;color:#dfe4ff;letter-spacing:-.3mm;transform:scaleY(1.3)}
#cardsheet .ac-no{font-family:'Courier New',Courier,monospace;font-weight:700;font-size:3.6mm;letter-spacing:.55mm;color:#f4f6ff;text-shadow:0 .25mm 0 #0007,0 -.15mm 0 #fff6;white-space:nowrap;overflow:hidden}
#cardsheet .ac-meta{display:flex;gap:4mm;font-size:1.9mm;font-weight:700;letter-spacing:.2mm;margin-top:.8mm}#cardsheet .ac-meta small{display:block;font-size:1.35mm;color:#c7cff7;font-weight:600;letter-spacing:.3mm}
#cardsheet .ac-nm{font-size:2.7mm;font-weight:800;letter-spacing:.4mm;text-transform:uppercase;margin-top:auto;line-height:1.15;text-shadow:0 .2mm 0 #0006}
#cardsheet .ac-r{width:22mm;display:flex;flex-direction:column;align-items:flex-end;gap:1.4mm}#cardsheet .ac-ph{width:19mm;height:22mm;border-radius:1.6mm;overflow:hidden;background:#ffffff1a;box-shadow:0 0 0 .45mm #d6b25e;display:flex;align-items:center;justify-content:center;color:#c7cff7;font-size:1.8mm}
#cardsheet .ac-ph img{width:100%;height:100%;object-fit:cover}#cardsheet .ac-qa{display:flex;align-items:flex-end;gap:1mm}
#cardsheet .ac-qr{width:12mm;height:12mm;background:#fff;border-radius:1mm;padding:.8mm}#cardsheet .ac-qr svg{width:100%;height:100%;display:block}#cardsheet .ac-ais{width:9mm;height:9mm;object-fit:contain;border-radius:1.6mm}
#cardsheet .acv{align-items:stretch}#cardsheet .acv .ac-hd{flex-direction:column;text-align:center;padding:3mm 2mm 0;gap:1mm}#cardsheet .acv .ac-lg{width:9mm;height:9mm}#cardsheet .acv .ac-sn b{font-size:2.5mm}
#cardsheet .acv .ac-kind{text-align:center;margin-top:1.4mm;font-size:2.1mm}#cardsheet .acv-row{display:flex;align-items:center;justify-content:space-between;padding:1.6mm 3mm 0;position:relative}
#cardsheet .acv-row .ac-cr{flex-direction:column;gap:.6mm;margin:0;width:10mm}#cardsheet .acv-row .ac-ph{width:21mm;height:25mm}#cardsheet .acv-row .ac-ais{width:9mm;height:9mm}
#cardsheet .acv .ac-nm{margin-top:2mm;text-align:center;font-size:2.7mm;padding:0 2mm;position:relative}#cardsheet .acv-rl{text-align:center;font-size:2mm;color:#f2c65a;font-weight:700;letter-spacing:.25mm;margin-top:.4mm;position:relative}
#cardsheet .acv .ac-no{text-align:center;font-size:3.2mm;margin-top:1.4mm;position:relative}#cardsheet .acv-bt{display:flex;justify-content:space-between;align-items:flex-end;padding:0 3mm 3mm;margin-top:auto;position:relative}
#cardsheet .acv-bt .ac-meta{flex-direction:column;gap:.8mm}#cardsheet .acv-bt .ac-qr{width:14mm;height:14mm}
#cardsheet .ab{background:#f6f7fd;color:#1f2a55;border:.3mm solid #d9def0}#cardsheet .ab-mag{height:8mm;margin-top:3.5mm;background:linear-gradient(180deg,#111,#2a2a2a 60%,#111)}
#cardsheet .ab-body{flex:1;display:flex;gap:2.4mm;padding:2mm 3mm 1.4mm}#cardsheet .ab-l{flex:1;min-width:0;font-size:1.75mm;line-height:1.35}
#cardsheet .ab-cap{font-size:1.3mm;letter-spacing:.3mm;color:#5b6588;font-weight:700}#cardsheet .ab-sig{height:4.6mm;margin:.5mm 0 1.4mm;border:.25mm solid #c9d0ea;background:repeating-linear-gradient(135deg,#fff 0 .9mm,#e3e8f7 .9mm 1.6mm)}
#cardsheet .ab-t{font-size:2.3mm;font-weight:800;letter-spacing:.35mm;color:#0b1a5e;margin-bottom:.6mm}#cardsheet .ab-l p{margin-bottom:.5mm}#cardsheet .ab-ret{font-weight:700;color:#0b1a5e}
#cardsheet .ab-q{width:17mm;text-align:center;align-self:center}#cardsheet .ab-q svg{width:15mm;height:15mm;background:#fff;padding:.6mm;border:.25mm solid #d9def0;border-radius:.8mm;display:block;margin:0 auto}
#cardsheet .ab-q small{display:block;font-size:1.3mm;color:#5b6588;margin-top:.4mm}#cardsheet .ab-q b{display:block;font-family:'Courier New',monospace;font-size:1.5mm;color:#0b1a5e;margin-top:.2mm;word-break:break-all}
#cardsheet .ab-ft{display:flex;justify-content:space-between;gap:2mm;background:#1a2f9a;color:#fff;font-size:1.3mm;letter-spacing:.2mm;padding:1.1mm 3mm;border-top:.4mm solid #d6b25e}
#cardsheet .abv .ab-mag{margin-top:6mm}#cardsheet .abv .ab-body{flex-direction:column;padding:3mm}#cardsheet .abv .ab-l{font-size:1.95mm}#cardsheet .abv .ab-q{width:auto;margin-top:1mm}#cardsheet .abv .ab-q svg{width:19mm;height:19mm}
#cardsheet .abv .ab-ft{flex-direction:column;align-items:center;text-align:center;gap:.4mm;font-size:1.25mm}
#cardsheet .icp2{flex-direction:column;flex-wrap:nowrap;align-items:center;gap:1.5mm;padding:5mm 10mm}#cardsheet .icp2.icpv{gap:6mm;padding:8mm 10mm}#cardsheet .icpair{display:flex;gap:2mm;padding:.8mm;border:.2mm dashed #b8b0d6;border-radius:1mm}`;
  await cardSheet(pages, css + '#cardsheet .ic.flat{border-radius:0!important}', list.length, { images: true, ready: n => 'PDF ready: ' + list.length + (staff ? ' staff' : ' pupil') + ' ID cards on ' + n + ' A4 pages. ' + (layout === 'pairs' ? 'Each card\'s front and back are side by side: print on one side, cut each card out and put the two halves together back to back. ' : 'Each front page is followed by its back: print on both sides, flip on the long edge. '), file: staff ? 'staff-id-cards' : 'pupil-id-cards' + (cls ? '-' + cls.replace(/\s+/g, '') : ''), what: staff ? 'staff ID cards' : 'pupil ID cards' });
}

// Attendance report (admins): pupils and staff over a date range, with a letterhead PDF
let ATT = { from: '', to: '', view: 'pupils', cls: '' };
async function tabAttReport() {
  if (!isAdmin()) throw new Error('Only the school admins see the attendance report.');
  const today = lagosDay();
  if (!ATT.from) { ATT.from = today.slice(0, 8) + '01'; ATT.to = today; }
  if (!S.house.addon_student_att) ATT.view = 'staff'; else if (!S.house.addon_staff_att) ATT.view = 'pupils';
  const rep = await OH.attReport(S.house.id, ATT.from, ATT.to);
  const from = h('input', { type: 'date', value: ATT.from }), to = h('input', { type: 'date', value: ATT.to, max: today });
  const showBtn = h('button', { class: 'btn', onclick: () => { ATT.from = from.value || ATT.from; ATT.to = to.value || ATT.to; go('attreport'); } }, 'Show');
  const pIn = rep.pupils.filter(p => p.today === 'present').length, pOut = rep.pupils.filter(p => p.today === 'absent').length;
  const sIn = rep.staff.filter(s => s.today?.in).length, sLate = rep.staff.filter(s => s.today?.late).length;
  const card = (n, t, sub, view) => h('button', { class: 'dash-card', type: 'button', onclick: () => { ATT.view = view; go('attreport'); } }, h('b', {}, String(n)), h('span', {}, t), sub ? h('small', {}, sub) : null);
  const cards = h('div', { class: 'dash-cards' }, card(rep.school_days, 'School days', 'with any attendance taken', ATT.view),
    S.house.addon_student_att ? card(pIn, 'Pupils present today', pOut + ' absent · ' + rep.pupils.filter(p => p.today === 'sick').length + ' sick · ' + rep.pupils.filter(p => p.today === 'permission').length + ' permission · ' + rep.pupils.filter(p => !p.today).length + ' not marked', 'pupils') : null,
    S.house.addon_staff_att ? card(sIn, 'Staff in today', sLate + ' late', 'staff') : null);
  const chips = h('div', { class: 'stu-chips' }, ...[S.house.addon_student_att && ['pupils', 'Pupils'], S.house.addon_staff_att && ['staff', 'Staff']].filter(Boolean)
    .map(([k, t]) => h('button', { class: 'stu-chip' + (ATT.view === k ? ' on' : ''), onclick: () => { ATT.view = k; go('attreport'); } }, t)));
  const body = [h('div', { class: 'acts' }, h('label', { class: 'fl' }, 'From', from), h('label', { class: 'fl' }, 'To', to), showBtn), cards, chips];
  if (ATT.view === 'pupils') {
    const classes = [...new Set(rep.pupils.map(p => p.class).filter(Boolean))];
    const list = rep.pupils.filter(p => !ATT.cls || p.class === ATT.cls);
    body.push(h('div', { class: 'stu-chips' }, h('button', { class: 'stu-chip' + (!ATT.cls ? ' on' : ''), onclick: () => { ATT.cls = ''; go('attreport'); } }, 'All classes'),
      ...classes.map(c => h('button', { class: 'stu-chip' + (ATT.cls === c ? ' on' : ''), onclick: () => { ATT.cls = c; go('attreport'); } }, c))),
      h('button', { class: 'btn ghost wide', onclick: e => busy(e.currentTarget, () => attPdf(rep, 'pupils', list)) }, '📄 PDF of this list'),
      ...list.map(p => { const done = p.present + p.absent, pc = done ? Math.round(100 * p.present / done) : null;
        return h('div', { class: 'row' }, h('span', { class: 'av', style: 'color:#fff;background:' + ({ present: '#1fa855', absent: '#d0202a', sick: '#e08a00', permission: '#5b34d6' }[p.today] || '#9aa3b2') }, { present: '✓', absent: '✕', sick: 'S', permission: 'P' }[p.today] || '·'),
          h('span', { class: 'grow' }, h('span', { class: 'n' }, p.name), h('span', { class: 'l' }, (p.class || '') + ' · present ' + p.present + ', absent ' + p.absent + (p.sick ? ', sick ' + p.sick : '') + (p.permission ? ', permission ' + p.permission : '') + (pc !== null ? ' · ' + pc + '%' : '') + (p.in_at ? ' · in today ' + tmOf(p.in_at) : '')))); }));
  } else {
    body.push(h('button', { class: 'btn ghost wide', onclick: e => busy(e.currentTarget, () => attPdf(rep, 'staff', rep.staff)) }, '📄 PDF of staff attendance'),
      h('p', { class: 'note' }, 'Absent = a school day with no scan and no excuse. Tap a name to excuse an absence or change a day.'),
      ...rep.staff.map(s => h('button', { class: 'row pp-hit', onclick: () => staffDaySheet(s) }, h('span', { class: 'av', style: 'color:#fff;background:' + (s.today?.in ? (s.today.late ? '#e08a00' : '#1fa855') : s.today?.status === 'excused' ? '#5b34d6' : '#9aa3b2') }, s.today?.in ? '✓' : s.today?.status === 'excused' ? 'E' : '·'),
        h('span', { class: 'grow' }, h('span', { class: 'n' }, s.name), h('span', { class: 'l' }, (TAG[s.role] || s.role) + ' · in ' + s.present + ' · late ' + s.late + ' · absent ' + s.absent + ' · excused ' + s.excused
          + (s.today?.in ? ' · today ' + tmOf(s.today.in) + (s.today.out ? '–' + tmOf(s.today.out) + ' (' + hrs((new Date(s.today.out) - new Date(s.today.in)) / 3600000) + ')' : '') : ''))))));
  }
  return frame('Attendance report', ATT.from + ' to ' + ATT.to, body, () => go('attendance'));
}
function staffDaySheet(s) {
  const day = h('input', { type: 'date', value: lagosDay(), max: lagosDay() });
  const note = h('input', { maxlength: '120', placeholder: 'e.g. hospital, official duty' });
  const set = (st, label, reason) => h('button', { class: 'btn' + (st === 'excused' ? '' : ' ghost'), onclick: e => busy(e.currentTarget, async () => {
    await OH.attStaffMark(S.house.id, s.user, day.value, st, note.value.trim(), reason); toast(s.name + ': ' + label + ' on ' + day.value); go('attreport');
  }) }, label);
  show(...frame(s.name, 'Staff attendance', [h('p', { class: 'note' }, 'This period: in ' + s.present + ' days, late ' + s.late + ', absent without notice ' + s.absent + ', excused ' + s.excused + '.'),
    h('label', { class: 'fl' }, 'Day', day), h('label', { class: 'fl' }, 'Note (optional)', note),
    h('div', { class: 'acts' }, set('excused', 'Excused: sick', 'sick'), set('excused', 'Excused: permission', 'permission')), h('div', { class: 'acts' }, set('absent', 'Absent'), set('present', 'Present')),
    h('p', { class: 'note' }, 'Excused days (sick or permission) are not taken off the salary, up to the number a month set in School settings. An absent day is counted as absence without notice.'),
    h('button', { class: 'btn ghost wide', onclick: () => staffDaysScreen(s.user, s.name) }, '🗓 Days: in, out and hours')], () => go('attreport')));
}
const LH_CSS = `.dp{background:#fff;color:#1f1640;font-family:Arial,Helvetica,sans-serif;padding:12mm 12mm 0;box-sizing:border-box;font-size:11px}
.dp table{border-collapse:collapse;table-layout:fixed;width:100%}.dp .lh td{vertical-align:middle;padding:0}.dp .lh .c{text-align:center}
.dp .sn{font-size:22px;font-weight:800;color:#2b1673;letter-spacing:.5px}.dp .mo{font-style:italic;color:#6b6480;margin-top:2px}.dp .ad{color:#6b6480;font-size:10px}
.dp .rule{display:flex;height:5px;margin:8px 0 10px}.dp .rule i{flex:1}.dp h1{font-size:18px;margin:0;color:#2b1673}.dp .sub{color:#6b6480;margin:2px 0 8px}
.dp .sum td{border:1px solid #e4def5;background:#efe9ff;text-align:center;padding:6px;font-size:10px;color:#6b6480}.dp .sum b{display:block;font-size:17px;color:#2b1673}
.dp .mt th{background:#2b1673;color:#fff;text-align:left;padding:5px;font-size:10px}.dp .mt td{border-bottom:1px solid #e4def5;padding:4px 5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dp .mt tr.g td{background:#efe9ff;color:#2b1673;font-weight:700}.dp .mt tr.t td{font-weight:800;border-top:2px solid #2b1673}.dp .r{text-align:right}
.dp .ft{margin-top:10px;padding-top:6px;border-top:1px solid #e4def5;color:#6b6480;font-size:9px;text-align:center}.dp .sg{display:flex;gap:20mm;margin-top:16mm}.dp .sg div{flex:1;border-top:1px solid #1f1640;padding-top:3px;font-size:10px}`;
function letterOf(sc, title, sub, sum) {
  const logo = safeHttps(sc.logo) || safeHttps(S.house.logo_url) || '';
  return `<table class="lh"><colgroup><col style="width:18%"><col style="width:64%"><col style="width:18%"></colgroup><tr>
<td>${logo ? `<img src="${escH(logo)}" crossorigin="anonymous" style="width:80px;height:80px;object-fit:contain">` : ''}</td>
<td class="c"><div class="sn">${escH(sc.name || S.house.name)}</div><div class="mo">${escH(sc.motto || '')}</div><div class="ad">${escH(sc.address || '')}</div></td><td></td></tr></table>
<div class="rule"><i style="background:#2b1673"></i><i style="background:#5b34d6"></i><i style="background:#f5b301"></i></div>
<h1>${escH(title)}</h1><div class="sub">${escH(sub)}</div>${sum ? `<table class="sum"><tr>${sum.map(([n, t]) => `<td><b>${escH(n)}</b>${escH(t)}</td>`).join('')}</tr></table>` : ''}`;
}
function tablePages(letter, cols, thead, lines, foot, firstN = 30, nextN = 42) {
  const pages = []; let i = 0, first = true;
  while (i < lines.length || first) { const take = first ? firstN : nextN;
    pages.push(`<div class="jc-page dp">${first ? letter : ''}<table class="mt">${cols}<thead>${thead}</thead><tbody>${lines.slice(i, i + take).join('')}</tbody></table>${i + take >= lines.length ? foot : ''}</div>`);
    i += take; first = false; }
  return pages;
}
async function attPdf(rep, view, list) {
  const tot = await OH.dashTotals(S.house.id).catch(() => ({})); const sc = tot.school || {};
  const stamp = new Date().toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const foot = `<div class="ft">Generated ${escH(stamp)} · ${escH(sc.name || S.house.name)} · Powered by AHLIY IMAM Software Solutions</div>`;
  const period = ATT.from + ' to ' + ATT.to + ' · ' + rep.school_days + ' school days';
  let pages;
  if (view === 'pupils') {
    const lines = []; let sn = 0, cur = null;
    for (const p of list) { if (p.class !== cur) { cur = p.class; lines.push(`<tr class="g"><td colspan="9">${escH(cur || 'No class')}</td></tr>`); }
      const done = p.present + p.absent; lines.push(`<tr><td>${++sn}</td><td>${escH(p.sid)}</td><td>${escH(p.name)}</td><td>${p.gender === 'Male' ? 'M' : p.gender === 'Female' ? 'F' : ''}</td><td class="r">${p.present}</td><td class="r">${p.absent}</td><td class="r">${p.sick || 0}</td><td class="r">${p.permission || 0}</td><td class="r">${done ? Math.round(100 * p.present / done) + '%' : ''}</td></tr>`); }
    const pr = list.reduce((a, p) => a + p.present, 0), ab = list.reduce((a, p) => a + p.absent, 0);
    pages = tablePages(letterOf(sc, 'Pupils\' Attendance', period + (ATT.cls ? ' · ' + ATT.cls : ' · Whole school'), [[list.length, 'Pupils'], [pr, 'Present marks'], [ab, 'Absent marks'], [pr + ab ? Math.round(100 * pr / (pr + ab)) + '%' : '-', 'Attendance']]),
      '<colgroup><col style="width:6%"><col style="width:12%"><col style="width:34%"><col style="width:6%"><col style="width:9%"><col style="width:9%"><col style="width:8%"><col style="width:8%"><col style="width:8%"></colgroup>',
      '<tr><th>S/N</th><th>Student ID</th><th>Full name</th><th>Sex</th><th class="r">Present</th><th class="r">Absent</th><th class="r">Sick</th><th class="r">Perm.</th><th class="r">%</th></tr>', lines, foot);
  } else {
    const lines = list.map((s, i) => `<tr><td>${i + 1}</td><td>${escH(s.idn || '')}</td><td>${escH(s.name)}</td><td>${escH(TAG[s.role] || s.role)}</td><td class="r">${s.present}</td><td class="r">${s.late}</td><td class="r">${s.absent}</td><td class="r">${s.excused}</td></tr>`);
    pages = tablePages(letterOf(sc, 'Staff Attendance', period, [[list.length, 'Staff'], [list.reduce((a, s) => a + s.late, 0), 'Late days'], [list.reduce((a, s) => a + s.absent, 0), 'Absent without notice'], [list.reduce((a, s) => a + s.excused, 0), 'Excused']]),
      '<colgroup><col style="width:6%"><col style="width:12%"><col style="width:32%"><col style="width:12%"><col style="width:9%"><col style="width:9%"><col style="width:11%"><col style="width:9%"></colgroup>',
      '<tr><th>S/N</th><th>Staff ID</th><th>Name</th><th>Role</th><th class="r">In</th><th class="r">Late</th><th class="r">Absent</th><th class="r">Excused</th></tr>', lines, foot);
  }
  await cardSheet(pages, LH_CSS, list.length, { file: view === 'pupils' ? 'pupils-attendance' : 'staff-attendance', what: view === 'pupils' ? 'pupils' : 'staff' });
}

// School settings for the add-ons (Imam: "put that one on settings... then it appears on the payroll")
async function tabSchoolSettings() {
  if (!isAdmin()) throw new Error('Only the school admins change the school settings.');
  const s = await OH.paySettings(S.house.id);
  const num = (v, max) => h('input', { type: 'number', min: '0', max: max || null, step: 'any', inputmode: 'decimal', value: v });
  const mode = v => h('select', {}, h('option', { value: 'fixed', selected: v === 'fixed' }, 'A fixed amount (₦)'), h('option', { value: 'day', selected: v === 'day' }, 'One day of basic salary'));
  const chk = v => h('input', { type: 'checkbox', checked: !!v });
  const late = h('input', { type: 'time', value: s.late_time || '08:00' });
  const lm = mode(s.late_mode), la = num(s.late_amount), am = mode(s.absent_mode), aa = num(s.absent_amount);
  const cap = num(s.excused_cap ?? 3, 31), tOn = chk(s.tax_on), tP = num(s.tax_pct, 50), pOn = chk(s.pension_on), pP = num(s.pension_pct, 50), cOn = chk(s.coop_on);
  const save = h('button', { class: 'btn wide', onclick: () => busy(save, async () => {
    const r = await OH.paySettingsSet(S.house.id, { late_time: late.value || '08:00', late_mode: lm.value, late_amount: la.value || 0, absent_mode: am.value, absent_amount: aa.value || 0,
      excused_cap: cap.value || 0, tax_on: tOn.checked, tax_pct: tP.value || 0, pension_on: pOn.checked, pension_pct: pP.value || 0, coop_on: cOn.checked });
    S.house.att_late_time = r.late_time; toast('School settings saved'); go(S.house.addon_payroll ? 'payroll' : 'attendance');
  }) }, 'Save settings');
  const body = [h('div', { class: 'card' }, h('h3', {}, '⏰ Staff attendance'), h('label', { class: 'fl' }, 'Late after', late),
    h('p', { class: 'note' }, 'A staff member who scans in after this time is counted late for that day.'))];
  if (S.house.addon_staff_att) {
    const geo = await OH.attGeoGet(S.house.id).catch(() => ({}));
    const gOn = chk(geo.switch), rad = num(geo.radius_m || 100, 1000), where = h('p', { class: 'note' }, geo.spot_set ? 'School location saved (' + Number(geo.lat).toFixed(5) + ', ' + Number(geo.lng).toFixed(5) + ').' : 'No school location saved yet.');
    const here = h('button', { class: 'btn ghost wide', onclick: () => busy(here, async () => {
      if (!await ask('Save where you are standing now as the school\'s spot? Do this inside the school compound, for example at the gate or the staff room.', 'Save location', false)) return;
      const c = await hereNow(); if (c.accuracy > 60) throw new Error('Your location is not clear enough (about ' + Math.round(c.accuracy) + ' m). Step outside and try again.');
      const g = await OH.attGeoSet(S.house.id, null, c.latitude, c.longitude, null); where.textContent = 'School location saved (' + Number(g.lat).toFixed(5) + ', ' + Number(g.lng).toFixed(5) + ').'; toast('School location saved'); }) }, '📍 Save school location here');
    const opn = h('input', { type: 'time', value: geo.open || '06:00' }), cls2 = h('input', { type: 'time', value: geo.close || '17:00' });
    const gSave = h('button', { class: 'btn ghost wide', onclick: () => busy(gSave, async () => { await OH.attPeriodSet(S.house.id, opn.value || '06:00', cls2.value || '17:00'); await OH.attGeoSet(S.house.id, gOn.checked, null, null, Math.round(+rad.value || 100)); toast(gOn.checked ? 'Selfie clock-in switched on' : 'Selfie clock-in switched off'); }) }, 'Save selfie clock-in');
    body.push(h('div', { class: 'card' }, h('h3', {}, '🤳 Selfie clock-in'), h('label', { class: 'chk' }, gOn, ' Staff can clock in and out on their phone with a selfie, inside the school only'),
      where, here, h('label', { class: 'fl' }, 'Circle around the school (metres)', rad),
      h('label', { class: 'fl' }, 'Attendance period opens at', opn), h('label', { class: 'fl' }, 'and closes at', cls2),
      h('p', { class: 'note' }, 'Staff see the clock-in bar only in this period, and only near the school. Outside it, the bar goes away by itself and clock-in is refused.'),
      h('p', { class: 'note' }, 'The card scan still works. A phone outside the circle is refused. Location is read only at the moment of clock-in, and the selfies are seen only by the school admins.'), gSave));
  }
  if (s.payroll) body.push(h('div', { class: 'card' }, h('h3', {}, '💰 Payroll deductions'),
    h('label', { class: 'fl' }, 'For each late day, take off', lm), h('label', { class: 'fl' }, 'Fixed amount for a late day (₦)', la),
    h('label', { class: 'fl' }, 'For each absence without notice, take off', am), h('label', { class: 'fl' }, 'Fixed amount for an absent day (₦)', aa),
    h('label', { class: 'fl' }, 'Excused days a month that are not taken off (sick or permission)', cap),
    h('p', { class: 'note' }, 'One day of basic salary = the basic salary ÷ the weekdays in that month. Excused days beyond this number are taken off like an absence without notice.'),
    h('label', { class: 'chk' }, tOn, ' PAYE tax'), h('label', { class: 'fl' }, 'PAYE tax, % of gross pay', tP),
    h('label', { class: 'chk' }, pOn, ' Pension'), h('label', { class: 'fl' }, 'Pension, % of basic, housing and transport', pP),
    h('label', { class: 'chk' }, cOn, ' Cooperative (the amount is set on each staff member\'s pay details)'),
    h('p', { class: 'note' }, 'The school decides its own tax and pension rates; One House only does the sums.')));
  body.push(save);
  return frame('School settings', 'Attendance and payroll', body, () => go(S.house.addon_payroll ? 'payroll' : 'attendance'));
}

// Staff pay details (admins only): earnings, monthly deductions and bank details
async function tabStaffPay() {
  if (!isAdmin() || !S.house.addon_payroll) throw new Error('Staff payroll is not switched on for this school.');
  const list = await OH.payStaffList(S.house.id);
  return frame('Staff pay details', list.filter(p => p.basic > 0).length + ' of ' + list.length + ' staff have a salary', [
    h('p', { class: 'note' }, 'Only staff with a basic salary go on the payroll. Salaries and bank details are seen by the school admins only.'),
    ...list.map(p => { const g = p.basic + p.transport + p.housing + p.extra_lessons + (p.others || []).reduce((a, o) => a + Number(o.amount || 0), 0);
      return h('button', { class: 'row pp-hit', onclick: () => staffPayForm(p) }, h('span', { class: 'av', style: 'background:var(--p);color:#fff' }, p.basic > 0 ? '₦' : '·'),
        h('span', { class: 'grow' }, h('span', { class: 'n' }, p.name), h('span', { class: 'l' }, (p.basic > 0 ? 'Gross ' + naira(g) : 'No salary yet') + (p.bank_name ? ' · ' + p.bank_name + ' ' + (p.account_no || '') : ' · no bank details')))); })],
    () => go('payroll'));
}
function staffPayForm(p) {
  const num = v => h('input', { type: 'number', min: '0', step: 'any', inputmode: 'decimal', value: v || '' });
  const f = { basic: num(p.basic), transport: num(p.transport), housing: num(p.housing), extra_lessons: num(p.extra_lessons), advance: num(p.advance), coop: num(p.coop),
    bank_name: h('input', { maxlength: '60', value: p.bank_name || '', placeholder: 'e.g. Jaiz Bank' }), account_no: h('input', { maxlength: '10', inputmode: 'numeric', value: p.account_no || '', placeholder: '10 digits' }),
    account_name: h('input', { maxlength: '80', value: p.account_name || '' }) };
  const others = h('div', {});
  const addOther = (o = {}) => { const n = h('input', { maxlength: '40', placeholder: 'Allowance name', value: o.name || '' }), a = num(o.amount), x = h('button', { class: 'link danger', onclick: () => r.remove() }, 'Remove');
    const r = h('div', { class: 'acts', style: 'justify-content:flex-start' }, n, a, x); r._v = () => ({ name: n.value.trim(), amount: Number(a.value || 0) }); others.append(r); };
  (p.others || []).forEach(addOther);
  const save = h('button', { class: 'btn wide', onclick: () => busy(save, async () => {
    const v = k => Number(f[k].value || 0);
    await OH.payStaffSet(S.house.id, p.user, { basic: v('basic'), transport: v('transport'), housing: v('housing'), extra_lessons: v('extra_lessons'), advance: v('advance'), coop: v('coop'),
      others: [...others.children].map(r => r._v()).filter(o => o.name || o.amount), bank_name: f.bank_name.value.trim(), account_no: f.account_no.value.trim(), account_name: f.account_name.value.trim() });
    toast('Saved ' + p.name + '\'s pay details');
    // a draft month already prepared does not change by itself: offer to prepare it again now
    const mo = lagosDay().slice(0, 7), run = await OH.payRunGet(S.house.id, mo + '-01').catch(() => null);
    if (run && run.status === 'draft' && await ask(monthName(mo) + ' payroll was prepared before this change. Prepare it again now so ' + p.name + '\'s payslip uses the new figures?', 'Prepare again', false)) {
      await OH.payGenerate(S.house.id, mo + '-01'); toast(monthName(mo) + ' payroll prepared again'); PAY.month = mo; go('payroll'); return; }
    if (run && run.status === 'approved') toast(monthName(mo) + ' is already approved. Use Reopen to change on Staff payroll, then Prepare again.');
    go('staffpay');
  }) }, 'Save');
  const L = (t, el) => h('label', { class: 'fl' }, t, el);
  show(...frame(p.name, 'Pay details', [h('h3', {}, 'Earnings each month (₦)'), L('Basic salary', f.basic), L('Transport allowance', f.transport), L('Housing allowance', f.housing), L('Extra lessons', f.extra_lessons),
    h('p', { class: 'note' }, 'Other allowances the school names:'), others, h('button', { class: 'btn ghost', onclick: () => addOther() }, '+ Add an allowance'),
    h('h3', {}, 'Deductions each month (₦)'), L('Salary advance or loan repayment', f.advance), L('Cooperative', f.coop),
    h('p', { class: 'note' }, 'Lateness, absence, PAYE tax and pension are worked out each month from attendance and the school settings.'),
    h('h3', {}, 'Bank'), L('Bank name', f.bank_name), L('Account number (NUBAN)', f.account_no), L('Account name', f.account_name), save], () => go('staffpay')));
}

// Monthly payroll: prepare, check, approve, then payslips (PDF, and each staff gets their own in chat) and one bank transfer list
let PAY = { month: '' };
async function tabPayroll() {
  if (!isAdmin() || !S.house.addon_payroll) throw new Error('Staff payroll is not switched on for this school.');
  if (!PAY.month) PAY.month = lagosDay().slice(0, 7);
  const m = PAY.month + '-01', label = monthName(PAY.month);
  const run = await OH.payRunGet(S.house.id, m), lines = run.lines || [];
  const sum = k => lines.reduce((a, l) => a + Number(l[k] || 0), 0);
  const monthIn = h('input', { type: 'month', value: PAY.month, max: lagosDay().slice(0, 7) });
  monthIn.addEventListener('change', () => { if (monthIn.value) { PAY.month = monthIn.value; go('payroll'); } });
  const st = run.status === 'none' ? 'Not prepared yet.' : run.status === 'draft' ? 'Draft, prepared ' + dayOf(run.generated_at) + ' ' + tmOf(run.generated_at) + '. Check it, then approve.'
    : 'Approved by ' + (run.approved_by || 'an admin') + ' on ' + dayOf(run.approved_at) + '.';
  const acts = [];
  if (run.status !== 'approved') acts.push(h('button', { class: 'btn wide', onclick: e => busy(e.currentTarget, async () => {
    if (run.status === 'draft' && !await ask('Prepare ' + label + ' again? It is worked out afresh from today\'s pay details, attendance and settings.', 'Prepare again', false)) return;
    const r = await OH.payGenerate(S.house.id, m); toast(label + ' payroll prepared for ' + r.lines.length + ' staff'); go('payroll'); }) }, run.status === 'draft' ? '🔄 Prepare again' : '🧮 Prepare payroll for ' + label));
  if (run.status === 'draft' && lines.length) acts.push(h('button', { class: 'btn wide', onclick: e => busy(e.currentTarget, async () => {
    if (!await ask('Approve ' + label + ' payroll? ' + lines.length + ' staff, net pay ' + naira(sum('net')) + ' in all. After approval you can print payslips, the bank list, and send payslips to staff.', 'Approve', false)) return;
    await OH.paySetStatus(S.house.id, m, 'approved'); toast(label + ' payroll approved'); go('payroll'); }) }, '✅ Approve'));
  if (run.status === 'approved') {
    const unsent = lines.filter(l => !l.sent_at && l.user_id !== S.me.user_id);
    acts.push(h('button', { class: 'btn wide', onclick: e => busy(e.currentTarget, () => sendPayslips(run, unsent.length ? unsent : lines.filter(l => l.user_id !== S.me.user_id), label)) },
      unsent.length ? '📤 Send payslips to staff (' + unsent.length + ' not sent)' : '📤 Send all payslips again'),
      h('button', { class: 'btn ghost wide', onclick: e => busy(e.currentTarget, () => payslipsPdf(run, lines, label)) }, '📄 All payslips (PDF)'),
      h('button', { class: 'btn ghost wide', onclick: e => busy(e.currentTarget, () => bankListPdf(run, lines, label)) }, '🏦 Bank transfer list (PDF)'),
      h('button', { class: 'btn ghost wide', onclick: e => busy(e.currentTarget, async () => {
        if (!await ask('Reopen ' + label + ' payroll to change it? You approve it again afterwards, and can send the corrected payslips.', 'Reopen', false)) return;
        await OH.paySetStatus(S.house.id, m, 'draft'); go('payroll'); }) }, '✏️ Reopen to change'));
  }
  acts.push(h('div', { class: 'acts' }, h('button', { class: 'btn ghost', onclick: () => go('staffpay') }, '👥 Staff pay details'), h('button', { class: 'btn ghost', onclick: () => go('schoolsettings') }, '⚙️ Settings')));
  const cards = lines.length ? h('div', { class: 'dash-cards' }, ...[[lines.length, 'Staff'], [naira(sum('gross')), 'Gross pay'], [naira(sum('total_ded')), 'Deductions'], [naira(sum('net')), 'Net pay']]
    .map(([n, t]) => h('div', { class: 'dash-card' }, h('b', {}, String(n)), h('span', {}, t)))) : null;
  return frame('Staff payroll', label, [h('label', { class: 'fl' }, 'Month', monthIn), h('div', { class: 'card' }, h('p', {}, st), h('p', { class: 'note' }, 'Nothing is paid from One House. Pay the staff from your bank, using the bank transfer list.')),
    ...acts, cards, ...lines.map(l => h('button', { class: 'row pp-hit', onclick: () => payslipView(run, l, label) }, h('span', { class: 'av', style: 'background:var(--p);color:#fff' }, l.sent_at ? '✓' : '₦'),
      h('span', { class: 'grow' }, h('span', { class: 'n' }, l.name + ' · ' + naira(l.net)), h('span', { class: 'l' }, 'Gross ' + naira(l.gross) + ' − ' + naira(l.total_ded) + (l.late_days ? ' · late ' + l.late_days : '') + (l.absent_days ? ' · absent ' + l.absent_days : '') + (l.excused_days ? ' · excused ' + l.excused_days : '') + (l.sent_at ? ' · sent ' + dayOf(l.sent_at) : '')))))]);
}
const SLIP_CSS = `.ps,.ps *{box-sizing:border-box;margin:0;padding:0}.ps{width:210mm;height:148mm;background:#fff;color:#1f1640;font-family:Arial,Helvetica,sans-serif;padding:8mm 10mm;font-size:10.5px;overflow:hidden;position:relative}
.ps .hd{display:flex;align-items:center;gap:4mm}.ps .hd img{width:16mm;height:16mm;object-fit:contain}.ps .hd .sn{font-size:17px;font-weight:800;color:#2b1673}.ps .hd .ad{color:#6b6480;font-size:9px}
.ps .rule{display:flex;height:4px;margin:3mm 0}.ps .rule i{flex:1}.ps .tl{display:flex;justify-content:space-between;align-items:flex-end}.ps .tl b{font-size:15px;color:#2b1673}
.ps .who{display:flex;gap:6mm;margin:2.5mm 0;color:#4a4360}.ps .who b{color:#1f1640}.ps .cols{display:flex;gap:6mm}.ps .cols>div{flex:1}
.ps table{width:100%;border-collapse:collapse}.ps th{background:#2b1673;color:#fff;text-align:left;padding:3px 5px;font-size:9.5px}.ps td{padding:3px 5px;border-bottom:1px solid #e4def5}.ps .r{text-align:right}
.ps tr.t td{font-weight:800;border-top:1.5px solid #2b1673}.ps .net{margin-top:3mm;display:flex;justify-content:space-between;align-items:center;background:#efe9ff;border-left:4px solid #f5b301;padding:3mm 4mm}
.ps .net b{font-size:19px;color:#2b1673}.ps .bk{margin-top:2.5mm;color:#4a4360}.ps .ft{position:absolute;left:10mm;right:10mm;bottom:5mm;color:#6b6480;font-size:8.5px;text-align:center;border-top:1px solid #e4def5;padding-top:2mm}
.jc-page .ps{border-bottom:.3mm dashed #9aa3b2}`;
function payslipHtml(run, l, label, sc) {
  const logo = safeHttps(sc.logo) || safeHttps(S.house.logo_url) || '';
  const rows = a => a.map(x => `<tr><td>${escH(x.name)}</td><td class="r">${escH(naira(x.amount))}</td></tr>`).join('');
  return `<div class="ps"><div class="hd">${logo ? `<img src="${escH(logo)}" crossorigin="anonymous">` : ''}<div><div class="sn">${escH(sc.name || S.house.name)}</div><div class="ad">${escH(sc.address || '')}</div></div></div>
<div class="rule"><i style="background:#2b1673"></i><i style="background:#5b34d6"></i><i style="background:#f5b301"></i></div>
<div class="tl"><b>PAYSLIP · ${escH(label.toUpperCase())}</b><span>${run.status === 'approved' ? 'Approved ' + escH(dayOf(run.approved_at)) : 'DRAFT, not approved'}</span></div>
<div class="who"><span>Name: <b>${escH(l.name)}</b></span><span>Staff ID: <b>${escH(l.idn || '-')}</b></span><span>Role: <b>${escH(TAG[l.role] || l.role || '')}</b></span><span>Late: <b>${l.late_days}</b> · Absent: <b>${l.absent_days}</b> · Excused: <b>${l.excused_days || 0}</b></span></div>
<div class="cols"><div><table><tr><th>Earnings</th><th class="r">Amount</th></tr>${rows(l.earnings)}<tr class="t"><td>Gross pay</td><td class="r">${escH(naira(l.gross))}</td></tr></table></div>
<div><table><tr><th>Deductions</th><th class="r">Amount</th></tr>${l.deductions.length ? rows(l.deductions) : '<tr><td>None</td><td class="r">₦0</td></tr>'}<tr class="t"><td>Total deductions</td><td class="r">${escH(naira(l.total_ded))}</td></tr></table></div></div>
<div class="net"><span>NET PAY</span><b>${escH(naira(l.net))}</b></div>
<div class="bk">Paid to: <b>${escH(l.bank_name || 'No bank given')}</b> · Account <b>${escH(l.account_no || '-')}</b> · ${escH(l.account_name || l.name)}</div>
<div class="ft">Private: for ${escH(l.name)} only · ${escH(sc.name || S.house.name)} · One House · Powered by AHLIY IMAM Software Solutions</div></div>`;
}
async function payslipView(run, l, label) {
  const tot = await OH.dashTotals(S.house.id).catch(() => ({}));
  const box = h('div', { style: 'overflow:auto' }); box.innerHTML = `<style>${SLIP_CSS}</style>` + payslipHtml(run, l, label, tot.school || {});
  box.firstElementChild.nextElementSibling.style.zoom = Math.min(1, (innerWidth - 24) / (210 * 96 / 25.4));
  const send = run.status === 'approved' && l.user_id !== S.me.user_id ? h('button', { class: 'btn wide', onclick: e => busy(e.currentTarget, () => sendPayslips(run, [l], label)) }, l.sent_at ? '📤 Send again' : '📤 Send to ' + l.name) : null;
  show(...frame(l.name, 'Payslip · ' + label, [box, send, run.status !== 'approved' ? h('p', { class: 'note' }, 'Approve the payroll to send or print payslips.') : null], () => go('payroll')));
}
async function payslipsPdf(run, lines, label) {
  const tot = await OH.dashTotals(S.house.id).catch(() => ({})), sc = tot.school || {};
  const pages = []; for (let i = 0; i < lines.length; i += 2) pages.push('<div class="jc-page">' + lines.slice(i, i + 2).map(l => payslipHtml(run, l, label, sc)).join('') + '</div>');
  await cardSheet(pages, SLIP_CSS, lines.length, { file: 'payslips-' + PAY.month, what: 'payslips', ready: n => 'PDF ready: ' + lines.length + ' payslips, 2 on each A4 page. Salaries are private: keep it within the school office. ' });
}
async function bankListPdf(run, lines, label) {
  const tot = await OH.dashTotals(S.house.id).catch(() => ({})), sc = tot.school || {};
  const total = lines.reduce((a, l) => a + Number(l.net || 0), 0);
  const rows = lines.map((l, i) => `<tr><td>${i + 1}</td><td>${escH(l.name)}</td><td>${escH(l.bank_name || '')}</td><td>${escH(l.account_no || '')}</td><td>${escH(l.account_name || '')}</td><td class="r">${escH(naira(l.net))}</td></tr>`);
  rows.push(`<tr class="t"><td></td><td colspan="4">Total to transfer</td><td class="r">${escH(naira(total))}</td></tr>`);
  const foot = `<div class="sg"><div>Prepared by</div><div>Approved by: ${escH(run.approved_by || '')}</div><div>Date</div></div><div class="ft">Nothing is paid from One House: use this list in your bank app · ${escH(sc.name || S.house.name)} · Powered by AHLIY IMAM Software Solutions</div>`;
  const pages = tablePages(letterOf(sc, 'Bank Transfer List · ' + label, 'Net salaries of ' + lines.length + ' staff · approved ' + dayOf(run.approved_at), [[lines.length, 'Staff'], [naira(total), 'Total net pay']]),
    '<colgroup><col style="width:6%"><col style="width:26%"><col style="width:16%"><col style="width:15%"><col style="width:22%"><col style="width:15%"></colgroup>',
    '<tr><th>S/N</th><th>Name</th><th>Bank</th><th>Account no.</th><th>Account name</th><th class="r">Net pay</th></tr>', rows, foot, 26, 40);
  await cardSheet(pages, LH_CSS, lines.length, { file: 'bank-list-' + PAY.month, what: 'staff', ready: n => 'PDF ready: bank transfer list for ' + lines.length + ' staff, ' + naira(total) + ' in all. ' });
}
// Each staff member gets only their own payslip, in a private chat from the admin: a picture that shows in the chat and the PDF.
async function sendPayslips(run, lines, label) {
  if (!lines.length) throw new Error('No payslip to send. (Your own payslip is in the PDF; One House can\'t send a chat to yourself.)');
  if (!await ask('Send ' + (lines.length === 1 ? lines[0].name + ' their payslip' : 'each of ' + lines.length + ' staff their own payslip') + ' for ' + label + '? Each goes in a private chat from you, as a picture and a PDF. Nobody sees anyone else\'s.', 'Send', false)) return;
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/+esm'), import('https://cdn.jsdelivr.net/npm/jspdf@2.5.1/+esm')]);
  const tot = await OH.dashTotals(S.house.id).catch(() => ({})), sc = tot.school || {};
  const stage = h('div', { style: 'position:fixed;left:-3000px;top:0;width:210mm;background:#fff' }); document.body.append(stage);
  let done = 0; const bad = [];
  try {
    for (const l of lines) {
      toast('Sending payslips: ' + (done + 1) + ' of ' + lines.length + '…', false, { ms: 2500 });
      try {
        stage.innerHTML = `<style>${SLIP_CSS}</style>` + payslipHtml(run, l, label, sc);
        await Promise.all([...stage.querySelectorAll('img')].map(im => im.complete ? 0 : new Promise(r => { im.onload = im.onerror = r; })));
        const cv = await html2canvas(stage.querySelector('.ps'), { scale: 2, useCORS: true, backgroundColor: '#ffffff', logging: false });
        const jpgBlob = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.9));
        const pdf = new jsPDF({ unit: 'mm', format: [210, 148], orientation: 'landscape', compress: true });
        pdf.addImage(cv.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 210, 148);
        const nm = ('Payslip-' + PAY.month + '-' + l.name).replace(/[^A-Za-z0-9-]+/g, '-');
        const cid = await OH.startDirect(S.house.id, l.user_id);
        await OH.sendFile(S.house.id, cid, new File([jpgBlob], nm + '.jpg', { type: 'image/jpeg' }), 'Payslip · ' + label);
        await OH.sendFile(S.house.id, cid, new File([pdf.output('blob')], nm + '.pdf', { type: 'application/pdf' }), 'Payslip · ' + label + ' (PDF)');
        await OH.payMarkSent(S.house.id, PAY.month + '-01', l.user_id); done++;
      } catch (e) { bad.push(l.name + ': ' + e.message); }
    }
  } finally { stage.remove(); }
  toast(done + ' payslip' + (done === 1 ? '' : 's') + ' sent' + (bad.length ? '. Not sent: ' + bad.join('; ') : ''), !!bad.length, { ms: 6000 });
  await refreshChats().catch(() => {});
  go('payroll');
}


// Staff who are also parents (27 Dec 2026, Imam): one account, two hats. The admin links the staff member to their own family.
async function staffFamilyCard(p, again) {
  const linked = (await OH.staffFamilyList(S.house.id).catch(() => [])).filter(x => x.pgid === p.pgid);
  const staff = [...(S.members?.values() || [])].filter(m => m.status === 'active' && m.role !== 'parent' && !linked.some(x => x.user === m.user_id)).sort((a, b) => a.display_name.localeCompare(b.display_name));
  const pick = h('select', { 'aria-label': 'Staff member' }, h('option', { value: '' }, 'Choose a staff member'), ...staff.map(m => h('option', { value: m.user_id }, m.display_name)));
  const link = h('button', { class: 'btn', onclick: () => busy(link, async () => {
    if (!pick.value) throw new Error('Choose the staff member first.');
    const nm = S.members.get(pick.value)?.display_name || 'This staff member';
    if (!await ask(nm + ' is a parent in this family? With the same Gmail they also get the parent side: their children\'s class groups and attendance messages. Their children are tagged "Staff child".', 'Link', false)) return;
    const r = await OH.staffFamily(S.house.id, pick.value, p.pgid, true); toast(nm + ' linked to ' + r.family + ' (' + r.children + (r.children === 1 ? ' child' : ' children') + ')'); again();
  }) }, 'Link');
  return h('div', { class: 'card' }, h('h3', {}, '🧑‍🏫 Staff in this family'),
    ...linked.map(x => h('div', { class: 'row' }, h('span', { class: 'grow' }, h('span', { class: 'n' }, x.name), h('span', { class: 'l' }, 'Staff and parent here · children tagged Staff child')),
      h('button', { class: 'link danger', onclick: e => busy(e.currentTarget, async () => {
        if (!await ask('Unlink ' + x.name + ' from this family? They stay as staff, but lose the parent side for these children.', 'Unlink', true)) return;
        await OH.staffFamily(S.house.id, x.user, p.pgid, false); toast('Unlinked'); again(); }) }, 'Unlink'))),
    h('p', { class: 'note' }, 'For a teacher or other staff member whose own children attend this school. No second card is needed.'),
    staff.length ? h('div', { class: 'acts' }, pick, link) : null);
}
function feeFlagsForm(r, s) {
  const yes = v => String(v || '').toUpperCase() === 'YES';
  const sch = h('input', { type: 'checkbox', checked: yes(s['On Scholarship?']) }), stc = h('input', { type: 'checkbox', checked: yes(s['Staff Child?']) });
  const amt = h('input', { maxlength: '12', value: s['Discount Amount'] || '', placeholder: 'e.g. 5000 or 10%' }), why = h('input', { maxlength: '80', value: s['Discount Reason'] || '', placeholder: 'e.g. Staff child, sibling' });
  const save = h('button', { class: 'btn wide', onclick: () => busy(save, async () => {
    await OH.studentFeeFlags(S.house.id, r.student_id, { 'On Scholarship?': sch.checked ? 'YES' : 'NO', 'Staff Child?': stc.checked ? 'YES' : '', 'Discount Amount': amt.value.trim(), 'Discount Reason': why.value.trim() });
    toast('Saved'); studentDetail(r);
  }) }, 'Save');
  show(...frame('Scholarship and discount', r.full_name, [h('label', { class: 'chk' }, sch, ' On scholarship'), h('label', { class: 'chk' }, stc, ' Staff child (a staff member\'s own child)'),
    h('label', { class: 'fl' }, 'Discount (₦ amount or %)', amt), h('label', { class: 'fl' }, 'Discount reason', why),
    h('p', { class: 'note' }, 'One House keeps these ready for when school fees are added: the fee is then reduced for scholarship, staff children and discounts. Only the school admins see them.'), save], () => studentDetail(r)));
}
// ---------- Join cards for school admins (26 Dec 2026, Imam): read only, no PINs; making and printing stay with the company ----------
let CV = { f: '', q: '' };
async function tabCardsView() {
  if (!isAdmin()) throw new Error('Only the school admins see the join cards.');
  const list = await OH.cardsHouseView(S.house.id);
  const n = k => list.filter(c => c.status === k).length;
  const box = h('div', {}), chips = h('div', { class: 'stu-chips' });
  const find = h('input', { class: 'find inline', placeholder: 'Search DSN or name', 'aria-label': 'Search', value: CV.q });
  const label = { unused: 'Unused', used: 'Used', 'part used': 'One more person can join', waiting: 'Waiting for approval', cancelled: 'Cancelled' };
  const draw = () => {
    chips.replaceChildren(...[['', 'All', list.length], ['unused', 'Unused', n('unused')], ['used', 'Used', n('used')], ['part used', 'Part used', n('part used')], ['waiting', 'Waiting', n('waiting')], ['cancelled', 'Cancelled', n('cancelled')]]
      .filter(([k, , c]) => !k || c).map(([k, t, c]) => h('button', { class: 'stu-chip' + (CV.f === k ? ' on' : ''), onclick: () => { CV.f = k; draw(); } }, t, h('b', {}, String(c)))));
    const q = CV.q.toLowerCase();
    const hit = list.filter(c => (!CV.f || c.status === CV.f) && (!q || [c.dsn, c.people, c.family].some(x => (x || '').toLowerCase().includes(q))));
    box.replaceChildren(...(hit.length ? hit.slice(0, 500).map(c => h('div', { class: 'row' + (c.status === 'cancelled' ? ' dim' : '') },
      h('span', { class: 'av', style: 'background:' + (c.status === 'unused' ? 'var(--p)' : c.status === 'waiting' ? 'var(--gold)' : 'var(--ok, #1fa855)') + ';color:#fff' }, c.status === 'unused' ? '○' : '✓'),
      h('span', { class: 'grow' }, h('span', { class: 'n mono' }, c.dsn + '  ·  ' + (label[c.status] || c.status) + (c.max_uses > 1 ? '  ·  ' + c.uses + ' of ' + c.max_uses : '')),
        h('span', { class: 'l' }, [c.people, c.family ? 'Family: ' + c.family : '', c.used_at ? dayOf(c.used_at) : ''].filter(Boolean).join(' · ') || 'Not used yet')))) : [h('p', { class: 'note' }, 'No card matches.')]));
  };
  find.addEventListener('input', () => { CV.q = find.value.trim(); draw(); });
  draw();
  return frame('Join cards', n('unused') + ' unused · ' + n('used') + ' used', [h('p', { class: 'note' }, 'See which cards are used and who joined with each. PINs are not shown here. New cards and printing come from AHLIY IMAM Software Solutions.'), find, chips, box], () => go('dashboard'));
}
// ---------- Super-admin page (26 Dec 2026, Imam): the company Gmail's tools in one place, opened by /onehouse-app/#superadmin ----------
async function tabSuperAdmin() {
  if (!S.cardMaster) throw new Error('The super-admin page is only for the AHLIY IMAM Software Solutions company Gmail.');
  S.house.sub_ends_at = (await OH.subscription(S.house.id).catch(() => ({}))).sub_ends_at || S.house.sub_ends_at;
  const reqCard = await addonRequestsCard();
  const payCard = await companyPayCard();
  const web = h('input', { type: 'url', inputmode: 'url', placeholder: 'https://… (empty = AHLIY IMAM website)', value: await OH.houseWebsite(S.house.id).catch(() => '') || '' });
  const webBtn = h('button', { class: 'btn', onclick: () => busy(webBtn, async () => { await OH.saSetWebsite(S.house.id, web.value.trim()); toast('School website saved'); }) }, 'Save');
  const curMode = await OH.attScanMode(S.house.id).catch(() => 'auto');
  const modeSel = h('select', {}, h('option', { value: 'auto', selected: curMode === 'auto' }, 'Automatic: first scan in, next scan out'), h('option', { value: 'buttons', selected: curMode === 'buttons' }, 'Buttons: staff tap Clock in or Clock out, then scan'));
  modeSel.addEventListener('change', () => busy(null, async () => { await OH.saSetScanMode(S.house.id, modeSel.value); toast('Staff card scanner: ' + (modeSel.value === 'auto' ? 'Automatic' : 'Buttons')); }));
  const scanCard = h('div', { class: 'card' }, h('h3', {}, '🕘 Staff card scanner'), h('label', { class: 'fl' }, 'How staff clock in and out', modeSel),
    h('p', { class: 'note' }, 'Either way, each staff member gets one clock-in and one clock-out a day. Pupils\' cards stay automatic.'));
  const webCard = h('div', { class: 'card' }, h('h3', {}, '🌐 School website (QR on the back of ID cards)'), h('label', { class: 'fl' }, 'Website', web),
    h('p', { class: 'note' }, 'Left empty, the QR opens the AHLIY IMAM Software Solutions website.'), webBtn);
  // Join card price (27 Dec 2026, Imam): each school's own e-Learning PIN price, shown on the front of its join cards
  const price = h('input', { type: 'number', inputmode: 'numeric', min: '0', placeholder: 'Empty = no price on the card', value: (await OH.cardStyle(S.house.id).catch(() => ({}))).card_price ?? '' });
  const priceBtn = h('button', { class: 'btn', onclick: () => busy(priceBtn, async () => { const v = price.value.trim(); await OH.saSetCardPrice(S.house.id, v === '' ? null : Math.round(Number(v))); toast(v === '' ? 'No price on the cards' : 'Card price saved: ₦' + Number(v).toLocaleString('en-NG')); }) }, 'Save');
  const priceCard = h('div', { class: 'card' }, h('h3', {}, '💳 Join card price (e-Learning PIN)'), h('label', { class: 'fl' }, 'Price in naira', price),
    h('p', { class: 'note' }, 'Shown on the front of this school\'s join cards as "e-Learning PIN · ₦…". Each school can have its own price.'), priceBtn);
  const others = (S.houses || []).filter(x => x.id !== S.house.id);
  return frame('Super-admin', 'AHLIY IMAM Software Solutions', [
    h('div', { class: 'card' }, h('div', { class: 'row' }, houseLogo(S.house), h('span', { class: 'grow' }, h('span', { class: 'n' }, S.house.name), h('span', { class: 'l' }, 'The tools below are for this house'))),
      others.length ? h('div', { class: 'acts', style: 'justify-content:flex-start' }, ...others.map(x => h('button', { class: 'btn ghost', onclick: () => { sessionStorage.setItem('oh-go', 'superadmin'); opening(); openHouse(x.id); } }, 'Switch to ' + x.name))) : null),
    h('button', { class: 'btn wide', onclick: () => go('joincards') }, '🎫 Join cards: make, print, reprint'),
    h('button', { class: 'btn wide', onclick: e => busy(e.currentTarget, schoolAdminsScreen) }, '👔 School admins: give or remove access'),
    h('div', { class: 'card' }, h('h3', {}, '🪪 ID cards for ' + S.house.name), h('p', { class: 'note' }, 'Issued by AHLIY IMAM Software Solutions only: pupils 10 per A4 page (lying down), staff 9 per page (standing up), each with its back page. The school admins can scan and take registers but can\'t print ID cards.'),
      h('div', { class: 'acts' }, h('button', { class: 'btn', onclick: e => busy(e.currentTarget, idCardsChoose) }, 'Pupils\' ID cards'), h('button', { class: 'btn ghost', onclick: e => busy(e.currentTarget, () => idCardsPrint(true, null)) }, 'Staff ID cards'))),
    priceCard, webCard, scanCard,
    reqCard, subscriptionCard(), payCard, peoplePerCardCard(), ptaAddonCard(), addonsCard(),
    h('button', { class: 'btn ghost wide', onclick: () => go('dashboard') }, '📊 School dashboard'),
    h('button', { class: 'btn ghost wide', onclick: () => go('students') }, '🎒 Students register'),
    h('button', { class: 'btn ghost wide', onclick: () => go('members') }, '👥 Manage members and approvals'),
    h('p', { class: 'note' }, 'Only the company Gmail opens this page; the server refuses everyone else. Direct link: ' + location.origin + location.pathname + '#superadmin')]);
}
// ---------- School dashboard (26 Dec 2026, Imam): admins only, in his "dashboard style" ----------
// Totals cards, a class roster with bars, filters with chips, a table with ticks, and a letterhead PDF of Students by Class.
let DASH = { cls: new Set(), q: '', gender: '', status: '', dept: '', scholar: '', staffchild: '', joined: '', ticked: new Set() };
async function tabDashboard() {
  if (!isAdmin()) throw new Error('Only the school admins see the dashboard.');
  const [rows, tot, reqs, links, moves, recent, jcards, attToday] = await Promise.all([OH.dashRows(S.house.id), OH.dashTotals(S.house.id), OH.listJoinRequests(S.house.id).catch(() => []), OH.childLinkList(S.house.id).catch(() => []), OH.rootsMoveRequests(S.house.id).catch(() => []), OH.rootsRecent(S.house.id).catch(() => []), OH.cardsHouseView(S.house.id).catch(() => []), attOn() ? OH.attReport(S.house.id, lagosDay(), lagosDay()).catch(() => null) : null]);
  // Recent registrations (26 Dec 2026, Imam): newest pupils, parents and staff, with who added or approved them
  const recentBox = h('details', { class: 'card', open: true }, h('summary', {}, h('b', {}, '🆕 Recent registrations')),
    ...(recent.length ? recent.map(x => h('button', { class: 'row pp-hit', onclick: () => x.kind === 'pupil' ? busy(null, async () => { const r = (await OH.rootsStudents(S.house.id)).find(y => y.student_id === x.ref); if (r) studentDetail(r); }) : go('members') },
      h('span', { class: 'av', style: 'background:var(--p)' }, x.kind === 'pupil' ? '🎒' : x.kind === 'parent' ? '👪' : '🧑‍🏫'),
      h('span', { class: 'grow' }, h('span', { class: 'n' }, x.full_name), h('span', { class: 'l' }, (x.kind === 'pupil' ? 'New pupil · ' + x.detail : x.kind === 'parent' ? 'Parent joined' : 'Staff joined · ' + (TAG[x.detail] || x.detail)) +
        ' · ' + dayOf(x.at) + (x.by_name ? ' · by ' + x.by_name : ''))))) : [h('p', { class: 'note' }, 'Nobody new yet.')]));
  const cUsed = jcards.filter(c => c.status === 'used').length, cFree = jcards.filter(c => c.status === 'unused').length;
  // Waiting for approval (26 Dec 2026, Imam): people asking to join, and parents asking to link a child
  const nWait = reqs.length + links.length + moves.length;
  const wait = h('div', { class: 'dash-wait' + (nWait ? '' : ' none') }, h('h3', {}, '⏳ Waiting for your approval: ' + nWait),
    nWait ? null : h('p', { class: 'note' }, 'Nothing waiting. New join requests, parents asking to link a child, and teachers\' class moves show here.'),
    ...moves.map(m => h('div', { class: 'row' }, h('span', { class: 'av', style: 'background:var(--gold)' }, '⇄'),
      h('span', { class: 'grow' }, h('span', { class: 'n' }, m.pupil + ': ' + (m.from_class || 'no class') + ' → ' + m.to_class), h('span', { class: 'l' }, 'Asked by ' + (m.asked_name || 'a class teacher') + ' · ' + dayOf(m.created_at))),
      h('div', { class: 'macts' }, h('button', { class: 'link', onclick: () => busy(null, async () => { await OH.rootsDecideMove(m.id, true); toast(m.pupil + ' moved to ' + m.to_class); go('dashboard'); }) }, 'Approve'),
        h('button', { class: 'link danger', onclick: () => busy(null, async () => { await OH.rootsDecideMove(m.id, false); toast('Kept in ' + (m.from_class || 'the same class')); go('dashboard'); }) }, 'Reject')))),
    ...reqs.map(r => h('div', { class: 'row' }, avatar({ photo_path: r.user_id + '/photo.jpg' }, r.full_name, { bg: 'var(--gold)' }),
      h('span', { class: 'grow' }, h('span', { class: 'n' }, r.full_name, ' ', roleTag(r.role)), h('span', { class: 'l' }, (r.note || r.email) + ' · ' + dayOf(r.created_at))),
      h('button', { class: 'btn', onclick: () => busy(null, () => approveSheet(r)) }, 'Open'))),
    links.length ? h('div', { class: 'row' }, h('span', { class: 'av', style: 'background:var(--gold)' }, '👪'),
      h('span', { class: 'grow' }, h('span', { class: 'n' }, links.length + (links.length === 1 ? ' parent asks' : ' parents ask') + ' to link a child'), h('span', { class: 'l' }, 'Tick each child in Manage members')),
      h('button', { class: 'btn', onclick: () => go('members') }, 'Open')) : null);
  DASH.ticked = new Set([...DASH.ticked].filter(id => rows.some(r => r.sid === id)));
  const classes = []; for (const r of rows) if (!classes.some(c => c.name === r.class)) classes.push({ name: r.class, rank: r.rank });
  classes.sort((a, b) => a.rank.localeCompare(b.rank));
  const head = h('div', { class: 'dash-head' }), cards = h('div', { class: 'dash-cards' }), roster = h('div', { class: 'dash-roster' });
  const chips = h('div', { class: 'dash-chips' }), count = h('div', { class: 'dash-count' }), table = h('div', { class: 'dash-tablewrap' });
  const dock = h('div', { class: 'dash-dock' });
  const find = h('input', { class: 'find inline', placeholder: 'Search name, ID, parent or phone', 'aria-label': 'Search', value: DASH.q });
  const sel = (key, label, opts) => { const el = h('select', { 'aria-label': label }, h('option', { value: '' }, label + ': all'), ...opts.map(([v, t]) => h('option', { value: v, selected: DASH[key] === v }, t)));
    el.addEventListener('change', () => { DASH[key] = el.value; draw(); }); return el; };
  const filters = h('div', { class: 'dash-filters' }, find,
    sel('gender', 'Gender', [['Male', 'Boys'], ['Female', 'Girls']]),
    sel('status', 'Status', [['New', 'New'], ['Existing', 'Existing']]),
    sel('dept', 'Department', [['Science', 'Science'], ['Arts', 'Arts'], ['Commercial', 'Commercial']]),
    sel('scholar', 'Scholarship', [['YES', 'On scholarship'], ['NO', 'Not on scholarship']]),
    sel('staffchild', 'Staff children', [['YES', 'Staff children'], ['NO', 'Not staff children']]),
    sel('joined', 'Parents', [['yes', 'In One House'], ['no', 'Not in One House yet']]));
  find.addEventListener('input', () => { DASH.q = find.value.trim(); draw(); });
  const match = r => {
    const q = DASH.q.toLowerCase();
    return (!DASH.cls.size || DASH.cls.has(r.class)) && (!DASH.gender || r.gender === DASH.gender) && (!DASH.status || r.status === DASH.status)
      && (!DASH.dept || r.dept === DASH.dept) && (!DASH.scholar || (r.scholar || 'NO').toUpperCase() === DASH.scholar) && (!DASH.staffchild || (r.staff_child || 'NO').toUpperCase() === DASH.staffchild)
      && (!DASH.joined || (DASH.joined === 'yes') === !!r.joined)
      && (!q || [r.name, r.idn, r.sid, r.parent, r.gsm, r.other_gsm].some(x => (x || '').toLowerCase().includes(q)));
  };
  // 26 Dec 2026 (Imam): every card opens the list behind its number
  const only = set => () => { DASH.cls.clear(); DASH.q = ''; find.value = ''; Object.assign(DASH, { gender: '', status: '', dept: '', scholar: '', staffchild: '', joined: '' }, set);
    filters.querySelectorAll('select').forEach((el, i) => { el.value = DASH[['gender', 'status', 'dept', 'scholar', 'joined'][i]]; }); draw(); table.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const card = (n, t, sub, tone, open) => h('button', { class: 'dash-card' + (tone ? ' ' + tone : ''), type: 'button', onclick: open || null, title: 'Show the list' }, h('b', {}, String(n)), h('span', {}, t), sub ? h('small', {}, sub) : null);
  const draw = () => {
    const list = rows.filter(match);
    const boys = list.filter(r => r.gender === 'Male').length, girls = list.filter(r => r.gender === 'Female').length;
    const fams = new Set(list.map(r => r.pgid).filter(Boolean)).size, famIn = new Set(list.filter(r => r.joined).map(r => r.pgid)).size;
    head.replaceChildren(h('div', {}, h('h2', {}, 'School dashboard'), h('p', {}, S.house.name + ' · ' + (tot.session || ''))),
      h('div', { class: 'dash-live' }, ...[[list.length, 'pupils'], [boys, 'boys'], [girls, 'girls'], [fams, 'families']].map(([n, t]) => h('span', {}, h('b', {}, String(n)), ' ' + t))));
    const famOut = new Set(rows.filter(r => r.pgid && !r.joined).map(r => r.pgid)).size;
    cards.replaceChildren(card(rows.length, 'Pupils', classes.length + ' classes', null, only({})),
      card(rows.filter(r => r.gender === 'Male').length, 'Boys', null, null, only({ gender: 'Male' })), card(rows.filter(r => r.gender === 'Female').length, 'Girls', null, null, only({ gender: 'Female' })),
      card(tot.families, 'Families', tot.families_joined + ' in One House', null, () => go('parents')),
      card(tot.parents_joined, 'Parents in One House', 'tap to see their pupils', 'ok', only({ joined: 'yes' })),
      card(famOut, 'Families not in One House yet', 'tap to see their pupils', null, only({ joined: 'no' })),
      card(tot.staff, 'Staff', tot.class_teachers + ' of ' + tot.classes + ' classes have a class teacher', null, () => go('classes')),
      card(rows.filter(r => (r.scholar || '').toUpperCase() === 'YES').length, 'On scholarship', null, null, only({ scholar: 'YES' })),
      card(rows.filter(r => (r.staff_child || '').toUpperCase() === 'YES').length, 'Staff children', 'for the fee discount later', null, only({ staffchild: 'YES' })),
      card(rows.filter(r => r.status === 'New').length, 'New this session', null, null, only({ status: 'New' })),
      card(nWait, 'Waiting for approval', nWait ? 'tap to see them' : 'nothing waiting', nWait ? 'warn' : null, () => wait.scrollIntoView({ behavior: 'smooth' })),
      card(cFree, 'Join cards unused', cUsed + ' used · ' + jcards.length + ' in all', null, () => go('cardsview')),
      attToday && S.house.addon_student_att ? card(attToday.pupils.filter(p => p.today === 'present').length, 'Pupils present today', attToday.pupils.filter(p => p.today === 'absent').length + ' absent · tap for the report', null, () => { ATT.view = 'pupils'; go('attreport'); }) : null,
      attToday && S.house.addon_staff_att ? card(attToday.staff.filter(x => x.today?.in).length, 'Staff in today', attToday.staff.filter(x => x.today?.late).length + ' late', null, () => { ATT.view = 'staff'; go('attreport'); }) : null);
    const max = Math.max(1, ...classes.map(c => rows.filter(r => r.class === c.name).length));
    roster.replaceChildren(h('h3', {}, 'Classes'), ...classes.map(c => {
      const all = rows.filter(r => r.class === c.name), b = all.filter(r => r.gender === 'Male').length;
      return h('button', { class: 'dash-cls' + (DASH.cls.has(c.name) ? ' on' : ''), onclick: () => { DASH.cls.has(c.name) ? DASH.cls.delete(c.name) : DASH.cls.add(c.name); draw(); } },
        h('span', { class: 'dash-cn' }, c.name, h('b', {}, String(all.length))),
        h('span', { class: 'dash-bar' }, h('i', { style: `width:${100 * b / max}%` }), h('em', { style: `width:${100 * (all.length - b) / max}%` })),
        h('small', {}, b + ' boys · ' + (all.length - b) + ' girls'));
    }), DASH.cls.size ? h('button', { class: 'link', onclick: () => { DASH.cls.clear(); draw(); } }, 'Show all classes') : null);
    const ch = [];
    for (const c of DASH.cls) ch.push([c, () => DASH.cls.delete(c)]);
    for (const [k, t] of [['gender', 'Gender'], ['status', 'Status'], ['dept', 'Department'], ['scholar', 'Scholarship'], ['staffchild', 'Staff child'], ['joined', 'Parents']]) if (DASH[k]) ch.push([t + ': ' + DASH[k], () => { DASH[k] = ''; }]);
    if (DASH.q) ch.push(['"' + DASH.q + '"', () => { DASH.q = ''; find.value = ''; }]);
    chips.replaceChildren(...ch.map(([t, off]) => h('button', { class: 'dash-chip', onclick: () => { off(); draw(); filters.querySelectorAll('select').forEach((el, i) => { el.value = DASH[['gender', 'status', 'dept', 'scholar', 'joined'][i]]; }); } }, t + ' ✕')));
    count.textContent = list.length + ' of ' + rows.length + ' pupils';
    const all = h('input', { type: 'checkbox', 'aria-label': 'Tick all shown', checked: list.length > 0 && list.every(r => DASH.ticked.has(r.sid)) });
    all.addEventListener('change', () => { for (const r of list) all.checked ? DASH.ticked.add(r.sid) : DASH.ticked.delete(r.sid); draw(); });
    let cur = '', sn = 0;
    const body = [];
    for (const r of list) {
      if (r.class !== cur) { cur = r.class; const n = list.filter(x => x.class === cur).length; body.push(h('tr', { class: 'dash-grp' }, h('td', { colspan: '8' }, cur + ' · ' + n + (n === 1 ? ' pupil' : ' pupils')))); }
      const tk = h('input', { type: 'checkbox', checked: DASH.ticked.has(r.sid), 'aria-label': 'Tick ' + r.name });
      tk.addEventListener('change', () => { tk.checked ? DASH.ticked.add(r.sid) : DASH.ticked.delete(r.sid); draw(); });
      body.push(h('tr', { class: DASH.ticked.has(r.sid) ? 'on' : '' }, h('td', {}, tk), h('td', {}, String(++sn)),
        h('td', {}, r.thumb ? h('img', { class: 'dash-pic', src: r.thumb, alt: '' }) : h('span', { class: 'dash-pic av' }, initials(r.name))),
        h('td', {}, h('b', {}, r.name), h('small', {}, r.idn || r.sid)), h('td', {}, r.gender === 'Male' ? 'M' : r.gender === 'Female' ? 'F' : ''),
        h('td', {}, r.parent || '', h('small', {}, r.joined ? '✓ in One House' : '')), h('td', { class: 'mono' }, r.gsm || ''), h('td', {}, r.status || '')));
    }
    table.replaceChildren(h('table', { class: 'dash-t' }, h('thead', {}, h('tr', {}, h('th', {}, all), h('th', {}, 'S/N'), h('th', {}, ''), h('th', {}, 'Pupil'), h('th', {}, 'Sex'), h('th', {}, 'Parent'), h('th', {}, "Father's phone"), h('th', {}, 'Status'))),
      h('tbody', {}, ...(body.length ? body : [h('tr', {}, h('td', { colspan: '8', class: 'note' }, 'No pupil matches these filters.'))]))));
    const n = DASH.ticked.size;
    const pdf = h('button', { class: 'btn', onclick: () => busy(pdf, () => dashPdf(n ? [...DASH.ticked] : list.map(r => r.sid), n ? 'ticked' : 'filtered', ch.map(c => c[0]), tot)) }, '⬇️ Download PDF');
    dock.replaceChildren(h('span', {}, h('b', {}, String(n ? n : list.length)), ' ready for PDF', h('small', {}, n ? 'Only the ticked pupils' : 'All pupils matching the filters')),
      n ? h('button', { class: 'btn ghost', onclick: () => { DASH.ticked.clear(); draw(); } }, 'Clear ticks') : null, pdf);
  };
  draw();
  const assign = h('div', { class: 'acts', style: 'justify-content:flex-start' }, h('button', { class: 'btn ghost', onclick: () => go('classes') }, '🧑‍🏫 Assign class teachers'),
    h('button', { class: 'btn ghost', onclick: () => go('students') }, '🎒 Students register'), h('button', { class: 'btn ghost', onclick: () => go('parents') }, '👪 Parents'));
  return frame('School dashboard', S.house.name, [h('div', { class: 'dash' }, head, wait, cards, assign, recentBox, h('div', { class: 'dash-main' }, roster,
    h('div', { class: 'dash-list' }, filters, chips, count, table)), dock)]);
}
const escH = t => String(t ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
async function dashPdf(sids, scope, chipText, tot) {
  if (!sids.length) throw new Error('No pupil to print. Change the filters or tick some pupils.');
  const rows = await OH.dashRows(S.house.id, sids);            // re-read on the server, never the rows on screen
  const sc = tot.school || {};
  const logo = safeHttps(sc.logo) || safeHttps(S.house.logo_url) || '';
  const boys = rows.filter(r => r.gender === 'Male').length, girls = rows.filter(r => r.gender === 'Female').length;
  const groups = []; for (const r of rows) { let g = groups.find(x => x.name === r.class); if (!g) groups.push(g = { name: r.class, rows: [] }); g.rows.push(r); }
  const stamp = new Date().toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const letter = `<table class="lh"><colgroup><col style="width:18%"><col style="width:64%"><col style="width:18%"></colgroup><tr>
<td>${logo ? `<img src="${escH(logo)}" crossorigin="anonymous" style="width:80px;height:80px;object-fit:contain">` : ''}</td>
<td class="c"><div class="sn">${escH(sc.name || S.house.name)}</div><div class="mo">${escH(sc.motto || '')}</div><div class="ad">${escH(sc.address || '')}</div></td><td></td></tr></table>
<div class="rule"><i style="background:#2b1673"></i><i style="background:#5b34d6"></i><i style="background:#f5b301"></i></div>
<h1>Students by Class</h1><div class="sub">${escH(tot.session || '')} · ${scope === 'ticked' ? 'Ticked pupils only' : 'All pupils matching the filters'}</div>
<table class="sum"><tr><td><b>${rows.length}</b>Pupils</td><td><b>${boys}</b>Boys</td><td><b>${girls}</b>Girls</td><td><b>${groups.length}</b>Classes</td></tr></table>
<div class="fl">Filters: ${chipText.length ? chipText.map(escH).join(' · ') : 'none (whole school)'}</div>`;
  const thead = `<tr><th>S/N</th><th>Student ID</th><th>Full name</th><th>Sex</th><th>Parent/Guardian</th><th>Father's phone</th><th>Status</th></tr>`;
  const cols = `<colgroup><col style="width:6%"><col style="width:15%"><col style="width:29%"><col style="width:6%"><col style="width:24%"><col style="width:12%"><col style="width:8%"></colgroup>`;
  const foot = `<div class="ft">Generated ${escH(stamp)} · ${escH(sc.name || S.house.name)} · Powered by AHLIY IMAM Software Solutions</div>`;
  const lines = []; let sn = 0;
  for (const g of groups) { lines.push(`<tr class="g"><td colspan="7">${escH(g.name)} · ${g.rows.length} ${g.rows.length === 1 ? 'pupil' : 'pupils'}</td></tr>`);
    for (const r of g.rows) lines.push(`<tr><td>${++sn}</td><td>${escH(r.idn || r.sid)}</td><td>${escH(r.name)}</td><td>${r.gender === 'Male' ? 'M' : r.gender === 'Female' ? 'F' : ''}</td><td>${escH(r.parent || '')}</td><td>${escH(r.gsm || '')}</td><td>${escH(r.status || '')}</td></tr>`); }
  const pages = []; let i = 0, first = true;
  while (i < lines.length || first) {
    const take = first ? 30 : 42;
    pages.push(`<div class="jc-page dp">${first ? letter : ''}<table class="mt">${cols}<thead>${thead}</thead><tbody>${lines.slice(i, i + take).join('')}</tbody></table>${i + take >= lines.length ? foot : ''}</div>`);
    i += take; first = false;
  }
  const css = `.dp{background:#fff;color:#1f1640;font-family:Arial,Helvetica,sans-serif;padding:12mm 12mm 0;box-sizing:border-box;font-size:11px}
.dp table{border-collapse:collapse;table-layout:fixed;width:100%}.dp .lh td{vertical-align:middle;padding:0}.dp .lh .c{text-align:center}
.dp .sn{font-size:22px;font-weight:800;color:#2b1673;letter-spacing:.5px}.dp .mo{font-style:italic;color:#6b6480;margin-top:2px}.dp .ad{color:#6b6480;font-size:10px}
.dp .rule{display:flex;height:5px;margin:8px 0 10px}.dp .rule i{flex:1}.dp h1{font-size:18px;margin:0;color:#2b1673}.dp .sub{color:#6b6480;margin:2px 0 8px}
.dp .sum td{border:1px solid #e4def5;background:#efe9ff;text-align:center;padding:6px;font-size:10px;color:#6b6480}.dp .sum b{display:block;font-size:17px;color:#2b1673}
.dp .fl{margin:7px 0;color:#6b6480;font-size:10px}.dp .mt th{background:#2b1673;color:#fff;text-align:left;padding:5px;font-size:10px}
.dp .mt td{border-bottom:1px solid #e4def5;padding:4px 5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dp .mt tr.g td{background:#efe9ff;color:#2b1673;font-weight:700}
.dp .ft{margin-top:10px;padding-top:6px;border-top:1px solid #e4def5;color:#6b6480;font-size:9px;text-align:center}`;
  await cardSheet(pages, css, rows.length, { file: 'students-by-class', what: 'pupils', ready: n => 'PDF ready: ' + rows.length + ' pupils on ' + n + ' A4 ' + (n === 1 ? 'page' : 'pages') + '. It has parents\' phone numbers, so keep it within the school. ' });
}
// ---------- Students register (26 Dec 2026, Imam): like his AppSheet Students view, on the Minhaj sheet's own tables ----------
let STU = { cls: '', q: '' };
async function tabStudents() {
  if (!isAdmin() && !isClassTeacher()) throw new Error('Only the school admins and class teachers see the student register.');
  const [list, allClasses, term] = await Promise.all([OH.rootsStudents(S.house.id), OH.rootsClasses(S.house.id), OH.rootsTerm(S.house.id)]);
  const classes = isAdmin() ? allClasses : allClasses.filter(c => myClassNames().includes(c['Class Title']));
  S.stu = list;
  const byClass = new Map();
  for (const r of list) { const k = r.class_name || 'No class this term'; if (!byClass.has(k)) byClass.set(k, []); byClass.get(k).push(r); }
  const chips = h('div', { class: 'stu-chips' });
  const box = h('div', {});
  const find = h('input', { class: 'find inline', placeholder: 'Search name, ID or phone', 'aria-label': 'Search students', value: STU.q });
  const draw = () => {
    const q = STU.q.toLowerCase();
    chips.replaceChildren(...[['', 'All', list.length], ...[...byClass].map(([k, v]) => [k, k, v.length])].map(([k, t, n]) =>
      h('button', { class: 'stu-chip' + (STU.cls === k ? ' on' : ''), onclick: () => { STU.cls = k; draw(); } }, t, h('b', {}, String(n)))));
    const parts = [];
    for (const [k, rows] of byClass) {
      if (STU.cls && STU.cls !== k) continue;
      const hit = rows.filter(r => !q || [r.full_name, r.idn, r.student_id, r.parent_gsm, r.parent_name].some(x => (x || '').toLowerCase().includes(q)));
      if (!hit.length) continue;
      parts.push(h('div', { class: 'stu-head' }, h('span', {}, k), h('b', {}, String(hit.length))), ...hit.map(stuRow));
    }
    box.replaceChildren(...(parts.length ? parts : [h('p', { class: 'note' }, list.length ? 'No student matches.' : 'No students yet. Tap + Add student, or import the school\'s list.')]));
  };
  find.addEventListener('input', () => { STU.q = find.value.trim(); draw(); });
  draw();
  const termLine = term ? term.Session + ' · ' + term.Term : 'Term not set';
  const third = /^3/.test(term?.Term || '');
  const next = h('button', { class: 'btn ghost wide', onclick: () => busy(next, async () => {
    const msg = third ? 'Promote every pupil to the next class for the new session? SS 3 (the last class) will be marked graduated, not deleted. Pupils you set to repeat stay in their class.'
                      : 'Move the whole school from ' + termLine + ' to the next term? Every pupil stays in the same class.';
    if (!await ask(msg, third ? 'Promote' : 'Next term', false)) return;
    const r = await OH.rootsNextTerm(S.house.id);
    toast(r.promotion ? `Promoted: ${r.moved} moved up, ${r.repeating} repeating, ${r.graduated} graduated. Now ${r.session} ${r.term}.` : `Now ${r.session} ${r.term}: ${r.moved} pupils carried over.`);
    go('students');
  }) }, third ? '🎓 Promote to the next class (end of session)' : '➡️ Move to the next term');
  return frame('Students', list.length + ' pupils · ' + termLine, [
    h('div', { class: 'acts', style: 'justify-content:flex-start' }, h('button', { class: 'btn', onclick: () => addStudentForm(classes) }, '+ Add student'),
      h('button', { class: 'btn ghost', onclick: () => go('parents') }, '👪 Parents'),
      classes.length ? h('button', { class: 'btn ghost', onclick: () => busy(null, () => schoolPick(classes)) }, '📋 Tick pupils into ' + (isAdmin() ? 'a class' : 'my class')) : null,
      isAdmin() ? h('button', { class: 'btn ghost', onclick: () => importForm() }, '⬆ Import list') : null),
    isAdmin() ? null : h('p', { class: 'banner b-info' }, 'You see the pupils of your class: ' + myClassNames().join(', ') + '. Search the parent first, so a family is never entered twice.'),
    find, chips, box, !isAdmin() ? null : h('div', { class: 'card' }, h('h3', {}, 'End of term'), h('p', { class: 'note' }, third
      ? 'After 3rd term, promote: every class moves up one, and the last class graduates. To keep a pupil back, open them and tap "Repeat this class".'
      : 'At the end of this term, move everyone to the next term. After 3rd term this button becomes Promote.'), next)]);
}
const stuPhoto = (r, big) => {
  const el = h('span', { class: 'av' + (big ? ' big stu-big' : ''), style: 'background:var(--p)' }, initials(r.full_name));
  if (r.thumb) el.replaceChildren(h('img', { class: 'avimg', src: r.thumb, alt: '' }));
  return el;
};
const telOf = g => (g || '').replace(/[^\d+]/g, '');
function stuRow(r) {
  const acts = h('span', { class: 'stu-acts' });
  if (r.home_address) acts.append(h('a', { class: 'stu-ic', href: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(r.home_address), target: '_blank', rel: 'noopener', 'aria-label': 'Map', onclick: e => e.stopPropagation() }, '📍'));
  if (telOf(r.parent_gsm)) acts.append(h('a', { class: 'stu-ic', href: 'tel:' + telOf(r.parent_gsm), 'aria-label': 'Call the parent', onclick: e => e.stopPropagation() }, '📞'));
  if (r.parent_user) acts.append(h('button', { class: 'stu-ic', 'aria-label': 'Message the parent in One House', onclick: e => { e.stopPropagation(); busy(null, () => messagePerson({ user_id: r.parent_user, display_name: r.parent_name })); } }, '💬'));
  return h('div', { class: 'stu-row', onclick: () => studentDetail(r) }, stuPhoto(r),
    h('span', { class: 'stu-txt' }, h('span', { class: 'n' }, r.full_name),
      h('span', { class: 'l' }, (r.idn || r.student_id) + (r.hold_back ? ' · repeats' : '')),
      h('span', { class: 'stu-cls' }, r.class_name || '')), acts);
}
async function studentDetail(r) {
  const s = await OH.rootsStudent(S.house.id, r.student_id).catch(() => null) || {};
  r.home_address = s['Home Address'];
  const line = (k, v, cls) => v ? h('div', { class: 'stu-f' }, h('small', {}, k), h('div', { class: cls || '' }, v)) : null;
  const acts = h('div', { class: 'acts', style: 'justify-content:center' });
  if (telOf(r.parent_gsm)) acts.append(h('a', { class: 'btn', href: 'tel:' + telOf(r.parent_gsm) }, '📞 Call ' + r.parent_gsm));
  if (r.parent_user) {
    acts.append(h('button', { class: 'btn ghost', onclick: () => busy(null, () => messagePerson({ user_id: r.parent_user, display_name: r.parent_name })) }, '💬 Message'));
    acts.append(h('button', { class: 'btn ghost', onclick: () => busy(null, async () => {
      const id = await OH.startDirect(S.house.id, r.parent_user); await refreshChats();
      const c = S.chats.find(x => x.id === id) || { id, kind: 'direct', name: r.parent_name, admins_only: false };
      placeCall(c, r.parent_user, false);
    }) }, '🎧 Free call in One House'));
  }
  if (s['Home Address']) acts.append(h('a', { class: 'btn ghost', href: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s['Home Address']), target: '_blank', rel: 'noopener' }, '📍 Map'));
  const hold = r.reg_id && isAdmin() ? h('button', { class: 'btn ghost wide', onclick: () => busy(hold, async () => {
    await OH.rootsHoldBack(S.house.id, r.reg_id, !r.hold_back); r.hold_back = !r.hold_back; toast(r.hold_back ? 'Will repeat this class at the next promotion' : 'Will move up with the class'); studentDetail(r);
  }) }, r.hold_back ? '↩ Move up with the class' : '⏸ Repeat this class next session') : null;
  show(...frame('Student details', r.class_name || '', [h('div', { class: 'stu-detail' }, stuPhoto(r, true),
    line('FullName', r.full_name, 'stu-name'), line('Identification Number', r.idn, 'stu-idn'), line('Current Class', r.class_name, 'stu-cls big'),
    line('Gender', s.Gender), line('Parent/Guardian', r.parent_name), line("Father's phone", r.parent_gsm), line("Mother's phone", r.other_gsm),
    line('Home Address', s['Home Address']), line('Date of birth', s.DateOfBirth), line('Student Status', s['Student Status']),
    isAdmin() ? line('Scholarship and discount', [String(s['On Scholarship?'] || '').toUpperCase() === 'YES' ? 'On scholarship' : '', String(s['Staff Child?'] || '').toUpperCase() === 'YES' ? 'Staff child' : '', s['Discount Amount'] ? 'Discount ' + s['Discount Amount'] + (s['Discount Reason'] ? ' (' + s['Discount Reason'] + ')' : '') : ''].filter(Boolean).join(' · ')) : null,
    isAdmin() ? line('Added by', [whoName(s.oh_added_by), s.oh_updated_by ? 'changed by ' + whoName(s.oh_updated_by) : ''].filter(Boolean).join(' · ')) : null),
    acts, hold, r.pgid ? h('button', { class: 'btn ghost wide', onclick: () => busy(null, () => parentDetail(r.pgid, () => studentDetail(r))) }, '👪 Family of ' + (r.parent_name || 'this pupil')) : null,
    isAdmin() ? h('button', { class: 'btn ghost wide', onclick: () => feeFlagsForm(r, s) }, '🎓 Scholarship, discount, staff child') : null,
    h('button', { class: 'btn ghost wide', onclick: () => editStudentForm(r, s) }, '✏️ Edit')], () => go('students')));
}
const whoName = id => !id ? '' : id === S.me?.user_id ? 'you' : (S.members?.get?.(id)?.display_name || 'a school admin');
// The whole school list (26 Dec 2026, Imam): a class teacher ticks the pupils who belong to their class.
// No class yet: in at once. In another class: the admin approves the move. Phones and addresses are not shown here.
async function schoolPick(classes) {
  const all = await OH.rootsSchoolPupils(S.house.id);
  const ticked = new Set();
  const to = h('select', { 'aria-label': 'Put into' }, ...classes.map(c => h('option', { value: c.ClassID }, c['Class Name'] || c['Class Title'])));
  const find = h('input', { class: 'find inline', placeholder: 'Search name or ID', 'aria-label': 'Search' });
  const box = h('div', {}), count = h('p', { class: 'note' });
  const go1 = h('button', { class: 'btn wide', onclick: () => busy(go1, async () => {
    if (!ticked.size) throw new Error('Tick at least one pupil.');
    const r = await OH.rootsClaimPupils(S.house.id, [...ticked], to.value);
    toast(r.added + ' put into the class' + (r.asked ? ', ' + r.asked + ' sent to the admin to approve (they are in another class)' : '') + '.');
    schoolPick(classes);
  }) }, 'Put ticked pupils into the class');
  const draw = () => {
    const q = find.value.trim().toLowerCase();
    const list = all.filter(p => !q || [p.full_name, p.idn, p.sid].some(x => (x || '').toLowerCase().includes(q)));
    let cur = null; const rows = [];
    for (const p of list.slice(0, 400)) {
      const cn = p.class_name || 'No class yet';
      if (cn !== cur) { cur = cn; rows.push(h('div', { class: 'stu-head' }, h('span', {}, cn), h('b', {}, String(list.filter(x => (x.class_name || 'No class yet') === cn).length)))); }
      const tk = h('input', { type: 'checkbox', checked: ticked.has(p.sid), disabled: p.mine || !!p.pending_to, 'aria-label': 'Tick ' + p.full_name });
      tk.addEventListener('change', () => { tk.checked ? ticked.add(p.sid) : ticked.delete(p.sid); count.textContent = ticked.size + ' ticked'; });
      rows.push(h('label', { class: 'stu-row', style: 'grid-template-columns:28px 52px minmax(0,1fr)' }, tk, stuPhoto(p),
        h('span', { class: 'stu-txt' }, h('span', { class: 'n' }, p.full_name), h('span', { class: 'l' }, p.idn || p.sid),
          h('span', { class: 'stu-cls' }, p.mine ? 'In your class' : p.pending_to ? 'Waiting for the admin: move to ' + p.pending_to : (p.class_name || 'No class yet')))));
    }
    box.replaceChildren(...(rows.length ? rows : [h('p', { class: 'note' }, 'No pupil matches.')]));
    count.textContent = ticked.size + ' ticked · ' + list.length + ' pupils shown';
  };
  find.addEventListener('input', draw);
  draw();
  show(...frame('Whole school list', 'Tick the pupils of your class', [h('p', { class: 'note' }, 'Tick each pupil who belongs to your class. A pupil with no class comes in at once. A pupil already in another class goes to the admin to approve the move.'),
    h('label', { class: 'fl' }, 'Put into', to), find, count, box, go1], () => go('students')));
}
function stuFields(s = {}) {
  const f = {
    FullName: h('input', { maxlength: '80', value: s.FullName || '', placeholder: 'e.g. Aisha Musa Bello' }),
    Gender: h('select', {}, ...['', 'Male', 'Female'].map(g => h('option', { value: g, selected: (s.Gender || '') === g }, g || 'Pick'))),
    'Parent/Guardian GSM': h('input', { inputmode: 'tel', maxlength: '20', value: s['Parent/Guardian GSM'] || '' }),
    'Other GSM': h('input', { inputmode: 'tel', maxlength: '20', value: s['Other GSM'] || '' }),
    'Home Address': h('input', { maxlength: '160', value: s['Home Address'] || '' }),
    DateOfBirth: h('input', { maxlength: '20', placeholder: 'e.g. 04-Oct-15', value: s.DateOfBirth || '' })
  };
  const labels = { FullName: 'Full name', Gender: 'Gender', 'Parent/Guardian GSM': "Father's phone (Parent/Guardian GSM)", 'Other GSM': "Mother's phone (Other GSM)", 'Home Address': 'Home address', DateOfBirth: 'Date of birth' };
  return [f, Object.keys(f).map(k => h('label', { class: 'fl' }, labels[k], f[k]))];
}
const fieldVals = f => Object.fromEntries(Object.entries(f).map(([k, el]) => [k, el.value.trim()]));
// Parent picker: the admin picks the parent first; the child takes the parent's phone and address (Minhaj way)
function parentPicker(parents, current, onPick) {
  let chosen = parents.find(p => p.pgid === current) || null, adding = false;
  const box = h('div', { class: 'card pp' });
  const q = h('input', { class: 'find inline', placeholder: 'Search parent name or phone', 'aria-label': 'Search parents' });
  const hits = h('div', {});
  const nf = { 'Parent Guadian FullName': h('input', { maxlength: '80', placeholder: 'e.g. Malam Sani Bello' }), 'WhatsApp Number': h('input', { inputmode: 'tel', maxlength: '20' }),
    'Other GSM': h('input', { inputmode: 'tel', maxlength: '20' }), 'Home Address': h('input', { maxlength: '160' }) };
  const draw = () => {
    if (chosen) {
      box.replaceChildren(h('h3', {}, 'Parent/Guardian'), h('div', { class: 'row' }, h('span', { class: 'av', style: 'background:var(--p)' }, initials(chosen.full_name)),
        h('span', { class: 'grow' }, h('span', { class: 'n' }, chosen.full_name), h('span', { class: 'l' }, [chosen.gsm, chosen.pgid].filter(Boolean).join(' · ')))),
        h('p', { class: 'note' }, 'The phone number and home address come from this parent.' + (chosen.children?.length ? ' Already here: ' + chosen.children.map(c => c.name).join(', ') + '.' : '')),
        h('button', { class: 'link', onclick: () => { chosen = null; onPick(null); draw(); } }, 'Change parent'));
      return;
    }
    if (adding) {
      box.replaceChildren(h('h3', {}, 'New parent'), ...[['Parent Guadian FullName', 'Full name'], ['WhatsApp Number', "Father's phone (WhatsApp Number)"], ['Other GSM', "Mother's phone (Other GSM)"], ['Home Address', 'Home address']]
        .map(([k, t]) => h('label', { class: 'fl' }, t, nf[k])), h('p', { class: 'note' }, 'Saved once in ParenGuadian. Brothers and sisters pick the same parent later.'),
        h('button', { class: 'link', onclick: () => { adding = false; onPick(null); draw(); } }, 'Pick a registered parent instead'));
      onPick({ isNew: true, vals: () => fieldVals(nf) });
      return;
    }
    const t = q.value.trim().toLowerCase(), d = t.replace(/\D/g, '');
    const list = t ? parents.filter(p => (p.full_name || '').toLowerCase().includes(t) || (d.length > 3 && (p.gsm || '').replace(/\D/g, '').includes(d))).slice(0, 8) : [];
    if (!list.length && d.length >= 10) {           // a teacher does not see other classes' phones: ask the server for an exact match
      const ask1 = d;
      OH.rootsParentFind(S.house.id, d).then(g => { const p = g && parents.find(x => x.pgid === g); if (p && q.value.replace(/\D/g, '') === ask1) { chosen = p; onPick(p); draw(); } }).catch(() => {});
    }
    hits.replaceChildren(...list.map(p => h('button', { class: 'row pp-hit', onclick: () => { chosen = p; onPick(p); draw(); } },
      h('span', { class: 'av', style: 'background:var(--p)' }, initials(p.full_name)),
      h('span', { class: 'grow' }, h('span', { class: 'n' }, p.full_name), h('span', { class: 'l' }, [p.gsm, (p.children || []).map(c => c.name).join(', ')].filter(Boolean).join(' · '))))),
      t && !list.length ? h('p', { class: 'note' }, 'No parent matches.') : null);
    box.replaceChildren(h('h3', {}, 'Parent/Guardian'), h('p', { class: 'note' }, 'Pick the parent first. If the family is new, add the parent once.'), q, hits,
      h('button', { class: 'btn ghost wide', onclick: () => { adding = true; draw(); } }, '+ New parent'));
  };
  q.addEventListener('input', draw);
  draw();
  return box;
}
// Passport photo for a pupil: camera or gallery, cut to a square and made small on the phone before upload
function stuPhotoField(r) {
  let file = null;
  const pic = r ? stuPhoto(r, true) : h('span', { class: 'av big stu-big', style: 'background:var(--p)' }, '📷');
  const inp = h('input', { type: 'file', accept: 'image/*', hidden: true });
  inp.addEventListener('change', () => {
    file = inp.files?.[0] || null; if (!file) return;
    pic.replaceChildren(h('img', { class: 'avimg', src: URL.createObjectURL(file), alt: '' }));
  });
  const btn = h('button', { class: 'btn ghost', type: 'button', onclick: () => inp.click() }, r?.thumb ? '📷 Change photo' : '📷 Add passport photo');
  const box = h('div', { class: 'stu-detail' }, pic, inp, btn, h('p', { class: 'note' }, 'Take a picture or choose one. It is cut to a square and kept privately: only the school and the child\'s parents see it.'));
  box.file = () => file;
  return box;
}
async function pickedPgid(pick) {
  if (!pick) return null;
  if (pick.isNew) return OH.rootsAddParent(S.house.id, pick.vals());
  return pick.pgid;
}
async function addStudentForm(classes, pgid) {
  const parents = await OH.rootsParents(S.house.id).catch(() => []);
  const [f, rows] = stuFields();
  const own = rows.filter((_, i) => i >= 2 && i <= 4);
  let pick = parents.find(p => p.pgid === pgid) || null;
  const showOwn = () => own.forEach(el => { el.style.display = pick ? 'none' : ''; });
  const picker = parentPicker(parents, pgid, p => { pick = p; showOwn(); });
  showOwn();
  const photo = stuPhotoField(null);
  const cls = h('select', {}, h('option', { value: '' }, 'Pick the class'), ...classes.slice().sort((a, b) => +a.ClassID - +b.ClassID).map(c => h('option', { value: c.ClassID }, c['Class Name'] || c['Class Title'])));
  const save = h('button', { class: 'btn', onclick: () => busy(save, async () => {
    if (!cls.value) throw new Error('Pick the class.');
    const v = fieldVals(f);
    if (v.FullName.length < 3) throw new Error("Type the pupil's full name.");
    const g = await pickedPgid(pick);
    if (g) { v.PGID = g; delete v['Parent/Guardian GSM']; delete v['Other GSM']; delete v['Home Address']; }
    const sid = await OH.rootsAddStudent(S.house.id, v, cls.value);
    if (photo.file()) { try { await OH.setStudentPhoto(S.house.id, sid, photo.file()); } catch (e) { toast('Added as ' + sid + ', but the photo was not saved: ' + e.message, true); return go('students'); } }
    toast('Added as Student ID ' + sid); go('students');
  }) }, 'Add student');
  show(...frame('Add a new student', S.house.name, [photo, picker, ...rows, h('label', { class: 'fl' }, 'Class', cls),
    h('p', { class: 'note' }, 'One House gives the Student ID and Identification Number in the school\'s own pattern, and registers the pupil for this term. A parent already in One House sees the new child at once.'), save], () => go('students')));
}
async function editStudentForm(r, s) {
  const parents = await OH.rootsParents(S.house.id).catch(() => []);
  const [f, rows] = stuFields(s);
  const own = rows.filter((_, i) => i >= 2 && i <= 4);
  let pick = parents.find(p => p.pgid === s.PGID) || null;
  const showOwn = () => own.forEach(el => { el.style.display = pick ? 'none' : ''; });
  const picker = parentPicker(parents, s.PGID, p => { pick = p; showOwn(); });
  showOwn();
  const photo = stuPhotoField(r);
  const save = h('button', { class: 'btn', onclick: () => busy(save, async () => {
    const v = fieldVals(f);
    const g = await pickedPgid(pick);
    if (g) { v.PGID = g; delete v['Parent/Guardian GSM']; delete v['Other GSM']; delete v['Home Address']; } else if (s.PGID) v.PGID = '';
    await OH.rootsUpdateStudent(S.house.id, r.student_id, v);
    if (photo.file()) await OH.setStudentPhoto(S.house.id, r.student_id, photo.file());
    toast('Saved'); go('students');
  }) }, 'Save');
  const quit = h('button', { class: 'link danger', onclick: () => busy(quit, async () => {
    if (!await ask(r.full_name + ' has left the school? They leave the register list; nothing is deleted.', 'Mark as left', true)) return;
    await OH.rootsUpdateStudent(S.house.id, r.student_id, { 'Quitted?': 'YES' }); toast('Marked as left'); go('students');
  }) }, 'Mark as left the school');
  show(...frame('Edit student', r.full_name, [photo, picker, ...rows, save, isAdmin() ? quit : null], () => studentDetail(r)));
}
// ---------- Parents (ParenGuadian): one line per family, with all its children ----------
let PAR = { q: '' };
async function tabParents() {
  if (!isAdmin() && !isClassTeacher()) throw new Error('Only the school admins and class teachers see the parents list.');
  const list = await OH.rootsParents(S.house.id);
  const find = h('input', { class: 'find inline', placeholder: 'Search parent, child or phone', 'aria-label': 'Search parents', value: PAR.q });
  const box = h('div', {});
  const draw = () => {
    const q = PAR.q.toLowerCase(), d = q.replace(/\D/g, '');
    const hit = list.filter(p => !q || (p.full_name || '').toLowerCase().includes(q) || (p.children || []).some(c => c.name.toLowerCase().includes(q)) || (d.length > 3 && (p.gsm || '').replace(/\D/g, '').includes(d)));
    box.replaceChildren(...(hit.length ? hit.slice(0, 300).map(p => h('div', { class: 'stu-row', onclick: () => busy(null, () => parentDetail(p.pgid, () => go('parents'))) },
      h('span', { class: 'av', style: 'background:var(--p)' }, initials(p.full_name)),
      h('span', { class: 'stu-txt' }, h('span', { class: 'n' }, p.full_name),
        h('span', { class: 'l' }, (p.children || []).length + ((p.children || []).length === 1 ? ' child: ' : ' children: ') + (p.children || []).map(c => c.name.split(' ')[0]).join(', ')),
        h('span', { class: 'stu-cls' }, p.joined ? '✓ ' + p.joined + ' in One House' : 'Not in One House yet')),
      h('span', { class: 'stu-acts' }, telOf(p.gsm) ? h('a', { class: 'stu-ic', href: 'tel:' + telOf(p.gsm), 'aria-label': 'Call', onclick: e => e.stopPropagation() }, '📞') : null))) : [h('p', { class: 'note' }, 'No parent matches.')]));
  };
  find.addEventListener('input', () => { PAR.q = find.value.trim(); draw(); });
  draw();
  const add = h('button', { class: 'btn', onclick: () => parentForm(null, () => go('parents')) }, '+ Add parent');
  return frame('Parents', list.length + ' families · ' + list.reduce((n, p) => n + (p.children || []).length, 0) + ' children', [
    h('div', { class: 'acts', style: 'justify-content:flex-start' }, add, h('button', { class: 'btn ghost', onclick: () => go('students') }, '🎒 Students')), find, box], () => go('students'));
}
async function parentDetail(pgid, back) {
  const list = await OH.rootsParents(S.house.id);
  const p = list.find(x => x.pgid === pgid);
  if (!p) throw new Error('Parent not found.');
  const classes = await OH.rootsClasses(S.house.id).catch(() => []);
  const line = (k, v) => v ? h('div', { class: 'stu-f' }, h('small', {}, k), h('div', {}, v)) : null;
  const acts = h('div', { class: 'acts', style: 'justify-content:center' });
  if (telOf(p.gsm)) acts.append(h('a', { class: 'btn', href: 'tel:' + telOf(p.gsm) }, '📞 Call ' + p.gsm));
  if (p.address) acts.append(h('a', { class: 'btn ghost', href: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(p.address), target: '_blank', rel: 'noopener' }, '📍 Map'));
  const per = S.house.people_per_card || 2;
  const joinLine = p.joined ? p.joined + (p.joined === 1 ? ' person' : ' people') + ' of this family in One House' + (p.card_dsn ? ' (card ' + p.card_dsn + ')' : '') + '.'
    : 'Nobody of this family is in One House yet. When a parent joins with a card, pick this family at approval.';
  show(...frame('Family', p.full_name, [h('div', { class: 'stu-detail' }, h('span', { class: 'av big stu-big', style: 'background:var(--p)' }, initials(p.full_name)),
      line('Parent Guadian FullName', p.full_name), line('PGID', p.pgid), line("Father's phone (WhatsApp Number)", p.gsm), line("Mother's phone (Other GSM)", p.other_gsm), line('Home Address', p.address)),
    acts, h('p', { class: 'banner b-info' }, joinLine + (per === 2 && p.joined === 1 && p.card_status === 'open' ? ' One more person (for example the mother) can join with the same card.' : '')),
    h('h3', {}, 'Children'), ...(p.children || []).map(c => h('div', { class: 'row' }, h('span', { class: 'grow' }, h('span', { class: 'n' }, c.name), h('span', { class: 'l' }, [c.class, c.sid].filter(Boolean).join(' · '))))),
    h('button', { class: 'btn ghost wide', onclick: () => addStudentForm(classes, p.pgid) }, '+ Add a child to this family'),
    h('button', { class: 'btn ghost wide', onclick: () => parentForm(p, () => parentDetail(pgid, back)) }, '✏️ Edit parent'),
    isAdmin() ? await staffFamilyCard(p, () => parentDetail(pgid, back)) : null], back));
}
function parentForm(p, back) {
  const f = { 'Parent Guadian FullName': h('input', { maxlength: '80', value: p?.full_name || '', placeholder: 'e.g. Malam Sani Bello' }), 'WhatsApp Number': h('input', { inputmode: 'tel', maxlength: '20', value: p?.gsm || '' }),
    'Other GSM': h('input', { inputmode: 'tel', maxlength: '20', value: p?.other_gsm || '' }), 'Home Address': h('input', { maxlength: '160', value: p?.address || '' }) };
  const save = h('button', { class: 'btn', onclick: () => busy(save, async () => {
    const v = fieldVals(f);
    if (p) { await OH.rootsUpdateParent(S.house.id, p.pgid, v); toast('Saved. The children now carry this phone and address.'); }
    else { const g = await OH.rootsAddParent(S.house.id, v); toast('Parent saved as ' + g); }
    back();
  }) }, 'Save');
  show(...frame(p ? 'Edit parent' : 'Add a parent', S.house.name, [...[['Parent Guadian FullName', 'Full name'], ['WhatsApp Number', "Father's phone (WhatsApp Number)"], ['Other GSM', "Mother's phone (Other GSM)"], ['Home Address', 'Home address']]
    .map(([k, t]) => h('label', { class: 'fl' }, t, f[k])), h('p', { class: 'note' }, 'Only the school admins see parents\' phone numbers. Parents never type a phone number to join One House.'), save], back));
}
// One-time import of a school's full list: a CSV with the Minhaj "New Student" columns plus "Class"
function parseCsv(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
    else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(r => r.some(c => c.trim()));
}
function importForm() {
  const file = h('input', { type: 'file', accept: '.csv,text/csv' });
  const out = h('div', {});
  const go1 = h('button', { class: 'btn', onclick: () => busy(go1, async () => {
    const fl = file.files?.[0]; if (!fl) throw new Error('Choose the CSV file first.');
    const rows = parseCsv(await fl.text()); if (rows.length < 2) throw new Error('The file has no student rows.');
    const head = rows[0].map(x => x.trim());
    for (const need of ['StudentID', 'FullName', 'Class']) if (!head.includes(need)) throw new Error('The first row needs a "' + need + '" column.');
    const list = rows.slice(1).map(r => Object.fromEntries(head.map((k, i) => [k, (r[i] || '').trim()])));
    if (!await ask('Import ' + list.length + ' students as existing students of ' + S.house.name + ' for this term?', 'Import', false)) return;
    const res = await OH.rootsImport(S.house.id, list);
    out.replaceChildren(h('div', { class: 'card' }, h('h3', {}, res.added + ' imported'),
      h('p', {}, res.already + ' were already in the register. ' + res.not_imported + ' could not be imported. ' + (res.families || 0) + ' new families made from parent phone numbers.'),
      ...(res.problems || []).map(t => h('p', { class: 'note' }, t)), h('button', { class: 'btn wide', onclick: () => go('students') }, 'See the students')));
  }) }, 'Import');
  show(...frame('Import the school list', S.house.name, [
    h('p', {}, 'Use once, when a school starts. Save the school\'s "New Student" sheet as CSV, add a column "Class" with each pupil\'s class (like JSS 1 or Primary 3), and choose the file.'),
    h('p', { class: 'note' }, 'Columns are read by their Minhaj names: StudentID, Identification Number, FullName, Gender, Parent/Guardian GSM, Other GSM, Home Address and the rest. Students already in the register are skipped.'),
    h('p', { class: 'note' }, 'Pupils with the same Parent/Guardian GSM become one family: the parent is saved once in ParenGuadian and the brothers and sisters are linked. Add a column "Parent Guadian FullName" to keep the parents\' names, or a "PGID" column if the school already has them.'),
    h('label', { class: 'fl' }, 'CSV file', file), go1, out], () => go('students')));
}

// ---------- Chats ----------
// Chat list like WhatsApp: last message and its time, unread count, flat rows with thin lines,
// Official announcements pinned on top, newest chats next (18 Dec 2026, Imam).
const TAG = { owner: 'Principal', admin: 'Admin', bursar: 'Bursar', teacher: 'Teacher', parent: 'Parent' };
function roleTag(role) {
  if (!TAG[role]) return null;
  return h('span', { class: 'tag ' + (role === 'parent' ? 't-parent' : OH.isAdminRole(role) ? 't-admin' : 't-staff') }, TAG[role]);
}
const personNamed = name => [...S.members.values()].find(p => p.display_name === name);
function whenLabel(iso) {
  if (!iso) return '';
  const d = new Date(iso), now = new Date(), day = 864e5;
  const start = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const days = Math.round((start(now) - start(d)) / day);
  if (days <= 0) return timeOf(iso);
  if (days === 1) return 'Yesterday';
  if (days < 7) return d.toLocaleDateString([], { weekday: 'long' });
  return d.toLocaleDateString('en-GB');
}
const KIND_TEXT = { photo: '📷 Photo', file: '📄 File', voice: '🎤 Voice note', payment_notice: '💳 Official payment notice' };
function previewText(c) {
  const m = S.previews?.[c.id];
  if (!m) return tr(c.kind === 'direct' ? 'Tap to start chatting' : c.admins_only ? 'Only admins post here' : 'Group chat');
  const text = m.deleted ? tr('🚫 This message was deleted') : KIND_TEXT[m.kind] ? tr(KIND_TEXT[m.kind]) : (m.body || '').replace(/\s+/g, ' ');
  if (m.sender_id === S.me.user_id) return tr('You: ') + text;
  if (c.kind === 'direct') return text;
  const who = S.members.get(m.sender_id)?.display_name;
  return (who ? who.split(' ')[0] + ': ' : '') + text;
}
function chatRow(c) {
  const ann = c.kind === 'announcement', n = S.unread[c.id] || 0, m = S.previews?.[c.id];
  const other = c.kind === 'direct' ? personNamed(chatName(c)) : null;
  return h('button', { class: 'crow', onclick: () => openChat(c) },
    other ? h('span', { class: 'avw' }, avatar(other, chatName(c), { bg: 'var(--p)' }), dotFor(other.user_id))   // green dot when online, like Members
      : c.everyone ? ptaPic()                                                          // the PTA forum shows its own picture
      : c.kind === 'group' ? houseLogo(S.house, 'av avlogo')                        // groups show the school's logo
      : h('span', { class: 'av', style: `background:${ann ? 'var(--deep)' : 'var(--p)'}` }, ann ? '📢' : initials(chatName(c))),
    h('span', { class: 'cmain' },
      h('span', { class: 'ctop' }, h('span', { class: 'cn' }, chatName(c)), ann ? h('span', { class: 'tag t-off' }, 'Official') : other ? roleTag(other.role) : null,
        h('span', { class: 'sp' }), h('span', { class: 'ct' + (n ? ' new' : '') }, whenLabel(m?.created_at))),
      h('span', { class: 'cbot' }, m && !m.deleted && m.sender_id === S.me.user_id && S.listTicks?.[c.id] ? tickSpan({}, S.listTicks[c.id]) : null, h('span', { class: 'cp' }, raw(previewText(c))),
        ann ? h('span', { class: 'pin', 'aria-label': 'Pinned', title: 'Pinned' }, icon('pin')) : null,
        n ? h('span', { class: 'ub', 'aria-label': n + ' unread' }, n > 99 ? '99+' : n) : null)));
}
async function tabChats() {
  await refreshChats().catch(() => {});
  const lastAt = c => S.previews?.[c.id]?.created_at || c.created_at || '';
  const ann = S.chats.filter(c => c.kind === 'announcement');
  const rest = S.chats.filter(c => c.kind !== 'announcement').sort((a, b) => lastAt(b).localeCompare(lastAt(a)));
  S.videoNew = await OH.videoNewCount(S.house.id, localStorage.getItem('oh-videos-seen-' + S.house.id)).catch(() => S.videoNew || 0);   // videos allowed since you last opened Videos
  const body = [houseBanner(), await staffClockBar(), await joinWaitBanner(), await alertsOffBanner(), noPhotoBanner(), await addChildBanner(), installLine(), await noMasterBanner(), await profileBanner(), await childLinkBanner(), ...ann.map(chatRow), ...rest.map(chatRow)];
  if (!S.chats.length) body.push(h('p', { class: 'note', style: 'padding:16px' }, 'No chats yet. Your school admin adds you to your class chats.'));
  body.push(h('button', { class: 'fab ext', 'aria-label': 'Members: start a chat', title: 'Members', onclick: newChatForm }, h('span', { 'aria-hidden': 'true' }, '👥'), 'Members'));
  return frame(S.house.name, null, body);
}

// ---------- Calls: my call history, like WhatsApp's Calls tab ----------
async function tabCalls() {
  if (!S.chats.length) await refreshChats().catch(() => {});
  const calls = await OH.myCalls(S.house.id);
  const rows = calls.map(k => {
    const out = k.caller_id === S.me.user_id;
    const otherId = out ? k.callee_id : k.caller_id;
    const p = S.members.get(otherId);
    const name = p?.display_name || 'Former member';
    const stale = k.status === 'ringing' && Date.now() - new Date(k.started_at) > 120000;
    const status = stale ? 'missed' : k.status;
    const missed = !out && ['missed', 'declined'].includes(status);
    const secs = k.answered_at && k.ended_at ? Math.max(0, Math.round((new Date(k.ended_at) - new Date(k.answered_at)) / 1000)) : 0;
    const how = status === 'answered' ? (secs ? Math.floor(secs / 60) + ':' + String(secs % 60).padStart(2, '0') : 'Answered')
              : status === 'ringing' ? 'Ringing' : status === 'declined' ? (out ? 'Declined' : 'You declined') : status === 'busy' ? 'Busy'
              : status === 'failed' ? 'Did not connect' : out ? 'No answer' : 'Missed';
    const c = S.chats.find(x => x.id === k.conversation_id);
    const canCall = c && p?.status === 'active';
    return h('div', { class: 'crow callrow', role: 'listitem' },
      avatar(p, name, { bg: 'var(--p)' }),
      h('span', { class: 'cmain', style: 'cursor:pointer', onclick: () => c && openChat(c) },
        h('span', { class: 'ctop' }, h('span', { class: 'cn' }, name), p ? roleTag(p.role) : null),
        h('span', { class: 'cbot' }, h('span', { class: 'cp' + (missed ? ' miss' : '') },
          (out ? '↗ ' : '↙ ') + whenLabel(k.started_at) + (whenLabel(k.started_at).includes(':') ? '' : ', ' + timeOf(k.started_at)) + ' · ' + how)),
      ),
      canCall ? h('button', { class: 'cb', 'aria-label': (k.video ? 'Video call ' : 'Voice call ') + name, title: k.video ? 'Video call' : 'Voice call',
        onclick: () => placeCall(c, otherId, k.video) }, k.video ? '🎥' : '📞') : null);
  });
  const body = rows.length ? h('div', { role: 'list' }, rows)
    : h('p', { class: 'note', style: 'padding:16px' }, 'No calls yet. To call someone, open your private chat with them and tap 📞 for voice or 🎥 for video.');
  return frame(S.house.name, null, body);
}
// 27 Dec 2026 (Imam): staff see their clock-in on the chats screen, once the admin has saved the school's location.
// The distance is read only when they tap Check, never in the background.
async function staffClockBar() {
  if (!isStaff() || !S.house.addon_staff_att) return null;
  const geo = await OH.attGeoGet(S.house.id).catch(() => null);
  if (!geo?.on || !geo.in_window) return null;                    // outside the school's attendance period the bar goes away by itself
  const me = await OH.attMyStaff(S.house.id).catch(() => null);
  // Show it only near school: the location is read once when the chats screen opens in the attendance period (kept 2 minutes)
  let near = S.nearSchool && Date.now() - S.nearSchool.at < 120000 ? S.nearSchool : null;
  if (!near) { try { const c = await Promise.race([hereNow(), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 8000))]); const d = await OH.attGeoDistance(S.house.id, c.latitude, c.longitude);
    near = S.nearSchool = { at: Date.now(), ...d }; } catch { near = null; } }
  if (near && !near.inside && !(me?.time_in && !me?.time_out)) return null;   // away from school: no bar (but a clocked-in teacher still sees Clock out)
  const done = me?.time_in && me?.time_out, side = me?.time_in ? 'out' : 'in';
  const where = near ? (near.inside ? ' · ' + near.dist_m + ' m from school' : ' · ' + near.dist_m + ' m away') : '';
  const line = h('span', { class: 'l' }, (done ? 'In ' + tmOf(me.time_in) + ' · out ' + tmOf(me.time_out) + ' · ' + hrs((new Date(me.time_out) - new Date(me.time_in)) / 3600000)
    : me?.time_in ? 'In at ' + tmOf(me.time_in) + (me.late ? ' (late)' : '') + '. Clock out when you leave.' : 'Not clocked in yet today.') + where);
  const act = h('button', { class: 'btn', disabled: !!done, onclick: e => { e.stopPropagation(); selfieClock(side); } }, side === 'in' ? 'Clock in' : 'Clock out');
  const chk = h('button', { class: 'link', onclick: e => busy(e.currentTarget, async () => {
    const c = await hereNow(), d = await OH.attGeoDistance(S.house.id, c.latitude, c.longitude); S.nearSchool = { at: Date.now(), ...d };
    line.textContent = (d.inside ? '✅ You are about ' + d.dist_m + ' m from school, inside the ' + d.radius_m + ' m circle.' : '⛔ You are about ' + d.dist_m + ' m from school. Clock-in works within ' + d.radius_m + ' m.');
  }) }, '📍 Check distance');
  return h('div', { class: 'card', style: 'margin:8px;display:flex;align-items:center;gap:10px' }, h('span', { style: 'font-size:26px' }, done ? '✅' : '🤳'),
    h('span', { class: 'grow', style: 'display:flex;flex-direction:column;min-width:0' }, h('span', { class: 'n', style: 'font-weight:700' }, 'My clock-in today'), line, done ? null : chk), done ? null : act);
}
function houseBanner() {
  if (S.house.locked) return h('p', { class: 'banner b-lock' }, isAdmin() ? 'The house is locked: only admins can post.' : 'The school has locked the house for now. You can read, not post.');
  return null;
}

async function openChat(c) {
  stopChat(); S.chat = c; SUB = 0; NAV = NAV.filter(x => x !== 'chat').concat('chat'); remember({ chat: c.id }); root()?.classList.add('chatmode');
  show(...frame(chatName(c), 'Loading…', h('div', { class: 'center' }, spinner('big'), h('p', { class: 'note' }, 'Loading messages…')), () => go('chats')));
  let state = 'active';
  try {
    S.house = await OH.house(S.house.id);
    state = (await OH.subscription(S.house.id).catch(() => ({ state: 'active' }))).state;
    S.msgs = await OH.loadMessages(c.id);
    S.chatPeople = await OH.chatMembers(c.id).catch(() => []);
    S.groupPeople = c.kind === 'group' ? new Map((await OH.groupPeople(c.id).catch(() => [])).map(p => [p.user_id, p])) : null;
  } catch (e) { toast(e.message, true); return go('chats'); }
  if (S.chat !== c) return;                                       // they left while it loaded
  OH.markRead(c.id); S.unread[c.id] = 0;
  const list = h('div', { class: 'msgs', 'aria-live': 'polite' });
  const draw = () => {
    const pending = OH.outboxFor(c.id).map(q => ({ id: q.localId, sender_id: S.me.user_id, kind: q.kind, body: q.body, created_at: q.at, queued: true, money_flag: 'none', reply_to: q.replyTo || null }));
    list.replaceChildren(...withDays([...S.msgs, ...pending]));
    for (const m of S.msgs) delete m.fresh;                       // only a new message slides in, once
    requestAnimationFrame(() => { const m = $('.bd'); if (m) m.scrollTop = m.scrollHeight; });
  };
  draw();
  const parentsApart = !isParent() || c.kind === 'direct' || await OH.canPost(c.id);   // the database has the last word
  const canPost = state !== 'expired' && (!S.house.locked || isAdmin()) && parentsApart &&
                  (!c.admins_only || isAdmin() || isGroupAdmin(c) || (S.me.role === 'bursar' && c.kind === 'announcement'));
  const why = state === 'expired' ? 'The subscription has ended, so the house is read-only. Old messages stay.'
            : !parentsApart ? 'The school speaks here and parents read. To reply, message the school privately from Chats.'
            : S.house.locked && !isAdmin() ? 'The school has locked the house for now. You can read, not post.'
            : c.admins_only && !isGroupAdmin(c) && !isAdmin() && S.me.role !== 'bursar' ? (c.everyone ? 'The PTA forum is closed for now. Only the PTA chairman, the secretary and the school admins post. Everyone can still read.' : c.class_name ? 'Only the class master and the school admins can send here for now.' : 'Only the school admins post here.') : null;
  const sub = c.kind === 'announcement' ? 'Official announcements' : c.kind === 'direct' ? 'Private chat' : c.everyone ? (c.admins_only ? 'PTA forum · closed, admins post · tap for info' : 'PTA forum · open to everyone · tap for info') : (c.admins_only ? 'Only admins can send' : c.class_name ? 'Class group · tap for info' : 'Group chat · tap for info');
  const [bar, main] = frame(chatName(c), sub, [state === 'grace' ? h('p', { class: 'banner b-warn' }, 'The subscription payment is late. Posting stops when the grace days end.') : null, list, h('div', { class: 'typing-row', 'aria-live': 'polite' })], () => go('chats'));
  main.classList.add('wm');                                       // the faint ais pattern behind the chat
  if (c.kind === 'group') {                                       // tap the name for group info, like WhatsApp
    const tt = bar.querySelector('.tt');
    tt.classList.add('tap'); tt.setAttribute('role', 'button'); tt.setAttribute('tabindex', '0');
    tt.addEventListener('click', () => groupInfo(c));
    tt.addEventListener('keydown', e => { if (e.key === 'Enter') groupInfo(c); });
  }
  const headWho = c.kind === 'direct' ? S.members.get(S.chatPeople.find(u => u !== S.me.user_id)) : null;
  if (headWho) {                                                  // their photo beside the name, like WhatsApp; tap to see it big
    const pic = avatar(headWho, chatName(c));
    pic.classList.add('head');
    if (headWho.photo_path) pic.addEventListener('click', async () => { const u = await OH.photoLink(headWho.photo_path).catch(() => null); if (u) viewPhoto(u, headWho.display_name, 'image/jpeg'); });
    bar.querySelector('.back')?.after(pic);
  } else if (c.everyone) {                                        // the PTA forum's picture beside its name
    const pic = ptaPic('av head'); bar.querySelector('.back')?.after(pic);
  }
  if (c.kind === 'direct' && S.house?.addon_student_att && headWho && headWho.role !== 'parent') attPin(c).then(el => { if (el && S.chat?.id === c.id) main.prepend(el); }).catch(() => {});
  show(bar, main, canPost ? composer(c, list, draw) : h('footer', { class: 'ro' }, why || 'You can read this chat.'));
  if (canPost) draw();                                            // first drawing came before the reply box: draw again so swipe-to-reply and Reply work (22 Dec 2026)
  S.subBase = sub; S.here = new Set(); S.typers = new Map();
  const liveAllowed = S.chatPeople.includes(S.me.user_id) && (c.kind === 'direct' || (!isParent() && c.kind !== 'announcement'));
  const other = S.chatPeople.find(u => u !== S.me.user_id);
  if (c.kind === 'direct' && liveAllowed && other && state !== 'expired' && S.members.get(other)?.status === 'active')
    bar.insertBefore(h('span', { class: 'callbtns' },
      h('button', { class: 'callbtn', 'aria-label': 'Video call', title: 'Video call', onclick: () => placeCall(c, other, true) }, icon('video')),
      h('button', { class: 'callbtn', 'aria-label': 'Voice call', title: 'Voice call', onclick: () => placeCall(c, other, false) }, icon('call'))), bar.querySelector('.appbtn'));
  if (liveAllowed) S.live = OH.chatLive(c.id, S.me.user_id, set => { S.here = set; refreshOnline(); }, someoneTyping);   // same rule as database step 10
  chatHeader();
  watchTicks(c);
  S.unlisten = OH.listen(c.id, async m => {
    if (S.msgs.some(x => x.id === m.id)) return;
    if (['photo', 'file', 'voice'].includes(m.kind) && !m.attachment) {
      m.attachment = null;
      setTimeout(async () => { m.attachment = await OH.attachmentFor(m.id); draw(); }, 1500);
    }
    stopTyping(m.sender_id);
    m.fresh = true; S.msgs.push(m); draw(); OH.markRead(c.id);
  });
}
function stopChat() {
  S.closeEmoji = null;
  clearInterval(S.tickTimer); S.tickTimer = 0; S.ticks = {};
  root()?.classList.remove('chatmode');
  S.unlisten?.(); S.unlisten = null; S.chat = null;
  S.live?.stop(); S.live = null; S.here = new Set();
  for (const t of S.typers.values()) clearTimeout(t); S.typers = new Map();
  if (S.recorder) { S.recorder.cancel(); S.recorder = null; }
  S.setReply = null; S.groupPeople = null;
}

// ---------- Reply to a message, like WhatsApp (18 Dec 2026) ----------
// Swipe a message to the right (or double-click it on a computer) to answer it. A bar above the typing box
// shows what you are answering, with ✕ to cancel. The sent reply carries the original inside its bubble;
// tap that to jump to the original. The database refuses a reply to a message from another chat.
const quoteCache = new Map();                                     // older originals fetched once while the app is open
const quoteName = q => !q ? '' : q.sender_id === S.me.user_id ? 'You' : (person(q.sender_id)?.display_name || 'Former member');
function quoteText(q) {
  if (!q) return 'Original message';
  if (q.deleted_at) return 'This message was deleted.';
  return ({ photo: '📷 Photo', voice: '🎤 Voice message', file: '📄 ' + (q.body || 'Document'), payment_notice: '💳 Official payment notice' })[q.kind] || q.body || '';
}
function quoteBlock(id, tappable) {
  const name = h('strong', {}), txt = h('span', {});
  const box = h('div', { class: 'quote' }, name, txt);
  const fill = q => { name.textContent = quoteName(q); txt.textContent = quoteText(q).slice(0, 160); box.classList.toggle('mine', q?.sender_id === S.me.user_id); };
  const q = S.msgs.find(x => x.id === id) || quoteCache.get(id);
  fill(q);
  if (!q) OH.quotedMessage(id).then(r => { if (r) { quoteCache.set(id, r); fill(r); } }).catch(() => {});
  if (tappable) box.addEventListener('click', e => { e.stopPropagation(); jumpTo(id); });
  return box;
}
function jumpTo(id) {
  const typing = document.activeElement?.matches?.('.comp textarea');
  if (typing) document.activeElement.blur();                     // let the keyboard close first, then scroll
  setTimeout(() => {
    const el = document.querySelector('article.msg[data-id="' + CSS.escape(id) + '"]');
    if (!el) return toast('That message is older than the ones shown in this chat.');
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
    setTimeout(() => el.classList.remove('flash'), 1700);
  }, typing ? 350 : 0);
}
function swipeToReply(box, m) {
  if (m.deleted_at || String(m.id).startsWith('sending-')) return;
  let x0 = null, y0 = 0, dx = 0, way = null;
  box.addEventListener('touchstart', e => {
    if (e.touches.length !== 1) return;
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; dx = 0; way = null; box.style.transition = 'none';
  }, { passive: true });
  box.addEventListener('touchmove', e => {
    if (x0 === null) return;
    const t = e.touches[0], mx = t.clientX - x0, my = t.clientY - y0;
    if (way === null && (Math.abs(mx) > 8 || Math.abs(my) > 8)) way = (mx > 0 && Math.abs(mx) > Math.abs(my) * 1.3) ? 'x' : 'y';
    if (way !== 'x') return;
    dx = Math.max(0, Math.min(mx, 90));
    box.style.transform = 'translateX(' + dx + 'px)';
    box.classList.toggle('swiping', dx >= 60);
  }, { passive: true });
  const end = () => {
    if (x0 === null) return;
    if (way === 'x' && dx >= 60) { S.setReply?.(m); navigator.vibrate?.(15); }
    box.style.transition = 'transform .2s'; box.style.transform = ''; box.classList.remove('swiping'); x0 = null;
  };
  box.addEventListener('touchend', end); box.addEventListener('touchcancel', end);
  box.addEventListener('dblclick', () => S.setReply?.(m));       // on a computer
}

// ---------- Ticks like WhatsApp, green when seen (18 Dec 2026, Imam) ----------
// ✓ sent · ✓✓ grey delivered · ✓✓ green seen. While a chat is open the ticks are checked every few
// seconds until all of mine are green, and only the tick itself changes (the chat does not jump).
function tickSpan(m, state = S.ticks?.[m.id] || 1) {
  return h('span', { class: 'tick t' + (m.queued ? 0 : state), title: OH.tickTitle(m, state), 'aria-label': OH.tickTitle(m, state) }, OH.tickFor(m, state));
}
function paintTicks() {
  for (const m of S.msgs) {
    if (m.sender_id !== S.me.user_id || m.queued || m.sending || m.deleted_at) continue;
    const old = document.querySelector(`article[data-id="${m.id}"] .tick`);
    const want = S.ticks?.[m.id] || 1;
    if (old && !old.classList.contains('t' + want)) old.replaceWith(tickSpan(m, want));
  }
}
async function loadTicks(c) {
  const t = await OH.tickState(c.id);
  if (!t || S.chat !== c) return;
  S.ticks = t; paintTicks();
}
function watchTicks(c) {
  clearInterval(S.tickTimer);
  loadTicks(c);
  S.tickTimer = setInterval(() => {
    if (S.chat !== c) return clearInterval(S.tickTimer);
    if (document.hidden) return;
    const waiting = S.msgs.some(m => m.sender_id === S.me.user_id && !m.queued && !m.sending && !m.deleted_at && (S.ticks?.[m.id] || 1) < 3);
    if (waiting) loadTicks(c);
  }, 3000);
}
function drawMessage(m) {
  const mine = m.sender_id === S.me.user_id;
  const who = person(m.sender_id);
  const box = h('article', { 'data-id': m.id, class: 'msg' + (mine ? ' me' : '') + (m.first !== false ? ' first' : '') + (m.kind === 'photo' && !m.sending && !m.deleted_at ? ' media' : '') + (m.kind === 'payment_notice' ? ' pay' : '') + (m.sending ? ' sending' : '') + (m.fresh ? ' fresh' : '') });
  if (!mine && m.first !== false && S.chat?.kind !== 'direct') box.append(h('div', { class: 'who' }, who?.display_name || 'Former member', who && h('span', { class: 'role' }, labelFor(who))));
  if (m.deleted_at) { box.append(h('p', { class: 'del' }, 'This message was deleted.')); return box; }
  if (m.money_flag === 'bad') box.append(h('p', { class: 'banner b-bad' }, '⚠ Danger: this asks for money to an account that is NOT the school\'s official account. Do not pay. ' + (m.flag_reason || '')));
  else if (m.money_flag === 'warn') box.append(h('p', { class: 'banner b-warn' }, '⚠ This message talks about money. Pay only to the official account. ' + (m.flag_reason || '')));
  if (m.reply_to) box.append(quoteBlock(m.reply_to, true));     // the message this one answers, like WhatsApp
  if (S.setReply && !m.sending && !m.queued) swipeToReply(box, m);
  if (m.kind === 'payment_notice') box.append(h('div', { class: 'paycard' },
    h('strong', {}, 'Official payment notice'),
    h('div', {}, 'Bank: ' + (S.house.official_bank || '—')),
    h('div', {}, 'Account: ' + (S.house.official_account_no || '—'))));
  if (m.sending && m.kind !== 'text' && m.kind !== 'payment_notice') box.append(h('p', { class: 'body' }, m.body));
  else if (['photo', 'file', 'voice'].includes(m.kind)) box.append(drawAttachment(m));
  else if (m.kind === 'text' && OH.videoInMessage(m.body)) {           // a video shared from Videos shows as a card
    const sv = OH.videoInMessage(m.body);
    box.append(h('button', { class: 'body vcardmsg', 'aria-label': 'Watch ' + sv.title, onclick: () => videoPlayer(sv) },
      h('span', { class: 'vcth' }, h('img', { src: OH.videoThumb(sv.youtube_id), alt: '', loading: 'lazy' }), icon('play')),
      h('span', { class: 'vctt' }, sv.title), h('span', { class: 'vcsub' }, 'One House video · tap to watch')));
  }
  else box.append(h('p', { class: 'body' }, m.body || ''));
  const foot = h('div', { class: 'tm', title: dayOf(m.created_at) }, timeOf(m.created_at));   // the day is on the chip above, like WhatsApp
  if (mine) foot.append(m.sending ? h('span', { class: 'tick', title: 'Sending' }, spinner('sm')) : tickSpan(m));
  box.append(foot);
  // Press and hold a message (right-click on a computer) for its menu, like WhatsApp:
  // Reply, Copy, Seen by (announcements) and Delete. Nothing sits under the bubble any more (18 Dec 2026, Imam).
  const opts = [];
  if (S.setReply && !m.sending && !m.queued) opts.push(['Reply', () => S.setReply?.(m)]);
  if (m.kind === 'text' && m.body && navigator.clipboard) opts.push(['Copy', () => navigator.clipboard.writeText(m.body).then(() => toast('Copied'), () => {})]);
  if (S.chat?.kind === 'announcement' && (mine || isAdmin()) && !m.queued)
    opts.push(['Seen by…', async () => { const n = await OH.seenBy(m.id).catch(() => null); toast(n == null ? 'Could not check right now' : 'Seen by ' + n); }]);
  const canDel = !m.queued && !m.sending && (mine || isGroupAdmin(S.chat));   // the class master and admins can delete any message in a group
  if (canDel) opts.push(['Delete', async () => {
    const q = mine ? 'Delete this message for everyone?' : `Delete this message from ${who?.display_name || 'this member'} for everyone? It is noted in the security log.`;
    if (!await ask(q, 'Delete', true)) return;
    await busy(null, async () => { await (mine ? OH.deleteMyMessage(m.id) : OH.groupDeleteMessage(m.id)); m.deleted_at = new Date().toISOString(); m.body = null; openChat(S.chat); });
  }, true]);
  if (opts.length) holdForMenu(box, opts);
  return box;
}
function holdForMenu(box, opts) {
  let timer = null, x0 = 0, y0 = 0;
  const cancel = () => { clearTimeout(timer); timer = null; };
  box.addEventListener('touchstart', e => {
    if (e.touches.length !== 1 || e.target.closest('a,button,audio,img.photo')) return;
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
    timer = setTimeout(() => { timer = null; navigator.vibrate?.(20); messageMenu(box, opts); }, 480);
  }, { passive: true });
  box.addEventListener('touchmove', e => { const t = e.touches[0]; if (timer && (Math.abs(t.clientX - x0) > 10 || Math.abs(t.clientY - y0) > 10)) cancel(); }, { passive: true });
  box.addEventListener('touchend', cancel); box.addEventListener('touchcancel', cancel);
  box.addEventListener('contextmenu', e => { e.preventDefault(); cancel(); messageMenu(box, opts); });
}
function messageMenu(box, opts) {
  document.querySelector('.menu-cover')?.remove();
  box.classList.add('picked');
  const key = e => { if (e.key === 'Escape') close(); };
  const menu = h('div', { class: 'menu msgmenu', role: 'menu' },
    opts.map(([label, act, danger]) => h('button', { role: 'menuitem', class: danger ? 'danger' : '', onclick: e => { e.stopPropagation(); close(); act(); } }, label)));
  const cover = h('div', { class: 'menu-cover dim', onclick: () => close() }, menu);
  const close = () => { cover.remove(); box.classList.remove('picked'); document.removeEventListener('keydown', key); };
  document.addEventListener('keydown', key); document.body.append(cover); menu.querySelector('button')?.focus();
}

// Photos show inside the chat like WhatsApp (18 Dec 2026). Each photo is fetched once through the same
// 5-minute private link, kept in this phone's memory while the app is open, and opens full size on tap.
const photoReady = new Map();   // storage path -> picture kept in memory (blob link)
const photoLoads = new Map();   // storage path -> download still running
function photoBlob(path) {
  if (photoReady.has(path)) return Promise.resolve(photoReady.get(path));
  if (!photoLoads.has(path)) photoLoads.set(path, (async () => {
    const res = await fetch(await OH.fileLink(path));
    if (!res.ok) throw new Error('The photo could not be loaded. Check the network and try again.');
    const url = URL.createObjectURL(await res.blob());
    photoReady.set(path, url); return url;
  })().finally(() => photoLoads.delete(path)));
  return photoLoads.get(path);
}
function keepBottom() {                                           // a picture that grows keeps the newest message in view
  const b = $('.bd'); if (b && b.scrollHeight - b.scrollTop - b.clientHeight < 500) b.scrollTop = b.scrollHeight;
}
function viewPhoto(url, label, mime) {                            // full-size viewer; tap anywhere or press Esc to close
  const key = e => { if (e.key === 'Escape') shut(); };
  const ext = { 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' }[mime] || 'jpg';
  const stamp = new Date().toISOString().slice(0, 19).replace(/[-:T]/g, '');
  // Save button, like WhatsApp (18 Dec 2026, Imam): saves the photo to the phone's Downloads, where the gallery finds it.
  const save = h('a', { class: 'viewer-save', href: url, download: `OneHouse-photo-${stamp}.${ext}`, 'aria-label': 'Save photo to this phone',
    onclick: e => { e.stopPropagation(); setTimeout(() => toast('Photo saved to this phone (Downloads)'), 300); } }, '⬇ Save');
  const box = h('div', { class: 'viewer', role: 'dialog', 'aria-label': label, onclick: () => shut() },
    h('img', { src: url, alt: label }), h('button', { class: 'viewer-x', 'aria-label': 'Close' }, '✕'), save);
  const shut = () => { box.remove(); document.removeEventListener('keydown', key); };
  document.addEventListener('keydown', key); document.body.append(box);
}

// Files and voice notes open through a link that works for 5 minutes, made only when tapped.
function drawAttachment(m) {
  const a = m.attachment;
  const wrap = h('div', { class: 'att' });
  if (!a) { wrap.append(h('span', { class: 'note' }, m.kind === 'voice' ? '🎤 Voice note (still arriving…)' : '📎 File (still arriving…)')); return wrap; }
  const label = m.body || 'File';
  if (m.kind === 'photo') {
    const path = a.storage_path, tag = 'Photo: ' + label;
    const pic = h('div', { class: 'pic' });
    const show = url => pic.replaceChildren(h('img', { class: 'photo', src: url, alt: tag, onload: keepBottom, onclick: () => viewPhoto(url, tag, a.mime) }));
    const failed = () => {
      const btn = h('button', { class: 'filebtn', onclick: () => busy(btn, async () => show(await photoBlob(path))) }, '🖼 Photo · ' + sizeText(a.size_bytes) + ' · tap to try again');
      pic.replaceChildren(btn);
    };
    if (photoReady.has(path)) show(photoReady.get(path));
    else { pic.classList.add('loading'); pic.append(spinner('sm')); photoBlob(path).then(u => { pic.classList.remove('loading'); show(u); }, () => { pic.classList.remove('loading'); failed(); }); }
    wrap.append(pic);
  } else if (m.kind === 'voice') {
    // Like WhatsApp (18 Dec 2026, Imam's screenshot): play triangle, a dot on sound bars that fill as it plays,
    // the length under the bars, and the sender's photo with a small mic on the right.
    const len = (label.match(/\d+:\d\d/) || ['0:00'])[0];
    const fmt = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
    let seed = 0; for (const ch of String(m.id)) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    const bars = Array.from({ length: 30 }, (_, i) => { seed = (seed * 1103515245 + 12345) >>> 0; const v = 0.25 + (seed % 1000) / 1333; return h('i', { style: 'height:' + Math.round((i % 7 === 3 ? 0.3 : v) * 100) + '%' }); });
    const dot = h('span', { class: 'vdot' }), time = h('span', { class: 'vtime' }, len);
    const track = h('span', { class: 'vtrack' }, ...bars, dot);
    const who = S.members.get(m.sender_id) || (m.sender_id === S.me?.user_id ? S.me : null);
    let au = null;
    const paint = () => {
      const p = au && au.duration ? au.currentTime / au.duration : 0;
      dot.style.left = (p * 100) + '%';
      bars.forEach((b, i) => b.classList.toggle('done', (i + 0.5) / bars.length <= p));
      time.textContent = au && (!au.paused || au.currentTime) ? fmt(au.currentTime) : len;
    };
    const play = h('button', { class: 'vplay', 'aria-label': 'Play voice note', onclick: () => busy(play, async () => {
      if (!au) {
        au = new Audio(await OH.fileLink(a.storage_path)); au.preload = 'auto';
        au.addEventListener('timeupdate', paint);
        au.addEventListener('play', () => { play.replaceChildren(icon('pause')); play.setAttribute('aria-label', 'Pause'); paint(); });
        au.addEventListener('pause', () => { play.replaceChildren(icon('play')); play.setAttribute('aria-label', 'Play voice note'); paint(); });
        au.addEventListener('ended', () => { au.currentTime = 0; paint(); });
      }
      if (au.paused) await au.play().catch(() => toast('Could not play this voice note', true)); else au.pause();
    }) }, icon('play'));
    track.addEventListener('click', e => { if (!au || !au.duration) return; const r = track.getBoundingClientRect(); au.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * au.duration; paint(); });
    wrap.classList.add('voice');
    wrap.append(play, h('span', { class: 'vmid' }, track, time), h('span', { class: 'vface' }, avatar(who, who?.display_name || '?', { bg: 'var(--p)' }), h('span', { class: 'vmic' }, icon('mic'))));
  } else {
    const icon = a.mime === 'application/pdf' ? '📄 PDF' : a.mime.includes('word') ? '📝 Word' : '📊 Excel';
    const btn = h('button', { class: 'filebtn', onclick: () => busy(btn, async () => {
      const url = await OH.fileLink(a.storage_path);
      awayOnPurpose(); window.open(url, '_blank', 'noopener');
    }) }, icon + ' · ' + label + ' · ' + sizeText(a.size_bytes));
    wrap.append(btn);
  }
  return wrap;
}

// Show the message at once with a small spinner, then swap in the saved one (or take it away on error).
async function sending(draw, kind, body, job, replyTo = null) {
  const temp = { id: 'sending-' + Date.now(), sender_id: S.me.user_id, kind, body, reply_to: replyTo, created_at: new Date().toISOString(), money_flag: 'none', sending: true, fresh: true };
  S.msgs.push(temp); draw();
  try {
    const m = await job();
    S.msgs = S.msgs.filter(x => x !== temp);
    if (!m.queued && !S.msgs.some(x => x.id === m.id)) S.msgs.push(m);   // live delivery may have added it already
    draw(); return m;
  } catch (e) { S.msgs = S.msgs.filter(x => x !== temp); draw(); throw e; }
}
const kindOfFile = f => f.type.startsWith('image/') ? 'photo' : 'file';
// ---------- Emoji panel, like WhatsApp, with a School tab first (18 Dec 2026, Imam) ----------
// Plain emojis that every phone already draws: free, no library, works offline.
const EMOJI = [
  ['🏫', 'School', '📚 📖 📕 📗 📘 📙 📓 📒 📝 ✏️ ✒️ 🖊️ 🖋️ 🖍️ 📏 📐 ✂️ 📎 📌 📋 🗂️ 📁 🗒️ 📅 🗓️ ⏰ ⏱️ 🔔 🏫 🎓 🧑‍🏫 👨‍🏫 👩‍🏫 🧑‍🎓 👨‍🎓 👩‍🎓 🎒 🧮 🔢 🔤 💯 🅰️ ✅ ❌ ❓ ❗ ⭐ 🌟 🏆 🥇 🥈 🥉 🏅 🎖️ 📜 🔬 🔭 🧪 🧬 🌍 🗺️ 💻 🖥️ ⌨️ 🖨️ 📊 📈 📉 🧠 💡 🎨 🖌️ ⚽ 🏃 🚌 🍎 🥪 🕌 📿 🤲 📢 📣 ✉️ 📞 💰 🧾'],
  ['😀', 'Smileys', '😀 😃 😄 😁 😆 😅 😂 🤣 😊 😇 🙂 🙃 😉 😌 😍 🥰 😘 😋 😛 😜 🤪 🤨 🧐 🤓 😎 🥳 😏 😒 😞 😔 😟 😕 🙁 😣 😖 😫 😩 🥺 😢 😭 😤 😠 😡 🤯 😳 😱 😨 😰 😥 😓 🤗 🤔 🤭 🤫 😶 😐 😑 😬 🙄 😯 😮 😲 🥱 😴 😪 😵 🤐 🥴 🤢 🤧 😷 🤒 🤕'],
  ['👍', 'People and hands', '👍 👎 👌 ✌️ 🤞 🤟 🤙 👈 👉 👆 👇 ☝️ ✋ 🖐️ 👋 👏 🙌 👐 🤲 🤝 🙏 ✍️ 💪 👀 👶 🧒 👦 👧 🧑 👨 👩 🧓 👴 👵 🧕 👳 🙋 🙇 🤦 🤷 💁 🙆 🙅 👪 ❤️ 🧡 💛 💚 💙 💜 🖤 🤍 💔 💕 💖 🌹 💐'],
  ['🌳', 'Nature and food', '🌞 🌙 ⭐ ☁️ 🌧️ ⛈️ 🌈 🔥 💧 🌳 🌴 🌵 🌻 🌺 🌷 🍀 🐪 🐐 🐑 🐄 🐓 🐈 🐕 🦁 🐘 🐟 🐦 🦋 🐝 🍎 🍊 🍋 🍌 🍉 🍇 🍓 🥭 🍍 🥥 🍞 🍚 🍛 🍲 🍗 🍖 🥚 🥛 ☕ 🍵 🧃 🥤 🍰 🎂 🍪 🍬'],
  ['⚽', 'Activities and travel', '⚽ 🏀 🏐 🏓 🏸 🏃 🚶 🏊 🚴 🎉 🎊 🎈 🎁 🏁 🎤 🎧 🎮 🧩 🚗 🚕 🚌 🚐 🚑 🚒 🚓 🏍️ 🚲 ✈️ 🚀 🏠 🏡 🏢 🏥 🏦 🕌 ⛺ ⏳ ⌛'],
  ['✅', 'Symbols', '✅ ☑️ ✔️ ❌ ❎ ➕ ➖ ✖️ ➗ 🟢 🟡 🔴 🔵 ⚪ ⚫ 🔺 🔻 ▶️ ⏸️ 🔁 🔄 ⬆️ ⬇️ ⬅️ ➡️ ↩️ 🆗 🆕 🆓 🆘 ℹ️ ⚠️ 🚫 ⛔ ♻️ 💯 🔟 #️⃣ 0️⃣ 1️⃣ 2️⃣ 3️⃣ 4️⃣ 5️⃣ 6️⃣ 7️⃣ 8️⃣ 9️⃣ ☪️ ✨ 💬 💭'],
  ['🇳🇬', 'Flags', '🇳🇬 🇬🇭 🇨🇲 🇳🇪 🇹🇩 🇧🇯 🇸🇦 🇦🇪 🇪🇬 🇲🇦 🇬🇧 🇺🇸 🏳️ 🏁 🚩'],
].map(([icon, name, list]) => ({ icon, name, list: list.split(' ').filter(Boolean) }));
const EMOJI_RECENT = 'onehouse-emoji-recent';
function emojiRecent() { try { return JSON.parse(localStorage.getItem(EMOJI_RECENT) || '[]'); } catch { return []; } }
function emojiPanel(onPick) {                                        // the grid and the tabs at the bottom
  const grid = h('div', { class: 'emo-grid', role: 'listbox', 'aria-label': 'Emojis' });
  const tabs = h('div', { class: 'emo-tabs', role: 'tablist' });
  const all = [{ icon: '🕘', name: 'Recent', list: null }, ...EMOJI];
  let current = emojiRecent().length ? 0 : 1;
  const draw = () => {
    const cat = all[current];
    const list = cat.list || emojiRecent();
    grid.replaceChildren(h('div', { class: 'emo-head' }, cat.name),
      ...(list.length ? list.map(e => h('button', { class: 'emo', type: 'button', onclick: () => {
        const r = [e, ...emojiRecent().filter(x => x !== e)].slice(0, 32);
        localStorage.setItem(EMOJI_RECENT, JSON.stringify(r)); onPick(e);
      } }, e)) : [h('p', { class: 'note' }, 'Emojis you use show here.')]));
    grid.scrollTop = 0;
    [...tabs.children].forEach((t, i) => t.setAttribute('aria-selected', String(i === current)));
  };
  all.forEach((cat, i) => tabs.append(h('button', { class: 'emo-tab', type: 'button', role: 'tab', 'aria-label': cat.name, title: cat.name,
    onclick: () => { current = i; draw(); } }, cat.icon)));
  draw();
  return h('div', { class: 'emo-panel' }, grid, tabs);
}

function composer(c, list, draw) {
  const text = h('textarea', { rows: '1', maxlength: '4000', placeholder: 'Message', 'aria-label': 'Message',
    oninput: () => { if (text.value.trim()) S.live?.typing(); micShow(); toBottom(); },
    onfocus: () => { setTimeout(toBottom, 50); setTimeout(toBottom, 350); } });   // again once the keyboard has opened
  const asPay = (S.me.role === 'bursar' && c.kind === 'announcement')
    ? h('label', { class: 'paytoggle' }, h('input', { type: 'checkbox', checked: c.admins_only && !isAdmin(), disabled: c.admins_only && !isAdmin() }), ' Payment notice') : null;
  const picker = h('input', { type: 'file', accept: OH.ACCEPT, hidden: true, onchange: async () => {
    const f = picker.files[0]; picker.value = '';
    if (!f) return;
    if (f.size > OH.MAX_FILE && !f.type.startsWith('image/')) return toast('This file is over 10 MB. Send a smaller one.', true);
    await busy(attach, () => sending(draw, kindOfFile(f), 'Sending ' + f.name + '…', () => OH.sendFile(S.house.id, c.id, f)));
  } });
  const attach = h('button', { class: 'icon in', 'aria-label': 'Attach a photo or document', onclick: () => { awayOnPurpose(); picker.click(); } }, icon('clip'));
  const mic = h('button', { class: 'icon send', 'aria-label': 'Record a voice note', onclick: () => voiceNote(c, draw, bar) }, icon('mic'));
  const micShow = () => { const t = !!text.value.trim(); mic.hidden = t; send.hidden = !t; };   // one round button, like WhatsApp
  let replyTo = null;
  const rbar = h('div', { class: 'replybar' }); rbar.hidden = true;
  S.setReply = m => {                                             // show or clear "Replying to…" above the box
    replyTo = m || null;
    bar.classList.toggle('hasreply', !!m); rbar.hidden = !m;
    if (!m) return rbar.replaceChildren();
    rbar.replaceChildren(quoteBlock(m.id, false), h('button', { class: 'icon rx', 'aria-label': 'Cancel reply', onclick: () => S.setReply(null) }, '✕'));
    text.focus();
  };
  const send = h('button', { class: 'icon send', 'aria-label': 'Send', onclick: () => busy(send, async () => {
    const body = text.value.trim(); if (!body) return;
    const kind = asPay?.querySelector('input').checked ? 'payment_notice' : 'text';
    const q = replyTo, rid = q?.id || null;
    text.value = ''; micShow(); S.setReply(null);
    let m;
    try { m = await sending(draw, kind, body, () => OH.sendMessage(S.house.id, c.id, body, kind, rid), rid); }
    catch (e) { text.value = body; micShow(); if (q) S.setReply(q); throw e; }   // give the words and the quote back so nothing is lost
    if (m.queued) { toast('No network: it will send when you are back online.'); draw(); }
    if (m.money_flag === 'bad') toast('Your message mentions an account that is not the official one. It is marked as a warning for everyone.', true);
  }) }, icon('send'));
  send.hidden = true;
  // Emoji button (18 Dec 2026, Imam): opens the panel in place of the keyboard; tap the box to type again.
  let caret = null;
  const keepCaret = () => { caret = [text.selectionStart, text.selectionEnd]; };
  text.addEventListener('blur', keepCaret);
  const panel = emojiPanel(e => {
    const [a, b] = caret || [text.value.length, text.value.length];
    text.value = text.value.slice(0, a) + e + text.value.slice(b);
    caret = [a + e.length, a + e.length];
    micShow(); S.live?.typing();
  });
  const emoWrap = h('div', { class: 'emo-wrap' }, panel); emoWrap.hidden = true;
  const emoBtn = h('button', { class: 'icon in', 'aria-label': 'Emojis', onclick: () => emoWrap.hidden ? openEmoji() : closeEmoji(true) }, icon('smile'));
  const openEmoji = () => { keepCaret(); text.blur(); emoWrap.hidden = false; emoBtn.replaceChildren(icon('keyboard')); emoBtn.setAttribute('aria-label', 'Keyboard'); bar.classList.add('emoopen'); S.closeEmoji = () => closeEmoji(false); setTimeout(toBottom, 50); };
  const closeEmoji = typeAgain => {
    emoWrap.hidden = true; emoBtn.replaceChildren(icon('smile')); emoBtn.setAttribute('aria-label', 'Emojis'); bar.classList.remove('emoopen'); S.closeEmoji = null;
    if (typeAgain) { text.focus(); if (caret) text.setSelectionRange(caret[0], caret[1]); }
  };
  text.addEventListener('focus', () => { if (!emoWrap.hidden) closeEmoji(false); });
  // Like WhatsApp: the typing box takes the row; the mic shows only while the box is empty (18 Dec 2026, Imam).
  const bar = h('footer', { class: 'comp' }, rbar, h('div', { class: 'pill' }, emoBtn, text, attach), mic, send, picker, emoWrap);
  return asPay ? h('div', {}, h('div', { class: 'payrow' }, asPay), bar) : bar;
}

async function voiceNote(c, draw, bar) {
  const clock = h('span', { class: 'rec' }, '● 0:00');
  let rec;
  try { rec = await OH.startVoiceNote(s => { clock.textContent = '● ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + (s >= OH.VOICE_MAX_SECONDS - 10 ? ' (2 min max)' : ''); }); }
  catch (e) { return toast(e.message, true); }
  S.recorder = rec;
  const original = [...bar.childNodes];
  const cancel = h('button', { class: 'btn ghost', onclick: () => { rec.cancel(); S.recorder = null; bar.replaceChildren(...original); } }, 'Cancel');
  const stop = h('button', { class: 'btn', onclick: () => busy(stop, async () => {
    const out = await rec.stop(); S.recorder = null; bar.replaceChildren(...original);
    if (!out) return;
    if (out.seconds < 1 || out.file.size < 500) return toast('Too short. Hold on and speak a little longer.', true);
    await sending(draw, 'voice', 'Sending ' + OH.voiceLabel(out.seconds).toLowerCase() + '…', () => OH.sendFile(S.house.id, c.id, out.file, OH.voiceLabel(out.seconds)));
  }) }, 'Send voice note');
  bar.replaceChildren(clock, cancel, stop);
}

// ---------- New private chat (everyone) ----------
// The list only holds people the database lets me see: a parent sees staff, never other parents.
async function messagePerson(p) {                                // open (or start) the private chat with one person
  const id = await OH.startDirect(S.house.id, p.user_id);
  await refreshChats(); S.tab = 'chats';
  openChat(S.chats.find(c => c.id === id) || { id, kind: 'direct', name: p.display_name, admins_only: false });
}
async function newChatForm() {
  const people = [...S.members.values()].filter(p => p.status === 'active' && p.user_id !== S.me.user_id && !(isParent() && p.role === 'parent'));
  const pick = p => busy(null, () => messagePerson(p));
  const rows = people.map(p => h('button', { class: 'row', onclick: () => pick(p) },
    avatar(p, null, { bg: 'var(--p)' }),
    h('span', { class: 'grow' }, h('span', { class: 'n' }, p.display_name, ' ', roleTag(p.role)), h('span', { class: 'l' }, labelFor(p)))));
  // Members (20 Dec 2026, Imam): the chat button shows the members you may message; tap one to chat.
  // Staff first, then parents (parents see only staff). A search box finds a name quickly.
  const order = p => (p.role === 'parent' ? 1 : 0);
  const sorted = rows.map((r, i) => [r, people[i]]).sort((a, b) => order(a[1]) - order(b[1]) || a[1].display_name.localeCompare(b[1].display_name));
  const list = h('div', {}, sorted.map(x => x[0]));
  const find = h('input', { class: 'find inline', type: 'search', placeholder: 'Search members', 'aria-label': 'Search members' });
  // Tabs All / Teachers / Parents (20 Dec 2026, Imam), All first. Parents see only staff, so they get no tabs.
  let group = 'all';
  const fits = p => group === 'all' || (group === 'parents' ? p.role === 'parent' : p.role !== 'parent');
  const filter = () => { const q = find.value.trim().toLowerCase();
    sorted.forEach(([r, p]) => { r.hidden = !fits(p) || (!!q && !(p.display_name + ' ' + labelFor(p)).toLowerCase().includes(q)); }); };
  find.addEventListener('input', filter);
  const count = k => k === 'all' ? people.length : people.filter(p => (k === 'parents') === (p.role === 'parent')).length;
  const tabs = isParent() ? null : h('div', { class: 'mtabs', role: 'tablist' }, [['all', 'All'], ['teachers', 'Teachers'], ['parents', 'Parents']].map(([k, label]) =>
    h('button', { role: 'tab', 'aria-selected': String(k === group), onclick: e => {
      group = k; [...e.currentTarget.parentNode.children].forEach(b => b.setAttribute('aria-selected', String(b === e.currentTarget))); filter();
    } }, label + ' (' + count(k) + ')')));
  show(...frame('Members', people.length + (isParent() ? ' school staff' : ' members'),
    [tabs, people.length > 8 ? find : null,
     h('p', { class: 'note' }, isParent() ? 'Tap a teacher or school staff to chat. Only the two of you see the chat.' : 'Tap a member to chat. Only the two of you see the chat.'),
     list, people.length ? null : h('p', { class: 'note' }, 'Nobody to show yet.')], () => go('chats')));
}

// ---------- Admin: new group ----------
async function newGroupForm() {
  const name = h('input', { placeholder: 'Group name, e.g. JSS 3 parents', maxlength: '80' });
  const only = h('input', { type: 'checkbox' });
  const people = [...S.members.values()].filter(p => p.status === 'active' && p.user_id !== S.me.user_id);
  const ticks = people.map(p => h('label', { class: 'tickrow' }, h('input', { type: 'checkbox', value: p.user_id }), ' ' + p.display_name + ' · ' + labelFor(p)));
  const save = h('button', { class: 'btn', onclick: () => busy(save, async () => {
    if (!name.value.trim()) throw new Error('Give the group a name.');
    const ids = ticks.map(t => t.querySelector('input')).filter(i => i.checked).map(i => i.value);
    await OH.createGroup(S.house.id, name.value, ids, only.checked);
    toast('Group made'); go('chats');
  }) }, 'Make group');
  show(...frame('New group', S.house.name, [h('label', { class: 'fl' }, 'Name', name),
    h('label', { class: 'tickrow' }, only, ' Only admins can post'), h('h3', {}, 'Who is in it'), ticks, save], () => go('chats')));
}

// ---------- Admin: members and invites ----------
async function tabMembers() {
  const [people, invites, requests, code] = await Promise.all([OH.listMembers(S.house.id), OH.listInvites(S.house.id),
    OH.listJoinRequests(S.house.id).catch(() => []), OH.joinLinkCode(S.house.id).catch(() => null)]);
  const cards = await OH.inviteCards(S.house.id).catch(() => []);
  const [links, jcards] = await Promise.all([OH.childLinkList(S.house.id).catch(() => []), S.cardMaster ? OH.cardsList(S.house.id).catch(() => []) : []]);
  const linkRows = links.map(r => h('div', { class: 'row' }, h('span', { class: 'av', style: 'background:var(--gold);color:#241000' }, '👪'),
    h('span', { class: 'grow' }, h('span', { class: 'n' }, r.parent_name + ' → ' + r.child_name),
      h('span', { class: 'l' }, r.class_name + ' · typed ' + r.typed + (r.other_parents ? ' · already linked to ' + r.other_parents : ' · no parent linked yet'))),
    h('div', { class: 'macts' },
      h('button', { class: 'link', onclick: () => memberActTo(`Confirm that ${r.child_name} (${r.class_name}) is ${r.parent_name}'s child? They will see the child's details and join the class group.`, 'Confirm', () => OH.childLinkDecide(r.id, true), 'members', false) }, 'Confirm'),
      h('button', { class: 'link danger', onclick: () => memberActTo(`Say no? ${r.parent_name} will not see ${r.child_name}.`, 'Not their child', () => OH.childLinkDecide(r.id, false), 'members') }, 'Not theirs'))));
  S.members = new Map(people.map(p => [p.user_id, p]));
  const rows = people.map(p => {
    const acts = h('div', { class: 'macts' });
    if (p.user_id !== S.me.user_id && p.status === 'active') {
      const msg = h('button', { class: 'link', onclick: () => busy(msg, () => messagePerson(p)) }, 'Message');
      acts.append(msg);
    }
    if (p.user_id !== S.me.user_id && p.role !== 'owner') {
      if (p.status === 'active') acts.append(h('button', { class: 'link', onclick: () => memberAct(`Suspend ${p.display_name}? They will not be able to read or send anything until you lift it.`, 'Suspend', () => OH.freeze(S.house.id, p.user_id)) }, 'Suspend'));
      else acts.append(h('button', { class: 'link', onclick: () => memberAct(`Lift the suspension for ${p.display_name}?`, 'Lift suspension', () => OH.unfreeze(S.house.id, p.user_id), false) }, 'Lift suspension'));
      acts.append(h('button', { class: 'link danger', onclick: () => memberAct(`Remove ${p.display_name} from ${S.house.name}? To come back they need a new invite.`, 'Remove', () => OH.removeMember(S.house.id, p.user_id)) }, 'Remove'));
    }
    if (p.role !== 'parent' && p.role !== 'owner') acts.append(h('button', { class: 'link', onclick: () => staffIdForm(p) }, p.staff_id ? 'Change Staff ID' : 'Add Staff ID'));
    if (p.photo_path && p.user_id !== S.me.user_id) acts.append(h('button', { class: 'link', onclick: () => memberAct(`Ask ${p.display_name} for a new photo? Their photo is removed, and One House asks them for a clear photo of their own face the next time they open it. It is noted in the security log.`, 'Ask for new photo', () => OH.adminRemovePhoto(S.house.id, p.user_id)) }, 'Ask for a new photo'));
    const av = avatar(p, null, { bg: 'var(--p)' });
    if (p.photo_path) av.addEventListener('click', async () => { const u = await OH.photoLink(p.photo_path).catch(() => null); if (u) viewPhoto(u, p.display_name, 'image/jpeg'); });
    return h('div', { class: 'row' }, h('span', { class: 'avw' }, av, dotFor(p.user_id)),
      h('span', { class: 'grow' }, h('span', { class: 'n' }, p.display_name, ' ', roleTag(p.role)), h('span', { class: 'l' }, labelFor(p) + (p.status === 'frozen' ? ' · SUSPENDED' : ''))), acts);
  });
  const inv = invites.map(i => h('div', { class: 'row' }, h('span', { class: 'av', style: 'background:var(--gold);color:#241000' }, '✉'),
    h('span', { class: 'grow' }, h('span', { class: 'n' }, i.full_name), h('span', { class: 'l' }, i.email + ' · ' + (ROLE[i.role] || i.role) + ' · waiting')),
    h('div', { class: 'macts' },
      h('button', { class: 'link', onclick: () => OH.openInviteEmail(S.house.name, i) }, 'Send email again'),
      h('button', { class: 'link danger', onclick: () => memberAct(`Cancel the invite for ${i.full_name}?`, 'Cancel invite', () => OH.cancelInvite(i.id)) }, 'Cancel'))));
  const reqRows = requests.map(r => h('div', { class: 'row' }, avatar({ photo_path: r.user_id + '/photo.jpg' }, r.full_name, { bg: 'var(--gold)' }),
    h('span', { class: 'grow' }, h('span', { class: 'n' }, r.full_name),
      h('span', { class: 'l' }, (ROLE[r.role] || r.role) + ' · ' + r.email + (r.note ? ' · ' + r.note : '') + ' · ' + dayOf(r.created_at))),
    h('div', { class: 'macts' },
      h('button', { class: 'link', onclick: () => approveSheet(r) }, 'Approve'),
      h('button', { class: 'link danger', onclick: () => memberAct(`Reject ${r.full_name}'s request? They will not get into ${S.house.name}.`, 'Reject', () => OH.decideJoin(r.id, false)) }, 'Reject'))));
  return frame('Manage members', people.length + ' people', [
    requests.length ? h('h3', {}, 'Asking to join (' + requests.length + ')') : null, reqRows,
    links.length ? h('h3', {}, 'Parents adding a child (' + links.length + ')') : null, linkRows,
    CARDS_ONLY ? null : h('div', { class: 'card' }, h('h3', {}, 'Add by Gmail'),
      h('p', { class: 'note' }, 'For a parent who knows their Gmail. Type their name and Gmail and tick their children. Later they open One House on their own phone, sign in with that Gmail and they are in at once. No card or code needed.'),
      h('button', { class: 'btn ghost wide', onclick: inviteForm }, '+ Add a parent by Gmail')),
    h('p', { class: 'note', style: 'padding:0 4px' }, CARDS_ONLY ? (S.cardMaster ? 'New people join with a DSN and PIN card, and you approve each one here. Make and print cards in Settings, under "Join cards".' : 'New people join with a DSN and PIN card from AHLIY IMAM Software Solutions, and you approve each one here.') : 'Join cards, personal links and the join link are in Settings, under "Join cards and links".'),
    invites.length ? h('h3', {}, 'Invites waiting') : null, inv,
    h('h3', {}, 'In the house'), rows]);
}
// Staff ID (22 Dec 2026, Imam): staff type it when they join with a staff card; admins can add or change it here.
function staffIdForm(p) {
  const box = h('input', { maxlength: '30', autocapitalize: 'characters', spellcheck: 'false', placeholder: 'e.g. STAFF/004', value: p.staff_id || '' });
  const save = h('button', { class: 'btn', onclick: () => busy(save, async () => {
    await OH.setStaffId(S.house.id, p.user_id, box.value.trim());
    toast('Staff ID saved'); go('members');
  }) }, 'Save');
  show(...frame('Staff ID', p.display_name, [h('label', { class: 'fl' }, 'Staff ID', box),
    h('p', { class: 'note' }, 'As the school writes it, like STAFF/004. Each Staff ID belongs to one person. Leave it empty to remove it.'), save], () => go('members')));
}
// ---------- Printed join cards: DSN + PIN (19 Dec 2026) ----------
function joinCardsCard(jc) {
  const open = jc.filter(c => c.status === 'open').length, used = jc.filter(c => c.status === 'used').length;
  return h('div', { class: 'card' }, h('h3', {}, 'Join cards (DSN and PIN)'),
    h('p', { class: 'note' }, 'One card for each person: each parent (not each child) or each staff member. When joining they tap Parent or Staff. Parents get their children added from the school records; staff type their Staff ID. The school approves everyone.'),
    h('button', { class: 'btn wide', onclick: makeCardsForm }, '+ Make cards'),
    jc.length ? h('button', { class: 'btn ghost wide', onclick: () => go('joincards') }, `See the cards (${open} unused, ${used} used)`) : null);
}
function makeCardsForm() {
  const n = h('input', { type: 'number', min: '1', max: '500', value: '6', inputmode: 'numeric' });
  const role = { value: 'parent' };   // 22 Dec 2026 (Imam): one card for parents and staff
  const make = h('button', { class: 'btn', onclick: () => busy(make, async () => {
    const k = parseInt(n.value, 10);
    if (!(k >= 1 && k <= 500)) throw new Error('Make between 1 and 500 cards at a time.');
    const made = await OH.cardsMake(S.house.id, k, role.value);
    await go('joincards');                                         // 22 Dec 2026 (Imam): make, then straight to the A4 PDF download
    await printCards(made.map(c => ({ ...c, role: role.value })), true);
  }) }, 'Make the cards and get the A4 PDF');
  show(...frame('Make join cards', S.house.name, [
    h('label', { class: 'fl' }, 'How many cards', n),
    h('p', { class: 'note' }, 'Each card gets a DSN (1H and a serial number, like 1H00001) and a 10-number PIN. Each card works once.'), make], () => go('joining')));
}
// Print join cards (19 Dec 2026, Imam): A4, 6 cards a page, the approved card design. Built in the admin's own
// browser and sent to their printer, so the PINs never go into any file or other site.
async function printCards(list, asked = false) {
  if (!asked && !await ask('Print ' + list.length + ' unused cards with their PINs? Keep the printed sheets safe: anyone with a card can join.', 'Print')) return;
  const st = await OH.cardStyle(S.house.id).catch(() => ({}));
  const color = /^#[0-9a-f]{6}$/i.test(st.card_color || '') ? st.card_color : '#1f4fb5';
  const accent = /^#[0-9a-f]{6}$/i.test(st.card_accent || '') ? st.card_accent : '#d0202a';
  const esc = t => String(t ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const base = new URL('./', location.href).href;
  const logo = safeHttps(S.house.logo_url) || base + 'icons/icon-192.png';
  let qrSvg = () => '';
  try {
    const { default: qrcode } = await import('https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/+esm');
    qrSvg = text => { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 2, margin: 0, scalable: true }); };
  } catch { /* no QR without internet: the DSN still works */ }
  const steps = [['1. Scan the QR or open the One House link', 'Duba QR ko buɗe link ɗin One House'],
    ['2. Continue with Google (any Gmail of yours)', 'Shiga da Gmail ɗinka'],
    ['3. DSN, PIN, then Parent or Staff and your full name', 'DSN, PIN, sai Iyaye ko Ma\'aikaci da cikakken suna'],
    ['4. Parent: your children are added for you · Staff: type your Staff ID', 'Iyaye: za a haɗa yaranku kai tsaye · Ma\'aikaci: rubuta Staff ID']];
  // 22 Dec 2026 (Imam): staff cards (1S) say STAFF and ask for the Staff ID instead of the children
  const staffSteps = [steps[0], steps[1], ['3. Type the DSN, PIN, your full name and Staff ID', 'Rubuta DSN, PIN, cikakken sunanka da Staff ID'],
    ['4. Wait for the school to approve you', 'Jira makaranta ta amince da kai']];
  const card = c => parentCard(c);
  const staffCard = c => parentCard(c).replace('PARENT JOIN CARD', 'STAFF JOIN CARD').replace('Katin shiga na iyaye', "Katin shiga na ma'aikata")
    .replace(steps.map(([e, ha]) => `<div class="jc-s">${esc(e)}<i>${esc(ha)}</i></div>`).join(''), staffSteps.map(([e, ha]) => `<div class="jc-s">${esc(e)}<i>${esc(ha)}</i></div>`).join(''))
    .replace('<b>One card = one person. Works once.</b><div>Admission no. is on your child&#39;s result sheet.</div><i>Lambar admission tana kan takardar sakamakon yaro.</i>', '<b>One card = one staff member. Works once.</b><div>Your Staff ID is on your school staff list.</div><i>Staff ID ɗinka yana jerin ma&#39;aikatan makaranta.</i>')
    .replace("One card = one parent. Works once.</b><div>Admission no. is on your child's result sheet.</div><i>Lambar admission tana kan takardar sakamakon yaro.</i>", "One card = one staff member. Works once.</b><div>Your Staff ID is on your school staff list.</div><i>Staff ID ɗinka yana jerin ma'aikatan makaranta.</i>");
  const parentCard = c => `<div class="jc-card"><div class="jc-l"><div class="jc-top"><div class="jc-lg"><img src="${esc(logo)}" alt=""></div><div class="jc-oh"><div class="jc-ohr"><img src="${esc(base)}icons/icon-192.png" alt=""><div><b>One House</b><small>Private school app</small></div></div><b class="jc-pj">PARENT/STAFF JOIN CARD</b><small>Parents and staff · Iyaye da ma'aikata</small></div></div>
<div class="jc-sn">${esc(S.house.name.toUpperCase())}</div><div class="jc-nt">${esc(st.card_note || '')}</div>${st.card_price != null ? `<div class="jc-pr"><b>₦${esc(Number(st.card_price).toLocaleString('en-NG'))}</b><small>Termly e-Learning fee</small></div>` : ''}<div class="jc-cn">CARD ${esc(c.dsn)}</div></div>
<div class="jc-m"><div class="jc-h">HOW TO JOIN <span>· YADDA ZA KA SHIGA</span></div>${steps.map(([e, ha]) => `<div class="jc-s">${esc(e)}<i>${esc(ha)}</i></div>`).join('')}
<div class="jc-bot"><div class="jc-qr">${qrSvg(base + '?dsn=' + c.dsn)}</div><div class="jc-tx"><b>${(S.house.people_per_card || 2) === 2 ? 'One card = one family: father and mother can both use it.' : 'One card = one person. Works once.'}</b><div>The school approves you, then you are in.</div><i>Makaranta za ta amince da kai, sai ka shiga.</i><i>Kada ka bayyana PIN ɗinka ga kowa.</i><div class="jc-pw"><img src="${esc(base)}img/ais-logo-264.webp" alt="">Powered by AHLIY IMAM Software Solutions</div></div></div></div>
<div class="jc-r"><div class="jc-lab">DSN</div><div class="jc-val">${esc(c.dsn)}</div><div class="jc-lab">PIN</div><div class="jc-val">${esc(c.pin)}</div></div></div>`;
  const pages = [];
  for (let i = 0; i < list.length; i += 6) pages.push('<div class="jc-page">' + list.slice(i, i + 6).map(card).join('') + '</div>');
  const css = `#cardsheet .jc-page,#cardsheet .jc-page *{box-sizing:border-box;margin:0;padding:0}#cardsheet .jc-page{font-family:Roboto,Arial,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact;color:#1b1f2a}
#cardsheet .jc-page{width:210mm;height:297mm;page-break-after:always;overflow:hidden}#cardsheet .jc-card{height:49.5mm;display:flex;border-bottom:.3mm dashed #9aa3b2}#cardsheet .jc-card:last-child{border-bottom:0}
#cardsheet .jc-l{width:70mm;background:${color};color:#fff;position:relative;border-right:2mm solid ${accent};display:flex;flex-direction:column;padding:4mm 4mm 0}
#cardsheet .jc-top{display:flex;gap:2.5mm}#cardsheet .jc-lg{width:25mm;height:22mm;background:#fff;border-radius:3mm;display:flex;align-items:center;justify-content:center}#cardsheet .jc-lg img{max-width:23mm;max-height:20mm}
#cardsheet .jc-oh{font-size:2.3mm;line-height:1.25}#cardsheet .jc-ohr{display:flex;gap:1.5mm;align-items:center;margin-bottom:2mm}#cardsheet .jc-ohr img{width:9mm;height:9mm;border-radius:2mm}#cardsheet .jc-ohr b{font-size:3.6mm;display:block}#cardsheet .jc-oh small{display:block;font-size:2.2mm;opacity:.9}#cardsheet .jc-pj{font-size:2.6mm;display:block;white-space:nowrap}
#cardsheet .jc-sn{font-weight:700;font-size:2.7mm;margin-top:3mm;padding-right:26mm}#cardsheet .jc-nt{font-size:2.2mm;opacity:.9;min-height:3mm;padding-right:26mm}#cardsheet .jc-pr{position:absolute;right:3mm;bottom:10mm;text-align:right;line-height:1}#cardsheet .jc-pr b{display:block;font-size:6.5mm;font-weight:900;letter-spacing:-.1mm;color:#ffd21f;-webkit-text-stroke:.3mm #d0202a;paint-order:stroke fill;text-shadow:0 0 .4mm #d0202a,0 0 .4mm #d0202a}#cardsheet .jc-pr small{display:block;font-size:2mm;opacity:.95;margin-top:.6mm};font-weight:700;font-size:2.6mm;padding:.6mm 2mm;border-radius:2mm}#cardsheet .jc-cn{position:absolute;left:0;right:0;bottom:0;height:8.5mm;background:rgba(0,0,0,.28);font-weight:700;font-size:2.9mm;padding:2.6mm 4mm 0}
#cardsheet .jc-m{flex:1;padding:2.5mm 3mm 0 4mm;font-size:2.15mm;color:#1b1f2a;line-height:1.2}#cardsheet .jc-h{color:${color};font-weight:700;font-size:3.4mm;margin-bottom:1.2mm}#cardsheet .jc-h span{font-size:2.3mm}
#cardsheet .jc-s{margin-bottom:.8mm}#cardsheet .jc-s i{display:block;font-style:normal;color:${color};font-size:1.9mm;padding-left:2.5mm}
#cardsheet .jc-bot{display:flex;gap:2mm;margin-top:1mm}#cardsheet .jc-qr{width:15mm;height:15mm}#cardsheet .jc-qr svg{width:15mm;height:15mm}#cardsheet .jc-tx{font-size:2mm;line-height:1.3}#cardsheet .jc-tx i{display:block;font-style:normal;color:${color}}
#cardsheet .jc-pw{display:flex;align-items:center;gap:1mm;color:#5b6475;font-size:1.8mm;margin-top:.6mm}#cardsheet .jc-pw img{width:4.4mm;height:4.6mm}
#cardsheet .jc-r{width:60mm;padding:3mm 5mm 0 2mm}#cardsheet .jc-lab{background:${color};color:#fff;text-align:center;font-weight:700;font-size:3.5mm;border-radius:1.5mm;padding:1mm 0;margin-top:2mm}
#cardsheet .jc-val{background:#fff6e5;border:.3mm solid #e9d7b0;color:#d0202a;text-align:center;font:700 5.2mm/1 'Roboto Mono',ui-monospace,monospace;padding:2.6mm 0;letter-spacing:.4mm}
#cardsheet .jc-page{background:#fff}
#cardsheet .jc-m{border-left:.35mm dashed #8a93a5}#cardsheet .jc-r{border-left:.35mm dashed #8a93a5}`;   // 22 Dec 2026 (Imam): tri-fold lines like his e-PIN cards; DSN/PIN panel folds inside
  cardSheet(pages, css, list.length);
}
// 22 Dec 2026 (Imam): in the installed app the pop-up print page showed and then vanished. Now the cards open inside
// One House and stay on screen, with Save PDF (to Downloads), Share PDF (WhatsApp, Drive, printer apps) and Print.
async function cardImages(wrap, zipName, msg) {
  const [{ default: html2canvas }, { default: JSZip }] = await Promise.all([import('https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/+esm'), import('https://cdn.jsdelivr.net/npm/jszip@3.10.1/+esm')]);
  const pages = [...wrap.querySelectorAll('.jc-page')], zip = new JSZip(), used = {};
  const z = wrap.style.zoom; wrap.style.zoom = 1;
  try {
    const all = pages.flatMap(pg => [...pg.querySelectorAll('.ic')].map(el => [el, pg.classList.contains('icpb') ? 'back' : 'front']));
    for (let i = 0; i < all.length; i++) {
      const [el, side] = all[i];
      msg.textContent = 'Making card printer files: ' + (i + 1) + ' of ' + all.length + '…';
      el.classList.add('flat');
      const cv = await html2canvas(el, { scale: 300 / 96, useCORS: true, backgroundColor: '#ffffff', logging: false });   // 300 dpi at the card's real size
      el.classList.remove('flat');
      const base = (el.dataset.idn || 'card').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'card';
      const key = base + '-' + side; used[key] = (used[key] || 0) + 1;
      zip.file(key + (used[key] > 1 ? '-' + used[key] : '') + '.png', await new Promise(r => cv.toBlob(r, 'image/png')));
    }
    const blob = await zip.generateAsync({ type: 'blob' }), url = URL.createObjectURL(blob);
    const a = h('a', { href: url, download: zipName }); document.body.append(a); a.click(); a.remove();
    msg.replaceChildren('Saved ' + all.length / 2 + ' cards as ' + all.length + ' pictures (front and back of each, about 300 dpi) in ' + zipName + '. ', h('a', { href: url, download: zipName }, 'Download it again'));
  } finally { wrap.style.zoom = z; }
}
async function cardSheet(pages, css, count, opts = {}) {
  document.getElementById('cardsheet')?.remove();
  const name = S.house.name.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + (opts.file || 'join-cards') + '-' + new Date().toISOString().slice(0, 10) + '.pdf';
  const style = h('style', {}, css + `
#cardsheet{position:fixed;inset:0;z-index:9000;background:#6b6480;overflow:auto;-webkit-overflow-scrolling:touch}
#cardsheet .jc-bar{position:sticky;top:0;z-index:2;background:#fff;padding:10px 12px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;box-shadow:0 2px 8px #0003}
#cardsheet .jc-bar .btn{flex:1 1 30%;min-width:96px}#cardsheet .jc-msg{flex-basis:100%;font-size:13px;color:#4a4360}
#cardsheet .jc-msg a{color:var(--p);font-weight:600}
#cardsheet .jc-wrap{padding:8px 0 40px}#cardsheet .jc-page{width:210mm;height:297mm;overflow:hidden;margin:0 auto 10px;box-shadow:0 2px 10px #0005}
@page{size:A4;margin:0}
@media print{body.cardprint>*:not(#cardsheet){display:none!important}body.cardprint #cardsheet{position:static;overflow:visible;background:#fff}
body.cardprint #cardsheet .jc-bar{display:none}body.cardprint #cardsheet .jc-wrap{padding:0;zoom:1!important}body.cardprint #cardsheet .jc-page{margin:0;box-shadow:none;page-break-after:always}}`);
  const wrap = h('div', { class: 'jc-wrap' }); wrap.innerHTML = pages.join('');
  const msg = h('div', { class: 'jc-msg' }, 'Making the PDF of ' + count + (opts.what ? ' ' + opts.what : ' cards') + '…');
  const save = h('button', { class: 'btn', disabled: true }, '⬇️ Download A4 PDF');
  const share = h('button', { class: 'btn ghost', disabled: true }, '📤 Share PDF');
  const print = h('button', { class: 'btn ghost', onclick: () => { document.body.classList.add('cardprint'); try { window.print(); } finally { setTimeout(() => document.body.classList.remove('cardprint'), 1500); } } }, '🖨 Print');
  const close = h('button', { class: 'link', onclick: () => { sheet.remove(); setTimeout(syncBack, 0); } }, '✕ Close');
  // 27 Dec 2026 (Imam): presses print plastic ID cards from pictures, so ID cards also come as one PNG per side (about 300 dpi), zipped
  const imgs = opts.images ? h('button', { class: 'btn ghost', onclick: e => busy(e.currentTarget, () => cardImages(wrap, name.replace(/\.pdf$/, '-card-printer.zip'), msg)) }, '🪪 Card printer files (PNG)') : null;
  const sheet = h('div', { id: 'cardsheet' }, style, h('div', { class: 'jc-bar' }, save, share, print, imgs, msg, close), wrap);
  document.body.append(sheet);
  const fit = () => { wrap.style.zoom = Math.min(1, (innerWidth - 12) / (210 * 96 / 25.4)); };
  fit(); addEventListener('resize', fit);
  await new Promise(r => setTimeout(r, 300));
  let file = null, url = '';
  try {
    const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/+esm'), import('https://cdn.jsdelivr.net/npm/jspdf@2.5.1/+esm')]);
    await Promise.all([...wrap.querySelectorAll('img')].map(im => im.complete ? 0 : new Promise(r => { im.onload = im.onerror = r; })));
    const pdf = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
    const all = [...wrap.querySelectorAll('.jc-page')];
    wrap.style.zoom = 1;
    for (let i = 0; i < all.length; i++) {
      msg.textContent = 'Making the PDF: page ' + (i + 1) + ' of ' + all.length + '…';
      const cv = await html2canvas(all[i], { scale: 2, useCORS: true, backgroundColor: '#ffffff', logging: false });
      if (i) pdf.addPage();
      pdf.addImage(cv.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, 210, 297);
    }
    fit();
    const blob = pdf.output('blob');
    file = new File([blob], name, { type: 'application/pdf' });
    url = URL.createObjectURL(blob);
  } catch (e) { fit(); msg.textContent = 'The PDF could not be made (' + (e.message || 'no internet?') + '). Use Print, then choose "Save as PDF".'; return; }
  const download = () => { const a = h('a', { href: url, download: name }); document.body.append(a); a.click(); a.remove(); };
  save.disabled = false; save.onclick = () => { download(); msg.replaceChildren('Saved to Downloads as ' + name + '. ', h('a', { href: url, download: name }, 'Download it again')); };
  const canShare = !!(navigator.canShare && navigator.canShare({ files: [file] }));
  share.disabled = !canShare; if (!canShare) share.title = 'This phone cannot share files from One House';
  share.onclick = async () => { try { await navigator.share({ files: [file], title: name }); } catch (e) { if (e.name !== 'AbortError') toast('Sharing did not work. Use Download A4 PDF.', true); } };
  msg.replaceChildren(opts.ready ? opts.ready(pages.length) : 'PDF ready: ' + count + ' cards on ' + Math.ceil(count / 6) + ' A4 pages. It holds the PINs, so keep it private. ', h('a', { href: url, download: name }, 'Download it again'));
}
async function tabJoinCards() {
  if (!S.cardMaster) throw new Error('Join cards are kept by AHLIY IMAM Software Solutions.');
  const jc = await OH.cardsList(S.house.id);
  const search = h('input', { placeholder: 'Search DSN or name', 'aria-label': 'Search' });
  const list = h('div', {});
  const row = c => h('div', { class: 'row' + (c.status === 'cancelled' ? ' dim' : '') },
    h('span', { class: 'av', style: 'background:' + (c.status === 'used' ? 'var(--ok, #1fa855)' : c.role === 'teacher' ? 'var(--gold)' : 'var(--p)') + ';color:#fff' }, c.status === 'used' ? '✓' : c.role === 'teacher' ? 'S' : 'P'),
    h('span', { class: 'grow' }, h('span', { class: 'n mono' }, c.dsn + '   PIN ' + c.pin),
      h('span', { class: 'l' }, c.status === 'used' ? 'Used by ' + c.used_name + ' (' + c.used_email + ') on ' + dayOf(c.used_at) : c.status === 'open' ? 'Not used yet' : c.status === 'held' ? 'Waiting for your approval: ' + c.used_name + ' (' + c.used_email + ')' : 'Cancelled')),
    c.status === 'open' ? h('div', { class: 'macts' }, h('button', { class: 'link', onclick: () => printCards([c], true) }, 'Reprint'), h('button', { class: 'link danger', onclick: () => memberActTo(`Cancel card ${c.dsn}? Nobody can join with it any more.`, 'Cancel card', () => OH.cardCancel(c.id), 'joincards') }, 'Cancel')) : null);
  const draw = () => { const q = search.value.trim().toLowerCase(); list.replaceChildren(...jc.filter(c => !q || (c.dsn + ' ' + (c.used_name || '')).toLowerCase().includes(q)).slice(0, 300).map(row)); };
  search.addEventListener('input', draw); draw();
  const unused = jc.filter(c => c.status === 'open');
  // 22 Dec 2026 (Imam): print a range of cards, From DSN to To DSN. Type the number only (1002) or the whole DSN (1H01002).
  const dnum = t => parseInt(String(t || '').replace(/^\s*1[hs]/i, '').replace(/\D/g, ''), 10);
  const nums = unused.map(c => dnum(c.dsn)).filter(n => n >= 0);
  const from = h('input', { inputmode: 'numeric', placeholder: nums.length ? String(Math.min(...nums)) : 'e.g. 1', 'aria-label': 'From DSN' });
  const to = h('input', { inputmode: 'numeric', placeholder: nums.length ? String(Math.max(...nums)) : 'e.g. 20', 'aria-label': 'To DSN' });
  const rangeBtn = h('button', { class: 'btn wide', onclick: () => busy(rangeBtn, async () => {
    let a = dnum(from.value || from.placeholder), b = dnum(to.value || to.placeholder);
    if (!(a >= 0) || !(b >= 0)) throw new Error('Type the From and To DSN numbers, like 1 and 20.');
    if (a > b) [a, b] = [b, a];
    const inRange = jc.filter(c => { const n = dnum(c.dsn); return n >= a && n <= b; });
    const pick = inRange.filter(c => c.status === 'open'), skipped = inRange.length - pick.length;
    if (!pick.length) throw new Error('No unused cards from ' + a + ' to ' + b + (skipped ? ' (' + skipped + ' already used or cancelled).' : '.'));
    if (pick.length > 300) throw new Error('That is ' + pick.length + ' cards. Print 300 or fewer at a time.');
    if (skipped) toast(skipped + ' cards in that range are used or cancelled, so they are left out.');
    await printCards(pick, true);
  }) }, 'Get the A4 PDF for this range');
  const rangeCard = h('div', { class: 'card' }, h('h3', {}, 'Print by DSN range'),
    h('div', { class: 'acts', style: 'justify-content:flex-start;flex-wrap:nowrap' }, h('label', { class: 'fl', style: 'flex:1' }, 'From DSN', from), h('label', { class: 'fl', style: 'flex:1' }, 'To DSN', to)),
    h('p', { class: 'note' }, 'Type the number only, like 1 to 20 for 1H00001 to 1H00020. Only unused cards are printed.'), rangeBtn);
  return frame('Join cards', unused.length + ' unused', [
    h('button', { class: 'btn wide', onclick: makeCardsForm }, '+ Make cards'),
    unused.length ? h('button', { class: 'btn ghost wide', onclick: () => printCards(unused) }, 'Print unused cards (' + unused.length + ')') : null,
    unused.length ? rangeCard : null,
    h('p', { class: 'note', style: 'padding:4px 8px' }, 'Keep this list private: anyone with a DSN and its PIN can join. To print one card again, search its DSN and tap Reprint. Cancel a card that may be in the wrong hands.'),
    search, list], () => go('joining'));
}
// ---------- Personal invite codes (19 Dec 2026) ----------
function codeCardsCard(cards) {
  const open = cards.filter(c => c.status === 'open').length, used = cards.filter(c => c.status === 'used').length;
  return h('div', { class: 'card' }, h('h3', {}, 'Personal invite links'),
    h('p', { class: 'note' }, 'The easy way. Add each parent or teacher first, with their children. Send each one their own link on WhatsApp. They sign in with any Gmail and they are in, no waiting.'),
    h('button', { class: 'btn wide', onclick: codeCardForm }, '+ Add a person'),
    cards.length ? h('button', { class: 'btn ghost wide', onclick: () => go('invitecards') }, `See the links (${open} waiting, ${used} joined)`) : null);
}
async function tabInviteCards() {
  const cards = await OH.inviteCards(S.house.id);
  const search = h('input', { placeholder: 'Search by name or child', 'aria-label': 'Search' });
  const list = h('div', {});
  const STATE = { open: 'Waiting', used: 'Joined', cancelled: 'Cancelled', expired: 'Ran out' };
  const row = c => {
    const acts = h('div', { class: 'macts' });
    if (c.status === 'open') {
      const text = OH.inviteCardText(S.house.name, c);
      acts.append(
        h('a', { class: 'link', href: 'https://wa.me/?text=' + encodeURIComponent(text), target: '_blank', rel: 'noopener noreferrer' }, 'Send on WhatsApp'),
        h('button', { class: 'link', onclick: async () => { try { await navigator.clipboard.writeText(text); toast('Copied'); } catch { toast('Copy did not work on this phone. Use Send on WhatsApp.', true); } } }, 'Copy'),
        h('button', { class: 'link', onclick: () => memberActTo(`Give ${c.full_name} a new code? The old code and link stop working at once.`, 'New code', () => OH.inviteCardRenew(c.id), 'invitecards', false) }, 'New code'),
        h('button', { class: 'link danger', onclick: () => memberActTo(`Cancel ${c.full_name}'s link? Nobody can join with it any more.`, 'Cancel link', () => OH.inviteCardCancel(c.id), 'invitecards') }, 'Cancel'));
    }
    const line = [ROLE[c.role] || c.role, c.title, c.children].filter(Boolean).join(' · ');
    const state = c.status === 'used' ? 'Joined ' + dayOf(c.used_at) + ' with ' + c.used_email : c.status === 'open' ? 'Code ' + OH.showCode(c.code) + ' · waiting' : STATE[c.status];
    return h('div', { class: 'row' + (c.status === 'cancelled' || c.status === 'expired' ? ' dim' : '') },
      h('span', { class: 'av', style: 'background:' + (c.status === 'used' ? 'var(--ok, #1fa855)' : 'var(--gold)') + ';color:#fff' }, c.status === 'used' ? '✓' : initials(c.full_name)),
      h('span', { class: 'grow' }, h('span', { class: 'n' }, c.full_name), h('span', { class: 'l' }, line), h('span', { class: 'l' }, state)), acts);
  };
  const draw = () => {
    const q = search.value.trim().toLowerCase();
    list.replaceChildren(...cards.filter(c => !q || (c.full_name + ' ' + (c.children || '')).toLowerCase().includes(q)).slice(0, 200).map(row));
  };
  search.addEventListener('input', draw); draw();
  const open = cards.filter(c => c.status === 'open').length;
  return frame('Personal invite links', open + ' waiting', [
    h('button', { class: 'btn wide', onclick: codeCardForm }, '+ Add a person'),
    h('p', { class: 'note', style: 'padding:4px 8px' }, 'Each link works once, for one person. After they join it is tied to their Gmail. If a link goes to the wrong person, tap New code or Cancel.'),
    cards.length > 8 ? search : null, list], () => go('joining'));
}
async function memberActTo(question, yes, job, to, danger = true) {
  if (!await ask(question, yes, danger)) return;
  await busy(null, async () => { await job(); toast('Done'); go(to); });
}
async function codeCardForm() {
  const name = h('input', { maxlength: '80', autocomplete: 'off' });
  const role = h('select', {}, ['parent', 'teacher'].map(r => h('option', { value: r }, ROLE[r])));
  const title = h('input', { maxlength: '60', placeholder: 'e.g. Maths teacher (optional)' });
  const titleRow = h('label', { class: 'fl' }, 'Title', title);
  const groups = S.chats.filter(c => c.kind === 'group' && !/staff/i.test(c.name)).map(c => h('label', { class: 'tickrow' }, h('input', { type: 'checkbox', value: c.id }), ' ' + c.name));
  let kids = [];
  const kidsBox = h('div', {});
  const search = h('input', { placeholder: 'Search pupils by name or admission number' });
  const drawKids = () => {
    const q = search.value.trim().toLowerCase();
    kidsBox.replaceChildren(...kids.filter(k => k._on || !q || k.full_name.toLowerCase().includes(q) || (k.admission_no || '').toLowerCase().includes(q)).slice(0, 40)
      .map(k => { const i = h('input', { type: 'checkbox', value: k.id, checked: k._on }); i.addEventListener('change', () => { k._on = i.checked; });
                  return h('label', { class: 'tickrow' }, i, ` ${k.full_name} · ${k.class_name}${k.admission_no ? ' · ' + k.admission_no : ''}`); }));
  };
  search.addEventListener('input', drawKids);
  const kidsPart = h('div', { class: 'kids' }, h('h3', {}, 'Their children'), h('p', { class: 'note' }, 'Tick each child. The parent sees them and joins each child\'s class group.'), search, kidsBox);
  const showParts = async () => {
    const parent = role.value === 'parent';
    kidsPart.hidden = !parent; titleRow.hidden = parent;
    if (parent && !kids.length) { kids = await OH.allChildren(S.house.id).catch(() => []); drawKids(); }
  };
  role.addEventListener('change', showParts);
  const save = h('button', { class: 'btn', onclick: () => busy(save, async () => {
    if (name.value.trim().length < 2) throw new Error('Type their full name.');
    const m = { full_name: name.value.trim(), role: role.value, title: role.value === 'teacher' ? title.value : '',
                child_ids: role.value === 'parent' ? kids.filter(k => k._on).map(k => k.id) : [],
                group_ids: groups.map(g => g.querySelector('input')).filter(i => i.checked).map(i => i.value) };
    if (m.role === 'parent' && !m.child_ids.length && !await ask('No child is ticked. Make the link anyway? They will see no class group until you link a child.', 'Make link')) return;
    const made = await OH.inviteCardMake(S.house.id, m);
    const kidNames = kids.filter(k => k._on).map(k => k.full_name + ' (' + k.class_name + ')').join(', ');
    codeCardReady({ ...m, code: made.code, children: kidNames });
  }) }, 'Make their link');
  show(...frame('Add a person', S.house.name, [
    h('label', { class: 'fl' }, 'Full name', name), h('label', { class: 'fl' }, 'Role', role), titleRow,
    kidsPart, groups.length ? h('h3', {}, 'Other groups') : null, groups,
    h('p', { class: 'note' }, 'No email or phone number is needed or kept. Teachers join the Staff room by themselves.'), save], () => go('joining')));
  showParts();
}
function codeCardReady(card) {
  const text = OH.inviteCardText(S.house.name, card);
  show(...frame('Link ready', card.full_name, [
    h('p', { class: 'banner b-info' }, 'Send this to ' + card.full_name + ' only. The first Gmail that joins with it keeps it.'),
    h('div', { class: 'codeshow' }, OH.showCode(card.code)),
    h('pre', { class: 'invite' }, text),
    h('a', { class: 'btn wide', href: 'https://wa.me/?text=' + encodeURIComponent(text), target: '_blank', rel: 'noopener noreferrer' }, 'Send on WhatsApp'),
    h('button', { class: 'btn ghost wide', onclick: async () => { try { await navigator.clipboard.writeText(text); toast('Copied'); } catch { toast('Copy did not work on this phone. Use Send on WhatsApp.', true); } } }, 'Copy the message'),
    h('button', { class: 'btn ghost wide', onclick: codeCardForm }, '+ Add another person'),
    h('button', { class: 'link', onclick: () => go('invitecards') }, 'See all links')], () => go('joining')));
}
function joinLinkCard(code, role = 'parent') {                   // two links (20 Dec 2026, Imam): Staff and Parent
  const title = role === 'teacher' ? 'Staff join link (teachers)' : 'Parent join link';
  const turn = (on, q, yes) => async () => {
    if (q && !await ask(q, yes, !on)) return;
    await busy(null, async () => { await OH.setJoinLink(S.house.id, on, role); toast(on ? title + ' ready' : title + ' turned off'); go('joining'); });
  };
  if (!code) return h('div', { class: 'card' }, h('h3', {}, title),
    h('p', { class: 'note' }, role === 'teacher' ? 'Send it to your staff on WhatsApp. Everyone who joins with it comes in as a teacher, after you tap Approve.'
      : 'Send it to parents on WhatsApp. Everyone who joins with it comes in as a parent, after you tap Approve and tick their children.'),
    h('button', { class: 'btn ghost wide', onclick: turn(true) }, 'Turn on the ' + (role === 'teacher' ? 'staff' : 'parent') + ' link'));
  const text = OH.joinShareText(S.house.name, code, role);
  const link = OH.joinLinkFor(code);
  return h('div', { class: 'card' }, h('h3', {}, title + ' (on)'),
    h('p', { class: 'note' }, 'Anyone with this link can ASK to join. You get a phone alert, then approve or reject each one in Manage members.'),
    h('pre', { class: 'invite' }, link),
    h('a', { class: 'btn wide', href: 'https://wa.me/?text=' + encodeURIComponent(text), target: '_blank', rel: 'noopener noreferrer' }, 'Share on WhatsApp'),
    h('button', { class: 'btn ghost wide', onclick: async () => {
      try { await navigator.clipboard.writeText(text); toast('Copied'); } catch { toast('Copy did not work on this phone. Use Share on WhatsApp.', true); }
    } }, 'Copy the message'),
    h('div', { class: 'acts' },
      h('button', { class: 'link', onclick: turn(true, 'Make a new link? The old link stops working.', 'New link') }, 'New link'),
      h('button', { class: 'link danger', onclick: turn(false, 'Turn off the join link? Nobody new can ask to join until you turn it on again.', 'Turn off') }, 'Turn off')));
}
// Join cards, personal links and the join link live here, reached from Settings (20 Dec 2026, Imam),
// so Manage members shows only people and the requests waiting for approval.
async function tabJoining() {
  const [cards, jcards, code, staffCode] = await Promise.all([OH.inviteCards(S.house.id).catch(() => []), S.cardMaster ? OH.cardsList(S.house.id).catch(() => []) : [],
    OH.joinLinkCode(S.house.id, 'parent').catch(() => null), OH.joinLinkCode(S.house.id, 'teacher').catch(() => null)]);
  if (!S.cardMaster) return frame('Personal invite links', S.house.name, [codeCardsCard(cards)], () => go('me'));
  return frame(CARDS_ONLY ? 'Join cards' : 'Join cards and links', S.house.name, CARDS_ONLY ? [joinCardsCard(jcards), codeCardsCard(cards)] : [joinCardsCard(jcards), joinLinkCard(staffCode, 'teacher'), joinLinkCard(code, 'parent'), codeCardsCard(cards)], () => go('me'));
}
async function approveSheet(r) {
  // Everyone already reads the announcements channel; these are the extra groups. Teachers get staff groups pre-ticked.
  // 18 Dec 2026, Imam: a parent is never offered Staff room (or any staff group).
  const groups = S.chats.filter(c => c.kind === 'group' && !(r.role === 'parent' && /staff/i.test(c.name))).map(c => h('label', { class: 'tickrow' },
    h('input', { type: 'checkbox', value: c.id, checked: r.role === 'teacher' && /staff/i.test(c.name) }), ' ' + c.name));
  let kids = [];
  const kidsBox = h('div', {});
  const search = h('input', { placeholder: 'Search pupils by name or admission number' });
  const drawKids = () => {
    const q = search.value.trim().toLowerCase();
    kidsBox.replaceChildren(...kids.filter(k => !q || k.full_name.toLowerCase().includes(q) || (k.admission_no || '').toLowerCase().includes(q)).slice(0, 40)
      .map(k => { const i = h('input', { type: 'checkbox', value: k.id, checked: k._on }); i.addEventListener('change', () => { k._on = i.checked; });
                  return h('label', { class: 'tickrow' }, i, ` ${k.full_name} · ${k.class_name}${k.admission_no ? ' · ' + k.admission_no : ''}`); }));
  };
  search.addEventListener('input', drawKids);
  // New staff (26 Dec 2026, Imam): the details they filled, for the admin to check and correct before approving
  let staffBox = null, staffF = null, staffV = null;
  if (r.role === 'teacher') {
    staffV = await OH.staffGet(S.house.id, r.user_id).catch(() => null);
    if (staffV) { let rows; [staffF, rows] = await staffFields(staffV);
      staffBox = h('details', { class: 'card', open: true }, h('summary', {}, h('b', {}, 'Staff details they filled')),
        staffV.thumb ? h('img', { class: 'avimg', src: staffV.thumb, alt: '', style: 'width:110px;height:110px;border-radius:50%;display:block;margin:6px auto' }) : null,
        h('p', { class: 'note' }, 'Staff ID ' + (staffV['Staff IDN'] || '') + ' · ' + (staffV['Email Address'] || '') + '. Correct anything wrong; it is saved when you approve.'), ...rows);
    } else staffBox = h('p', { class: 'banner b-warn' }, r.full_name + ' has not filled the staff form yet. You can approve now, or wait for their details.');
  }
  // Parent first (26 Dec 2026, Imam): the admin picks the family (ParenGuadian); the card then belongs to that family
  let fam = null, famPick = null, famBox = null;
  if (r.role === 'parent') {
    const [bound, parents] = await Promise.all([OH.joinRequestFamily(S.house.id).catch(() => []), OH.rootsParents(S.house.id).catch(() => [])]);
    const info = bound.find(b => b.request_id === r.id) || null;
    fam = info?.card_pgid ? info : null;
    const per = S.house.people_per_card || 2;
    const kidCards = list => h('div', { class: 'fam-kids' }, ...(list || []).map(k => h('div', { class: 'fam-kid' },
      k.thumb ? h('img', { class: 'avimg', src: k.thumb, alt: '' }) : h('span', { class: 'av', style: 'background:var(--p)' }, initials(k.name)),
      h('span', {}, h('b', {}, k.name), h('small', {}, k.class || '')))));
    if (fam) famBox = h('div', { class: 'card' }, h('h3', {}, 'Family'), h('p', {}, 'This card already belongs to the family of ', h('strong', {}, fam.family_name || fam.card_pgid), '.'),
      kidCards(fam.children), h('p', { class: 'note' }, 'Approve, and ' + r.full_name + ' sees these children too. The card is then full.'));
    else {
      const match = info?.match_pgid ? parents.find(p => p.pgid === info.match_pgid) : null;
      const guess = match ? [match] : parents.filter(p => (p.full_name || '').toLowerCase() === (r.full_name || '').toLowerCase());
      famBox = h('div', {}, match ? h('div', { class: 'card' }, h('h3', {}, '📞 Phone matched a family'),
          h('p', {}, 'The phone number ' + r.full_name + ' typed is the father\'s or mother\'s phone of ', h('strong', {}, match.full_name), '. Check the children below are theirs before you approve.'), kidCards(info.children))
        : info?.phone_given ? h('p', { class: 'banner b-warn' }, 'The phone number ' + r.full_name + ' typed is not in the parents list. Pick the family by hand, or add a new parent.') : null,
        parentPicker(parents, guess.length === 1 ? guess[0].pgid : null, p => { famPick = p; }),
        h('p', { class: 'note' }, 'Pick the family, and ' + r.full_name + ' gets all its children, now and any added later.' + (per === 2 ? ' One more person (for example the mother) can then join with the same card and see the same children.' : ' This school uses one card per person, so the second parent joins with their own card.')));
      if (guess.length === 1) famPick = guess[0];
    }
  }
  if (r.role === 'parent') {
    kids = await OH.allChildren(S.house.id).catch(() => []);
    const words = (r.note || '').toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 2 && w !== 'jss' && w !== 'class');
    kids.forEach(k => { k._on = words.length > 0 && words.every(w => (k.full_name + ' ' + k.class_name).toLowerCase().includes(w)); });
    drawKids();
  }
  const ok = h('button', { class: 'btn', onclick: () => busy(ok, async () => {
    const childIds = kids.filter(k => k._on).map(k => k.id);
    const pgid = fam ? null : famPick ? await pickedPgid(famPick) : null;
    if (r.role === 'parent' && !fam && !pgid && !childIds.length && !await ask('No family is picked and no child is ticked. Approve anyway? They will see no class chat until you link a child.', 'Approve')) return;
    if (staffF) await OH.staffAdminUpdate(S.house.id, r.user_id, fieldVals(staffF));
    await OH.decideJoin(r.id, true, groups.map(g => g.querySelector('input')).filter(i => i.checked).map(i => i.value), childIds, pgid);
    toast(r.full_name + ' approved. They join the next time they open One House.');
    go('members');
  }) }, 'Approve ' + r.full_name);
  const big = h('div', { class: 'reqpic' }, h('span', { class: 'note' }, 'Loading photo…'));
  OH.photoLink(r.user_id + '/photo.jpg').then(u => big.replaceChildren(h('img', { src: u, alt: 'Photo of ' + r.full_name })))
    .catch(() => big.replaceChildren(h('p', { class: 'banner b-warn' }, 'No photo yet. You can approve them now: One House asks them for a selfie after they join, and you can suspend anyone who uses someone else\'s picture.')));
  show(...frame('Approve request', r.full_name, [
    big,
    h('p', { class: 'note' }, 'Is this ' + r.full_name + ' alone? Reject a group, family, cartoon or someone else\'s picture.'),
    h('p', { class: 'banner b-info' }, `${r.full_name} (${r.email}) asked to join as ${(ROLE[r.role] || r.role).toLowerCase()}.` + (r.note ? ' They wrote: ' + r.note : '')),
    famBox, staffBox,
    r.role === 'parent' ? h('details', { class: 'kids' }, h('summary', {}, 'Other children (not in this family)'), h('p', { class: 'note' }, 'Only if needed: tick a child who is not in the family above. The parent joins each child\'s class chat.'), search, kidsBox) : null,
    groups.length ? h('h3', {}, 'Groups') : null, groups,
    h('p', { class: 'note' }, 'No typing needed. Only Teacher or Parent can be asked for; you can change a role later by inviting again.'), ok,
    h('button', { class: 'btn ghost wide', onclick: () => go('members') }, 'Back')], () => go('members')));
}
// ---------- Group info (18 Dec 2026): who is in the group, the class master, and the group admin tools ----------
async function groupInfo(c) {
  stopChat();
  const people = await OH.groupPeople(c.id).catch(e => { toast(e.message, true); return []; });
  const boss = isGroupAdmin(c);
  const master = people.find(p => p.is_master);
  const nameOf = id => people.find(p => p.user_id === id)?.display_name;
  const head = h('div', { class: 'card' }, c.everyone ? ptaPic('av big') : null, h('h3', {}, chatName(c)),
    c.everyone ? h('p', {}, 'Everyone in the school is here, parents and staff. Chairman: ', h('strong', {}, nameOf(c.pta_chair) || 'not chosen'), '. Secretary: ', h('strong', {}, nameOf(c.pta_secretary) || 'not chosen'), '. They and the school admins open and close the forum.') : c.class_name ? h('p', {}, 'Class group for ', h('strong', {}, c.class_name), '. Class master: ', master ? h('strong', {}, master.display_name) : h('em', {}, 'not chosen yet')) : h('p', {}, 'Group chat'),
    h('p', { class: 'note' }, people.length + (people.length === 1 ? ' member' : ' members') + (c.admins_only ? ' · only admins can send' : ' · everyone can send')));
  const tools = [];
  if (boss) {
    const sw = h('button', { class: 'btn wide' + (c.admins_only ? '' : ' ghost'), onclick: async () => {
      const on = !c.admins_only;
      if (!await ask(c.everyone ? (on ? 'Close the PTA forum? Everyone can still read, but only the chairman, the secretary and the school admins can post.' : 'Open the PTA forum? Everyone in the school can post again.') : on ? 'Only admins can send? Parents and other members can still read.' : 'Let everyone in the group send again?', on ? (c.everyone ? 'Close forum' : 'Only admins') : (c.everyone ? 'Open forum' : 'Everyone can send'), false)) return;
      await busy(sw, async () => { await OH.setGroupAdminsOnly(c.id, on); c.admins_only = on; const l = S.chats.find(x => x.id === c.id); if (l) l.admins_only = on; toast(c.everyone ? (on ? 'The PTA forum is closed' : 'The PTA forum is open') : on ? 'Only admins can send now' : 'Everyone can send now'); groupInfo(c); });
    } }, c.everyone ? (c.admins_only ? '🔓 Open the forum for everyone' : '🔒 Close the forum (notice board)') : c.admins_only ? 'Let everyone send again' : 'Only admins can send');
    tools.push(h('div', { class: 'card' }, h('h3', {}, 'Group settings'),
      c.everyone ? h('p', { class: 'note' }, 'Open the forum when a matter arises, close it when it is done. While closed it works like a notice board.') : h('p', { class: 'note' }, c.class_name ? 'You run this group as ' + (isAdmin() ? 'a school admin' : 'the class master') + '. You can delete any message (press and hold it in the chat, then Delete), remove a member, and switch who can send.' : 'You can delete any message, remove a member, and switch who can send.'),
      sw, isAdmin() && c.class_name ? h('button', { class: 'link', onclick: () => go('classes') }, 'Change the class master') : null,
      isAdmin() && c.everyone ? h('button', { class: 'btn ghost wide', onclick: () => ptaOfficersForm(c, people) }, '🎖 Choose the PTA chairman and secretary') : null));
  }
  const rows = people.map(p => {
    const acts = h('div', { class: 'macts' });
    if (boss && !c.everyone && !p.is_master && p.user_id !== S.me.user_id)
      acts.append(h('button', { class: 'link danger', onclick: async () => {
        if (!await ask(`Remove ${p.display_name} from ${chatName(c)}? They stay in the house, but leave this group.`, 'Remove', true)) return;
        await busy(null, async () => { await OH.groupRemoveMember(c.id, p.user_id); toast('Removed from the group'); groupInfo(c); });
      } }, 'Remove'));
    return h('div', { class: 'row' }, avatar(p, null, { bg: 'var(--p)' }),
      h('span', { class: 'grow' }, h('span', { class: 'n' }, p.user_id === S.me.user_id ? 'You' : p.display_name, ' ', p.is_master ? h('span', { class: 'tag t-admin' }, 'Class master') : c.everyone && p.user_id === c.pta_chair ? h('span', { class: 'tag t-admin' }, 'PTA chairman') : c.everyone && p.user_id === c.pta_secretary ? h('span', { class: 'tag t-admin' }, 'PTA secretary') : roleTag(p.role)),
        h('span', { class: 'l' }, p.title || (TAG[p.role] || ''))), acts);
  });
  show(...frame(chatName(c), 'Group info', [head, ...tools, h('h3', {}, 'Members'), ...rows], () => openChat(c)));
}

// PTA forum add-on (23 Dec 2026, Imam): a paid extra, 4 admins instead of 2. Only the company Gmail sees this switch.
function ptaAddonCard() {
  const on = !!S.house.pta_forum;
  const b = h('button', { class: 'btn wide' + (on ? ' ghost' : ''), onclick: () => busy(b, async () => {
    if (!await ask(on ? 'Switch off the PTA forum for ' + S.house.name + '? It disappears for everyone; its messages are kept.' : 'Switch on the PTA forum for ' + S.house.name + '? Everyone in the school joins it, and the school pays for 4 admins.', on ? 'Switch off' : 'Switch on', false)) return;
    await OH.setPtaFeature(S.house.id, !on);
    S.house.pta_forum = !on; toast(on ? 'PTA forum switched off' : 'PTA forum switched on'); setTimeout(() => location.reload(), 800);
  }) }, on ? 'Switch off the PTA forum' : 'Switch on the PTA forum');
  return h('div', { class: 'card' }, h('h3', {}, '🏛 PTA forum add-on: ' + (on ? 'ON' : 'OFF'), proBadge()),
    h('p', { class: 'note' }, 'Paid extra: the school pays for 4 admins (the PTA chairman and secretary join its 2 admins). Only AHLIY IMAM Software Solutions sees this switch.'), b);
}
// People per card (26 Dec 2026, Imam): each school picks 1 or 2 people per join card. Only the company Gmail sees this.
function peoplePerCardCard() {
  const n = S.house.people_per_card || 2;
  const pick = k => busy(null, async () => {
    if (k === n) return;
    if (!await ask(k === 1 ? 'One person per card for ' + S.house.name + '? The mother and the father each need their own card; both still see the same children.' : 'Two people per card for ' + S.house.name + '? The mother and the father can join with the same card.', 'Save', false)) return;
    await OH.setPeoplePerCard(S.house.id, k); S.house.people_per_card = k; toast('Saved: ' + k + (k === 1 ? ' person' : ' people') + ' per card'); go(S.tab === 'superadmin' ? 'superadmin' : 'me');
  });
  return h('div', { class: 'card' }, h('h3', {}, '🎫 People per join card: ' + n),
    h('p', { class: 'note' }, 'Two: one card for a family, the mother and the father both join with it. One: every person needs their own card, so a school can sell each card. Cards already given to a family keep their number. Only AHLIY IMAM Software Solutions sees this setting.'),
    h('div', { class: 'acts' }, h('button', { class: 'btn' + (n === 1 ? '' : ' ghost'), onclick: () => pick(1) }, '1 person'), h('button', { class: 'btn' + (n === 2 ? '' : ' ghost'), onclick: () => pick(2) }, '2 people')));
}
function ptaOfficersForm(c, people) {
  const opts = sel => [h('option', { value: '' }, 'Not chosen'), ...people.slice().sort((a, b) => a.display_name.localeCompare(b.display_name))
    .map(p => h('option', { value: p.user_id, selected: p.user_id === sel }, p.display_name + ' (' + (ROLE[p.role] || p.role) + ')'))];
  const chair = h('select', { 'aria-label': 'PTA chairman' }, ...opts(c.pta_chair)), sec = h('select', { 'aria-label': 'PTA secretary' }, ...opts(c.pta_secretary));
  const save = h('button', { class: 'btn', onclick: () => busy(save, async () => {
    await OH.setPtaOfficers(c.id, chair.value, sec.value);
    c.pta_chair = chair.value || null; c.pta_secretary = sec.value || null;
    const l = S.chats.find(x => x.id === c.id); if (l) { l.pta_chair = c.pta_chair; l.pta_secretary = c.pta_secretary; }
    toast('Saved'); groupInfo(c);
  }) }, 'Save');
  show(...frame('PTA officers', chatName(c), [h('label', { class: 'fl' }, 'PTA chairman', chair), h('label', { class: 'fl' }, 'PTA secretary', sec),
    h('p', { class: 'note' }, 'They join the school admins in running the PTA forum: they open and close it and can delete messages there.'), save], () => groupInfo(c)));
}
// ---------- Classes and class masters (admins): every class gets a class master from the start ----------
async function noMasterBanner() {
  if (!isAdmin()) return null;
  const list = await OH.classList(S.house.id).catch(() => []);
  const missing = list.filter(r => !r.class_master);
  if (!missing.length) return null;
  return h('button', { class: 'banner b-warn tapline', onclick: () => go('classes') },
    (missing.length === 1 ? missing[0].class_name + ' has' : missing.length + ' classes have') + ' no class master yet. Tap to choose.');
}
async function tabClasses() {
  if (!isAdmin()) throw new Error('Only the school admins can choose class masters.');
  const [list, people, streams] = await Promise.all([OH.classList(S.house.id), OH.listMembers(S.house.id), OH.classStreams(S.house.id).catch(() => [])]);
  S.members = new Map(people.map(p => [p.user_id, p]));
  const staff = people.filter(p => p.status === 'active' && p.role !== 'parent').sort((a, b) => a.display_name.localeCompare(b.display_name));
  const missing = list.filter(r => !r.class_master).length;
  const rows = list.map(r => {
    const pick = h('select', { 'aria-label': 'Class master for ' + r.class_name },
      h('option', { value: '' }, '— Choose the class master —'),
      ...staff.map(p => h('option', { value: p.user_id }, p.display_name + (p.title ? ' · ' + p.title : ''))));
    pick.value = r.class_master || '';
    pick.addEventListener('change', async () => {
      const u = pick.value || null, name = u ? S.members.get(u)?.display_name : null;
      const q = u ? `Make ${name} the class master of ${r.class_name}? They run the ${r.class_name} class group.` + (r.class_master ? ` ${r.master_name || 'The old class master'} stops running it and leaves the group.` : '')
                  : `Clear the class master of ${r.class_name}? Only school admins will run the group until you choose one.`;
      if (!await ask(q, u ? 'Make class master' : 'Clear', !u)) { pick.value = r.class_master || ''; return; }
      await busy(pick, async () => { await OH.setClassMaster(S.house.id, r.class_name, u); await refreshChats().catch(() => {}); toast(u ? name + ' is now class master of ' + r.class_name : 'Class master cleared'); go('classes'); });
    });
    const st = streams.find(x => x.class_name === r.class_name);
    const isSS = st && (st.levels || []).some(l => l.startsWith('ss_'));
    const stream = isSS ? h('select', { 'aria-label': 'Stream for ' + r.class_name },
      h('option', { value: '' }, 'Stream not set (sees Science and Arts videos)'), h('option', { value: 'science' }, 'Science stream'), h('option', { value: 'arts' }, 'Arts stream')) : null;
    if (stream) {
      stream.value = st.stream || '';
      stream.addEventListener('change', () => busy(stream, async () => { await OH.setClassStream(S.house.id, r.class_name, stream.value || null); toast(r.class_name + ': ' + (stream.value ? stream.value + ' stream' : 'stream cleared')); }));
    }
    return h('div', { class: 'row classrow' },
      h('span', { class: 'av', style: 'background:var(--p)' }, '🏫'),
      h('span', { class: 'grow' }, h('span', { class: 'n' }, r.class_name, ' ', r.class_master ? null : h('span', { class: 'tag t-warn' }, 'No class master')),
        h('span', { class: 'l' }, r.pupils + (r.pupils === 1 ? ' pupil' : ' pupils') + ' · ' + r.parents + (r.parents === 1 ? ' parent' : ' parents') + (r.conversation_id ? '' : ' · group made when you choose')), pick, stream));
  });
  return frame('Classes', S.house.name, [
    missing ? h('p', { class: 'banner b-warn' }, missing === 1 ? 'One class has no class master yet.' : missing + ' classes have no class master yet.') : null,
    h('p', { class: 'note', style: 'padding:4px 8px' }, 'Each class has one group with its pupils\' parents. The class master you choose runs it: they can delete any message, remove a member, and switch the group to "Only admins can send". Parents talk to the class there; they still cannot chat with other parents privately.'),
    list.length ? null : h('p', { class: 'note', style: 'padding:16px' }, 'No classes yet. Classes come from the pupils you add to the house.'),
    ...rows, !staff.length ? h('p', { class: 'note' }, 'Invite your teachers first: only staff can be class masters.') : null]);
}

async function memberAct(question, yes, job, danger = true) {
  if (!await ask(question, yes, danger)) return;
  await busy(null, async () => { await job(); toast('Done'); go('members'); });
}

async function inviteForm() {
  const name = h('input', { maxlength: '80', autocomplete: 'off' });
  const email = h('input', { type: 'email', placeholder: 'name@gmail.com', autocomplete: 'off' });
  const role = h('select', {}, ['parent', 'teacher', 'bursar', 'member', ...(S.me.role === 'owner' ? ['admin'] : [])].map(r => h('option', { value: r }, ROLE[r])));
  const title = h('input', { maxlength: '60', placeholder: 'e.g. Class teacher JSS 2 (optional)' });
  const groups = S.chats.filter(c => c.kind === 'group').map(c => h('label', { class: 'tickrow', 'data-staff': /staff/i.test(c.name) ? '1' : '' }, h('input', { type: 'checkbox', value: c.id }), ' ' + c.name));
  const staffForParents = () => groups.forEach(g => { if (!g.dataset.staff) return; const off = role.value === 'parent'; g.hidden = off; if (off) g.querySelector('input').checked = false; });
  const kidsBox = h('div', {});
  let kids = [];
  const search = h('input', { placeholder: 'Search pupils by name or admission number' });
  const drawKids = () => {
    const q = search.value.trim().toLowerCase();
    kidsBox.replaceChildren(...kids.filter(k => !q || k.full_name.toLowerCase().includes(q) || (k.admission_no || '').toLowerCase().includes(q)).slice(0, 40)
      .map(k => h('label', { class: 'tickrow' }, h('input', { type: 'checkbox', value: k.id, 'data-chat': k.class_chat || '', checked: k._on }), ` ${k.full_name} · ${k.class_name}${k.admission_no ? ' · ' + k.admission_no : ''}`)));
    kidsBox.querySelectorAll('input').forEach(i => i.addEventListener('change', () => { const k = kids.find(x => x.id === i.value); k._on = i.checked; }));
  };
  search.addEventListener('input', drawKids);
  const kidsPart = h('div', { class: 'kids' }, h('h3', {}, 'Their children'), h('p', { class: 'note' }, 'Tick each child. The parent joins each child\'s class chat by themselves.'), search, kidsBox);
  const showKids = async () => {
    kidsPart.hidden = role.value !== 'parent';
    if (!kidsPart.hidden && !kids.length) { kids = await OH.allChildren(S.house.id).catch(() => []); drawKids(); }
  };
  role.addEventListener('change', showKids);
  role.addEventListener('change', staffForParents);
  const save = h('button', { class: 'btn', onclick: () => busy(save, async () => {
    const m = { full_name: name.value, email: email.value, role: role.value, title: title.value,
                group_ids: groups.filter(g => !(role.value === 'parent' && g.dataset.staff)).map(g => g.querySelector('input')).filter(i => i.checked).map(i => i.value),
                child_ids: role.value === 'parent' ? kids.filter(k => k._on).map(k => k.id) : [] };
    if (!m.full_name.trim()) throw new Error('Type their full name.');
    if (!/^[^@\s]+@gmail\.com$/i.test(m.email.trim())) throw new Error('Type their Gmail address (it must end @gmail.com).');
    const row = await OH.inviteMember(S.house.id, m);
    inviteReady({ ...m, ...row });
  }) }, 'Add and prepare the invite email');
  show(...frame('Add a member', S.house.name, [
    h('label', { class: 'fl' }, 'Full name', name), h('label', { class: 'fl' }, 'Gmail', email),
    h('label', { class: 'fl' }, 'Role', role), h('label', { class: 'fl' }, 'Title', title),
    kidsPart, groups.length ? h('h3', {}, 'Other groups') : null, groups,
    h('p', { class: 'note' }, 'No phone number is needed or kept. You send the invite from your own email.'), save], () => go('members')));
  showKids(); staffForParents();
}
function inviteReady(m) {
  const msg = OH.inviteMessage(S.house.name, m);
  const copy = h('button', { class: 'btn ghost wide', onclick: async () => {
    try { await navigator.clipboard.writeText(msg.subject + '\n\n' + msg.text); toast('Copied. You can paste it into WhatsApp or SMS too.'); }
    catch { toast('Copy did not work on this phone. Use Open in my email.', true); }
  } }, 'Copy the invite text');
  show(...frame('Invite ready', m.full_name, [
    h('p', { class: 'banner b-info' }, `${m.full_name} is added. When they sign in with ${m.email.trim().toLowerCase()} on their own phone, they are in at once` + (m.child_ids?.length ? ', with their children linked.' : '.') + ' Nobody else can use this invite.'),
    h('button', { class: 'btn wide', onclick: inviteForm }, '+ Add another parent'),
    h('p', { class: 'note' }, 'Sending them a message is optional. It only tells them where to sign in.'),
    h('button', { class: 'btn ghost wide', onclick: () => OH.openInviteEmail(S.house.name, m) }, 'Send from my email'), copy,
    h('details', {}, h('summary', {}, 'See the message'), h('pre', { class: 'invite' }, msg.text)),
    h('button', { class: 'link', onclick: () => go('members') }, 'Done')], () => go('members')));
}

// ---------- Admin: security ----------
async function tabSecurity() {
  S.house = await OH.house(S.house.id);
  const log = await OH.securityLog(S.house.id);
  const weekAgo = Date.now() - 7 * 864e5;
  const alerts = log.filter(r => r.action === 'new_device' && new Date(r.at).getTime() > weekAgo);
  const nameOf = id => S.members.get(id)?.display_name || 'Someone';
  const lockBtn = h('button', { class: 'btn wide' + (S.house.locked ? '' : ' danger'), onclick: async () => {
    const on = !S.house.locked;
    if (!await ask(on ? 'Lock the house? Only admins will be able to post until you unlock it.' : 'Unlock the house? Everyone can post again.', on ? 'Lock' : 'Unlock', on)) return;
    await busy(lockBtn, async () => { await OH.lockHouse(S.house.id, on); toast(on ? 'House locked' : 'House unlocked'); go('security'); });
  } }, S.house.locked ? 'Unlock the house' : 'Lock the house (emergency)');
  return frame('Security', S.house.name, [lockBtn,
    h('h3', {}, 'New phones this week'),
    alerts.length ? alerts.map(r => h('div', { class: 'row' }, h('span', { class: 'grow' }, h('span', { class: 'n' }, nameOf(r.actor_id)), h('span', { class: 'l' }, 'Signed in on a new phone · ' + dayOf(r.at) + ' ' + timeOf(r.at))),
      S.members.get(r.actor_id)?.status === 'active' && r.actor_id !== S.me.user_id
        ? h('button', { class: 'link danger', onclick: () => memberAct(`Freeze ${nameOf(r.actor_id)}? Do this if they say it was not them.`, 'Freeze', () => OH.freeze(S.house.id, r.actor_id)) }, 'Freeze') : null))
      : h('p', { class: 'note' }, 'None.'),
    h('h3', {}, 'Security log'),
    log.map(r => h('div', { class: 'logrow' }, h('span', {}, dayOf(r.at) + ' ' + timeOf(r.at)), h('span', {}, nameOf(r.actor_id) + ': ' + r.action.replace(/_/g, ' ') + (r.detail ? ' · ' + r.detail : ''))))]);
}

// ---------- Admin: plan ----------
async function tabPlan() {
  const s = await OH.subscription(S.house.id);
  const word = { active: 'Active', due: 'Subscription period ended: please renew (the app keeps working)' }[s.state] || s.state || 'Active';
  // 27 Dec 2026 (Imam): a live countdown to the end of the subscription, like the election countdown on his campaign sites
  const end = s.sub_ends_at ? new Date(s.sub_ends_at) : s.paid_until ? new Date(s.paid_until + 'T23:59:59+01:00') : null;
  const tile = t => { const b = h('b', {}, '0'); return [b, h('div', { class: 'cd-t' }, b, h('span', {}, t))]; };
  const [dB, dT] = tile('Days'), [hB, hT] = tile('Hours'), [mB, mT] = tile('Minutes'), [sB, sT] = tile('Seconds');
  const msg = h('p', { class: 'cd-msg' });
  const box = h('div', { class: 'cd' }, h('div', { class: 'cd-h' }, 'Subscription ends in'), h('div', { class: 'cd-row' }, dT, hT, mT, sT), msg);
  const tick = () => {
    if (!box.isConnected && tick.started) return clearInterval(tick.id);
    tick.started = true;
    if (!end) { msg.textContent = 'No end date set yet.'; return; }
    let left = Math.max(0, end - Date.now()); const z = n => String(n).padStart(2, '0');
    dB.textContent = Math.floor(left / 864e5); hB.textContent = z(Math.floor(left / 36e5) % 24); mB.textContent = z(Math.floor(left / 6e4) % 60); sB.textContent = z(Math.floor(left / 1e3) % 60);
    msg.textContent = left ? 'Ends ' + end.toLocaleString([], { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : 'The subscription period has ended. The app keeps working; please contact AHLIY IMAM Software Solutions to renew.';
    box.classList.toggle('low', left < 7 * 864e5);
  };
  tick(); tick.id = setInterval(tick, 1000);
  // 27 Dec 2026 (Imam): a renewal notice for the school instead of plan and seats; empty details are left out
  const cp = await OH.companyPayInfo().catch(() => ({})) || {};
  const endTxt = end ? end.toLocaleDateString([], { day: 'numeric', month: 'long', year: 'numeric' }) : '';
  const line = (k, v, cls) => v ? h('div', { class: 'rn-l' }, h('small', {}, k), h('b', { class: cls || '' }, v)) : null;
  const notice = h('div', { class: 'card rn' }, h('div', { class: 'rn-hd' }, h('img', { src: 'img/ais-logo-264.webp', alt: 'AHLIY IMAM Software Solutions logo', width: '44', height: '45' }), h('h3', {}, '📢 Renewal notice')),
    h('p', {}, (endTxt ? 'Your One House subscription ends on ' + endTxt + '. ' : '') + 'To renew, pay AHLIY IMAM Software Solutions and send us a message.'),
    cp.account_no ? h('div', { class: 'rn-bank' }, h('span', { class: 'rn-bn' }, cp.bank_name || 'Bank'), line('Account name', cp.account_name), line('Account number', cp.account_no, 'mono')) : null,
    line('Call or WhatsApp', cp.phone),
    h('p', { class: 'note' }, 'Pay only to this account. AHLIY IMAM Software Solutions never asks for payment to any other account.'));
  return frame('Plan', S.house.name, [box, notice]);
}
// Super admin sets the subscription end (date and time, Nigeria time)
// Company phone and bank details (super admin only), shown in the renewal notice and the reminders
async function companyPayCard() {
  const cp = await OH.companyPayInfo().catch(() => ({})) || {};
  const f = { bank_name: h('input', { maxlength: '40', value: cp.bank_name || 'Moniepoint' }), account_name: h('input', { maxlength: '80', value: cp.account_name || '', placeholder: 'As on the account' }),
    account_no: h('input', { maxlength: '10', inputmode: 'numeric', value: cp.account_no || '', placeholder: '10 digits' }), phone: h('input', { maxlength: '20', inputmode: 'tel', value: cp.phone || '', placeholder: 'e.g. +234...' }) };
  const b = h('button', { class: 'btn', onclick: () => busy(b, async () => { await OH.saSetCompanyPay(Object.fromEntries(Object.entries(f).map(([k, el]) => [k, el.value.trim()]))); toast('Company payment details saved'); }) }, 'Save');
  return h('div', { class: 'card' }, h('h3', {}, '🏦 AHLIY IMAM payment details'), h('label', { class: 'fl' }, 'Bank', f.bank_name), h('label', { class: 'fl' }, 'Account name', f.account_name),
    h('label', { class: 'fl' }, 'Account number', f.account_no), h('label', { class: 'fl' }, 'Phone (call or WhatsApp)', f.phone),
    h('p', { class: 'note' }, 'Every school\'s Plan notice and the 14, 7 and 3-day reminders show these. Empty lines are left out. Only you can change them.'), b);
}
function subscriptionCard() {
  const cur = S.house.sub_ends_at ? new Date(S.house.sub_ends_at) : null;
  const val = cur ? new Date(cur.getTime() + 3600e3).toISOString().slice(0, 16) : '';
  const inp = h('input', { type: 'datetime-local', value: val, 'aria-label': 'Subscription ends' });
  const b = h('button', { class: 'btn', onclick: () => busy(b, async () => {
    if (!inp.value) throw new Error('Choose the date and time the subscription ends.');
    const r = await OH.saSetSubscription(S.house.id, inp.value + ':00+01:00');
    S.house.sub_ends_at = r.sub_ends_at; toast('Subscription for ' + S.house.name + ' ends ' + new Date(r.sub_ends_at).toLocaleString());
  }) }, 'Save');
  return h('div', { class: 'card' }, h('h3', {}, '📅 Subscription end for this house'), h('label', { class: 'fl' }, 'Ends on (Nigeria time)', inp),
    h('p', { class: 'note' }, 'The school admins see a live countdown under ⋮ > Plan, and get a reminder from you in One House 14, 7 and 3 days before the end. Nothing is locked when it ends. Only you can change it.'), b);
}

// ---------- Me ----------
async function tabMe() {
  const kids = S.me.role === 'parent' ? await OH.myChildren().catch(() => []) : [];
  const photo = h('div', { class: 'me-photo' });
  const drawPhoto = async () => {
    const url = await OH.photoLink(S.me.photo_path).catch(() => null);
    photo.replaceChildren(url ? h('img', { class: 'av big', src: url, alt: 'Your photo' }) : h('span', { class: 'av big', style: 'background:var(--p)' }, initials(S.me.display_name)));
  };
  drawPhoto();
  const savePick = input => () => busy(null, async () => {
    const f = input.files[0]; input.value = ''; if (!f) return;
    S.me.photo_path = await OH.setMyPhoto(f); toast('Photo saved'); drawPhoto();
  });
  const pick = h('input', { type: 'file', accept: 'image/*', hidden: true });
  const selfie = h('input', { type: 'file', accept: 'image/*', capture: 'user', hidden: true });
  pick.onchange = savePick(pick); selfie.onchange = savePick(selfie);
  const alertBox = h('div', { class: 'card' });
  const drawAlerts = async () => {
    const on = await OH.alertsOn().catch(() => false);
    const btn = h('button', { class: 'btn wide' + (on ? ' ghost' : ''), onclick: () => busy(btn, async () => {
      if (on) { await OH.turnOffAlerts(); toast('Alerts off on this phone'); }
      else { await OH.turnOnAlerts(); toast('Alerts on. You will see "New message from ' + S.house.name + '".'); }
      drawAlerts();
    }) }, on ? 'Turn off alerts on this phone' : 'Turn on alerts');
    put(alertBox, [h('strong', {}, 'Phone alerts ' + (on ? 'are on' : 'are off')),
      h('p', { class: 'note' }, 'The alert says only "New message from ' + S.house.name + '". The message itself never shows on your lock screen. Free: no SMS.'),
      (/iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone) ? h('p', { class: 'note' }, 'On iPhone: tap Share, then Add to Home Screen, open One House from there, then turn alerts on.') : null,
      btn], true);
  };
  drawAlerts();
  const langCard = h('div', { class: 'card' }, h('h3', {}, '🌐 Language'), h('div', { class: 'acts seg' },
    h('button', { class: 'btn' + (LANG === 'en' ? '' : ' ghost'), 'aria-pressed': String(LANG === 'en'), onclick: () => LANG !== 'en' && setLang('en') }, raw('English')),
    h('button', { class: 'btn' + (LANG === 'ha' ? '' : ' ghost'), 'aria-pressed': String(LANG === 'ha'), onclick: () => LANG !== 'ha' && setLang('ha') }, raw('Hausa'))));
  return frame('Settings', S.me.display_name, [langCard,
    h('div', { class: 'card center-row' }, photo, h('div', {}, h('div', { class: 'n' }, S.me.display_name), h('div', { class: 'l' }, ROLE[S.me.role] + (S.me.title ? ' · ' + S.me.title : '')))),
    h('div', { class: 'acts' }, h('button', { class: 'btn ghost', onclick: () => { awayOnPurpose(); selfie.click(); } }, '📷 Take selfie'),
      h('button', { class: 'btn ghost', onclick: () => { awayOnPurpose(); pick.click(); } }, S.me.photo_path ? 'Change from gallery' : 'Choose from gallery'), selfie, pick),
    h('p', { class: 'note' }, PHOTO_RULE),
    h('button', { class: 'link danger', onclick: async () => { if (!await ask('Sign out of One House on this phone? Alerts stop on this phone. The app lock is switched off too.', 'Sign out')) return; await signOutHere(); } }, 'Sign out of One House'),
    isAdmin() ? h('button', { class: 'btn ghost wide', onclick: () => go('joining') }, (!S.cardMaster ? '🔗 Personal invite links' : CARDS_ONLY ? '🎫 Join cards' : '🎫 Join cards and links')) : null,
    alertBox,
    installButton(),
    ringSetting(),
    S.cardMaster ? ptaAddonCard() : null,
    S.cardMaster ? peoplePerCardCard() : null,
    lockBoxSettings(),
    backupBox(),
    schoolAppButton(true),
    kids.length ? h('h3', {}, 'My children') : null,
    kids.map(k => h('div', { class: 'row' }, h('span', { class: 'grow' }, h('span', { class: 'n' }, k.full_name), h('span', { class: 'l' }, k.class_name)),
      k.class_chat && S.chats.some(c => c.id === k.class_chat) ? h('button', { class: 'link', onclick: () => openChat(S.chats.find(c => c.id === k.class_chat)) }, 'Class chat') : null)),
    S.houses.length > 1 ? h('button', { class: 'btn ghost wide', onclick: () => { localStorage.removeItem('onehouse-house'); chooseHouse(); } }, 'Switch house') : null,
    h('p', { class: 'note' }, 'One House keeps your name and Gmail only, never your phone number. Results, attendance and fees stay in the school app.'),
    h('div', { class: 'about' }, h('img', { src: 'img/ais-logo-264.webp', alt: 'AHLIY IMAM Software Solutions logo', width: '64', height: '66' }),
      h('div', {}, h('div', { class: 'n' }, 'About One House'), h('div', { class: 'l' }, 'Powered by AHLIY IMAM Software Solutions (A.I. Software Solutions)'))),
    h('button', { class: 'btn ghost wide danger', onclick: async () => { if (!await ask('Sign out of One House on this phone? Alerts stop on this phone. The app lock is switched off too.', 'Sign out')) return; await signOutHere(); } }, 'Sign out')]);
}


// ---------- Calls: voice and video, one to one (engine in onehouse-core.js, part 4c) ----------
// Names on the call screen come from this phone's own member list, never from the ring note.
// Call sounds (20 Dec 2026, Imam). Phones keep web sound locked until the person taps the page, which is why a
// ring sometimes made no sound. So one sound player is unlocked by the first tap and kept for every ring.
let AC = null;
function soundReady() {
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch {}
  return AC;
}
addEventListener('pointerdown', soundReady, true);
const ringOn = () => localStorage.getItem('oh-ring') !== 'off';   // Settings: ringtone for calls, on unless turned off
function tones(freqs, parts, gain) {                                // parts: [[start, length], ...] in seconds
  const ctx = soundReady(); if (!ctx) return;
  for (const [at, len] of parts) for (const f of freqs) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = f; g.gain.value = gain; o.connect(g); g.connect(ctx.destination);
    o.start(ctx.currentTime + at); o.stop(ctx.currentTime + at + len);
  }
}
function ringtone() {                                               // incoming call: a phone-style double ring and a buzz
  const ring = () => {
    if (ringOn()) try { tones([440, 480], [[0, 0.4], [0.6, 0.4]], 0.12); } catch {}
    try { navigator.vibrate?.([400, 200, 400]); } catch {}
  };
  ring(); const timer = setInterval(ring, 3000);
  return () => { clearInterval(timer); try { navigator.vibrate?.(0); } catch {} };
}
function ringback() {                                               // my outgoing call is ringing at the other end
  const ring = () => { try { tones([440, 480], [[0, 1.2]], 0.05); } catch {} };
  ring(); const timer = setInterval(ring, 4000);
  return () => clearInterval(timer);
}
function callScreen(name, video, incoming) {                   // the full-screen call view; returns its parts
  const remote = h('video', { class: 'cv-remote', autoplay: true, playsinline: true });
  remote.muted = true;                                         // the sound plays through the audio element below
  const sound = h('audio', { autoplay: true });
  const local = h('video', { class: 'cv-local', autoplay: true, playsinline: true });
  local.muted = true;
  const status = h('div', { class: 'cv-status', 'aria-live': 'polite' }, 'Calling…');
  const acts = h('div', { class: 'cv-acts' });
  const box = h('div', { class: 'callscr' + (video ? ' video' : ''), role: 'dialog', 'aria-modal': 'true', 'aria-label': (video ? 'Video call with ' : 'Voice call with ') + name },
    remote, sound, video ? local : null,
    h('div', { class: 'cv-top' }, h('div', { class: 'cv-dir' }, (incoming ? '↙ Incoming ' : '↗ Outgoing ') + (video ? 'video call' : 'voice call')),
      avatar(personNamed(name), name, { big: true }), h('div', { class: 'cv-name' }, name), status),
    acts);
  document.body.append(box);
  return { box, remote, sound, local, status, acts };
}
// Earpiece or loudspeaker (20 Dec 2026, Imam). A web app can only ask the phone's browser:
// - Phones whose browser lists an earpiece and a speaker as sound outputs: we switch with setSinkId.
// - iPhone (Safari 16.4 and later): the Audio Session setting, 'play-and-record' is the call mode (earpiece).
// Anything else (most Android Chrome today) gives no way to pick, so the call stays on the phone's own choice.
async function routeAudio(el, loud) {
  try {
    if (el.setSinkId && navigator.mediaDevices?.enumerateDevices) {
      const outs = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audiooutput');
      const ear = outs.find(d => /earpiece|receiver|handset|phone/i.test(d.label)), spk = outs.find(d => /speaker/i.test(d.label));
      const pick = loud ? spk : ear;
      if (ear && spk && pick) { await el.setSinkId(pick.deviceId); return true; }
    }
  } catch { /* fall through */ }
  if (navigator.audioSession && onIphone()) {
    try { navigator.audioSession.type = loud ? 'auto' : 'play-and-record'; return true; } catch { /* not allowed */ }
  }
  return false;
}
function runCall(c, other, video, stream, incoming, callId) {
  const name = chatName(c);
  const v = callScreen(name, video, incoming);
  let stopBack = null;                                            // ringback while the other phone rings
  if (video) v.local.srcObject = stream;
  let started = 0, clock = null, muted = false, camOff = false;
  const muteBtn = h('button', { class: 'cv-btn', 'aria-label': 'Mute', onclick: () => { muted = !muted; S.call?.mute(muted); muteBtn.classList.toggle('on', muted); muteBtn.textContent = muted ? '🔇' : '🎙️'; } }, '🎙️');
  const camBtn = video ? h('button', { class: 'cv-btn', 'aria-label': 'Camera on or off', onclick: () => { camOff = !camOff; S.call?.camera(camOff); camBtn.classList.toggle('on', camOff); v.local.classList.toggle('off', camOff); } }, '📷') : null;
  const endBtn = h('button', { class: 'cv-btn end', 'aria-label': 'Hang up', onclick: () => S.call?.hangUp() }, '✕');
  // Speaker button: voice calls start on the earpiece, video calls on the loudspeaker, where the phone allows it.
  let loud = !!video;
  const drawSpk = () => { spkBtn.textContent = loud ? '🔊' : '🔈'; spkBtn.classList.toggle('on', loud); spkBtn.setAttribute('aria-label', loud ? 'Speaker is on. Tap for earpiece' : 'Earpiece. Tap for speaker'); };
  const setRoute = async (wantLoud, tapped) => {
    if (await routeAudio(v.sound, wantLoud)) { loud = wantLoud; drawSpk(); if (tapped) toast(loud ? 'Speaker on' : 'Earpiece on', false, { ms: 2000, top: true }); }
    else if (tapped) toast('This phone keeps calls on the speaker. Use earphones for a private call.', false, { ms: 3000, top: true });
  };
  const spkBtn = h('button', { class: 'cv-btn', onclick: () => setRoute(!loud, true) });
  drawSpk();
  put(v.acts, [spkBtn, muteBtn, camBtn, endBtn]);
  let logId = incoming ? callId : null, logStart = Promise.resolve();
  S.call = OH.startCall({
    conv: c.id, me: S.me.user_id, other, video, stream, incoming, callId,
    onState: t => {
      if (t !== 'connected') {
        v.status.textContent = t;
        if (t === 'Ringing…' && !incoming && !stopBack) stopBack = ringback();
        return;
      }
      stopBack?.(); stopBack = null;
      v.box.classList.add('live'); started = Date.now();
      if (logId) logStart.then(() => OH.logCallEvent(logId, 'answered'));
      const tick = () => { const s = Math.floor((Date.now() - started) / 1000); v.status.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
      tick(); clock = setInterval(tick, 1000);
    },
    onRemote: rs => {
      v.sound.srcObject = rs; v.sound.play().catch(() => {});
      setRoute(loud, false);                                      // earpiece for voice calls where the phone allows it
      if (video) { v.remote.srcObject = rs; v.remote.play().catch(() => {}); }
    },
    onEnd: async text => {
      clearInterval(clock); S.call = null; stopBack?.(); stopBack = null;
      if (logId) {                                               // call history (Calls tab)
        const ev = started ? null : /^Declined/.test(text) ? 'declined' : /^Busy/.test(text) ? 'busy' : /could not|dropped/i.test(text) ? 'failed' : 'missed';
        (async () => { await logStart; if (ev) await OH.logCallEvent(logId, ev); await OH.logCallEvent(logId, 'ended'); if (S.tab === 'calls' && !S.chat) go('calls'); })();
      }
      v.status.textContent = text; v.acts.replaceChildren();
      setTimeout(() => v.box.remove(), started ? 1200 : 2200);
      if (!started && text !== 'Call ended') toast(text, true);
    }
  });
  if (S.call?.callId) doneCalls.add(S.call.callId);
  if (!incoming && S.call?.callId) { logId = S.call.callId; logStart = OH.logCallStart(logId, c.id, video); }
}
async function placeCall(c, other, video) {
  if (S.call || S.incoming) return toast('Finish the call you are on first.', true);
  let stream;
  try { stream = await OH.getCallMedia(video); } catch (e) { return toast(e.message, true); }
  runCall(c, other, video, stream, false);
}
async function incomingCall(p) {
  let c = S.chats.find(x => x.id === p.conv && x.kind === 'direct');
  if (!c && S.house) { await refreshChats().catch(() => {}); c = S.chats.find(x => x.id === p.conv && x.kind === 'direct'); }
  if (!c) return;                                              // not one of my private chats in this house: ignore
  if (S.incoming?.call_id === p.call_id) return;              // the same call ringing again
  if (S.call?.callId === p.call_id || doneCalls.has(p.call_id)) return;   // a late copy of a ring I answered or that ended
  if (S.call || S.incoming) { OH.declineCall(p.conv, p.call_id, true); return; }
  const name = chatName(c), video = !!p.video;
  const stopRing = ringtone();
  const close = () => { stopRing(); box.remove(); clearTimeout(timeout); S.incoming = null; doneCalls.add(p.call_id); };
  const answer = h('button', { class: 'btn', onclick: async () => {
    close();
    let stream;
    try { stream = await OH.getCallMedia(video); } catch (e) { OH.declineCall(p.conv, p.call_id); return toast(e.message, true); }
    const other = c.kind === 'direct' ? (await OH.chatMembers(c.id).catch(() => [])).find(u => u !== S.me.user_id) : null;
    runCall(c, other, video, stream, true, p.call_id);
  } }, video ? 'Answer video' : 'Answer');
  const decline = h('button', { class: 'btn danger', onclick: () => { close(); OH.declineCall(p.conv, p.call_id); OH.logCallEvent(p.call_id, 'declined'); } }, 'Decline');
  const box = h('div', { class: 'callscr ringing', role: 'alertdialog', 'aria-label': 'Incoming call from ' + name },
    h('div', { class: 'cv-top' }, avatar(personNamed(name), name, { big: true }), h('div', { class: 'cv-name' }, name),
      h('div', { class: 'cv-dir' }, '↙ Incoming ' + (video ? 'video call' : 'voice call')),
      h('div', { class: 'cv-status' }, 'Ringing…')),
    h('div', { class: 'cv-acts' }, decline, answer));
  document.body.append(box);
  const timeout = setTimeout(() => { close(); toast('Missed call from ' + name); }, 45000);
  S.incoming = { call_id: p.call_id, close, name };
}
const doneCalls = new Set();                                   // calls already answered, declined or cancelled on this phone
function callCancelled(callId) {
  doneCalls.add(callId);
  if (S.incoming?.call_id !== callId) return;
  const name = S.incoming.name; S.incoming.close(); toast('Missed call from ' + name);
}


// ---------- My backup (Me tab): my own chats and files, to my own Google Drive or this phone ----------
function backupBox() {
  const step = h('p', { class: 'note', 'aria-live': 'polite' });
  const nameOf = id => id === S.me.user_id ? S.me.display_name : (S.members.get(id)?.display_name || 'Former member');
  const make = () => OH.buildBackup(S.house.name, S.chats.map(c => ({ id: c.id, name: chatName(c), kind: c.kind })), nameOf, t => { step.textContent = t; });
  const done = r => { step.textContent = `Backup made${r.skipped ? `. ${r.skipped} file(s) were too big or could not be read and were left out` : ''}.`; };
  const toDrive = h('button', { class: 'btn wide', onclick: () => busy(toDrive, async () => {
    const token = await OH.driveAccess();                      // first, while the tap still counts
    const r = await make();
    step.textContent = 'Sending to your Google Drive…';
    await OH.saveToDrive(token, r.blob, r.name);
    done(r); toast('Backed up to your Google Drive, folder "One House backups"');
  }) }, 'Back up to my Google Drive');
  const toPhone = h('button', { class: 'btn ghost wide', onclick: () => busy(toPhone, async () => {
    const r = await make();
    const how = await OH.saveToPhone(r.blob, r.name);
    if (how === 'cancelled') { step.textContent = 'Not saved.'; return; }
    done(r); toast(how === 'shared' ? 'Backup handed to your phone' : 'Backup downloaded');
  }) }, 'Save a copy to this phone');
  return h('div', { class: 'card' }, h('h3', {}, 'Back up my chats'),
    h('p', { class: 'note' }, 'Your chats are already kept safe by the school. This makes your own copy of the chats and files you can see here in ' + S.house.name + '.'),
    OH.driveBackupReady() ? toDrive : null, toPhone, step);
}

boot();

// ---------- Videos: a TikTok-style feed of the school's YouTube videos (18 Dec 2026, Imam) ----------
// Swipe up for the next one. Only links live in One House; the videos stay on YouTube, so it costs nothing.
// Parents see the levels of their own children's classes; staff see every level. New videos from the
// school's channels wait for an admin's tick ("Waiting") before anyone else sees them.
ICONS.pin = 'M16 9V4h1c.55 0 1-.45 1-1s-.45-1-1-1H7c-.55 0-1 .45-1 1s.45 1 1 1h1v5c0 1.66-1.34 3-3 3v2h5.97v7l1 1 1-1v-7H19v-2c-1.66 0-3-1.34-3-3z';
ICONS.heart = 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';
ICONS.eye = 'M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z';
ICONS.share = 'M14 9V5l7 7-7 7v-4.1c-5 0-8.5 1.6-11 5.1 1-5 4-10 11-11z';
ICONS.plus = 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z';
ICONS.hide = 'M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46C3.08 8.3 1.78 10.02 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2z';
const levelText = levels => (levels || []).map(l => OH.VIDEO_LEVELS[l] || l).join(', ');
const vcount = n => n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace('.0', '') + 'K' : String(n || 0);
const V = { active: null, sound: false, viewTimer: 0, io: null, cat: 'All' };
function stopVideos() {                                          // leaving Videos: stop whatever is playing
  clearTimeout(V.viewTimer); V.io?.disconnect(); V.io = null; V.active = null;
  root()?.classList.remove('vmode');
}

async function tabVideos() {
  const [list, waiting] = await Promise.all([OH.videoFeed(S.house.id), isAdmin() ? OH.videoWaiting(S.house.id).catch(() => 0) : 0]);
  S.videoWaiting = waiting; S.videoNew = 0;
  try { localStorage.setItem('oh-videos-seen-' + S.house.id, new Date().toISOString()); } catch {}   // the Videos number counts only newer ones
  const out = frame(S.house.name, null, videoFeedView(list, waiting));
  root()?.classList.add('vmode');
  return out;
}
function videoFeedView(list, waiting) {
  const cats = ['All', ...OH.VIDEO_CATS.filter(c => list.some(v => v.category === c))];
  if (!cats.includes(V.cat)) V.cat = 'All';
  const feed = h('div', { class: 'vfeed', 'aria-label': 'Videos. Swipe up for the next one.' });
  const chips = h('div', { class: 'vchips', role: 'group', 'aria-label': 'Subjects' },
    isAdmin() && waiting ? h('button', { class: 'vwait', onclick: () => go('videoqueue') }, 'Waiting for your tick · ' + waiting) : null,
    cats.map(c => h('button', { 'aria-pressed': String(c === V.cat), onclick: e => {
      V.cat = c; chips.querySelectorAll('[aria-pressed]').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); fill();
    } }, c)));
  const fill = () => {
    V.io?.disconnect(); V.active = null; clearTimeout(V.viewTimer);
    const shown = list.filter(v => V.cat === 'All' || v.category === V.cat);
    feed.replaceChildren(); feed.scrollTop = 0;
    if (!shown.length) {
      feed.append(h('div', { class: 'vempty' },
        h('p', { class: 'vbig' }, 'No videos here yet'),
        h('p', {}, isAdmin() ? (waiting ? waiting + ' videos from your chosen channels are waiting for your tick.' : 'Add a YouTube link, or add channels in the menu under Video channels.')
          : 'Your school adds lessons, Qur\'an recitations and parenting tips here.'),
        isAdmin() && waiting ? h('button', { class: 'btn', onclick: () => go('videoqueue') }, 'See videos waiting') : null,
        isStaff() ? h('button', { class: 'btn ghost', onclick: () => addVideoSheet() }, 'Add a YouTube link') : null));
      return;
    }
    V.io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting && e.intersectionRatio > 0.6) activateSlide(e.target); }, { root: feed, threshold: [0.6] });
    shown.forEach(v => { const s = videoSlide(v); feed.append(s); V.io.observe(s); });
  };
  fill();
  return [h('div', { class: 'vwrap' }, feed, chips)];
}
const isStaff = () => S.me && S.me.role !== 'parent';
function videoSlide(v) {
  const stage = h('div', { class: 'vstage' });
  const s = h('section', { class: 'vslide' + (v.is_short ? ' short' : ''), 'data-id': v.id },
    h('div', { class: 'vbg', style: 'background-image:url(' + OH.videoThumb(v.youtube_id) + ')' }), stage);
  s._v = v; s._stage = stage;
  posterOn(s);
  const like = h('button', { class: v.liked ? 'on' : '', 'aria-pressed': String(!!v.liked), 'aria-label': 'Like' }, h('span', { class: 'rb' }, icon('heart')), h('span', { class: 'n' }, vcount(v.likes)));
  like.addEventListener('click', async () => {
    const on = !v.liked; v.liked = on; v.likes += on ? 1 : -1;
    like.classList.toggle('on', on); like.setAttribute('aria-pressed', String(on)); like.querySelector('.n').textContent = vcount(v.likes);
    try { v.likes = await OH.videoLike(v.id, on); like.querySelector('.n').textContent = vcount(v.likes); } catch (e) { toast(e.message, true); }
  });
  s.append(h('div', { class: 'vrail' },
    like,
    h('span', { class: 'vstat', 'aria-label': v.views + ' views' }, h('span', { class: 'rb' }, icon('eye')), h('span', { class: 'n vviews' }, vcount(v.views))),
    h('button', { 'aria-label': 'Share to a chat', onclick: () => shareVideo(v) }, h('span', { class: 'rb' }, icon('share')), h('span', { class: 'n' }, 'Share')),
    isStaff() ? h('button', { class: 'vadd', 'aria-label': 'Add a video', onclick: () => addVideoSheet() }, h('span', { class: 'rb' }, icon('plus')), h('span', { class: 'n' }, 'Add')) : null,
    isAdmin() ? h('button', { 'aria-label': 'Hide this video', onclick: async () => {
      if (!await ask('Hide "' + v.title + '" from Videos? It stays on YouTube.', 'Hide', true)) return;
      await busy(null, async () => { await OH.videoDecide(v.id, false); toast('Hidden'); go('videos'); });
    } }, h('span', { class: 'rb' }, icon('hide')), h('span', { class: 'n' }, 'Hide')) : null),
    h('div', { class: 'vinfo' },
      h('span', { class: 'vcat' }, v.category), v.is_test ? h('span', { class: 'vtest' }, 'TEST') : null,
      h('p', { class: 'vtt' }, v.title),
      h('p', { class: 'vby' }, (v.channel_name || 'YouTube') + ' · ' + levelText(v.levels))));
  return s;
}
function posterOn(s) {
  const v = s._v;
  s._stage.replaceChildren(h('img', { src: OH.videoThumb(v.youtube_id), alt: '', loading: 'lazy' }),
    h('button', { class: 'vposter', 'aria-label': 'Play ' + v.title, onclick: () => { V.sound = true; playSlide(s); } }, icon('play')));
}
function activateSlide(s) {
  if (V.active === s) return;
  if (V.active) posterOn(V.active);
  V.active = s; clearTimeout(V.viewTimer);
  if (V.sound) playSlide(s);
}
function playSlide(s) {
  if (V.active && V.active !== s) posterOn(V.active);
  V.active = s;
  const v = s._v;
  if (s._stage.querySelector('iframe')) return;
  s._stage.replaceChildren(h('iframe', { src: OH.videoEmbed(v.youtube_id, true), title: v.title, allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowfullscreen: true, referrerpolicy: 'strict-origin-when-cross-origin' }));
  clearTimeout(V.viewTimer);
  V.viewTimer = setTimeout(async () => {                         // one view per person, after 3 seconds of watching
    try { const n = await OH.videoView(v.id); if (n) { v.views = n; const el = s.querySelector('.vviews'); if (el) el.textContent = vcount(n); } } catch {}
  }, 3000);
}
function videoPlayer(v) {                                        // one video full screen (from a chat or the waiting list)
  const close = () => { cover.remove(); document.removeEventListener('keydown', key); };
  const key = e => { if (e.key === 'Escape') close(); };
  const cover = h('div', { class: 'vplayer', role: 'dialog', 'aria-label': v.title },
    h('button', { class: 'back', 'aria-label': 'Close', onclick: close }, icon('back')),
    h('div', { class: 'vpframe' + (v.is_short ? ' short' : '') }, h('iframe', { src: OH.videoEmbed(v.youtube_id, true), title: v.title, allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowfullscreen: true, referrerpolicy: 'strict-origin-when-cross-origin' })),
    h('p', { class: 'vptitle' }, v.title));
  document.addEventListener('keydown', key); document.body.append(cover);
}
function sheet(title, ...body) {                                 // a panel that slides up from the bottom
  const close = () => cover.remove();
  const cover = h('div', { class: 'vsheet-cover', onclick: e => { if (e.target === cover) close(); } },
    h('div', { class: 'vsheet', role: 'dialog', 'aria-label': title }, h('div', { class: 'grab' }), h('h2', {}, title), ...body));
  document.body.append(cover);
  return close;
}
function shareVideo(v) {
  const chats = S.chats.filter(c => c.kind !== 'announcement' || isAdmin());
  const close = sheet('Share to a chat',
    chats.length ? null : h('p', { class: 'note' }, 'You have no chats to share to yet.'),
    chats.map(c => h('button', { class: 'vrow', onclick: e => busy(e.currentTarget, async () => {
      await OH.sendMessage(S.house.id, c.id, OH.videoShareText(v));
      close(); toast('Sent to ' + chatName(c));
    }) }, c.everyone ? ptaPic() : h('span', { class: 'av', style: 'background:var(--p)' }, c.kind === 'direct' ? initials(chatName(c)) : c.kind === 'announcement' ? '📢' : '👥'), h('span', {}, chatName(c)))));
}
function levelPicker(pre = ['all']) {
  return h('div', { class: 'vlevels' }, Object.entries(OH.VIDEO_LEVELS).map(([k, t]) =>
    h('label', { class: 'tickrow' }, h('input', { type: 'checkbox', value: k, checked: pre.includes(k) }), ' ' + t)));
}
const pickedLevels = box => [...box.querySelectorAll('input:checked')].map(i => i.value);
function addVideoSheet() {
  const link = h('input', { type: 'url', inputmode: 'url', placeholder: 'Paste a YouTube link', 'aria-label': 'YouTube link', autocomplete: 'off' });
  const title = h('input', { maxlength: '200', placeholder: 'Title people will see', 'aria-label': 'Title' });
  const cat = h('select', { 'aria-label': 'Subject' }, OH.VIDEO_CATS.map(c => h('option', { value: c }, c)));
  const levels = levelPicker(['all']);
  const prev = h('div', { class: 'vprev' });
  const save = h('button', { class: 'btn', disabled: true }, isAdmin() ? 'Add to Videos' : 'Send for the admin\'s tick');
  let found = null, asked = '';
  const ready = () => { save.disabled = !found || !title.value.trim() || !pickedLevels(levels).length; };
  const check = async () => {
    found = OH.youtubeVideo(link.value); prev.replaceChildren(); ready();
    if (!found) { if (link.value.trim()) prev.append(h('p', { class: 'note' }, 'That is not a YouTube video link yet.')); return; }
    prev.append(h('img', { src: OH.videoThumb(found.id), alt: '' }), h('p', { class: 'note' }, found.short ? 'YouTube Short: fills the screen.' : 'YouTube video'));
    if (title.value.trim() || asked === found.id) return;
    asked = found.id; title.placeholder = 'Getting the title from YouTube…';
    try {
      const r = await OH.youtubeLookup(S.house.id, 'video', found.id);
      if (r.status === 'ok' && !title.value.trim()) title.value = r.title || '';
      else if (r.status === 'fail' && (r.code === 401 || r.code === 403)) prev.append(h('p', { class: 'note bad' }, 'The owner of this video does not allow it to play inside other apps. Choose another one.'));
    } catch {}
    title.placeholder = 'Title people will see'; ready();
  };
  link.addEventListener('input', check); title.addEventListener('input', ready); levels.addEventListener('change', ready);
  const close = sheet('Add a video',
    h('label', { class: 'lbl' }, 'YouTube link'), link, prev,
    h('label', { class: 'lbl' }, 'Title'), title,
    h('label', { class: 'lbl' }, 'Subject'), cat,
    h('label', { class: 'lbl' }, 'Who sees it'), levels,
    h('p', { class: 'note' }, 'Only the link is saved in One House. The video stays on YouTube, so it costs the school nothing.' + (isAdmin() ? '' : ' A school admin ticks it before parents see it.')),
    save);
  save.addEventListener('click', () => busy(save, async () => {
    const st = await OH.videoAdd(S.house.id, found.id, found.short, title.value.trim(), cat.value, pickedLevels(levels));
    close(); toast(st === 'approved' ? 'Added to Videos' : 'Sent. An admin ticks it before parents see it.'); go('videos');
  }));
  link.focus();
}

// Admins: videos from the chosen channels wait here for a tick
async function tabVideoQueue() {
  if (!isAdmin()) throw new Error('Only school admins can see this.');
  const list = await OH.videoQueue(S.house.id);
  const channels = [...new Set(list.map(v => v.channel_name || 'Added by the school'))].sort();
  const pick = h('select', { 'aria-label': 'Show videos from' }, h('option', { value: '' }, 'All channels (' + list.length + ')'),
    channels.map(c => h('option', { value: c }, c + ' (' + list.filter(v => (v.channel_name || 'Added by the school') === c).length + ')')));
  const box = h('div', { class: 'vqueue' });
  const draw = () => box.replaceChildren(...list.filter(v => !pick.value || (v.channel_name || 'Added by the school') === pick.value).map(qRow));
  const qRow = v => {
    const row = h('div', { class: 'vq' },
      h('button', { class: 'vqthumb', 'aria-label': 'Watch ' + v.title, onclick: () => videoPlayer(v) }, h('img', { src: OH.videoThumb(v.youtube_id), alt: '', loading: 'lazy' }), icon('play')),
      h('div', { class: 'vqmain' },
        h('p', { class: 'vqt' }, v.title),
        h('p', { class: 'vqs' }, (v.channel_name || 'Added by the school') + (v.added_by_name ? ' · from ' + v.added_by_name : '') + ' · ' + v.category + ' · ' + levelText(v.levels)),
        h('div', { class: 'vqb' },
          h('button', { class: 'btn sm', onclick: e => busy(e.currentTarget, async () => { await OH.videoDecide(v.id, true); gone(); toast('Parents can see it now'); }) }, 'Allow'),
          h('button', { class: 'btn ghost sm', onclick: e => busy(e.currentTarget, async () => { await OH.videoDecide(v.id, false); gone(); }) }, 'Hide'))));
    const gone = () => { list.splice(list.indexOf(v), 1); row.remove(); const t = $('.ab .s'); if (t) t.textContent = list.length + ' waiting'; };
    return row;
  };
  pick.addEventListener('change', draw); draw();
  const check = h('button', { class: 'btn ghost', onclick: e => busy(e.currentTarget, async () => {
    await OH.videoCheckNow(S.house.id); await new Promise(r => setTimeout(r, 5000)); const n = await OH.videoCheckNow(S.house.id);
    toast(n ? n + ' new videos found' : 'No new videos yet'); go('videoqueue');
  }) }, 'Check the channels now');
  return frame('Videos waiting', list.length + ' waiting', [
    h('p', { class: 'note', style: 'padding:4px 8px' }, 'New videos from your chosen YouTube channels wait here. Tap a picture to watch it, then Allow or Hide. Parents only see the videos you allow, and only for their children\'s levels. One House checks the channels every 3 hours by itself.'),
    h('div', { class: 'vqtop' }, pick, check),
    list.length ? box : h('p', { class: 'note', style: 'padding:16px' }, 'Nothing is waiting. New videos appear here when your channels post them.')], () => go('videos'));
}

// Admins: the YouTube channels the school trusts, each with a subject and the levels that see it
async function tabVideoChannels() {
  if (!isAdmin()) throw new Error('Only school admins can manage video channels.');
  const list = await OH.videoChannels(S.house.id);
  const rows = list.map(c => h('div', { class: 'row' },
    h('span', { class: 'av', style: 'background:var(--p)' }, '▶'),
    h('span', { class: 'grow' }, h('span', { class: 'n' }, c.name),
      h('span', { class: 'l' }, c.category + ' · ' + levelText(c.levels) + ' · ' + c.approved + ' allowed, ' + c.waiting + ' waiting')),
    h('button', { class: 'btn ghost sm', onclick: async () => {
      if (!await ask('Remove ' + c.name + '? Its waiting videos go. Videos you already allowed stay until you hide them.', 'Remove', true)) return;
      await busy(null, async () => { await OH.videoChannelDrop(c.id); toast('Removed'); go('videochannels'); });
    } }, 'Remove')));
  return frame('Video channels', S.house.name, [
    h('p', { class: 'note', style: 'padding:4px 8px' }, 'One House reads each channel\'s free public list of new videos every 3 hours. New videos wait for your tick under Videos. Only the links are saved, so it costs nothing.'),
    h('div', { style: 'padding:6px 8px' }, h('button', { class: 'btn', onclick: addChannelSheet }, 'Add a channel')),
    ...rows, list.length ? null : h('p', { class: 'note', style: 'padding:16px' }, 'No channels yet.')], () => go('videos'));
}
function addChannelSheet() {
  const link = h('input', { type: 'url', placeholder: 'youtube.com/@channelname', 'aria-label': 'Channel link', autocomplete: 'off' });
  const cat = h('select', { 'aria-label': 'Subject' }, OH.VIDEO_CATS.filter(c => c !== 'School events').map(c => h('option', { value: c }, c)));
  const levels = levelPicker([]);
  const save = h('button', { class: 'btn' }, 'Add channel');
  const close = sheet('Add a YouTube channel',
    h('label', { class: 'lbl' }, 'Channel link'), link,
    h('label', { class: 'lbl' }, 'Subject'), cat,
    h('label', { class: 'lbl' }, 'Who sees its videos'), levels,
    h('p', { class: 'note' }, 'Choose channels you trust. Their new videos still wait for your tick.'), save);
  save.addEventListener('click', () => busy(save, async () => {
    const ch = OH.youtubeChannel(link.value);
    if (!ch) throw new Error('Paste a channel link like youtube.com/@channelname');
    if (!pickedLevels(levels).length) throw new Error('Tick at least one level');
    const r = await OH.youtubeLookup(S.house.id, 'channel', ch);
    if (r.status !== 'ok' || !r.channel_id) throw new Error('YouTube did not answer for that channel. Check the link and try again.');
    await OH.videoChannelAdd(S.house.id, r.channel_id, r.name || ch, cat.value, pickedLevels(levels));
    close(); toast((r.name || 'Channel') + ' added. Its videos appear under Waiting in a minute.'); go('videochannels');
  }));
  link.focus();
}

// ---------- Child profiles (18 Dec 2026, Imam) ----------
// A parent sees the whole profile of their own children, read-only. When something is wrong, a school admin
// opens ONE box; the parent fills it; it saves only after an admin's tick. Health boxes are seen only by the
// child's own parents and school admins (the database checks this, not the app).
async function addChildBanner() {                                // a parent who joined with a card has no child yet
  if (!isParent()) return null;
  const kids = await OH.myChildren().catch(() => null);
  if (!kids || kids.length) return null;
  return h('button', { class: 'banner b-warn tapline', onclick: () => go('children') }, '👪 Add your child: tap and type the last 4 digits of the admission number.');
}
async function alertsOffBanner() {                              // alerts off on this phone: one tap turns them on (22 Dec 2026, Imam)
  if (!('Notification' in window) || !('serviceWorker' in navigator)) return null;
  if (await OH.alertsOn().catch(() => true)) return null;
  const b = h('button', { class: 'banner b-warn bbtn', onclick: () => busy(null, async () => {
    await OH.turnOnAlerts(); toast('Alerts on. You will hear new messages' + (isAdmin() ? ' and approvals' : '') + ' even when One House is closed.'); b.remove();
  }) }, '🔕 Alerts are off on this phone. Tap to turn them on' + (isAdmin() ? ', so you hear new approvals and messages' : ', so you hear new messages') + ' even when One House is closed.');
  return b;
}
async function joinWaitBanner() {                               // admins: people waiting to be approved (22 Dec 2026, Imam)
  if (!isAdmin()) return null;
  const list = await OH.listJoinRequests(S.house.id).catch(() => []);
  const n = list.length; if (!n) return null;
  const t = list.filter(r => r.role === 'teacher').length, p = n - t;
  const who = [t ? t + (t === 1 ? ' teacher' : ' teachers') : '', p ? p + (p === 1 ? ' parent' : ' parents') : ''].filter(Boolean).join(' and ');
  return h('button', { class: 'banner b-warn bbtn', onclick: () => go('members') }, '🔔 ' + who + (n === 1 ? ' is' : ' are') + ' waiting for your approval. Tap to approve.');
}
async function childLinkBanner() {                               // admins: parents waiting for a child tick
  if (!isAdmin()) return null;
  const n = (await OH.childLinkList(S.house.id).catch(() => [])).length;
  return n ? h('button', { class: 'banner b-warn bbtn', onclick: () => go('members') }, (n === 1 ? 'A parent is' : n + ' parents are') + ' waiting for you to confirm their child. Tap to check.') : null;
}
async function profileBanner() {
  if (!isAdmin() && !isParent()) return null;
  const n = await OH.childCounts(S.house.id).catch(() => null);
  if (!n) return null;
  if (isAdmin() && n.waiting) return h('button', { class: 'banner b-warn bbtn', onclick: () => go('children') }, n.waiting === 1 ? 'A parent corrected a pupil\'s details. Tap to tick it.' : n.waiting + ' pupil details from parents are waiting for your tick. Tap to see them.');
  if (n.open_for_me) return h('button', { class: 'banner b-warn bbtn', onclick: () => go('children') }, 'The school asked you to correct your child\'s details. Tap to fill it.');
  return null;
}
// Parents (19 Dec 2026, Imam): add each child by the last 4 digits of the admission number; the school ticks it.
async function parentChildren(list, open) {
  const [full, mine] = await Promise.all([Promise.all(list.map(c => OH.childProfile(c.id).catch(() => null))), OH.childLinkMine(S.house.id).catch(() => [])]);
  const cards = list.map((c, i) => h('button', { class: 'kidcard', onclick: () => open(c) },
    full[i]?.photo ? h('img', { class: 'kidpic', src: full[i].photo, alt: 'Photo of ' + c.full_name }) : h('span', { class: 'kidpic kidini' }, initials(c.full_name)),
    h('span', { class: 'kidname' }, c.full_name), h('span', { class: 'kidclass' }, c.class_name || ''),
    c.open_fields ? h('span', { class: 'tag t-warn' }, 'Please correct') : null));
  const digits = h('input', { class: 'codebox small', inputmode: 'numeric', maxlength: '6', placeholder: '0000', 'aria-label': 'Last 4 digits of the admission number' });
  const picks = h('div', { class: 'picks' });
  const find = h('button', { class: 'btn', onclick: () => busy(find, async () => {
    const d = digits.value.replace(/\D/g, '');
    if (d.length < 3) throw new Error('Type the last 4 digits of the admission number.');
    const r = await OH.childLinkAsk(S.house.id, d);
    if (!r?.ok) { picks.replaceChildren(h('p', { class: 'banner b-bad' }, r?.message || 'Not found.')); return; }
    picks.replaceChildren(h('p', { class: 'note' }, r.picks.length === 1 ? 'Is this your child?' : 'Which one is your child?'),
      ...r.picks.map(k => { const b = h('button', { class: 'row kidpick', onclick: () => busy(b, async () => {   // photo and name, so a parent sees it is their own child (22 Dec 2026)
        const s2 = await OH.childLinkAsk(S.house.id, d, k.id);
        toast(s2?.message || 'Sent'); go('children');
      }) }, /^data:image\/webp;base64,/.test(k.thumb || '') ? h('img', { class: 'av kidav', src: k.thumb, alt: '' }) : h('span', { class: 'av', style: 'background:var(--p)' }, initials(k.full_name || k.label)),
        h('span', { class: 'grow' }, h('span', { class: 'n' }, k.full_name || k.label), h('span', { class: 'l' }, (k.class_name || '') + ' · Tap if this is your child'))); return b; }));
  }) }, 'Find my child');
  digits.addEventListener('keydown', e => { if (e.key === 'Enter') find.click(); });
  const waiting = mine.filter(r => r.status !== 'approved').map(r => h('div', { class: 'row' },
    h('span', { class: 'av', style: 'background:var(--gold);color:#241000' }, r.status === 'pending' ? '⏳' : '✕'),
    h('span', { class: 'grow' }, h('span', { class: 'n' }, r.label), h('span', { class: 'l' }, r.status === 'pending' ? 'Waiting for the school to confirm' : 'The school said this is not your child. Please speak to the school.'))));
  const add = h('div', { class: 'card addkid' }, h('h3', {}, list.length ? 'Add another child' : 'Add your child'),
    h('p', { class: 'note' }, 'Type the last 4 digits of the admission number. The school confirms before you see the child.'),
    h('div', { class: 'addrow' }, digits, find), picks);
  return frame('My children', S.house.name, [
    list.length ? h('p', { class: 'note', style: 'padding:8px 12px 0' }, 'Tap a child to see their details as the school keeps them.') : null,
    list.length ? h('div', { class: 'kidgrid' }, cards) : null, ...waiting, add], () => go('chats'));
}
// Admin: add many pupil photos at once (19 Dec 2026). Pick a class (and boys or girls), then pick the photos;
// each photo goes to the next pupil in that class who has none, in name order.
function bulkPhotos(list) {
  const classes = [...new Set(list.map(c => c.class_name).filter(Boolean))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const cls = h('select', {}, classes.map(c => h('option', { value: c }, c)));
  const sex = h('select', {}, h('option', { value: '' }, 'Boys and girls'), h('option', { value: 'Male' }, 'Boys only'), h('option', { value: 'Female' }, 'Girls only'));
  const info = h('p', { class: 'note' });
  const files = h('input', { type: 'file', accept: 'image/*', multiple: true, hidden: true });
  const count = async () => { const t = await OH.photoTargets(S.house.id, cls.value, sex.value).catch(() => []); info.textContent = t.length + ' pupils in ' + cls.value + (sex.value ? (sex.value === 'Male' ? ' (boys)' : ' (girls)') : '') + ' have no photo yet.'; return t; };
  cls.addEventListener('change', count); sex.addEventListener('change', count); count();
  const go2 = h('button', { class: 'btn wide', onclick: () => { awayOnPurpose(); files.click(); } }, 'Choose photos');
  files.onchange = () => busy(go2, async () => {
    const picked = [...files.files].filter(f => f.type.startsWith('image/')); files.value = '';
    if (!picked.length) return;
    const targets = await count();
    if (!targets.length) throw new Error('Every pupil here already has a photo.');
    const n = Math.min(picked.length, targets.length);
    for (let i = 0; i < n; i++) { info.textContent = 'Saving photo ' + (i + 1) + ' of ' + n + '…'; await OH.setChildPhoto(targets[i].id, picked[i]); }
    toast(n + ' photos added' + (picked.length > n ? '. ' + (picked.length - n) + ' were left over.' : '.'));
    await count();
  });
  show(...frame('Add photos', S.house.name, [
    h('label', { class: 'fl' }, 'Class', cls), h('label', { class: 'fl' }, 'Who', sex), info,
    h('p', { class: 'note' }, 'Each photo goes to the next pupil without a photo, in name order. Photos are made small on this phone first and kept private in One House.'),
    go2, files, h('button', { class: 'btn ghost wide', onclick: () => go('children') }, 'Done')], () => go('children')));
}
async function tabChildren() {
  const list = await OH.childList(S.house.id);
  const admin = isAdmin();
  if (admin) list.sort((a, b) => b.waiting_fields - a.waiting_fields);
  const open = c => { S.childId = c.id; go('child'); };
  const face = c => c.thumb ? h('img', { class: 'av kidav', src: c.thumb, alt: '' }) : h('span', { class: 'av', style: 'background:var(--p)' }, initials(c.full_name));
  if (!admin) return parentChildren(list, open);
  const rows = list.map(c => h('button', { class: 'crow', onclick: () => open(c) },
    face(c),
    h('span', { class: 'cmain' },
      h('span', { class: 'ctop' }, h('span', { class: 'cn' }, c.full_name),
        !admin && c.open_fields ? h('span', { class: 'tag t-warn' }, 'Please correct') : null,
        admin && c.waiting_fields ? h('span', { class: 'tag t-warn' }, c.waiting_fields + ' to tick') : null,
        admin && !c.waiting_fields && c.open_fields ? h('span', { class: 'tag t-off' }, 'Open for parent') : null),
      h('span', { class: 'cbot' }, h('span', { class: 'cp' }, [c.class_name, c.admission_no].filter(Boolean).join(' · '))))));
  return frame(admin ? 'Pupils\' profiles' : 'My children', S.house.name, [
    admin ? h('button', { class: 'btn ghost wide', onclick: () => bulkPhotos(list) }, '📷 Add photos to a class') : null,
    h('p', { class: 'note', style: 'padding:4px 8px' }, admin ? 'Open a pupil to see their details. Tap "Ask parent to correct" beside a box, and the parent fills it in. It saves only after your tick.'
      : 'Your children\'s details as the school keeps them. If something is wrong, ask the school to open that box, then fill it here.'),
    ...rows, list.length ? null : h('p', { class: 'note', style: 'padding:16px' }, admin ? 'No pupils yet.' : 'The school has not linked a child to you yet.')], () => go('chats'));
}
async function tabChild() {
  if (!S.childId) return tabChildren();
  const p = await OH.childProfile(S.childId);
  const admin = p.i_am_admin;
  const req = Object.fromEntries((p.requests || []).map(r => [r.field, r]));
  const show = v => v ? v : h('span', { class: 'pf-empty' }, 'Not filled');
  const shown = (f, v) => f === 'date_of_birth' && v ? new Date(v + 'T12:00').toLocaleDateString([], { day: 'numeric', month: 'long', year: 'numeric' }) : v;
  const reload = msg => { if (msg) toast(msg); go('child'); };
  const row = ([f, label]) => {
    const r = req[f];
    const val = h('div', { class: 'pf-v' }, show(shown(f, p[f])));
    const box = h('div', { class: 'pf' + (r ? ' pf-' + r.status : '') }, h('div', { class: 'pf-l' }, label), val);
    if (r?.status === 'open' && !admin) {                         // the parent fills the opened box
      const choices = OH.CHILD_CHOICES[f];
      const input = choices ? h('select', { 'aria-label': label }, h('option', { value: '' }, '— Choose —'), choices.map(c => h('option', { value: c }, c)))
        : h('input', { type: f === 'date_of_birth' ? 'date' : f.endsWith('gsm') ? 'tel' : 'text', 'aria-label': label, maxlength: '200', max: f === 'date_of_birth' ? new Date().toISOString().slice(0, 10) : null });
      if (p[f]) input.value = p[f];
      box.append(r.note ? h('p', { class: 'pf-note' }, 'School: ' + r.note) : h('p', { class: 'pf-note' }, 'The school asked you to correct this.'), input,
        h('button', { class: 'btn sm', onclick: e => busy(e.currentTarget, async () => { await OH.childFieldSubmit(r.id, input.value); reload('Sent. The school ticks it before it saves.'); }) }, 'Send to school'));
    } else if (r?.status === 'open') {
      box.append(h('p', { class: 'pf-note' }, 'Open for the parent to correct.'),
        h('button', { class: 'btn ghost sm', onclick: e => busy(e.currentTarget, async () => { await OH.childFieldDecide(r.id, false); reload('Closed'); }) }, 'Close it'));
    } else if (r?.status === 'waiting' && !admin) {
      box.append(h('p', { class: 'pf-note' }, 'You sent: ' + shown(f, r.new_value) + '. Waiting for the school\'s tick.'));
    } else if (r?.status === 'waiting') {
      box.append(h('p', { class: 'pf-note' }, (r.submitted_by || 'The parent') + ' sent: ', h('b', {}, shown(f, r.new_value)), r.old_value ? ' (was ' + shown(f, r.old_value) + ')' : ''),
        h('div', { class: 'vqb' },
          h('button', { class: 'btn sm', onclick: e => busy(e.currentTarget, async () => { await OH.childFieldDecide(r.id, true); reload('Saved'); }) }, 'Tick and save'),
          h('button', { class: 'btn ghost sm', onclick: e => busy(e.currentTarget, async () => { await OH.childFieldDecide(r.id, false); reload('Turned back'); }) }, 'Turn back')));
    } else if (admin) {
      box.append(h('button', { class: 'pf-ask', onclick: async () => {
        if (!await ask('Ask ' + (p.parents?.length ? p.parents.join(' and ') : 'the parent') + ' to correct ' + p.full_name + '\'s ' + label.toLowerCase() + '? It saves only after your tick.', 'Ask parent')) return;
        await busy(null, async () => { await OH.childFieldOpen(p.id, f, null); reload('The parent can now correct it'); });
      } }, 'Ask parent to correct'));
    }
    return box;
  };
  const main = OH.CHILD_FIELDS.filter(([f]) => !OH.HEALTH_FIELDS.includes(f)), health = OH.CHILD_FIELDS.filter(([f]) => OH.HEALTH_FIELDS.includes(f));
  return frame(p.full_name, [p.class_name, p.admission_no].filter(Boolean).join(' · '), [
    h('div', { class: 'pf-card' },
      p.photo ? h('img', { class: 'pf-photo', src: p.photo, alt: 'Photo of ' + p.full_name, onclick: () => viewPhoto(p.photo, p.full_name, 'image/webp') })
        : h('div', { class: 'pf-photo pf-ini' }, initials(p.full_name)),
      h('div', { class: 'pf-name' }, p.full_name),
      h('div', { class: 'pf-chips' }, p.class_name ? h('span', {}, p.class_name) : null, p.admission_no ? h('span', {}, p.admission_no) : null),
      p.parents?.length ? h('div', { class: 'pf-sub' }, 'Parent: ' + p.parents.join(', ')) : null),
    h('div', { class: 'pf-sec' }, 'Details'), h('div', { class: 'pf-list' }, main.map(row)),
    h('div', { class: 'pf-sec' }, 'Health'), h('p', { class: 'note', style: 'padding:0 16px 6px' }, 'Only ' + (admin ? 'this child\'s parents' : 'you') + ' and the school admins can see these.'), h('div', { class: 'pf-list' }, health.map(row))], () => go('children'));
}
