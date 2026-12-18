'use strict';
// רדיו ישראלי: נגן שידורים חיים. כל הכתובות נלקחו מהנגנים באתרים הרשמיים של התחנות.
const SG = 'https://gb25.streamgates.net/radios-audio/'; // ערוצים דיגיטליים של רדיוס 100FM
const KAN = 'https://kancdn.medonecdn.net/livedash/oil/kancdn-live/live/radio/';
const STATIONS = [
  {id:'kan88',   name:'כאן 88',          big:'88',  desc:'רוק, אלטרנטיבי וג׳אז', c1:'linear-gradient(135deg,#7b2ff7,#c13584)', type:'dash', urls:[KAN+'kan_88/live.livx']},
  {id:'eco99',   name:'99 אקו',          big:'99',  desc:'מוזיקה',               c1:'linear-gradient(135deg,#0f9b8e,#36c486)', type:'ice',  urls:['https://99.mediacast.co.il/99fm_aac']},
  {id:'glglz',   name:'גלגלצ',           big:'GL',  desc:'מוזיקה ותנועה',        c1:'linear-gradient(135deg,#ff6a00,#ee0979)', type:'ice',  urls:['https://glzwizzlv.bynetcdn.com/glglz_mp3']},
  {id:'glz',     name:'גלי צה״ל',        big:'GLZ', desc:'חדשות ותרבות',         c1:'linear-gradient(135deg,#2c5364,#4b7a3e)', type:'ice',  urls:['https://api.bynetcdn.com/Redirector/glz/glz/ICE-LIVE','https://glzwizzlv.bynetcdn.com/glz_mp3']},
  {id:'kanbet',  name:'כאן ב',           big:'ב',   desc:'חדשות ואקטואליה',      c1:'linear-gradient(135deg,#1e3c72,#2a5298)', type:'dash', urls:[KAN+'kan_reshet_bet/live.livx']},
  {id:'kangimel',name:'כאן גימל',        big:'ג',   desc:'מוזיקה ישראלית',       c1:'linear-gradient(135deg,#e65c00,#f9a825)', type:'dash', urls:[KAN+'kan_gimel/live.livx']},
  {id:'fm103',   name:'103FM',           big:'103', desc:'אקטואליה ושיחות',      c1:'linear-gradient(135deg,#c31432,#7a1f3d)', type:'ice',  urls:['https://cdn.cybercdn.live/103FM/Live/icecast.audio']},
  {id:'fm102',   name:'רדיו תל אביב 102', big:'102', desc:'מוזיקה ושיחות',       c1:'linear-gradient(135deg,#0072ff,#00a3c4)', type:'ice',  urls:['https://102.livecdn.biz/102fm_aac']},
  {id:'fm100',   name:'רדיוס 100FM',     big:'100', desc:'להיטים',               c1:'linear-gradient(135deg,#d4145a,#fbb03b)', type:'ice',  urls:['https://cdn.cybercdn.live/Radios_100FM/Audio/icecast.audio']},
  {id:'hits',    name:'100% להיטים',     big:'HIT', desc:'פופ ולהיטים',          c1:'linear-gradient(135deg,#f953c6,#b91d73)', type:'ice',  urls:[SG+'100Hits/icecast.audio']},
  {id:'top40',   name:'100% Top 40',     big:'40',  desc:'מצעד הלהיטים העולמי',  c1:'linear-gradient(135deg,#ee0979,#ff6a00)', type:'ice',  urls:[SG+'100Top40/icecast.audio']},
  {id:'israeli', name:'100% ישראלי',     big:'IL',  desc:'פופ ישראלי',           c1:'linear-gradient(135deg,#1488cc,#2b32b2)', type:'ice',  urls:[SG+'100Israeli/icecast.audio']},
  {id:'mizrachit',name:'100% מזרחית',    big:'מז',  desc:'מוזיקה מזרחית',        c1:'linear-gradient(135deg,#f7971e,#c0392b)', type:'ice',  urls:[SG+'100Mizrachit/icecast.audio']},
  {id:'hafla',   name:'100% חפלה',       big:'חפ',  desc:'מזרחית לשמחות',        c1:'linear-gradient(135deg,#e44d26,#f16529)', type:'ice',  urls:[SG+'91fm_digital_Hafla/icecast.audio']},
  {id:'medhot',  name:'ים תיכוני לוהט',  big:'ים',  desc:'ים תיכוני ומזרחי',     c1:'linear-gradient(135deg,#00b4db,#0083b0)', type:'ice',  urls:[SG+'91Hot/icecast.audio']},
];

const $ = s => document.querySelector(s);
const audio = $('#audio');
const ppBtn = $('#pp');
const ICON_PLAY = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
const ICON_STOP = '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>';
const ICON_WAIT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 3a9 9 0 1 0 9 9"><animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.9s" repeatCount="indefinite"/></path></svg>';

let cur = null;        // התחנה הנבחרת
let want = false;      // האם המשתמש רוצה שינגן
let shakaPlayer = null;
let shakaLoading = null;
let urlIdx = 0, tries = 0, retryTimer = null, token = 0;
let favs = JSON.parse(localStorage.getItem('radio_favs') || '[]');

function card(st){
  const b = document.createElement('button');
  b.className = 'st'; b.dataset.id = st.id;
  b.style.setProperty('--c1', st.c1);
  b.innerHTML = `<span class="big">${st.big}</span><span class="eq"><i></i><i></i><i></i></span>
    <span class="tx"><div class="nm">${st.name}</div><div class="ds">${st.desc}</div></span>`;
  const f = document.createElement('span');
  f.className = 'fav' + (favs.includes(st.id) ? ' on' : '');
  f.setAttribute('role','button'); f.setAttribute('aria-label','מועדף');
  f.textContent = favs.includes(st.id) ? '★' : '☆';
  f.addEventListener('click', e => { e.stopPropagation(); toggleFav(st.id); });
  b.appendChild(f);
  b.addEventListener('click', () => {
    if (cur && cur.id === st.id && want) stop(); else start(st);
  });
  return b;
}
function render(){
  const g = $('#grid'), fg = $('#favGrid');
  g.innerHTML = ''; fg.innerHTML = '';
  STATIONS.forEach(s => g.appendChild(card(s)));
  const fl = favs.map(id => STATIONS.find(s => s.id === id)).filter(Boolean);
  fl.forEach(s => fg.appendChild(card(s)));
  $('#favWrap').hidden = fl.length === 0;
  markCards();
}
function toggleFav(id){
  favs = favs.includes(id) ? favs.filter(x => x !== id) : [...favs, id];
  localStorage.setItem('radio_favs', JSON.stringify(favs));
  render();
}
function markCards(){
  document.querySelectorAll('.st').forEach(b => {
    const on = cur && b.dataset.id === cur.id;
    b.classList.toggle('cur', !!on);
    b.classList.toggle('playing', !!on && want && !audio.paused);
  });
}
function setState(kind, txt){
  const ns = $('#nowState');
  ns.className = kind === 'live' ? 'live' : kind === 'err' ? 'err' : '';
  $('#nowTxt').textContent = txt;
  ppBtn.disabled = !cur;
  if (kind === 'wait') { ppBtn.innerHTML = ICON_WAIT; ppBtn.setAttribute('aria-label','עצירה'); }
  else if (want) { ppBtn.innerHTML = ICON_STOP; ppBtn.setAttribute('aria-label','עצירה'); }
  else { ppBtn.innerHTML = ICON_PLAY; ppBtn.setAttribute('aria-label','נגן'); }
  if ('mediaSession' in navigator) navigator.mediaSession.playbackState = want && kind === 'live' ? 'playing' : (want ? 'none' : 'paused');
  markCards();
}

function loadShaka(){
  if (window.shaka) return Promise.resolve();
  if (!shakaLoading) shakaLoading = new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'lib/shaka-player.compiled.js';
    s.onload = () => { shaka.polyfill.installAll(); res(); };
    s.onerror = () => { shakaLoading = null; rej(new Error('shaka')); };
    document.head.appendChild(s);
  });
  return shakaLoading;
}
async function unloadAll(){
  clearTimeout(retryTimer);
  try { audio.pause(); } catch(e){}
  if (shakaPlayer) { const p = shakaPlayer; shakaPlayer = null; try { await p.destroy(); } catch(e){} }
  audio.removeAttribute('src');
  try { audio.load(); } catch(e){}
}

async function connect(){
  const my = ++token;
  const st = cur;
  setState('wait', 'מתחבר…');
  await unloadAll();
  if (my !== token) return;
  const url = st.urls[urlIdx % st.urls.length];
  try {
    if (st.type === 'dash') {
      await loadShaka();
      if (my !== token) return;
      const p = new shaka.Player();
      shakaPlayer = p;
      p.configure({ streaming: { lowLatencyMode:false, bufferingGoal:20, rebufferingGoal:3,
        retryParameters:{ maxAttempts:4, baseDelay:800, backoffFactor:1.6, timeout:15000 } } });
      let loaded = false;
      p.addEventListener('error', ev => { if (loaded && my === token) fail('dash ' + (ev.detail && ev.detail.code)); });
      await p.attach(audio);
      await p.load(url);
      loaded = true;
    } else {
      audio.src = url;
    }
    if (my !== token) return;
    await audio.play();
  } catch (e) {
    if (my !== token) return;
    if (e && e.name === 'NotAllowedError') { want = false; setState('', 'לחצו על נגן כדי להתחיל'); return; }
    fail(e && (e.code || e.message));
  }
}
function fail(why){
  if (!want) return;
  console.warn('stream error', cur && cur.id, why);
  tries++;
  if (tries > 6) { want = false; unloadAll(); setState('err', 'התחנה לא עונה כרגע. נסו שוב מאוחר יותר'); return; }
  urlIdx++;
  setState('err', navigator.onLine === false ? 'אין אינטרנט, מנסה שוב…' : 'החיבור נקטע, מתחבר מחדש…');
  clearTimeout(retryTimer);
  retryTimer = setTimeout(() => { if (want) connect(); }, Math.min(1500 * tries, 8000));
}

function start(st){
  cur = st; want = true; urlIdx = 0; tries = 0;
  localStorage.setItem('radio_last', st.id);
  $('#nowName').textContent = st.name;
  document.title = st.name + ' · רדיו ישראלי';
  setMeta(st);
  connect();
}
function stop(){
  want = false; token++;
  unloadAll();
  setState('', 'עצור. לחצו כדי לנגן');
}

function setMeta(st){
  if (!('mediaSession' in navigator)) return;
  try {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: st.name, artist: 'שידור חי', album: 'רדיו ישראלי',
      artwork: [{src:'icons/radio-192.png', sizes:'192x192', type:'image/png'},
                {src:'icons/radio-512.png', sizes:'512x512', type:'image/png'}]
    });
  } catch(e){}
}
function step(d){
  const i = cur ? STATIONS.findIndex(s => s.id === cur.id) : -1;
  start(STATIONS[(i + d + STATIONS.length) % STATIONS.length]);
}
if ('mediaSession' in navigator) {
  const ms = navigator.mediaSession;
  const h = (a, f) => { try { ms.setActionHandler(a, f); } catch(e){} };
  h('play', () => { if (cur) start(cur); });
  h('pause', stop);
  h('stop', stop);
  h('nexttrack', () => step(1));
  h('previoustrack', () => step(-1));
}

audio.addEventListener('playing', () => { if (want) { tries = 0; setState('live', 'בשידור חי'); } });
audio.addEventListener('waiting', () => { if (want) setState('wait', 'טוען…'); });
audio.addEventListener('pause', () => { if (want && !audio.ended) markCards(); });
audio.addEventListener('error', () => {
  if (!want || !audio.getAttribute('src') || (cur && cur.type === 'dash')) return;
  fail('media ' + (audio.error && audio.error.code));
});
audio.addEventListener('ended', () => { if (want) fail('ended'); });
// אם הזרם נתקע יותר מ־15 שניות, מתחברים מחדש
let lastT = 0, stuck = 0;
setInterval(() => {
  if (!want || !cur) { stuck = 0; return; }
  if (audio.currentTime !== lastT) { lastT = audio.currentTime; stuck = 0; return; }
  if (++stuck >= 15) { stuck = 0; fail('stuck'); }
}, 1000);
window.addEventListener('online', () => { if (want) { tries = 0; connect(); } });

ppBtn.addEventListener('click', () => { if (!cur) return; if (want) stop(); else start(cur); });

// כיבוי אוטומטי
let sleepTimer = null;
const sleepBtn = $('#sleepBtn'), sleepMenu = $('#sleepMenu');
sleepBtn.addEventListener('click', e => { e.stopPropagation(); sleepMenu.classList.toggle('open'); });
document.addEventListener('click', e => { if (!sleepMenu.contains(e.target)) sleepMenu.classList.remove('open'); });
sleepMenu.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
  clearTimeout(sleepTimer); sleepTimer = null;
  const m = +b.dataset.min;
  sleepBtn.classList.toggle('on', m > 0);
  sleepBtn.setAttribute('aria-label', m > 0 ? `כיבוי בעוד ${m} דקות` : 'כיבוי אוטומטי');
  if (m > 0) sleepTimer = setTimeout(() => { stop(); sleepBtn.classList.remove('on'); }, m * 60000);
  sleepMenu.classList.remove('open');
}));

render();
const last = STATIONS.find(s => s.id === localStorage.getItem('radio_last'));
if (last) { cur = last; $('#nowName').textContent = last.name; setMeta(last); setState('', 'לחצו על נגן'); }
else setState('', 'לא מנגן');

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
