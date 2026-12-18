// One House Videos, DEMO (18 Dec 2026). A stand-alone page so Imam can see the idea before it goes into the app.
// Videos stay on YouTube; One House keeps only the link, title and category. Nothing here talks to Supabase:
// likes, views and added videos are kept on this phone only (localStorage) and are sample data.
'use strict';
(function () {
  const CATS = ['All', 'Lessons', "Qur'an", 'Parenting', 'School events'];
  const SAMPLES = [   // public YouTube videos, checked with YouTube's own oEmbed answer on 18 Dec 2026
    { id: 'aOUOmD5ZXqc', cat: "Qur'an", title: 'Learn Surah Al-Fatiha, memorize Quran', ch: 'Ilmykidstv', likes: 24, views: 131 },
    { id: '52ZlXsFJULI', cat: 'Lessons', title: 'Adding and subtracting fractions', ch: 'Khan Academy', likes: 17, views: 96 },
    { id: 'OB52Yd_ngdI', cat: 'Parenting', title: 'Tips for helping your child with homework', ch: 'Cleveland Clinic', likes: 12, views: 74 },
    { id: 'tKsIi1MH4lw', cat: 'Lessons', title: 'ABC phonics song with sounds', ch: "Rock 'N Learn", likes: 31, views: 158 },
    { id: '8ulCjh3lomg', cat: "Qur'an", title: 'Learn Surah Al-Fatiha with Tajweed', ch: 'Listen And Learn Islam', likes: 19, views: 88 },
    { id: 'RqjIrdrMLtk', cat: 'Parenting', title: 'How parents can help kids with homework', ch: 'Ann Dolin', likes: 9, views: 51 }
  ];
  const CHATS = [['Staff room', 'Group · 6 members'], ['JSS 2 Parents', 'Class group · Test Teacher is class master'], ['Muktar Suleman', 'Parent · private chat'], ['Official announcements', 'Only admins post here']];
  const KEY = 'oh-videos-demo-v1';
  const ICONS = {
    back: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
    heart: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
    eye: 'M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z',
    share: 'M14 9V5l7 7-7 7v-4.1c-5 0-8.5 1.6-11 5.1 1-5 4-10 11-11z',
    plus: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z',
    play: 'M8 5v14l11-7z',
    trash: 'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z'
  };

  // ---- small helpers (no innerHTML anywhere: text always goes in as text) ----
  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v);
    }
    for (const k of kids.flat()) if (k != null && k !== false) e.append(k);
    return e;
  }
  function icon(name) {
    const ns = 'http://www.w3.org/2000/svg';
    const s = document.createElementNS(ns, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'ic'); s.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS(ns, 'path'); p.setAttribute('d', ICONS[name]); p.setAttribute('fill', 'currentColor'); s.append(p); return s;
  }
  const count = n => n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace('.0', '') + 'K' : String(n);
  const thumb = id => 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg';
  function toast(text) {
    document.querySelector('.toast')?.remove();
    const t = h('div', { class: 'toast', role: 'status' }, text); document.body.append(t); setTimeout(() => t.remove(), 3200);
  }
  // Any YouTube link people paste: youtu.be/ID, watch?v=ID, /shorts/ID, /embed/ID, /live/ID
  function youtubeId(link) {
    let u; try { u = new URL(link.trim()); } catch { return null; }
    const host = u.hostname.replace(/^(www|m|music)\./, '');
    let id = null, short = false;
    if (host === 'youtu.be') id = u.pathname.slice(1).split('/')[0];
    else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      const parts = u.pathname.split('/').filter(Boolean);
      if (parts[0] === 'watch') id = u.searchParams.get('v');
      else if (['shorts', 'embed', 'live', 'v'].includes(parts[0])) { id = parts[1]; short = parts[0] === 'shorts'; }
    }
    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? { id, short } : null;
  }

  // ---- saved state on this phone ----
  let st; try { st = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { st = {}; }
  st.added ||= []; st.liked ||= {}; st.seen ||= {}; st.as ||= 'admin';
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
  const all = () => [...st.added, ...SAMPLES];
  let cat = 'All', soundOk = false, active = null, viewTimer = 0;

  // ---- top bar ----
  document.getElementById('back').append(icon('back'));
  document.getElementById('back').addEventListener('click', () => toast('In One House this goes back to Chats.'));
  document.querySelectorAll('.demo [data-as]').forEach(b => b.addEventListener('click', () => {
    st.as = b.dataset.as; save();
    document.querySelectorAll('.demo [data-as]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    draw(); toast(st.as === 'admin' ? 'Viewing as the school admin: you can add videos.' : 'Viewing as a parent: watch, like and share only.');
  }));
  document.querySelectorAll('.demo [data-as]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.as === st.as)));
  const chips = document.getElementById('chips');
  CATS.forEach(c => chips.append(h('button', { type: 'button', 'aria-pressed': String(c === cat), onclick: e => {
    cat = c; chips.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); draw();
  } }, c)));

  // ---- the feed ----
  const feed = document.getElementById('feed');
  const io = new IntersectionObserver(list => {
    for (const en of list) if (en.isIntersecting && en.intersectionRatio > 0.6) activate(en.target);
  }, { root: feed, threshold: [0.6] });

  function draw() {
    io.disconnect(); stop(); feed.replaceChildren(); feed.scrollTop = 0;
    const list = all().filter(v => cat === 'All' || v.cat === cat);
    if (!list.length) {
      feed.append(h('div', { class: 'empty' }, h('div', {},
        h('p', {}, cat === 'School events' ? 'No school event videos yet.' : 'No videos here yet.'),
        h('p', { style: 'font-size:13.5px' }, cat === 'School events' ? "Your school's own videos (prize day, sports day, graduation) go here once someone uploads them to the school's YouTube channel and pastes the link." : ''),
        st.as === 'admin' ? h('button', { type: 'button', style: 'border:0;border-radius:99px;background:#5b34d6;padding:12px 20px;margin-top:8px', onclick: addSheet }, 'Add a video') : null)));
      return;
    }
    list.forEach(v => feed.append(slide(v)));
    feed.querySelectorAll('.slide').forEach(s => io.observe(s));
  }

  function slide(v) {
    const liked = !!st.liked[v.id];
    const likes = v.likes + (liked ? 1 : 0), views = v.views + (st.seen[v.id] ? 1 : 0);
    const stage = h('div', { class: 'stage' }, h('img', { src: thumb(v.id), alt: '' }),
      h('button', { class: 'pl', type: 'button', 'aria-label': 'Play ' + v.title, onclick: () => { soundOk = true; play(s, v); } }, icon('play')));
    const likeBtn = h('button', { type: 'button', class: liked ? 'liked' : '', 'aria-pressed': String(liked), 'aria-label': 'Like', onclick: () => {
      st.liked[v.id] = !st.liked[v.id]; save();
      const on = !!st.liked[v.id];
      likeBtn.classList.toggle('liked', on); likeBtn.setAttribute('aria-pressed', String(on));
      likeBtn.lastChild.textContent = count(v.likes + (on ? 1 : 0));
    } }, h('span', { class: 'rb' }, icon('heart')), count(likes));
    const rail = h('div', { class: 'rail' },
      likeBtn,
      h('span', { class: 'eye', 'aria-label': views + ' views' }, h('span', { class: 'rb', style: 'width:48px;height:48px;border-radius:50%;display:grid;place-items:center' }, icon('eye')), h('span', { class: 'vc' }, count(views))),
      h('button', { type: 'button', 'aria-label': 'Share to a chat', onclick: () => shareSheet(v) }, h('span', { class: 'rb' }, icon('share')), 'Share'),
      st.as === 'admin' ? h('button', { type: 'button', class: 'add', 'aria-label': 'Add a video', onclick: addSheet }, h('span', { class: 'rb' }, icon('plus')), 'Add') : null,
      st.as === 'admin' && v.mine ? h('button', { type: 'button', 'aria-label': 'Remove this video', onclick: () => {
        st.added = st.added.filter(x => x.id !== v.id); save(); draw(); toast('Video removed from One House (it stays on YouTube).');
      } }, h('span', { class: 'rb' }, icon('trash')), 'Remove') : null);
    const info = h('div', { class: 'info' },
      h('span', { class: 'cat' }, v.cat),
      h('p', { class: 'tt' }, v.title),
      h('p', { class: 'by' }, (v.mine ? 'Added by you' : 'Added by Principal (test)') + ' · from ' + v.ch + ' on YouTube', h('span', { class: 'test' }, 'SAMPLE')));
    const s = h('section', { class: 'slide' + (v.short ? ' short' : ''), 'data-id': v.id },
      h('div', { class: 'bg', style: 'background-image:url(' + thumb(v.id) + ')' }), stage, rail, info);
    s._v = v;
    return s;
  }

  function activate(s) {
    if (active === s) return;
    stop(); active = s;
    if (soundOk) play(s, s._v);
  }
  function play(s, v) {
    if (active && active !== s) stop();
    active = s;
    const stage = s.querySelector('.stage');
    if (stage.querySelector('iframe')) return;
    const src = 'https://www.youtube-nocookie.com/embed/' + v.id + '?autoplay=1&playsinline=1&rel=0&modestbranding=1&loop=1&playlist=' + v.id;
    stage.replaceChildren(h('iframe', { src, title: v.title, allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowfullscreen: true, referrerpolicy: 'strict-origin-when-cross-origin' }));
    clearTimeout(viewTimer);
    viewTimer = setTimeout(() => {                       // counts one view per person after 3 seconds of watching
      if (st.seen[v.id]) return;
      st.seen[v.id] = 1; save();
      const vc = s.querySelector('.vc'); if (vc) vc.textContent = count(v.views + 1);
    }, 3000);
  }
  function stop() {                                       // swipe away: the old video stops, like TikTok
    clearTimeout(viewTimer);
    if (!active) return;
    const v = active._v, stage = active.querySelector('.stage');
    if (stage && stage.querySelector('iframe')) stage.replaceChildren(h('img', { src: thumb(v.id), alt: '' }),
      h('button', { class: 'pl', type: 'button', 'aria-label': 'Play ' + v.title, onclick: () => { soundOk = true; play(stage.parentElement, v); } }, icon('play')));
    active = null;
  }

  // ---- sheets ----
  function sheet(title, ...body) {
    const close = () => cover.remove();
    const cover = h('div', { class: 'sheet-cover', onclick: e => { if (e.target === cover) close(); } },
      h('div', { class: 'sheet', role: 'dialog', 'aria-label': title }, h('div', { class: 'grab' }), h('h2', {}, title), ...body));
    document.body.append(cover);
    return close;
  }
  function shareSheet(v) {
    const close = sheet('Share to a chat',
      CHATS.map(([name, sub]) => h('button', { type: 'button', class: 'row', onclick: () => {
        close();
        const c2 = sheet('Sent to ' + name + ' (demo)',
          h('p', { class: 'note' }, 'This is how it shows in the chat. Tapping the card opens this video in Videos.'),
          h('div', { class: 'bubble' }, h('div', { class: 'card' }, h('img', { src: thumb(v.id), alt: '' }),
            h('div', {}, h('b', {}, v.title), h('span', {}, '▶ One House video · ' + v.cat)))),
          h('button', { type: 'button', class: 'go', onclick: () => c2() }, 'OK'));
      } }, h('span', { class: 'av' }, name.split(' ').map(w => w[0]).join('').slice(0, 2)), h('span', {}, name, h('small', {}, sub)))),
      h('p', { class: 'note' }, 'Parents only see chats they are already in, so they can share to their class group or the school.'));
  }
  function addSheet() {
    const link = h('input', { type: 'url', inputmode: 'url', placeholder: 'Paste a YouTube link', 'aria-label': 'YouTube link', autocomplete: 'off' });
    const title = h('input', { type: 'text', placeholder: 'Title people will see', 'aria-label': 'Title', maxlength: '90' });
    const pick = h('select', { 'aria-label': 'Category' }, CATS.slice(1).map(c => h('option', { value: c }, c)));
    const prev = h('div', { class: 'prev' });
    const go = h('button', { type: 'button', class: 'go', disabled: true }, 'Add to Videos');
    let found = null;
    const check = async () => {
      found = youtubeId(link.value);
      prev.replaceChildren();
      go.disabled = !found || !title.value.trim();
      if (!found) { if (link.value.trim()) prev.append(h('p', { class: 'note' }, 'That is not a YouTube link yet.')); return; }
      prev.append(h('img', { src: thumb(found.id), alt: '' }), h('p', { class: 'note' }, found.short ? 'YouTube Short: fills the whole screen.' : 'YouTube video: shows across the screen.'));
      if (!title.value.trim()) {                          // try to fill the title from YouTube; if the phone blocks it, people type it
        try {
          const r = await fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + found.id));
          if (r.ok) { const j = await r.json(); if (!title.value.trim() && j.title) { title.value = String(j.title).slice(0, 90); found.ch = String(j.author_name || 'YouTube'); } }
          else if (r.status === 401 || r.status === 403) prev.append(h('p', { class: 'note' }, 'The owner does not allow this video to play inside other apps. Choose another one.'));
        } catch { /* type the title by hand */ }
        go.disabled = !found || !title.value.trim();
      }
    };
    link.addEventListener('input', check); link.addEventListener('paste', () => setTimeout(check, 0));
    title.addEventListener('input', () => { go.disabled = !found || !title.value.trim(); });
    const close = sheet('Add a video',
      h('label', {}, 'YouTube link'), link, prev,
      h('label', {}, 'Title'), title,
      h('label', {}, 'Category'), pick,
      h('p', { class: 'note' }, 'Only the link is saved. The video stays on YouTube, so it costs the school nothing.'),
      go);
    go.addEventListener('click', () => {
      if (!found) return;
      if (all().some(x => x.id === found.id)) { toast('That video is already in Videos.'); return; }
      st.added.unshift({ id: found.id, short: found.short, cat: pick.value, title: title.value.trim(), ch: found.ch || 'YouTube', likes: 0, views: 0, mine: true });
      save(); close(); cat = 'All';
      chips.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.textContent === 'All')));
      draw(); toast('Added. It is now first in Videos.');
    });
    link.focus();
  }

  // ---- first screen: one tap so videos can play with sound (phones need a tap first) ----
  draw();
  document.body.append(h('div', { class: 'start' }, h('div', {},
    h('p', { style: 'font-size:20px;font-weight:500;opacity:1' }, 'One House Videos'),
    h('p', {}, 'Swipe up for the next video, like TikTok.'),
    h('button', { type: 'button', onclick: e => { soundOk = true; e.currentTarget.closest('.start').remove(); const s = feed.querySelector('.slide'); if (s) play(s, s._v); } }, 'Start watching'))));
})();
