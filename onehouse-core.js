// One House · the engine. The screens (app.js) call these functions; this file talks to Supabase.
// AHLIY IMAM SOFTWARE SOLUTIONS (A.I. Software Solutions)
// Your project details live in config.js. Every rule that matters (who may read, post, invite...)
// is enforced by the database (RLS and the checked actions), never only by this file.
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, APP_LINK, VAPID_PUBLIC_KEY, GOOGLE_CLIENT_ID } from './config.js';

export const sb = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);   // keeps people signed in: it renews the session by itself
export const configured = !SUPABASE_URL.includes('YOUR-PROJECT-REF');     // false until config.js is filled in

// Turn a database error into words a parent understands. 42501 = a security rule said no.
function fail(error, fallback) {
  if (!error) return;
  if (error.code === '42501') throw new Error(fallback || 'Not allowed. The school admin can help.');
  throw new Error(error.message || fallback || 'Something went wrong. Try again.');
}

// ---------- 1. Sign in with Google ----------
export async function signIn() {
  const { error } = await sb.auth.signInWithOAuth({
    provider: 'google',
    // 26 Dec 2026 (Imam): always show Google's account chooser, so a second parent on the same phone can pick or add their own Gmail
    options: { redirectTo: location.origin + location.pathname, queryParams: { prompt: 'select_account' } }   // must be in Supabase's Redirect URLs (guide 5.5)
  });
  if (error) throw new Error('Google sign-in could not start: ' + error.message);
}
export async function signOut() {
  try { await turnOffAlerts(); } catch { /* no alerts on this phone */ }   // a shared phone stops alerting this person
  await sb.auth.signOut();
}
export async function currentUser() {                          // null when nobody is signed in on this phone
  const { data } = await sb.auth.getSession();
  return data?.session?.user || null;
}
export function onSignedIn(callback) {                         // runs when Google sends the person back
  sb.auth.onAuthStateChange((event, session) => { if (event === 'SIGNED_IN' && session) callback(session.user); });
}

// ---------- 2. After sign-in: join houses, register this device ----------
export async function afterSignIn() {
  const { data: houseIds, error } = await sb.rpc('accept_invite');
  if (error) throw new Error(error.message);                // e.g. 'One House accepts Google sign-in only.'
  const label = navigator.userAgent.slice(0, 80);            // simple device label for phase 1
  const { data: isNewDevice } = await sb.rpc('register_device', { label });
  const { data: houses } = await sb.from('houses')
    .select('id, name, logo_url, portal_url, official_bank, official_account_no, locked').order('name');
  // Join link: this person opened a school's join link, or already asked to join. They stay signed in
  // to fill the request or wait for it, but they still see NO house and NO chat until an admin approves.
  const code = joinCode();
  const info = code ? await joinInfo(code).catch(() => null) : null;
  if (code && !info) forgetJoinCode();                        // link turned off or made up: drop it
  const requests = await myJoinRequests().catch(() => []);
  const wantsThisHouse = info && !(houses || []).some(x => x.name === info.house_name);
  if (info && !wantsThisHouse) forgetJoinCode();              // already in that house: nothing to ask
  // Printed join card (step 23): opened from the card's QR, so ask for the PIN.
  const dsn = cardDsn();
  if (dsn) return { houses: houses || [], joinedNow: houseIds || [], isNewDevice, cardDsn: dsn };
  // Personal invite code (step 22): show "is this you?" before anything else.
  const pcode = inviteCode();
  if (pcode) {
    const card = await invitePeek(pcode).catch(e => ({ ok: false, message: e.message }));
    if (!card?.ok) forgetInviteCode();
    return { houses: houses || [], joinedNow: houseIds || [], isNewDevice, card: { code: pcode, ...card } };
  }
  if (!houses || houses.length === 0) {
    if (wantsThisHouse || requests.some(r => r.status === 'pending' || r.status === 'rejected'))
      return { houses: [], joinedNow: [], isNewDevice, join: { code: wantsThisHouse ? code : null, info, requests } };
    // Signed in, but no house has added this Gmail yet: they may have a personal code from the school.
    return { houses: [], joinedNow: [], isNewDevice, needCode: true };
  }
  return { houses, joinedNow: houseIds || [], isNewDevice,
           join: wantsThisHouse ? { code, info, requests } : null };
}

// ---------- 2b. Join link: people ASK to join, the owner or an admin approves ----------
// The link only makes a waiting request (name, Gmail, Teacher or Parent). Approve turns it into a normal
// invite, so the person joins through accept_invite() above with every usual check. See SQL step 13.
const JOIN_KEY = 'onehouse-join';
export function rememberJoinCode() {                          // keeps ?join=CODE through the Google sign-in trip
  const c = new URLSearchParams(location.search).get('join');
  if (c && /^[A-Za-z0-9]{8,32}$/.test(c)) { localStorage.setItem(JOIN_KEY, c); history.replaceState(null, '', location.pathname); }
  return joinCode();
}
export const joinCode = () => localStorage.getItem(JOIN_KEY);
export const forgetJoinCode = () => localStorage.removeItem(JOIN_KEY);
export const joinLinkFor = code => APP_LINK + '?join=' + encodeURIComponent(code);
export async function joinInfo(code) {                        // school name and logo only; works before sign-in
  const { data, error } = await sb.rpc('join_info', { c: code }); fail(error); return data?.[0] || null;
}
export async function requestJoin(code, fullName, role, note) {
  const { data, error } = await sb.rpc('request_join', { c: code, p_full_name: fullName, p_role: role, p_note: note || null });
  fail(error); return data;
}
export async function myJoinRequests() {
  const { data, error } = await sb.rpc('my_join_requests'); fail(error); return data || [];
}
export async function joinLinkCode(houseId, role = 'parent') { // admins only (the code is hidden from members)
  const { data, error } = await sb.from('house_join_links').select('code').eq('house_id', houseId).eq('role', role).maybeSingle();
  fail(error); return data?.code || null;
}
export async function setJoinLink(houseId, on, role = 'parent') {   // on: a NEW code each time; off: old links stop working
  const { data, error } = await sb.rpc('set_join_link', { h: houseId, turn_on: on, p_role: role }); fail(error); return data;
}
export async function listJoinRequests(houseId) {
  const { data, error } = await sb.from('join_requests').select('id, user_id, full_name, email, role, note, created_at')
    .eq('house_id', houseId).eq('status', 'pending').order('created_at');
  fail(error); return data || [];
}
export async function decideJoin(requestId, approve, groupIds = [], childIds = [], pgid = null) {
  const { data, error } = await sb.rpc('decide_join', { p_request: requestId, approve, p_group_ids: groupIds, p_child_ids: childIds, p_pgid: pgid });
  fail(error); return data;
}
export function joinShareText(houseName, code, role = 'parent') {   // two links (20 Dec 2026): staff and parents
  return `${houseName} is using One House for private school messages.\n\n` +
    `${role === 'teacher' ? 'Staff' : 'Parents'}: open this link on your phone and sign in with your Gmail:\n${joinLinkFor(code)}\n\n` +
    `Type your name and tap Send. The school approves you, then you are in.`;
}
// ---------- 2c. Personal invite codes (19 Dec 2026): the school adds people FIRST ----------
// Most parents have no email in the school's records, and One House keeps no phone numbers. So the admin
// (or an import from the school sheet) makes one card per person with their name and children. Each card has
// its own 10-letter code. The person opens the link (or types the code), signs in with ANY Gmail and lands in
// the house already approved. A code works once, for one person; the admin can cancel or renew it. SQL step 22.
const CODE_KEY = 'onehouse-code';
const cleanCode = c => (c || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
export function rememberInviteCode() {                       // keeps ?code=XXXX through the Google sign-in trip
  const c = cleanCode(new URLSearchParams(location.search).get('code'));
  if (c.length === 10) { localStorage.setItem(CODE_KEY, c); history.replaceState(null, '', location.pathname); }
  return inviteCode();
}
export const inviteCode = () => localStorage.getItem(CODE_KEY);
export const keepInviteCode = c => localStorage.setItem(CODE_KEY, cleanCode(c));
export const forgetInviteCode = () => localStorage.removeItem(CODE_KEY);
export const showCode = c => { c = cleanCode(c); return c.slice(0, 4) + '-' + c.slice(4, 7) + '-' + c.slice(7); };   // ABCD-EFG-HJK
export const inviteLinkFor = c => APP_LINK + '?code=' + cleanCode(c);
export async function invitePeek(c) {                         // "is this me?" (needs sign-in; wrong codes are counted)
  const { data, error } = await sb.rpc('pinvite_peek', { c: cleanCode(c) }); fail(error); return data;
}
export async function inviteClaim(c) {                        // join with the code; it never works again
  const { data, error } = await sb.rpc('pinvite_claim', { c: cleanCode(c) }); fail(error); return data;
}
export async function inviteCardMake(houseId, m) {            // m = {full_name, role, title, child_ids, group_ids}
  const { data, error } = await sb.rpc('pinvite_create', { h: houseId, p_full_name: m.full_name, p_role: m.role,
    p_title: m.title || null, p_child_ids: m.child_ids || [], p_group_ids: m.group_ids || [] });
  fail(error); return data?.[0];
}
export async function inviteCards(houseId) {
  const { data, error } = await sb.rpc('pinvite_list', { h: houseId }); fail(error); return data || [];
}
export const inviteCardCancel = i => rpcOrFail('pinvite_cancel', { i });
export async function inviteCardRenew(i) { const { data, error } = await sb.rpc('pinvite_renew', { i }); fail(error); return data; }
export function inviteCardText(houseName, card) {
  const kids = card.children ? ` for ${card.children.replace(/ \([^)]*\)/g, '')}` : '';
  return `Salam ${card.full_name},\n\n${houseName} has added you to One House${kids}, our private school messaging app.\n\n` +
    `1. Open your own link on your phone: ${inviteLinkFor(card.code)}\n` +
    `2. Tap "Continue with Google" and choose your Gmail.\n` +
    `3. Tap Join. You are in, no waiting.\n\n` +
    `Your personal code is ${showCode(card.code)}. It works once, only for you. Please do not share it.\n` +
    `The school will never ask you for money outside the official account shown in One House.`;
}
// ---------- 2d. Printed join cards: DSN + PIN (19 Dec 2026, Imam) ----------
// A blank card (no name). DSN = 1H + serial (1H00001), one number line for all schools; PIN = 10 digits.
// The holder signs in with any Gmail, types DSN + PIN + their name and is in. Then they add each child by
// the LAST 4 DIGITS of the admission number; the school ticks each link. SQL step 23.
const DSN_KEY = 'onehouse-dsn';
const cleanDsn = d => (d || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
export function rememberCardDsn() {                          // the card's QR opens One House with ?dsn=1H00001
  const d = cleanDsn(new URLSearchParams(location.search).get('dsn'));
  if (/^1[HS]\d{4,}$/.test(d)) { localStorage.setItem(DSN_KEY, d); history.replaceState(null, '', location.pathname); }
  return cardDsn();
}
export const cardDsn = () => localStorage.getItem(DSN_KEY);
export const forgetCardDsn = () => localStorage.removeItem(DSN_KEY);
export async function cardPeek(dsn, pin) {
  const { data, error } = await sb.rpc('jcard_peek', { d: cleanDsn(dsn), p: (pin || '').replace(/\D/g, '') }); fail(error); return data;
}
export async function cardClaim(dsn, pin, fullName, staffId = null, phone = null) {      // staff: Staff ID; parent: phone, only to find the family (26 Dec 2026)
  const { data, error } = await sb.rpc('jcard_claim', { d: cleanDsn(dsn), p: (pin || '').replace(/\D/g, ''), p_full_name: fullName, p_staff_id: staffId || null, p_phone: phone || null }); fail(error); return data;
}
export async function cardsMake(houseId, howMany, role = 'parent') {
  const { data, error } = await sb.rpc('jcard_make', { h: houseId, how_many: howMany, p_role: role }); fail(error); return data || [];
}
// 22 Dec 2026 (Imam): join cards are kept by the AHLIY IMAM company Gmail only; the server checks it too.
export async function isCardMaster() { const { data, error } = await sb.rpc('is_card_master'); if (error) return false; return data === true; }
export async function cardsList(houseId) { const { data, error } = await sb.rpc('jcard_list', { h: houseId }); fail(error); return data || []; }
export const cardCancel = i => rpcOrFail('jcard_cancel', { i });
// Pupil photos, many at once (step 24). Shrunk on the phone to WebP before upload.
export async function photoTargets(houseId, className, gender) {
  const { data, error } = await sb.rpc('child_photo_targets', { h: houseId, p_class: className, p_gender: gender || null }); fail(error); return data || [];
}
async function webpOf(file, side, q) {
  const img = await createImageBitmap(file);
  const s = Math.min(img.width, img.height), cv = document.createElement('canvas');
  cv.width = cv.height = side;
  // portrait school photos: keep the top of the picture (the face) when cropping to a square
  const sy = img.height > img.width ? Math.round((img.height - s) * 0.15) : 0;
  cv.getContext('2d').drawImage(img, (img.width - s) / 2, sy, s, s, 0, 0, side, side);
  const blob = await new Promise(r => cv.toBlob(r, 'image/webp', q));
  if (!blob || blob.type !== 'image/webp') throw new Error('This phone cannot make WebP photos. Please use Chrome.');
  const buf = new Uint8Array(await blob.arrayBuffer()); let bin = '';
  for (let i = 0; i < buf.length; i += 8192) bin += String.fromCharCode(...buf.subarray(i, i + 8192));
  return btoa(bin);
}
export async function setChildPhoto(childId, file) {
  const [photo, thumb] = await Promise.all([webpOf(file, 288, 0.8), webpOf(file, 128, 0.75)]);
  const { error } = await sb.rpc('child_photo_set', { c: childId, p_photo: photo, p_thumb: thumb }); fail(error);
}
export async function setStudentPhoto(houseId, sid, file) {   // Students register (26 Dec 2026): same private photo, AppSheet-style name in "Student Photo"
  const [photo, thumb] = await Promise.all([webpOf(file, 288, 0.8), webpOf(file, 128, 0.75)]);
  const { data, error } = await sb.rpc('roots_student_photo', { h: houseId, p_sid: sid, p_photo: photo, p_thumb: thumb }); fail(error); return data;
}
// New staff fill their own "New Staff" details (26 Dec 2026, Imam); the admin reviews and approves
export async function staffSelf(houseId, p, file) {
  const [photo, thumb] = file ? await Promise.all([webpOf(file, 288, 0.8), webpOf(file, 128, 0.75)]) : [null, null];
  const { error } = await sb.rpc('roots_staff_self', { h: houseId, p, p_photo: photo, p_thumb: thumb }); fail(error);
}
export const staffGet = (h, u = null) => rpcData('roots_staff_get', { h, p_user: u });
export const staffAdminUpdate = (h, u, p) => rpcData('roots_staff_admin_update', { h, p_user: u, p });
let STATES = null;
export async function rootsStates() { if (!STATES) STATES = await rpcData('roots_states', {}); return STATES || {}; }
export async function cardStyle(houseId) {                    // the school's own colours and line for printed cards
  const { data } = await sb.from('houses').select('card_color, card_accent, card_note, card_price').eq('id', houseId).maybeSingle();
  return data || {};
}
// Parents: add my child by the last 4 digits. First call finds the pupils (first name + class only);
// the second call, with the picked child, sends it to the school for a tick.
export async function childLinkAsk(houseId, digits, childId = null) {
  const { data, error } = await sb.rpc('child_link_ask', { h: houseId, digits, p_child: childId }); fail(error); return data;
}
export async function childLinkMine(houseId) { const { data, error } = await sb.rpc('child_link_mine', { h: houseId }); fail(error); return data || []; }
export async function childLinkList(houseId) { const { data, error } = await sb.rpc('child_link_list', { h: houseId }); fail(error); return data || []; }
export async function childLinkDecide(id, approve) { const { data, error } = await sb.rpc('child_link_decide', { i: id, approve }); fail(error); return data; }
export async function house(houseId) {                        // fresh copy (lock may have changed)
  const { data, error } = await sb.from('houses')
    .select('id, name, logo_url, portal_url, official_bank, official_account_no, locked, pta_forum, people_per_card, addon_student_att, addon_staff_att, addon_payroll, addon_assignments, att_late_time').eq('id', houseId).single();
  fail(error); return data;
}
// My own membership in a house: role, title, status, photo.
export async function myMembership(houseId) {
  const me = await currentUser();
  const { data, error } = await sb.from('house_members')
    .select('user_id, display_name, role, title, status, photo_path, staff_id').eq('house_id', houseId).eq('user_id', me.id).single();
  fail(error); return data;
}
export const isAdminRole = role => role === 'owner' || role === 'admin';

// ---------- 3. Chats and messages ----------
export async function listChats(houseId) {
  const { data, error } = await sb.from('conversations')
    .select('id, name, kind, admins_only, class_name, class_master, everyone, pta_chair, pta_secretary, created_at').eq('house_id', houseId).order('created_at');
  fail(error); return data;
}

// Last message of each chat, for the chat list (database step 15). The messages rules still decide what I see.
export async function chatPreviews(houseId) {
  const { data, error } = await sb.rpc('chat_previews', { h: houseId }); fail(error);
  return Object.fromEntries((data || []).map(r => [r.conversation_id, r]));
}
// Call history (database step 16): only the two people on a call can read its row.
export async function logCallStart(callId, conv, video) {
  const { error } = await sb.rpc('call_log_start', { p_id: callId, p_conv: conv, p_video: !!video }); if (error) console.warn(error.message);
}
export async function logCallEvent(callId, event) {
  const { error } = await sb.rpc('call_log_event', { p_id: callId, p_event: event }); if (error) console.warn(error.message);
}
export async function myCalls(houseId) {
  const { data, error } = await sb.from('call_log').select('id, conversation_id, caller_id, callee_id, video, status, started_at, answered_at, ended_at')
    .eq('house_id', houseId).order('started_at', { ascending: false }).limit(100);
  fail(error); return data || [];
}

// Private chats (Step 9 chat rules). The database decides who may reach whom:
// staff can reach anyone in the house; a parent can reach staff only, never another parent.
export async function startDirect(houseId, userId) {          // returns the chat id (reuses an existing one)
  const { data, error } = await sb.rpc('start_direct', { h: houseId, u: userId });
  fail(error, 'Parents chat only with the school, not with other parents.');
  return data;
}
// "Parent of": child name and class for each parent. Staff only; a parent gets an empty list.
export async function parentOf(houseId) {
  const { data, error } = await sb.rpc('parent_of', { h: houseId });
  fail(error); return data || [];
}
// Ask the database whether I may post here (it knows the parents-apart rule).
export async function canPost(conversationId) {
  const { data, error } = await sb.rpc('can_post', { c: conversationId });
  if (error) return false;
  return data === true;
}

export async function loadMessages(conversationId) {
  const { data, error } = await sb.from('messages')
    .select('id, sender_id, kind, body, money_flag, flag_reason, created_at, deleted_at, reply_to')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: false }).limit(50);
  fail(error);
  const msgs = data.reverse();
  if (msgs.length) {                                         // which messages carry a file
    const { data: att } = await sb.from('attachments')
      .select('message_id, storage_path, mime, size_bytes').in('message_id', msgs.map(m => m.id));
    const byMsg = Object.fromEntries((att || []).map(a => [a.message_id, a]));
    msgs.forEach(m => { m.attachment = byMsg[m.id] || null; });
  }
  return msgs;
}

// The message a reply points to, when it is older than the 50 messages on screen. The database rules
// still decide: you only get it back if you are a member of that chat.
export async function quotedMessage(id) {
  const { data } = await sb.from('messages').select('id, sender_id, kind, body, deleted_at, created_at').eq('id', id).maybeSingle();
  return data || null;
}

export async function sendMessage(houseId, conversationId, body, kind = 'text', replyTo = null) {
  if (!navigator.onLine) { const item = queueOffline({ houseId, conversationId, body, kind, replyTo }); return { queued: true, ...item }; }
  const row = { house_id: houseId, conversation_id: conversationId, body, kind };
  if (replyTo) row.reply_to = replyTo;                       // WhatsApp-style reply: the database checks it is in the same chat
  const { data, error } = await sb.from('messages')
    .insert(row)
    .select().single();
  if (error) {
    // 42501 = the database security rules said no (announcements, locked house, payment notice...)
    if (error.code === '42501') throw new Error(kind === 'payment_notice'
      ? 'Refused: only the Bursar can send payment notices.'
      : 'You cannot post here. The chat may be for admins only, the house may be locked, or its subscription has expired.');
    if (error.code === '23514') throw new Error(/same chat/.test(error.message) ? error.message : 'The message is too long (4,000 letters at most).');
    throw new Error('Not sent: ' + error.message);
  }
  return data;                                               // includes money_flag set by the database
}
export async function deleteMyMessage(messageId) {           // the row stays, the words go
  const { error } = await sb.rpc('delete_my_message', { m: messageId });
  fail(error);
}

// Unread counts for the chat list: returns { conversationId: number }.
export async function unreadCounts() {
  const { data, error } = await sb.rpc('unread_counts');
  fail(error);
  return Object.fromEntries(data.map(r => [r.conversation_id, r.unread]));
}
// Call when a chat is opened, so its unread count goes back to 0.
export async function markRead(conversationId) {
  const { error } = await sb.rpc('mark_read', { c: conversationId });
  if (error) console.warn('mark_read failed', error.message);  // not serious: the count just stays
}
// "Seen by N" on an announcement (admins and the sender only; a number, never names).
export async function seenBy(messageId) {
  const { data, error } = await sb.rpc('seen_by', { m: messageId });
  if (error) return null;                                      // not allowed or not an announcement: show nothing
  return data;
}
// Ticks like WhatsApp, green instead of blue (18 Dec 2026, Imam): 🕓 waiting for network, ✓ sent,
// ✓✓ grey delivered (it reached their phone), ✓✓ green seen. In a group: ✓✓ when it reached everyone,
// green when everyone has seen it. state: 1 sent, 2 delivered, 3 seen (database step 19).
export const tickFor = (msg, state) => msg.queued ? '🕓' : state >= 2 ? '✓✓' : '✓';
export const tickTitle = (msg, state) => msg.queued ? 'Waiting for network' : state === 3 ? 'Seen' : state === 2 ? 'Delivered' : 'Sent';
// The tick of each of my messages in one chat: { messageId: 1|2|3 }. Nothing on error (ticks just stay).
export async function tickState(conversationId) {
  const { data, error } = await sb.rpc('tick_state', { c: conversationId });
  if (error) return null;
  return Object.fromEntries(data.map(r => [r.message_id, r.state]));
}
// The chat list: { conversationId: 1|2|3 } for chats whose last message is mine.
export async function chatTicks(houseId) {
  const { data, error } = await sb.rpc('chat_ticks', { h: houseId });
  if (error) return {};
  return Object.fromEntries(data.map(r => [r.conversation_id, r.state]));
}
// This phone has One House open: everything in my chats has reached me (the sender's second grey tick).
export async function markDelivered() {
  const { error } = await sb.rpc('mark_delivered');
  if (error) console.warn('mark_delivered failed', error.message);
}

// ---------- 4. Live delivery (Realtime) ----------
export function listen(conversationId, onNewMessage) {
  const ch = sb.channel('conv-' + conversationId)
    .on('postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: 'conversation_id=eq.' + conversationId },
        payload => onNewMessage(payload.new))
    .subscribe();
  return () => sb.removeChannel(ch);                          // call this when leaving the chat
}

// ---------- 4b. Who is online and the typing dots (Realtime presence and broadcast) ----------
// Nothing here is saved anywhere: it lives only while the app is open. The channels are PRIVATE, so the
// database rules of step 10 decide who may join: staff:<house> (staff show as online, every member may see
// them) and chat:<chat> (members of that chat; parents only in their private chats with the school).
// If a rule says no, the channel simply stays quiet and the app works as before.
function joinLive(topic, me, canTrack, onSync, onTyping) {
  const ch = sb.channel(topic, { config: { private: true, presence: { key: me } } });
  let joined = false;
  const show = () => { if (joined && canTrack && document.visibilityState === 'visible') ch.track({ at: Date.now() }).catch(() => {}); };
  const hide = () => { if (joined) ch.untrack().catch(() => {}); };
  const onVis = () => (document.visibilityState === 'visible' ? show() : hide());   // a locked phone is not "online"
  ch.on('presence', { event: 'sync' }, () => onSync(new Set(Object.keys(ch.presenceState()))));
  if (onTyping) ch.on('broadcast', { event: 'typing' }, ({ payload }) => { if (payload?.user_id && payload.user_id !== me) onTyping(payload.user_id); });
  ch.subscribe(status => {
    if (status === 'SUBSCRIBED') { joined = true; show(); }
    else if (status === 'CHANNEL_ERROR' && !joined) sb.removeChannel(ch);   // a rule said no: stay quiet, no retries
  });
  document.addEventListener('visibilitychange', onVis);
  return {
    ch,
    stop() { document.removeEventListener('visibilitychange', onVis); sb.removeChannel(ch); }
  };
}
// Staff who have One House open in this house. Parents only watch; staff also show themselves.
export function staffOnline(houseId, me, iAmStaff, onChange) {
  return joinLive('staff:' + houseId, me, iAmStaff, onChange);
}
// One open chat: who has it open now, and who is typing. typing() sends at most once every 2.5 seconds.
export function chatLive(conversationId, me, onHere, onTyping) {
  const live = joinLive('chat:' + conversationId, me, true, onHere, onTyping);
  let last = 0;
  return {
    typing() {
      const now = Date.now(); if (now - last < 2500) return; last = now;
      live.ch.send({ type: 'broadcast', event: 'typing', payload: { user_id: me } }).catch(() => {});
    },
    stop: live.stop
  };
}

// ---------- 4c. Voice and video calls, one to one, in private chats (database step 11) ----------
// Free: the sound and picture go straight from phone to phone (WebRTC). Supabase only carries the short
// "ring", "accept" and connection notes. Google's free STUN servers tell each phone its internet address;
// no account, no card, no per-minute bill. Limits (see the guide): both phones must have One House open,
// and some mobile networks block direct calls (a paid or self-hosted TURN relay fixes that later).
// Database rules: ring:<person> (only someone who shares a private chat with that active person may ring;
// only the person hears their own ring) and call:<private chat> (only the two people in it).
const STUN = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];
// When the school's free relay (TURN) is switched on, the small Supabase function "call-relay" hands each
// signed-in member short-lived relay passwords. Calls then connect even across different mobile networks.
// No relay yet, or no answer within 4 seconds: the call goes on with STUN only, as before.
let relayCache = null, relayAt = 0;
async function callServers() {
  if (relayCache && Date.now() - relayAt < 6 * 3600e3) return relayCache;
  try {
    const r = await Promise.race([sb.functions.invoke('call-relay', { body: {} }), new Promise(ok => setTimeout(() => ok(null), 4000))]);
    const extra = (r && !r.error && Array.isArray(r.data?.iceServers)) ? r.data.iceServers.filter(x => x && x.urls) : [];
    if (extra.length) { relayCache = [...STUN, ...extra]; relayAt = Date.now(); return relayCache; }
  } catch { /* no relay: STUN only */ }
  return STUN;
}
const newId = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2));

// Send one note to a channel I may write to but not listen to (another person's ring), over HTTPS.
async function sendOnce(topic, event, payload) {
  const ch = sb.channel(topic, { config: { private: true } });
  try {
    if (typeof ch.httpSend !== 'function') return false;
    const r = await ch.httpSend(event, payload);
    return r?.success !== false;
  } catch { return false; } finally { sb.removeChannel(ch); }
}

// Listen for my own ring. onRing({call_id, conv, video}) and onCancel(call_id). Returns { stop }.
export function listenForCalls(me, onRing, onCancel) {
  const ch = sb.channel('ring:' + me, { config: { private: true } });
  ch.on('broadcast', { event: 'ring' }, ({ payload }) => { if (payload?.call_id && payload?.conv) onRing(payload); });
  ch.on('broadcast', { event: 'cancel' }, ({ payload }) => { if (payload?.call_id) onCancel(payload.call_id); });
  ch.subscribe(status => { if (status === 'CHANNEL_ERROR') sb.removeChannel(ch); });
  return { stop() { sb.removeChannel(ch); } };
}

// Say no to a ring without joining the call (also used for "busy").
export function declineCall(conv, callId, busy = false) {
  return sendOnce('call:' + conv, busy ? 'busy' : 'decline', { call_id: callId });
}

export async function getCallMedia(video) {
  if (!navigator.mediaDevices?.getUserMedia) throw new Error('This browser cannot make calls. Use Chrome on Android or Safari on iPhone.');
  try {
    return await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true },
      video: video ? { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } : false });
  } catch (e) {
    throw new Error(e?.name === 'NotAllowedError' ? 'One House needs the microphone' + (video ? ' and camera' : '') + ' for calls. Allow them in the browser settings and try again.'
                                                  : 'The microphone' + (video ? ' or camera' : '') + ' could not start.');
  }
}

// One call. o = { conv, me, other, video, callId?, stream, incoming, onState(text), onRemote(stream), onEnd(text) }
// Caller: startCall({ ..., incoming: false }) rings the other person. Callee: startCall({ ..., incoming: true, callId }).
export function startCall(o) {
  const callId = o.callId || newId();
  const ch = sb.channel('call:' + o.conv, { config: { private: true } });
  let pc = null, starting = false, accepted = false, over = false, ringTimer = null, giveUp = null, dropTimer = null, haveRemote = false;
  const servers = callServers();                                // ask for the relay while it rings
  const iceWaiting = [];
  const send = (event, payload = {}) => ch.send({ type: 'broadcast', event, payload: { ...payload, call_id: callId } }).catch(() => {});

  function end(text, tell = true) {
    if (over) return; over = true;
    clearInterval(ringTimer); clearTimeout(giveUp); clearTimeout(dropTimer);
    if (tell) { send('end'); if (!o.incoming) sendOnce('ring:' + o.other, 'cancel', { call_id: callId }); }
    o.stream?.getTracks().forEach(t => t.stop());
    try { pc?.close(); } catch {}
    setTimeout(() => sb.removeChannel(ch), 500);                 // let the "end" note leave first
    o.onEnd(text);
  }
  async function makePeer() {
    starting = true;
    const iceServers = await servers;
    if (over) return false;
    pc = new RTCPeerConnection({ iceServers });
    o.stream.getTracks().forEach(t => pc.addTrack(t, o.stream));
    pc.onicecandidate = e => { if (e.candidate) send('ice', { c: e.candidate.toJSON() }); };
    pc.ontrack = e => o.onRemote(e.streams[0] || new MediaStream([e.track]));
    pc.onconnectionstatechange = () => {
      const s = pc.connectionState;
      if (s === 'connected') { clearTimeout(dropTimer); clearTimeout(giveUp); o.onState('connected'); }
      else if (s === 'failed') end('Could not connect on this network. Try both phones on the same Wi-Fi.');
      else if (s === 'disconnected') { o.onState('Reconnecting…'); dropTimer = setTimeout(() => end('The call dropped.'), 10000); }
    };
    return true;
  }
  async function addIce(c) {
    if (!pc || !haveRemote) { iceWaiting.push(c); return; }
    try { await pc.addIceCandidate(c); } catch {}
  }
  async function remoteSet(desc) {
    await pc.setRemoteDescription(desc); haveRemote = true;
    while (iceWaiting.length) { try { await pc.addIceCandidate(iceWaiting.shift()); } catch {} }
  }
  const mine = p => p?.call_id === callId;
  ch.on('broadcast', { event: 'accept' }, async ({ payload }) => {        // caller side
    if (!mine(payload) || o.incoming || pc || starting || over) return;
    accepted = true; clearInterval(ringTimer); clearTimeout(giveUp);
    sendOnce('ring:' + o.other, 'cancel', { call_id: callId });   // stop the ring on their other phones
    o.onState('Connecting…');
    giveUp = setTimeout(() => end('Could not connect on this network. Try both phones on the same Wi-Fi.'), 30000);
    if (!await makePeer()) return;
    const offer = await pc.createOffer(); await pc.setLocalDescription(offer);
    send('offer', { sdp: pc.localDescription.toJSON() });
  });
  ch.on('broadcast', { event: 'offer' }, async ({ payload }) => {         // callee side
    if (!mine(payload) || !o.incoming || pc || starting || over) return;
    if (!await makePeer()) return;
    await remoteSet(payload.sdp);
    const answer = await pc.createAnswer(); await pc.setLocalDescription(answer);
    send('answer', { sdp: pc.localDescription.toJSON() });
  });
  ch.on('broadcast', { event: 'answer' }, ({ payload }) => { if (mine(payload) && pc && !haveRemote) remoteSet(payload.sdp).catch(() => end('The call could not start.')); });
  ch.on('broadcast', { event: 'ice' }, ({ payload }) => { if (mine(payload) && payload.c) addIce(payload.c); });
  // A late copy of the ring can reach the other phone after it answered; its "busy" must not end this call.
  ch.on('broadcast', { event: 'decline' }, ({ payload }) => { if (mine(payload) && !accepted) end('Declined', false); });
  ch.on('broadcast', { event: 'busy' }, ({ payload }) => { if (mine(payload) && !accepted) end('Busy on another call', false); });
  ch.on('broadcast', { event: 'end' }, ({ payload }) => { if (mine(payload)) end('Call ended', false); });

  ch.subscribe(status => {
    if (over) return;
    if (status === 'SUBSCRIBED') {
      if (o.incoming) { o.onState('Connecting…'); send('accept'); giveUp = setTimeout(() => end('Could not connect on this network. Try both phones on the same Wi-Fi.'), 30000); return; }
      o.onState('Ringing…');
      const ring = () => sendOnce('ring:' + o.other, 'ring', { call_id: callId, conv: o.conv, video: !!o.video });
      ring(); ringTimer = setInterval(ring, 3000);
      giveUp = setTimeout(() => end('No answer. They need One House open to hear the call.'), 40000);
    } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') end('The call could not start. Check the internet and try again.', false);
  });
  o.onState(o.incoming ? 'Connecting…' : 'Calling…');
  return {
    callId,
    hangUp() { end('Call ended'); },
    mute(off) { o.stream.getAudioTracks().forEach(t => { t.enabled = !off; }); },
    camera(off) { o.stream.getVideoTracks().forEach(t => { t.enabled = !off; }); }
  };
}

// ---------- 5. Photos, documents, voice notes (private bucket 'attachments') ----------
// The same list as the bucket and the attachments table (guide 3.7). No programs, no web pages,
// no old Word/Excel files that can carry macros.
export const FILE_TYPES = {
  'image/jpeg': 'photo', 'image/png': 'photo', 'image/webp': 'photo',
  'application/pdf': 'file',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'file',   // Word .docx
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'file',         // Excel .xlsx
  'audio/webm': 'voice', 'audio/mp4': 'voice', 'audio/ogg': 'voice'
};
export const MAX_FILE = 10 * 1024 * 1024;                     // 10 MB
export const ACCEPT = 'image/jpeg,image/png,image/webp,application/pdf,.docx,.xlsx';
const baseType = t => (t || '').split(';')[0].trim().toLowerCase();   // 'audio/webm;codecs=opus' -> 'audio/webm'

// Chat photos are shrunk on the phone before upload: longest side 1600 px, JPEG quality 0.8.
// A 4 MB camera photo becomes about 200 to 400 KB, so parents' data and the free storage last.
export async function shrinkPhoto(file) {
  if (file.size < 300 * 1024) return file;                     // already small: send as it is
  const img = await createImageBitmap(file);
  const k = Math.min(1, 1600 / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.8));
  const name = file.name.replace(/\.[^.]+$/, '') + '.jpg';
  return new File([blob], name, { type: 'image/jpeg' });
}

// Send one file. Order: (1) the message, which checks every chat rule (locked, expired, admins-only);
// (2) the file into <house>/<chat>/<random>.<ext>; (3) the attachment row that joins them.
// If the upload fails, the empty message is cleared again, so nobody sees a broken file.
export async function sendFile(houseId, conversationId, file, label) {
  if (!navigator.onLine) throw new Error('No network: send the file again when you are online.');
  const type = baseType(file.type) || (file.name.endsWith('.docx') ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
                                     : file.name.endsWith('.xlsx') ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' : '');
  const kind = FILE_TYPES[type];
  if (!kind) throw new Error('One House takes photos, PDF, Word (.docx), Excel (.xlsx) and voice notes only.');
  if (kind === 'photo') { file = await shrinkPhoto(file); }
  const finalType = kind === 'photo' ? baseType(file.type) : type;
  if (file.size > MAX_FILE) throw new Error('This file is over 10 MB. Send a smaller one.');
  const ext = (file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5) || 'bin';
  const msg = await sendMessage(houseId, conversationId, (label || file.name).slice(0, 200), kind);
  const path = `${houseId}/${conversationId}/${crypto.randomUUID()}.${ext}`;
  const up = await sb.storage.from('attachments').upload(path, file, { contentType: finalType });
  if (up.error) {
    await deleteMyMessage(msg.id).catch(() => {});
    throw new Error('The file did not upload: ' + up.error.message);
  }
  const { error } = await sb.from('attachments')
    .insert({ message_id: msg.id, storage_path: path, mime: finalType, size_bytes: file.size });
  if (error) { await deleteMyMessage(msg.id).catch(() => {}); fail(error, 'The file was refused.'); }
  msg.attachment = { message_id: msg.id, storage_path: path, mime: finalType, size_bytes: file.size };
  return msg;
}
// A message that arrives live may come a moment before its file row: ask for it when needed.
export async function attachmentFor(messageId) {
  const { data } = await sb.from('attachments')
    .select('message_id, storage_path, mime, size_bytes').eq('message_id', messageId).limit(1);
  return data?.[0] || null;
}

// Voice notes: record with the phone's microphone, 2 minutes at most, at a low bit rate
// (about 240 KB a minute). iPhone records audio/mp4, Android and computers audio/webm.
export const VOICE_MAX_SECONDS = 120;
export async function startVoiceNote(onTick) {
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined')
    throw new Error('This phone cannot record voice notes in the browser.');
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
  catch { throw new Error('Allow the microphone for One House to record a voice note.'); }
  const type = MediaRecorder.isTypeSupported?.('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus'
             : MediaRecorder.isTypeSupported?.('audio/mp4') ? 'audio/mp4' : '';
  const rec = new MediaRecorder(stream, { ...(type && { mimeType: type }), audioBitsPerSecond: 32000 });
  const parts = []; const started = Date.now(); let cancelled = false;
  rec.ondataavailable = e => { if (e.data.size) parts.push(e.data); };
  const done = new Promise(resolve => { rec.onstop = () => { stream.getTracks().forEach(t => t.stop()); resolve(); }; });
  const timer = setInterval(() => {
    const s = Math.floor((Date.now() - started) / 1000);
    onTick?.(s);
    if (s >= VOICE_MAX_SECONDS && rec.state === 'recording') rec.stop();
  }, 250);
  rec.start();
  return {
    async stop() {
      if (rec.state === 'recording') rec.stop();
      await done; clearInterval(timer);
      if (cancelled) return null;
      const mime = baseType(rec.mimeType || type || 'audio/webm');
      const secs = Math.max(1, Math.round((Date.now() - started) / 1000));
      const ext = mime === 'audio/mp4' ? 'm4a' : mime === 'audio/ogg' ? 'ogg' : 'webm';
      return { file: new File(parts, `voice-note.${ext}`, { type: mime }), seconds: Math.min(secs, VOICE_MAX_SECONDS) };
    },
    cancel() { cancelled = true; if (rec.state === 'recording') rec.stop(); clearInterval(timer); }
  };
}
export const voiceLabel = secs => `Voice note ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
export async function fileLink(path) {                       // a link that works for 5 minutes only (tap to open)
  const { data, error } = await sb.storage.from('attachments').createSignedUrl(path, 300);
  if (error) throw new Error('The file could not be opened: ' + error.message);
  return data.signedUrl;
}

// ---------- 5b. My backup: my own chats and files, to my own Google Drive or my phone ----------
// Everything is already kept safe centrally in the school's One House; this is each person's own copy,
// like a WhatsApp backup. It holds only what the database lets this person read (the same rules as the app).
// The copy is one .zip file: chats.html (open it to read), chats.json (for a future restore) and files/.
// Google Drive: only the "drive.file" permission, so One House can see and change ONLY the files it made,
// never anything else in the person's Drive. It needs GOOGLE_CLIENT_ID in config.js (a public id, not a secret).
export const driveBackupReady = () => !!GOOGLE_CLIENT_ID;
const BACKUP_MAX = 150 * 1024 * 1024;                          // stop adding files after 150 MB (phone memory)
const esc = t => String(t ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const safeName = t => String(t || 'file').replace(/[^\w.\- ]+/g, '_').slice(0, 60);

async function allMessages(conversationId) {                 // every message I may read in one chat, oldest first
  const out = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await sb.from('messages')
      .select('id, sender_id, kind, body, created_at, deleted_at')
      .eq('conversation_id', conversationId).order('created_at', { ascending: true }).range(from, from + 999);
    fail(error); out.push(...data);
    if (data.length < 1000) break;
  }
  const ids = out.filter(m => ['photo', 'file', 'voice'].includes(m.kind)).map(m => m.id);
  const byMsg = {};
  for (let i = 0; i < ids.length; i += 200) {
    const { data } = await sb.from('attachments').select('message_id, storage_path, mime, size_bytes').in('message_id', ids.slice(i, i + 200));
    (data || []).forEach(a => { byMsg[a.message_id] = a; });
  }
  out.forEach(m => { m.attachment = byMsg[m.id] || null; });
  return out;
}

// Build the .zip. chats = [{id, name, kind}], nameOf(user_id) -> display name. onStep(text) shows progress.
export async function buildBackup(houseName, chats, nameOf, onStep = () => {}) {
  const { default: JSZip } = await import('https://cdn.jsdelivr.net/npm/jszip@3.10.1/+esm');
  const zip = new JSZip(), when = new Date();
  const json = { app: 'One House', house: houseName, made_at: when.toISOString(), chats: [] };
  let html = '', total = 0, skipped = 0, n = 0;
  for (const c of chats) {
    onStep(`Reading ${++n} of ${chats.length}: ${c.name}`);
    const msgs = await allMessages(c.id);
    const rows = [];
    for (const m of msgs) {
      let file = null;
      if (m.attachment && !m.deleted_at) {
        const a = m.attachment, ext = (a.storage_path.split('.').pop() || 'bin').slice(0, 5);
        if (total + (a.size_bytes || 0) > BACKUP_MAX) skipped++;
        else {
          try {
            const res = await fetch(await fileLink(a.storage_path));
            if (res.ok) {
              const blob = await res.blob(); total += blob.size;
              file = `files/${safeName(c.name)}/${m.created_at.slice(0, 10)}-${m.id.slice(0, 8)}.${ext}`;
              zip.file(file, blob, { binary: true, compression: 'STORE' });
            } else skipped++;
          } catch { skipped++; }
        }
      }
      const who = nameOf(m.sender_id);
      rows.push({ at: m.created_at, from: who, kind: m.kind, text: m.deleted_at ? null : m.body, file });
    }
    json.chats.push({ name: c.name, kind: c.kind, messages: rows });
    html += `<h2>${esc(c.name)}</h2>` + (rows.length ? rows.map(r =>
      `<p><b>${esc(r.from)}</b> <small>${esc(new Date(r.at).toLocaleString())}</small><br>${r.text == null ? '<i>(deleted)</i>' : esc(r.text)}` +
      (r.file ? ` <a href="${esc(r.file)}">${esc(r.kind === 'voice' ? 'voice note' : r.kind)}</a>` : '') + '</p>').join('') : '<p><i>No messages</i></p>');
  }
  zip.file('chats.json', JSON.stringify(json, null, 1));
  zip.file('chats.html', `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">` +
    `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:">` +
    `<title>One House backup</title><style>body{font:15px system-ui;max-width:760px;margin:auto;padding:16px}h2{color:#2b1673;border-bottom:1px solid #ddd}small{color:#777}</style>` +
    `<h1>${esc(houseName)} · One House backup</h1><p>Made ${esc(when.toLocaleString())}. Files are in the files folder of this zip.</p>${html}`);
  onStep('Packing the backup…');
  const blob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE', compressionOptions: { level: 6 } });
  const name = `OneHouse-${safeName(houseName).replace(/ /g, '-')}-${when.toISOString().slice(0, 10)}.zip`;
  return { blob, name, skipped, files: total };
}

// Google sign-in for Drive only (Google Identity Services). Call it straight from the button tap, BEFORE
// the slow work, or the phone blocks the Google window. Returns an access token that lasts about an hour.
let gisLoaded = null;
export function driveAccess() {
  gisLoaded = gisLoaded || new Promise((ok, bad) => {
    const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
    s.onload = ok; s.onerror = () => { gisLoaded = null; bad(new Error('Google could not be reached. Check the internet.')); };
    document.head.append(s);
  });
  return gisLoaded.then(() => new Promise((ok, bad) => {
    const client = google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID, scope: 'https://www.googleapis.com/auth/drive.file', prompt: '',
      callback: r => (r?.access_token && google.accounts.oauth2.hasGrantedAllScopes(r, 'https://www.googleapis.com/auth/drive.file')
        ? ok(r.access_token) : bad(new Error('Google Drive was not allowed, so nothing was saved.'))),
      error_callback: () => bad(new Error('The Google window was closed, so nothing was saved.'))
    });
    client.requestAccessToken();
  }));
}
// Put the zip in a "One House backups" folder in the person's own Drive (a folder One House made itself).
export async function saveToDrive(token, blob, name) {
  const api = (url, opt = {}) => fetch(url, { ...opt, headers: { Authorization: 'Bearer ' + token, ...(opt.headers || {}) } });
  const q = encodeURIComponent("name = 'One House backups' and mimeType = 'application/vnd.google-apps.folder' and trashed = false");
  let r = await api(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id)&spaces=drive`);
  if (!r.ok) throw new Error('Google Drive said no (' + r.status + ').');
  let folder = (await r.json()).files?.[0]?.id;
  if (!folder) {
    r = await api('https://www.googleapis.com/drive/v3/files?fields=id', { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'One House backups', mimeType: 'application/vnd.google-apps.folder' }) });
    if (!r.ok) throw new Error('The backup folder could not be made in Google Drive (' + r.status + ').');
    folder = (await r.json()).id;
  }
  r = await api('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id', { method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': 'application/zip', 'X-Upload-Content-Length': String(blob.size) },
    body: JSON.stringify({ name, parents: [folder], mimeType: 'application/zip' }) });
  const where = r.headers.get('Location');
  if (!r.ok || !where) throw new Error('Google Drive did not accept the backup (' + r.status + ').');
  r = await fetch(where, { method: 'PUT', headers: { 'Content-Type': 'application/zip' }, body: blob });
  if (!r.ok) throw new Error('The upload to Google Drive stopped (' + r.status + '). Try again on a better connection.');
  return true;
}
// No Google set up yet, or the person prefers: hand the zip to the phone (Share sheet, so they can pick
// Drive, WhatsApp to themselves, Files...) or download it on a computer.
export async function saveToPhone(blob, name) {
  const file = new File([blob], name, { type: 'application/zip' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: name }); return 'shared'; }
    catch (e) { if (e?.name === 'AbortError') return 'cancelled'; }
  }
  const url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  return 'downloaded';
}

// ---------- 6. Admin actions ----------
// One House keeps no phone numbers. The admin types name, Gmail, role and groups only.
export async function inviteMember(houseId, m) {             // m = {full_name, email, role, title, group_ids, child_ids}
  const me = await currentUser();
  const { data, error } = await sb.from('invites').insert({
    house_id: houseId, full_name: m.full_name.trim(), email: m.email.trim().toLowerCase(),
    role: m.role, title: m.title || null, child_ids: m.child_ids || [],
    group_ids: m.group_ids || [], invited_by: me.id
  }).select('id, full_name, email, role, title, expires_at').single();
  if (error) {
    if (error.code === '23505') throw new Error('This Gmail already has an invite waiting in this house.');
    if (error.code === '23514') throw new Error('Check the Gmail: it must end @gmail.com.');
    if (error.code === '42501') throw new Error('Cannot invite now: all seats are used, the subscription has expired, or only the owner can add an admin. Contact A.I. Software Solutions.');
    throw new Error(error.message);
  }
  return data;
}
export async function listInvites(houseId) {                 // pending invites (admins only)
  const { data, error } = await sb.from('invites')
    .select('id, full_name, email, role, title, child_ids, expires_at')
    .eq('house_id', houseId).eq('status', 'pending').order('created_at', { ascending: false });
  fail(error); return data;
}
export async function cancelInvite(inviteId) {
  const { error } = await sb.rpc('cancel_invite', { i: inviteId });
  fail(error);
}
// The invite email. It opens the ADMIN's own mail app with the message ready, sent from the school's own Gmail,
// so One House needs no mail server and no secret key. The admin may also copy the same text to WhatsApp or SMS
// using numbers from the school's own records. The link alone lets nobody in: only the invited Gmail can join.
export function inviteMessage(houseName, m) {
  const text = `Salam ${m.full_name},\n\n${houseName} has added you to One House, our private school messaging app.\n\n` +
    `1. Open this link on your phone: ${APP_LINK}\n` +
    `2. Tap "Continue with Google" and choose ${m.email.trim().toLowerCase()} (this exact Gmail).\n` +
    `3. Tap "Add to Home screen" so One House sits on your phone like an app. You stay signed in.\n\n` +
    `The school will never ask you for money outside the official account shown in One House.`;
  return { subject: `You have been added to ${houseName} on One House`, text };
}
export function inviteMailto(houseName, m) {
  const { subject, text } = inviteMessage(houseName, m);
  return `mailto:${encodeURIComponent(m.email.trim().toLowerCase())}` +
    `?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
}
export function openInviteEmail(houseName, m) { location.href = inviteMailto(houseName, m); }

// Members list (any active member sees names and roles; no phone numbers anywhere).
export async function listMembers(houseId) {
  const { data, error } = await sb.from('house_members')
    .select('user_id, display_name, role, title, status, photo_path').eq('house_id', houseId)
    .neq('status', 'removed').order('display_name');
  fail(error); return data;
}
export const listStaff = listMembers;
// ---------- School register ("Roots", 26 Dec 2026, Imam): same tab and column names as the Minhaj sheet ----------
export const rootsStudents = h => rpcData('roots_student_list', { h }).then(d => d || []);
export const rootsAddStudent = (h, p, classId) => rpcData('roots_add_student', { h, p, p_class_id: classId });
export const rootsUpdateStudent = (h, sid, p) => rpcData('roots_update_student', { h, p_sid: sid, p });
export const rootsImport = (h, rows) => rpcData('roots_import', { h, p_rows: rows });
export const rootsHoldBack = (h, reg, onOff) => rpcData('roots_hold_back', { h, p_reg: reg, on_off: onOff });
export const rootsNextTerm = h => rpcData('roots_next_term', { h });
// Parent first (26 Dec 2026, Imam): a parent is registered once in ParenGuadian; each child points to it by PGID
export const rootsParents = h => rpcData('roots_parent_list', { h }).then(d => d || []);
export const rootsAddParent = (h, p) => rpcData('roots_add_parent', { h, p });
export const rootsUpdateParent = (h, pgid, p) => rpcData('roots_update_parent', { h, p_pgid: pgid, p });
export const rootsParentFind = (h, phone) => rpcData('roots_parent_find', { h, p_phone: phone });
// School dashboard (26 Dec 2026, Imam): admins only; PDF rows are re-read on the server by Student ID
export const dashRows = (h, sids = null) => rpcData('roots_dashboard_rows', { h, p_sids: sids }).then(d => d || []);
export const dashTotals = h => rpcData('roots_dashboard_totals', { h });
export const rootsSchoolPupils = h => rpcData('roots_school_pupils', { h }).then(d => d || []);
export const rootsClaimPupils = (h, sids, to) => rpcData('roots_claim_pupils', { h, p_sids: sids, p_to: to });
export const rootsMoveRequests = h => rpcData('roots_move_requests', { h }).then(d => d || []);
export const rootsDecideMove = (id, approve) => rpcData('roots_decide_move', { p_id: id, approve });
export const rootsAddClass = (h, p, master) => rpcData('roots_add_class', { h, p, p_master: master || null });
// Attendance and payroll add-ons (27 Dec 2026, Imam)
export const setAddon = (h, k, on) => rpcOrFail('set_addon', { h, p_key: k, on_off: on });
export const attClassList = (h, c, day) => rpcData('att_class_list', { h, p_class: c, p_day: day || null }).then(d => d || []);
export const attMark = (h, c, items, how, day, time) => rpcData('att_mark', { h, p_class: c, p_items: items, p_how: how, p_day: day || null, p_time: time || null });
export const attScan = (h, code, side) => rpcData('att_scan', { h, p_code: code, p_side: side || null });
export const attScanMode = h => rpcData('att_scan_mode', { h });
export const saSetScanMode = (h, mode) => rpcData('sa_set_scan_mode', { h, p_mode: mode });
export const attMyStaff = h => rpcData('att_my_staff', { h });
export const attReport = (h, f, t) => rpcData('att_report', { h, p_from: f, p_to: t });
export const attStaffMark = (h, u, d, st, note, reason) => rpcOrFail('att_staff_mark', { h, p_user: u, p_day: d, p_status: st, p_note: note || null, p_reason: reason || null });
export const attIdCards = (h, c, staff) => rpcData('att_id_cards', { h, p_class: c || null, p_staff: !!staff }).then(d => d || []);
export const paySettings = h => rpcData('pay_settings', { h });
export const paySettingsSet = (h, p) => rpcData('pay_settings_set', { h, p });
export const payStaffList = h => rpcData('pay_staff_list', { h }).then(d => d || []);
export const payStaffSet = (h, u, p) => rpcOrFail('pay_staff_set', { h, p_user: u, p });
export const payRunGet = (h, m) => rpcData('pay_run_get', { h, p_month: m });
export const payGenerate = (h, m) => rpcData('pay_generate', { h, p_month: m });
export const paySetStatus = (h, m, st) => rpcData('pay_set_status', { h, p_month: m, p_status: st });
export const payMarkSent = (h, m, u) => rpcOrFail('pay_mark_sent', { h, p_month: m, p_user: u });
export const staffFamily = (h, u, pgid, on) => rpcData('roots_staff_family', { h, p_user: u, p_pgid: pgid, p_on: on });
export const staffFamilyList = h => rpcData('roots_staff_family_list', { h }).then(d => d || []);
export const studentFeeFlags = (h, sid, p) => rpcOrFail('roots_student_fee_flags', { h, p_sid: sid, p });
export const addonRequest = (h, k) => rpcData('addon_request', { h, p_key: k });
export const addonRequestsOpen = () => rpcData('addon_requests_open', {}).then(d => d || []);
export const addonRequestClose = id => rpcOrFail('addon_request_close', { p_id: id });
export const attMyChildren = h => rpcData('att_my_children', { h }).then(d => d || []);
export const saAdminList = h => rpcData('sa_admin_list', { h });
export const saSetAdmin = (h, u, on) => rpcOrFail('sa_set_admin', { h, p_user: u, p_on: on });
export const saSetSubscription = (h, end) => rpcData('sa_set_subscription', { h, p_end: end });
export const attGeoGet = h => rpcData('att_geo_get', { h });
export const attGeoSet = (h, on, lat, lng, radius) => rpcData('att_geo_set', { h, p_on: on, p_lat: lat, p_lng: lng, p_radius: radius });
export const attSelfieClock = (h, side, lat, lng, acc, photo) => rpcData('att_selfie_clock', { h, p_side: side, p_lat: lat, p_lng: lng, p_acc: acc, p_photo: photo });
export const attStaffDays = (h, user, from, to) => rpcData('att_staff_days', { h, p_user: user || null, p_from: from || null, p_to: to || null }).then(d => d || []);
export const attGeoDistance = (h, lat, lng) => rpcData('att_geo_distance', { h, p_lat: lat, p_lng: lng });
export const attPeriodSet = (h, open, close) => rpcData('att_period_set', { h, p_open: open, p_close: close });
export const attSelfies = (h, day) => rpcData('att_selfies', { h, p_day: day || null }).then(d => d || []);
export const houseWebsite = h => rpcData('house_website', { h });
export const saSetWebsite = (h, url) => rpcData('sa_set_website', { h, p_url: url });
// Assignments (27 Dec 2026, Imam): staff post homework for a class with a due date; parents tick it done per child
export const asgList = h => rpcData('asg_list', { h }).then(d => d || []);
export const asgAdd = (h, cls, subject, title, details, due) => rpcData('asg_add', { h, p_class: cls, p_subject: subject, p_title: title, p_details: details, p_due: due });
export const asgDelete = (h, id) => rpcOrFail('asg_delete', { h, p_id: id });
export const asgMark = (h, id, child, done) => rpcOrFail('asg_mark', { h, p_id: id, p_child: child, p_done: done });
export const asgRemindNow = h => rpcData('asg_remind_now', { h });
export const asgPupils = (h, id) => rpcData('asg_pupils', { h, p_id: id }).then(d => d || []);
export const saSetCardPrice = (h, p) => rpcData('sa_set_card_price', { h, p });   // join card e-Learning PIN price, per school
export const companyPayInfo = () => rpcData('company_pay_info', {});
export const saSetCompanyPay = p => rpcData('sa_set_company_pay', { p });
export const rootsRecent = h => rpcData('roots_recent', { h }).then(d => d || []);
export const cardsHouseView = h => rpcData('jcard_house_view', { h }).then(d => d || []);
export const joinRequestFamily = h => rpcData('join_request_family', { h }).then(d => d || []);
export const setPeoplePerCard = (h, n) => rpcOrFail('set_people_per_card', { h, n });
export async function rootsClasses(h) { const { data, error } = await sb.from('Create Classroom').select('*').eq('oh_house_id', h); fail(error); return data || []; }
export async function rootsTerm(h) { const { data, error } = await sb.from('Termly Settings').select('*').eq('oh_house_id', h).order('ID').limit(1).maybeSingle(); fail(error); return data; }
export async function rootsStudent(h, sid) { const { data, error } = await sb.from('New Student').select('*').eq('oh_house_id', h).eq('StudentID', sid).maybeSingle(); fail(error); return data; }
// PTA forum (23 Dec 2026, Imam): a paid add-on switched by the company Gmail; house admins pick the chairman and secretary
export async function setPtaFeature(h, onOff) { const { data, error } = await sb.rpc('set_pta_feature', { h, on_off: onOff }); fail(error); return data; }
export const setPtaOfficers = (c, chair, secretary) => rpcOrFail('set_pta_officers', { c, p_chair: chair || null, p_secretary: secretary || null });
export const setStaffId = (h, u, sid) => rpcOrFail('set_staff_id', { h, u, sid });                         // older name, kept for the guide
async function rpcOrFail(name, args) { const { error } = await sb.rpc(name, args); fail(error); }
// The screens ask "are you sure" BEFORE calling these (agreed: a check before disabling).
export const freeze       = (h, u) => rpcOrFail('set_member_status', { h, u, new_status: 'frozen' });
export const unfreeze     = (h, u) => rpcOrFail('set_member_status', { h, u, new_status: 'active' });
export const removeMember = (h, u) => rpcOrFail('set_member_status', { h, u, new_status: 'removed' });
export const lockHouse    = (h, on) => rpcOrFail('set_house_lock', { h, lock_it: on });

// Groups: admins make a group and choose who is in it.
export async function createGroup(houseId, name, userIds, adminsOnly = false) {
  const { data, error } = await sb.from('conversations')
    .insert({ house_id: houseId, kind: 'group', name: name.trim(), admins_only: adminsOnly })
    .select('id, name, kind, admins_only').single();
  fail(error, 'Only admins can make groups.');
  await addToChat(data.id, userIds);
  return data;
}
export async function addToChat(conversationId, userIds) {
  if (!userIds.length) return;
  const { error } = await sb.from('conversation_members')
    .insert(userIds.map(u => ({ conversation_id: conversationId, user_id: u })));
  fail(error, 'Only admins can add people to a chat.');
}
// Class groups (database step 16, 18 Dec 2026): each class has a group run by its class master.
export async function classList(houseId) {
  const { data, error } = await sb.rpc('class_list', { h: houseId }); fail(error); return data || [];
}
export async function setClassMaster(houseId, className, userId) {
  const { data, error } = await sb.rpc('set_class_master', { h: houseId, p_class: className, p_user: userId || null });
  fail(error); return data;
}
export const groupDeleteMessage = m => rpcOrFail('group_delete_message', { m });
export const groupRemoveMember  = (c, u) => rpcOrFail('group_remove_member', { c, u });
export const setGroupAdminsOnly = (c, on) => rpcOrFail('set_group_admins_only', { c, on_off: on });
export async function groupPeople(conversationId) {           // names inside a group (a class group shows everyone in it)
  const { data, error } = await sb.rpc('group_people', { c: conversationId }); fail(error); return data || [];
}
export async function chatMembers(conversationId) {
  const { data, error } = await sb.from('conversation_members')
    .select('user_id').eq('conversation_id', conversationId);
  fail(error); return data.map(r => r.user_id);
}

// Security log and new-device alerts (admins only; the database refuses everyone else).
export async function securityLog(houseId, limit = 60) {
  const { data, error } = await sb.from('audit_log')
    .select('id, actor_id, action, target, detail, at').eq('house_id', houseId)
    .order('at', { ascending: false }).limit(limit);
  fail(error); return data;
}

// Subscription card: plan, seats, paid-until date and state ('active', 'grace' or 'expired').
// Renewal is NOT here on purpose: only A.I. Software Solutions renews, with renew_house in the SQL Editor.
export async function subscription(houseId) {
  const [{ data: h, error: e1 }, { data: state, error: e2 }, { data: free }] = await Promise.all([
    sb.from('houses').select('plan, seats, paid_until, grace_days, sub_ends_at').eq('id', houseId).single(),
    sb.rpc('house_state', { h: houseId }),
    sb.rpc('seats_left', { h: houseId })               // null for non-admins
  ]);
  if (e1 || e2) throw new Error((e1 || e2).message);
  return { ...h, state, seats_left: free };
}

// ---------- 6b. Parents and children ----------
// One account per parent. A parent sees only their own children; admins see all (rule children_read).
export async function myChildren() {
  const me = await currentUser();
  const { data: links, error } = await sb.from('parent_children').select('child_id').eq('parent_id', me.id);
  fail(error);
  if (!links.length) return [];
  const { data, error: e2 } = await sb.from('children')
    .select('id, full_name, class_name, class_chat').in('id', links.map(l => l.child_id)).order('class_name');
  fail(e2); return data;
}
// Search: pupils by name or admission number. The database decides who may see whom (pupil_search).
export async function pupilSearch(houseId, q) {
  const { data, error } = await sb.rpc('pupil_search', { h: houseId, q }); fail(error); return data || [];
}
export async function allChildren(houseId) {                 // admins: the pupils loaded from the school's records
  const { data, error } = await sb.from('children')
    .select('id, full_name, class_name, class_chat, admission_no').eq('house_id', houseId).order('full_name');
  fail(error); return data;
}
// Admin: invite a parent with the children found for them in the school's records.
// The school sheet groups brothers and sisters by the parent's phone number, inside the school's own
// records. The phone number itself is never sent to One House.
export const inviteParent = (houseId, m, childIds) => inviteMember(houseId, { ...m, role: 'parent', child_ids: childIds });

// ---------- 6c. Optional profile photo ----------
// Shrink on the phone first, so the free 1 GB of storage lasts: 256 x 256 JPEG, usually 20 to 40 KB.
async function shrink(file) {
  const img = await createImageBitmap(file);
  const side = Math.min(img.width, img.height), c = document.createElement('canvas');
  c.width = c.height = 256;
  c.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 256, 256);
  return await new Promise(r => c.toBlob(r, 'image/jpeg', 0.8));
}
export async function myPhotoPath() {                        // my own photo, also before I am in any house
  const me = await currentUser(); if (!me) return null;
  const { data } = await sb.from('profiles').select('photo_path').eq('id', me.id).maybeSingle();
  return data?.photo_path || null;
}
export async function setMyPhoto(file) {
  if (!file.type.startsWith('image/')) throw new Error('Please choose a photo.');
  const me = await currentUser(), path = `${me.id}/photo.jpg`;
  const { error } = await sb.storage.from('photos').upload(path, await shrink(file), { upsert: true, contentType: 'image/jpeg' });
  if (error) throw new Error('Photo not saved: ' + error.message);
  const { error: e2 } = await sb.rpc('set_my_photo', { p: path });
  fail(e2);
  photoCache.delete(path);
  return path;
}
export async function removeMyPhoto() {
  const me = await currentUser();
  await sb.storage.from('photos').remove([`${me.id}/photo.jpg`]);
  const { error } = await sb.rpc('set_my_photo', { p: null });
  fail(error);
  photoCache.delete(`${me.id}/photo.jpg`);
}
// Admin removes an unsuitable photo: clear it in the database (logged), then delete the file.
// The screen asks "are you sure" first.
export async function adminRemovePhoto(h, u) {
  const { error } = await sb.rpc('remove_member_photo', { h, u });
  fail(error);
  await sb.storage.from('photos').remove([`${u}/photo.jpg`]);
  photoCache.delete(`${u}/photo.jpg`);
}
const photoCache = new Map();                                  // path -> { url, until }
export async function photoLink(path) {                       // works for 1 hour, then the app asks again
  if (!path) return null;
  const hit = photoCache.get(path);
  if (hit && hit.until > Date.now()) return hit.url;
  const { data } = await sb.storage.from('photos').createSignedUrl(path, 3600);
  const url = data?.signedUrl || null;
  if (url) photoCache.set(path, { url, until: Date.now() + 55 * 60 * 1000 });
  return url;
}

// ---------- 6d. Phone alerts (free web push, no SMS, no phone numbers) ----------
// The alert says only "New message from <house>": never the message text, so nothing private shows
// on a locked screen. The 'notify' edge function decides who gets it, from the database (push_targets).
// iPhone: alerts work only after "Add to Home Screen" (iOS 16.4 or newer), then open One House from there.
export const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
export const pushReady = () => pushSupported() && !VAPID_PUBLIC_KEY.includes('PASTE');
const keyBytes = b64 => { const p = '='.repeat((4 - b64.length % 4) % 4);
  const raw = atob((b64 + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(raw, ch => ch.charCodeAt(0)); };
export async function alertsOn() {
  if (!pushSupported() || Notification.permission !== 'granted') return false;
  const reg = await navigator.serviceWorker.getRegistration();
  return !!(await reg?.pushManager.getSubscription());
}
export async function turnOnAlerts() {
  if (!pushSupported()) throw new Error('This phone cannot show alerts from a web app. On iPhone, first add One House to your Home Screen.');
  if (!pushReady()) throw new Error('Alerts are not set up yet: the VAPID key is missing in config.js (guide 6e).');
  const answer = await Notification.requestPermission();
  if (answer !== 'granted') throw new Error('Alerts are blocked. Allow notifications for One House in your phone settings, then try again.');
  const reg = await navigator.serviceWorker.ready;
  const sub = await reg.pushManager.getSubscription()
           || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(VAPID_PUBLIC_KEY) });
  const j = sub.toJSON();
  const { error } = await sb.rpc('save_push', { endpoint: j.endpoint, p256dh: j.keys.p256dh, auth_key: j.keys.auth });
  fail(error, 'Alerts could not be turned on.');
  return true;
}
export async function turnOffAlerts() {
  if (!pushSupported()) return;
  const reg = await navigator.serviceWorker.getRegistration();
  const sub = await reg?.pushManager.getSubscription();
  if (!sub) return;
  await sb.from('push_subscriptions').delete().eq('endpoint', sub.endpoint);   // the rule lets me delete only my own
  await sub.unsubscribe();
}

// ---------- 7. Offline outbox ----------
const OUTBOX = 'onehouse-outbox';
function readOutbox() { try { return JSON.parse(localStorage.getItem(OUTBOX) || '[]'); } catch { return []; } }
function queueOffline(item) {
  const q = readOutbox(); const it = { ...item, localId: 'q' + Date.now(), at: new Date().toISOString() };
  q.push(it); localStorage.setItem(OUTBOX, JSON.stringify(q)); return it;
}
export const outboxFor = conversationId => readOutbox().filter(i => i.conversationId === conversationId);
export async function flushOutbox() {
  const q = readOutbox(); const left = [];
  for (const it of q) {
    try { await sendMessage(it.houseId, it.conversationId, it.body, it.kind, it.replyTo || null); }
    catch (e) { if (!navigator.onLine) left.push(it); else console.warn('Outbox message refused:', e.message); }
  }
  localStorage.setItem(OUTBOX, JSON.stringify(left));
  return q.length - left.length;                               // how many went
}

// ---------- Videos (18 Dec 2026, Imam): YouTube links in a TikTok-style feed ----------
// Only links and titles are stored. New videos from the school's channels wait for an admin's tick.
async function rpcData(name, args) { const { data, error } = await sb.rpc(name, args); fail(error); return data; }
export const VIDEO_CATS = ["Qur'an", 'Arabic', 'Hausa', 'Nasheeds', 'Computers', 'Maths', 'English', 'Science', 'Lessons', 'Parenting', 'School events'];   // Arabic and Nasheeds added 22 Dec 2026, Computers 26 Dec 2026 (Imam)
export const VIDEO_LEVELS = { all: 'All levels', nursery: 'Nursery', primary: 'Primary', jss: 'JSS', ss_science: 'SS Science', ss_arts: 'SS Arts' };
export const videoFeed        = h => rpcData('video_feed', { h }).then(d => d || []);
export const videoQueue       = h => rpcData('video_queue', { h }).then(d => d || []);
export const videoWaiting     = h => rpcData('video_waiting_count', { h }).then(n => n || 0);
export const videoDecide      = (v, allow) => rpcData('video_decide', { v, allow });
export const videoAdd         = (h, yt, short, title, category, levels) => rpcData('video_add', { h, yt, short, p_title: title, p_category: category, p_levels: levels });
export const videoLike        = (v, on) => rpcData('video_like', { v, on_off: on });
export const videoView        = v => rpcData('video_view', { v });
export const videoChannels    = h => rpcData('video_channels_list', { h }).then(d => d || []);
export const videoChannelAdd  = (h, cid, name, category, levels) => rpcData('video_channel_add', { h, cid, p_name: name, p_category: category, p_levels: levels });
export const videoChannelDrop = c => rpcData('video_channel_remove', { c });
export const videoCheckNow    = h => rpcData('video_check_now', { h });
export const classStreams     = h => rpcData('class_streams_list', { h }).then(d => d || []);
export const setClassStream   = (h, cls, stream) => rpcData('set_class_stream', { h, p_class: cls, p_stream: stream });
// Ask YouTube (through our database, which builds the address itself) for a video's title or a channel's id.
export async function youtubeLookup(houseId, kind, val) {
  const req = await rpcData('video_lookup_start', { h: houseId, kind, val });
  for (let i = 0; i < 10; i++) {
    await new Promise(r => setTimeout(r, 700));
    const res = await rpcData('video_lookup_result', { req });
    if (res?.status !== 'wait') return res;
  }
  return { status: 'fail' };
}
// Any YouTube link people paste: youtu.be/ID, watch?v=ID, /shorts/ID, /embed/ID, /live/ID
export function youtubeVideo(link) {
  let u; try { u = new URL(String(link).trim()); } catch { return null; }
  const host = u.hostname.replace(/^(www|m|music)\./, '');
  let id = null, short = false;
  if (host === 'youtu.be') id = u.pathname.slice(1).split('/')[0];
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const p = u.pathname.split('/').filter(Boolean);
    if (p[0] === 'watch') id = u.searchParams.get('v');
    else if (['shorts', 'embed', 'live', 'v'].includes(p[0])) { id = p[1]; short = p[0] === 'shorts'; }
  }
  return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? { id, short } : null;
}
// A channel link: youtube.com/@name, youtube.com/channel/UC..., or just @name
export function youtubeChannel(link) {
  const t = String(link).trim();
  if (/^@[A-Za-z0-9._-]{3,30}$/.test(t)) return t;
  if (/^UC[A-Za-z0-9_-]{22}$/.test(t)) return t;
  let u; try { u = new URL(t); } catch { return null; }
  if (!/^(www\.|m\.)?youtube\.com$/.test(u.hostname)) return null;
  const p = u.pathname.split('/').filter(Boolean);
  if (p[0]?.startsWith('@') && /^@[A-Za-z0-9._-]{3,30}$/.test(p[0])) return p[0];
  if (p[0] === 'channel' && /^UC[A-Za-z0-9_-]{22}$/.test(p[1] || '')) return p[1];
  return null;
}
export const videoThumb = id => 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg';
export const videoEmbed = (id, autoplay) => 'https://www.youtube-nocookie.com/embed/' + id + '?playsinline=1&rel=0&modestbranding=1' + (autoplay ? '&autoplay=1' : '');
export const videoShareText = v => '🎬 ' + v.title.replace(/\s+/g, ' ').slice(0, 150) + '\nhttps://youtu.be/' + v.youtube_id;
export function videoInMessage(body) {                        // a shared video: "🎬 title" then the youtu.be link
  const m = /^🎬 (.{1,150})\nhttps:\/\/youtu\.be\/([A-Za-z0-9_-]{11})$/.exec(body || '');
  return m ? { title: m[1], youtube_id: m[2] } : null;
}

// ---------- Child profiles (18 Dec 2026, Imam): parents see their own children; an admin opens one field to correct ----------
export const CHILD_FIELDS = [['full_name', 'Full name'], ['gender', 'Gender'], ['date_of_birth', 'Date of birth'], ['home_address', 'Home address'],
  ['parent_gsm', 'Parent phone'], ['other_gsm', 'Other phone'], ['blood_group', 'Blood group'], ['genotype', 'Genotype'], ['health_status', 'Health or disability']];
export const HEALTH_FIELDS = ['blood_group', 'genotype', 'health_status'];
export const CHILD_CHOICES = { gender: ['Male', 'Female'], genotype: ['AA', 'AS', 'SS', 'AC', 'SC', 'CC'], blood_group: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] };
export const childList        = h => rpcData('child_list', { h }).then(d => d || []);
export const childProfile     = c => rpcData('child_profile', { c });
export const childFieldOpen   = (c, f, note) => rpcData('child_field_open', { c, f, p_note: note || null });
export const childFieldSubmit = (r, val) => rpcData('child_field_submit', { r, val });
export const childFieldDecide = (r, approve) => rpcData('child_field_decide', { r, approve });
export const childCounts      = h => rpcData('child_field_counts', { h }).then(d => d || { waiting: 0, open_for_me: 0 });
export const videoNewCount = (h, since) => rpcData('video_new_count', { h, since: since || null }).then(n => n || 0);
