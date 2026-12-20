// One House loading screen (20 Dec 2026, Imam): the school's big logo and "Welcome to <school>" in the centre,
// "Powered by AHLIY IMAM Software Solutions" small at the bottom. The school is remembered on this phone after
// the first sign-in; before that, the One House logo shows. Names go on the screen as text, never as HTML.
// Chrome offers the install only once, early: keep it here so the app's Install button can use it later.
window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); window.__ohInstall = e; });
(function () {
  var app = document.getElementById('app'); if (!app) return;
  var saved = null;
  try { saved = JSON.parse(localStorage.getItem('oh-splash') || 'null'); } catch (e) { saved = null; }
  var okLogo = saved && typeof saved.logo === 'string' &&
    (/^https:\/\/aisoftwaresolutionsservices\.github\.io\//.test(saved.logo) || /^https:\/\/[a-z0-9]+\.supabase\.co\//.test(saved.logo));
  var main = document.createElement('main'); main.className = 'center splash';
  var img = document.createElement('img');
  img.className = 'splash-logo'; img.alt = '';
  img.src = okLogo ? saved.logo : 'icons/icon-192.png';
  var hi = document.createElement('p'); hi.className = 'splash-hi';
  hi.textContent = saved && saved.name ? 'Welcome to ' + String(saved.name).slice(0, 80) : 'One House is opening…';
  var spin = document.createElement('span'); spin.className = 'spinner big'; spin.setAttribute('aria-hidden', 'true');
  var foot = document.createElement('div'); foot.className = 'splash-foot';
  var ais = document.createElement('img'); ais.src = 'img/ais-logo-264.webp'; ais.alt = 'AHLIY IMAM Software Solutions logo'; ais.width = 56; ais.height = 58;
  var by = document.createElement('span'); by.textContent = 'Powered by AHLIY IMAM Software Solutions';
  foot.append(ais, by);
  main.append(img, hi, spin, foot);
  // 20 Dec 2026, Imam: keep the welcome on screen longer so people can read it (about 3 seconds), as a cover
  // over the app while it opens underneath; then it fades away. With no school remembered yet, it goes sooner.
  var cover = document.createElement('div'); cover.className = 'splash-cover'; cover.append(main);
  document.body.append(cover);
  setTimeout(function () { cover.classList.add('gone'); setTimeout(function () { cover.remove(); }, 400); }, saved && saved.name ? 3000 : 1200);
})();
