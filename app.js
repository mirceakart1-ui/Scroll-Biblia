(function () {
'use strict';
const APP_VER = '9.72';
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const A = window.Android || null;
const WEB = !A;
const NR = A || window.SBNative || null; /* narrator + http bridge: Android, or the iPhone app (ios.js) */
const IOSG = !!(window.SBNative && window.SBNative.ios); /* iPhone app: blocking through Shortcuts automations */
const GB = A || (IOSG ? window.SBNative : null); /* blocking bridge */
const NOGATE = (WEB && !IOSG) || !!window.SB_LITE;
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const STANDALONE = (window.navigator.standalone === true) || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);

/* ---------- icons ---------- */
const I = {
  menu: '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-9.2-9.4C1.6 7.2 3.8 4 7.2 4c2 0 3.6 1.1 4.8 2.8C13.2 5.1 14.8 4 16.8 4c3.4 0 5.6 3.2 4.4 6.6C19.5 15.4 12 20 12 20z"/></svg>',
  save: '<svg viewBox="0 0 24 24"><path d="M6 3.8h12v17l-6-4.3-6 4.3z"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M12 6.5C10.3 5 7.8 4.3 4 4.3v14c3.8 0 6.3.7 8 2.2 1.7-1.5 4.2-2.2 8-2.2v-14c-3.8 0-6.3.7-8 2.2zM12 6.5v14"/></svg>',
  headphones: '<svg viewBox="0 0 24 24"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3.5" y="13.5" width="4" height="6.5" rx="1.5"/><rect x="16.5" y="13.5" width="4" height="6.5" rx="1.5"/></svg>',
  tags: '<svg viewBox="0 0 24 24"><path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.2 1.2 0 0 1 0 1.7l-7 7a1.2 1.2 0 0 1-1.7 0z"/><circle cx="8" cy="8" r="1.5"/></svg>',
  speaker: '<svg viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
  stop: '<svg viewBox="0 0 24 24"><rect x="6.5" y="6.5" width="11" height="11" rx="2"/></svg>',
  share: '<svg viewBox="0 0 24 24"><path d="M21.5 3.5 10.2 13.8M21.5 3.5l-7 17.5-4.3-7.2-7.2-4.3z"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  timer: '<svg viewBox="0 0 24 24"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.5 2M9.5 3h5"/></svg>',
  lock: '<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.5" r="1.3"/></svg>',
  unlock: '<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 7.6-1.7"/><circle cx="12" cy="15.5" r="1.3"/></svg>',
  access: '<svg viewBox="0 0 24 24"><circle cx="12" cy="4.5" r="1.8"/><path d="M5 8.5l7 1.5 7-1.5M12 10v4.5l-3 6M12 14.5l3 6"/></svg>',
  alert: '<svg viewBox="0 0 24 24"><path d="M12 3.5 21 19.5H3z"/><path d="M12 10v4.5M12 17.2v.3"/></svg>',
  shield: '<svg viewBox="0 0 24 24"><path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.3-7.5 9.5-4.3-1.2-7.5-4.9-7.5-9.5V6z"/><path d="M9 12l2.2 2.2L15.5 10"/></svg>',
  tree: '<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="2.3"/><circle cx="6" cy="18.5" r="2.3"/><circle cx="18" cy="18.5" r="2.3"/><path d="M12 7.3v4.2M6 16.2v-2.7h12v2.7"/></svg>',
  map: '<svg viewBox="0 0 24 24"><path d="M3 6.5l6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/></svg>',
  chron: '<svg viewBox="0 0 24 24"><path d="M3 12h18M3 9.5v5M21 9.5v5"/><rect x="5.5" y="3.5" width="6" height="4" rx="1"/><rect x="12.5" y="16.5" width="6" height="4" rx="1"/><path d="M8.5 7.5V12M15.5 12v4.5"/></svg>',
  cal: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4M8.5 14.5l2.2 2.2 4.6-4.6"/></svg>',
  chart: '<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  pen: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
  link: '<svg viewBox="0 0 24 24"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/></svg>',
  copy: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8"/></svg>',
  sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/></svg>',
  moon: '<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/></svg>',
  scroll: '<svg viewBox="0 0 24 24"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M9.5 9.5L12 7l2.5 2.5M9.5 14.5L12 17l2.5-2.5"/></svg>',
  bookplus: '<svg viewBox="0 0 24 24"><path d="M4 5.5A2 2 0 0 1 6 3.5h11v13H6a2 2 0 0 0-2 2z"/><path d="M4 18.5a2 2 0 0 0 2 2h11"/><path d="M10.5 7v6M7.5 10h6"/></svg>',
  bell: '<svg viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  dots: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  heartFill: '<svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-9.2-9.4C1.6 7.2 3.8 4 7.2 4c2 0 3.6 1.1 4.8 2.8C13.2 5.1 14.8 4 16.8 4c3.4 0 5.6 3.2 4.4 6.6C19.5 15.4 12 20 12 20z"/></svg>',
  shuffle: '<svg viewBox="0 0 24 24"><path d="M16 4h4v4M4 20 20 4M20 16v4h-4M14.5 14.5 20 20M4 4l5 5"/></svg>'
};

/* ---------- data / indexing ---------- */
const BIB = { ro: window.BIBLE_RO, en: window.BIBLE_EN };
/* Kiswahili mode: the Neno text takes the Romanian slot, laid out on the same verse grid (versification gaps stay empty) */
if (window.UI_SWD && window.BIBLE_SW_NENO && (() => { try { return JSON.parse(localStorage.getItem('scrollBiblia.v1') || '{}').uiLang === 'sw'; } catch (e) { return false; } })()) BIB.ro = window.BIBLE_RO.map((bk, b) => bk.map((ch, c) => ch.map((v, i) => ((window.BIBLE_SW_NENO[b] || [])[c] || [])[i] || '')));
const BK = { ro: window.BOOKS_RO, en: window.BOOKS_EN };
const VC = window.VCOUNT;
const NB = VC.length;
const OFF = []; const bookStart = []; let TOTAL = 0;
for (let b = 0; b < NB; b++) { bookStart[b] = TOTAL; OFF[b] = []; for (let c = 0; c < VC[b].length; c++) { OFF[b][c] = TOTAL; TOTAL += VC[b][c]; } }
function ref(g) {
  let lo = 0, hi = NB - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (bookStart[m] <= g) lo = m; else hi = m - 1; }
  const b = lo; let c = 0; const o = OFF[b];
  lo = 0; hi = o.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (o[m] <= g) lo = m; else hi = m - 1; }
  c = lo;
  return { b, c, v: g - o[c] };
}
const G = (b, c, v) => OFF[b][c] + v;
const TAGRE = /\{([^|}]*)\|([\d.]+)\}/g;
/* the KJV and the cross-references load in the background after the first verse is on screen */
const LAZY = {};
function loadData(name, cb) {
  const ok = { en: () => window.BIBLE_EN, xref: () => window.XREF }[name];
  if (ok()) { cb && cb(); return; } if (LAZY[name]) { cb && LAZY[name].push(cb); return; }
  LAZY[name] = cb ? [cb] : []; const sc = document.createElement('script'); sc.src = name === 'en' ? 'en_kjv.js' : 'xref.js';
  sc.onload = () => { if (name === 'en') { BIB.en = window.BIBLE_EN; delete NORMC.en; } const c = LAZY[name] || []; LAZY[name] = null; c.forEach(f => { try { f(); } catch (e) {} }); try { refresh(); } catch (e) {} };
  sc.onerror = () => { LAZY[name] = null; }; document.head.appendChild(sc);
}
const rawv = (g, l) => { const B = BIB[l]; if (!B) { if (l === 'en') loadData('en'); return ''; } const r = ref(g); return B[r.b][r.c][r.v]; };
const txt = (g, l) => { const a = altv(g, l); return a != null ? a : l === 'en' ? rawv(g, 'en').replace(TAGRE, '$1') : rawv(g, l); };
const isNT = g => ref(g).b >= 39;
function rich(g, l) {
  const alt = altv(g, l); if (alt != null) return alt.split(/([\p{L}\p{M}’'\-]+)/u).map((t, i) => i % 2 ? '<span class="w">' + esc(t) + '</span>' : esc(t)).join('');
  const raw = rawv(g, l);
  if (l === 'en') {
    const P = isNT(g) ? 'G' : 'H'; let out = '', last = 0, m; TAGRE.lastIndex = 0;
    while ((m = TAGRE.exec(raw))) { out += esc(raw.slice(last, m.index)); out += '<span class="w s" data-s="' + m[2].split('.').map(n => P + n).join(' ') + '">' + esc(m[1]) + '</span>'; last = m.index + m[0].length; }
    return out + esc(raw.slice(last));
  }
  return raw.split(/([\p{L}\p{M}’'\-]+)/u).map((t, i) => i % 2 ? '<span class="w">' + esc(t) + '</span>' : esc(t)).join('');
}
function origWords(g) {
  const raw = rawv(g, 'en'); const P = isNT(g) ? 'G' : 'H'; const out = []; let m; TAGRE.lastIndex = 0;
  while ((m = TAGRE.exec(raw))) m[2].split('.').forEach(n => { if (n !== '853') out.push({ en: m[1], s: P + n }); });
  return out;
}
const B36 = x => parseInt(x, 36);
function xrefs(g) { const s = (window.XREF || [])[g]; if (!s) return []; return s.split(',').map(t => { const [a, b] = t.split('-'); return { g: B36(a), span: b ? B36(b) : 0 }; }); }
function xlabel(x, l) { let s = slabel(x.g, l); if (x.span) { const r = ref(x.g + x.span), r0 = ref(x.g); s += r.c === r0.c ? '-' + (r.v + 1) : '–' + (r.c + 1) + ':' + (r.v + 1); } return s; }

const label = (g, l) => { const r = ref(g); return BK[l][r.b] + ' ' + (r.c + 1) + ':' + (r.v + 1); };
const BKA = { ro: ["Gen.", "Ex.", "Lev.", "Num.", "Deut.", "Ios.", "Jud.", "Rut", "1 Sam.", "2 Sam.", "1 Împ.", "2 Împ.", "1 Cron.", "2 Cron.", "Ezra", "Neem.", "Est.", "Iov", "Ps.", "Prov.", "Ecl.", "Cânt.", "Is.", "Ier.", "Plâng.", "Ezec.", "Dan.", "Osea", "Ioel", "Amos", "Obad.", "Iona", "Mica", "Naum", "Hab.", "Țef.", "Hag.", "Zah.", "Mal.", "Mat.", "Marc.", "Luca", "Ioan", "Fapt.", "Rom.", "1 Cor.", "2 Cor.", "Gal.", "Ef.", "Filip.", "Col.", "1 Tes.", "2 Tes.", "1 Tim.", "2 Tim.", "Tit", "Filim.", "Evr.", "Iac.", "1 Pet.", "2 Pet.", "1 Ioan", "2 Ioan", "3 Ioan", "Iuda", "Apoc."], en: ["Gen", "Exod", "Lev", "Num", "Deut", "Josh", "Judg", "Ruth", "1 Sam", "2 Sam", "1 Kgs", "2 Kgs", "1 Chr", "2 Chr", "Ezra", "Neh", "Esth", "Job", "Ps", "Prov", "Eccl", "Song", "Isa", "Jer", "Lam", "Ezek", "Dan", "Hos", "Joel", "Amos", "Obad", "Jonah", "Mic", "Nah", "Hab", "Zeph", "Hag", "Zech", "Mal", "Matt", "Mark", "Luke", "John", "Acts", "Rom", "1 Cor", "2 Cor", "Gal", "Eph", "Phil", "Col", "1 Thess", "2 Thess", "1 Tim", "2 Tim", "Titus", "Phlm", "Heb", "Jas", "1 Pet", "2 Pet", "1 John", "2 John", "3 John", "Jude", "Rev"] };
const slabel = (g, l) => { const r = ref(g); return BKA[l][r.b] + ' ' + (r.c + 1) + ':' + (r.v + 1); };
const VER = { ro: 'Cornilescu', en: 'KJV' };

/* ---------- storage ---------- */
const KEY = 'scrollBiblia.v1';
let S = { lang: 'ro', fs: 1, vm: 0, haptics: true, liked: {}, saved: {}, readPos: 0, days: {}, votd: '', recent: [], total: 0 };
try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(S, JSON.parse(raw)); else { S.bookArt = 0; S.bookInfo = 0; } } catch (e) {}
if (S.vfs == null) S.vfs = S.fs || 1; /* 9.17: the verse has its own size, separate from menus */
const I18N = {"Instalează din setări": "Install from settings", "Capitolul": "Chapter", "Salvate (": "Saved (", "(ajută ca alerta să nu mai apară) sau": "(helps the alert stop appearing) or", "(sau Samsung)": "(or Samsung)", ". După instalare poți retrage permisiunea.": ". After installing you can revoke the permission.", "1 activ": "1 active", "1 oră": "1 hour", "5 psalmi pe zi, pentru rugăciune": "5 psalms a day, for prayer", "= nu poți da scroll prin postări, Reels sau Explore, dar intri liber la mesaje. Pe ecranul de pauză ai și butonul „Mergi la mesaje”.": "= you can't scroll through posts, Reels or Explore, but messages stay open. The pause screen also has a “Go to messages” button.", "Accesibilitate": "Accessibility", "Accesibilitate – opțional": "Accessibility – optional", "Activă": "Active", "Activă până la": "Active until", "Actualizări": "Updates", "Ai atins „": "You tapped “", "Alege ce vrei să citești. Butonul „Tematic” din dreapta te aduce aici oricând.": "Choose what you want to read. The “Topics” button on the right brings you here anytime.", "Alege motorul": "Choose the engine", "Alege versetul": "Choose the verse", "Altă înregistrare · text ușor modernizat": "Different recording · slightly modernized text", "Amprentă SHA-256": "SHA-256 fingerprint", "Apasă pe semnul de carte de pe un verset.": "Tap the bookmark on a verse.", "Apasă încă o dată pentru confirmare": "Tap once more to confirm", "Aplicații verificate": "Watched apps", "Aplicații verificate:": "Watched apps:", "Aplicațiile alese rămân blocate până la ora asta, fără deblocare prin citit.": "The chosen apps stay blocked until this time, with no unlocking by reading.", "Aplicațiile alese sunt verificate": "The chosen apps are being watched", "Ascultă cu narator": "Listen with narrator", "Ascultă cu vocea telefonului": "Listen with the phone's voice", "Atinge de două ori un verset.": "Double-tap a verse.", "Atinge un verset pentru trimiteri și cuvintele originale.": "Tap a verse for cross-references and original words.", "Bara e ascunsă – versetele se numără în continuare": "Bar hidden – verses are still being counted", "Biblia parcursă": "Bible read", "Biblia într-un an": "The Bible in a year", "Bifează planul": "Select this plan", "Bifează un plan: bara de jos și tabul": "Select a plan: the bottom bar and the", "Biserica primară și scrisorile apostolilor": "The early church and the apostles' letters", "Blocare": "Blocking", "Blocare aplicații de scrolling": "Block scrolling apps", "Blocare totală": "Full block", "Blocare totală până la": "Full block until", "Blocarea totală e oprită": "Full block is off", "Blocat până la": "Blocked until", "Blochează până atunci": "Block until then", "Blochează până la ora…": "Block until time…", "Boală și vindecare": "Sickness and healing", "Capitolul curent, citit de un om, sincronizat cu versetele · necesită internet": "Current chapter, read by a person, synced with the verses · needs internet", "Caută în": "Searching", "Caută și alege": "Search & browse", "Caută și alege carte/capitol": "Search & choose book/chapter", "Caută „Scroll Biblia – pauză de la scroll” → Pornit": "Find “Scroll Biblia – pauză de la scroll” → On", "Ce dorești să citești?": "What would you like to read?", "Ce folosește aplicația și de ce": "What the app uses and why", "Ce vede blocarea și ce nu": "What blocking sees and what it doesn't", "Citește de aici": "Read from here", "Citește tot capitolul": "Read the whole chapter", "Citește înainte de scurtmetraje": "Read before short videos", "Citești versete ca să deblochezi": "Read verses to unlock", "Citirea cu voce nu e disponibilă aici": "Read-aloud isn't available here", "Confidențialitate și pași de instalare sigură": "Privacy and safe install steps", "Confidențialitate și siguranță": "Privacy & safety", "Contează doar versetele la care stai minimum 3 secunde. Detectarea „doar Shorts / doar Reels” depinde de versiunea aplicației YouTube/Instagram; dacă nu prinde, alege varianta „toată aplicația”.": "Only verses you stay on for at least 3 seconds count. Detecting “Shorts only / Reels only” depends on the YouTube/Instagram version; if it misses, choose “whole app”.", "Continuă cu ziua": "Continue with day", "Copiat": "Copied", "Copiază politica": "Copy the policy", "Cornilescu revizuită 2024 (EDCR)": "Cornilescu revised 2024 (EDCR)", "Credință": "Faith", "Cum e tradus în KJV": "How the KJV translates it", "Cuvinte englezești folosite": "English words used", "Cât trebuie să treacă până primești iar minutele libere": "How long until you get free minutes again", "Călăuzire": "Guidance", "Cărți": "Books", "Dacă butonul e gri („Setare restricționată”): Info aplicație → meniul ⋮ (sus-dreapta) → „Permite setările restricționate”, apoi revino aici.": "If the switch is grey (“Restricted setting”): App info → ⋮ menu (top right) → “Allow restricted settings”, then come back here.", "Datele mele": "My data", "Datele tale rămân pe telefon": "Your data stays on your phone", "De la Matei la Apocalipsa, ~3 capitole pe zi": "Matthew to Revelation, ~3 chapters a day", "Deblocare pentru": "Unlock for", "Deblochează pentru": "Unlock for", "Deloc": "None", "Deschide": "Open", "Deschide setările de voce": "Open voice settings", "Doar Reels blocat": "Only Reels blocked", "Doar Shorts blocat": "Only Shorts blocked", "Doar pentru blocarea Reels/Shorts/feed. Nu citește mesaje, nu trimite nimic.": "Only for blocking Reels/Shorts/feed. Doesn't read messages, sends nothing.", "După ce ai citit": "After you've read", "Ebraică (VT)": "Hebrew (OT)", "Ebraică ·": "Hebrew ·", "Evangheliile în 30 de zile": "The Gospels in 30 days", "Faptele și Epistolele în 40 de zile": "Acts and the Epistles in 40 days", "Feed": "Feed", "Feed, Reels, Explore blocate · mesajele libere": "Feed, Reels, Explore blocked · messages open", "Frică": "Fear", "Fără cont, fără reclame, fără urmărire. Nimic nu e trimis nicăieri.": "No account, no ads, no tracking. Nothing is sent anywhere.", "Fără deblocare, pe o perioadă": "No unlocking, for a set time", "Fără timp liber – se blochează imediat": "No free time – blocks immediately", "Greacă (NT)": "Greek (NT)", "Greacă ·": "Greek ·", "Griji și neliniște": "Worry and anxiety", "Ieșire text în vorbire": "Text-to-speech output", "Info aplicație": "App info", "Info aplicație → ⋮ → Permite setările restricționate": "App info → ⋮ → Allow restricted settings", "Instagram – doar Reels": "Instagram – Reels only", "Instagram – toată aplicația": "Instagram – whole app", "Instalează doar fișiere cu această amprentă. Dacă e alta, nu e aplicația ta.": "Only install files with this fingerprint. If it's different, it isn't your app.", "Internet – doar pentru narator": "Internet – only for the narrator", "Intrare negăsită:": "Entry not found:", "Ispită": "Temptation", "Lipsește vocea engleză": "English voice missing", "Lipsește vocea română": "Romanian voice missing", "Mai e un pas:": "One more step:", "Mai multe detalii → Instalează oricum": "More details → Install anyway", "Minim 3 secunde pe fiecare": "At least 3 seconds each", "Minute libere": "Free minutes", "Mulțumire": "Thankfulness", "Mânie și răbdare": "Anger and patience", "Mărime text": "Text size", "Narator": "Audio", "Narator uman (YouVersion)": "Human narrator (YouVersion)", "Naratorul merge doar în aplicația de pe telefon": "The narrator only works in the phone app", "Naratorul nu a pornit": "The narrator didn't start", "Nicio apariție.": "No occurrences.", "Nicio voce instalată pentru această limbă.": "No voice installed for this language.", "Niciun verset apreciat încă.": "No liked verses yet.", "Nimic salvat încă.": "Nothing saved yet.", "Noul Testament în 90 de zile": "New Testament in 90 days", "Nu acum": "Not now", "Nu am reușit să pornesc înregistrarea din YouVersion pentru acest capitol.": "I couldn't start the YouVersion recording for this chapter.", "Nu citește": "Doesn't read", "Nu există trimiteri pentru acest verset.": "No cross-references for this verse.", "O dată/zi": "Once a day", "Oprește blocarea (apasă de 2 ori)": "Stop blocking (tap twice)", "Oprește temporar sunetul când apare ecranul de pauză": "Mutes sound briefly while the pause screen shows", "Oprit": "Off", "Oprit – atinge ca să-l pornești": "Off – tap to turn it on", "Pauza de la scroll e activă": "Scroll break is on", "Pauza de la scroll e oprită": "Scroll break is off", "Pauză de la scroll": "Scroll break", "Pași de instalare sigură": "Safe install steps", "Pe zilele săptămânii": "By day of week", "Permite setările restricționate": "Allow restricted settings", "Plan": "Plan", "Plan activ": "Active plan", "Plan activ:": "Active plan:", "Plan debifat – bara arată progresul în Biblie": "Plan unselected – the bar shows Bible progress", "Planuri": "Plans", "Planuri de citire": "Reading plans", "Play Protect: „Aplicație nescanată”": "Play Protect: “Unscanned app”", "Politica a fost copiată": "Policy copied", "Politica de confidențialitate": "Privacy policy", "Pornește pauza ca să te ajute": "Turn on the break so it can help you", "Pornește serviciul din Accesibilitate": "Turn on the service in Accessibility", "Primele 60 din": "First 60 of", "Primești": "You get", "Progres pe cărți": "Progress by book", "Progresul în Biblie": "Bible progress", "Protecție": "Protection", "Protecție activă": "Protection on", "Protecție oprită": "Protection off", "Proverbele în 31 de zile": "Proverbs in 31 days", "Psalmii în 30 de zile": "Psalms in 30 days", "Putere și tărie": "Strength", "Reels": "Reels", "Referință": "Reference", "Reguli de deblocare": "Unlock rules", "Reia planul de la zero": "Restart the plan", "Resetează": "Reset", "Restul aplicației merge offline": "The rest of the app works offline", "Română": "Romanian", "Română + English": "Romanian + English", "Română · Cornilescu": "Romanian · Cornilescu", "Rugăciune": "Prayer", "Salvat": "Saved", "Salvat ✓": "Saved ✓", "Salvează": "Save", "Samsung Auto Blocker": "Samsung Auto Blocker", "Scroll Biblia folosește serviciul de accesibilitate": "Scroll Biblia uses the accessibility service", "Scroll blocat · mesajele libere": "Scrolling blocked · messages open", "Scroll în feed blocat": "Feed scrolling blocked", "Se pregătesc vocile…": "Preparing voices…", "Se încarcă dicționarul…": "Loading dictionary…", "Semnificație și origine": "Meaning and origin", "Serviciu de accesibilitate": "Accessibility service", "Setări": "Settings", "Setări restricționate": "Restricted settings", "Setări voce Android": "Android voice settings", "Setări → Administrare generală →": "Settings → General management →", "Setări → Permite": "Settings → Allow", "Shorts": "Shorts", "Singurătate": "Loneliness", "Speranță": "Hope", "Statistici zilnice": "Daily stats", "Statistici și progres": "Stats & progress", "Stop": "Stop", "Strong": "Strong", "Sunt de acord – deschide Accesibilitate": "I agree – open Accessibility", "Sâ": "Sa", "Te oprește la TikTok, Shorts, Reels": "Stops you at TikTok, Shorts, Reels", "Telefonul nu are instalată vocea": "The phone doesn't have this voice installed:", "Tematic": "Topics", "Texte: Biblia Dumitru Cornilescu (română) și King James Version cu numere Strong (engleză). Dicționar: Strong’s Hebrew & Greek. Trimiteri: OpenBible.info (Treasury of Scripture Knowledge și voturi).": "Texts: Dumitru Cornilescu Bible (Romanian) and King James Version with Strong's numbers (English). Dictionary: Strong's Hebrew & Greek. Cross-references: OpenBible.info (Treasury of Scripture Knowledge and votes).", "Textul din aplicație": "Same text as the app", "Textul din aplicație · sincronizare cea mai bună": "Same text as the app · best sync", "Timp liber înainte de blocare": "Free time before blocking", "Timpul liber revine după": "Free time comes back after", "Toate": "All", "Toate datele au fost șterse": "All data deleted", "Toată": "Whole app", "Toată Biblia, în ordine, ~3–4 capitole pe zi": "The whole Bible in order, ~3–4 chapters a day", "Toată aplicația blocată": "Whole app blocked", "Totul se păstrează doar pe telefon; aplicația funcționează fără internet.": "Everything stays on the phone; the app works without internet.", "Trimite": "Share", "Distribuie": "Share", "Trimite pentru scanare": "Send for scanning", "Tristețe și mângâiere": "Sadness and comfort", "Un capitol de înțelepciune pe zi": "One chapter of wisdom a day", "Verifică internetul și încearcă din nou. Între timp poți asculta cu vocea telefonului, tot aici.": "Check your internet and try again. Meanwhile you can listen with the phone's voice, right here.", "Verifică originalul": "Verify the original", "Versete apreciate": "Liked verses", "Versete de citit": "Verses to read", "Versete pe teme": "Verses by topic", "Versete pe zi": "Verses per day", "Versete salvate": "Saved verses", "Versete salvate, progres, planuri, setări – doar pe acest telefon": "Saved verses, progress, plans, settings – only on this phone", "Versetul": "Verse", "Versetul zilei": "Verse of the day", "Versiunea": "Version", "Vibrație la atingere": "Haptic feedback", "Viteză": "Speed", "Voce pentru citire": "Read-aloud voice", "Vocea 1 · ton grav": "Voice 1 · deep tone", "Vocea 1 · ton mediu": "Voice 1 · medium tone", "Vocile sunt cele instalate pe telefon (Google/Samsung). Pentru voci mai naturale: Setări → Ieșire text în vorbire → Google → Instalați datele vocale → alege varianta de calitate înaltă.": "These are the voices installed on the phone (Google/Samsung). For more natural voices: Settings → Text-to-speech output → Google → Install voice data → pick the high-quality option.", "YouTube – doar Shorts": "YouTube – Shorts only", "YouVersion are o singură înregistrare pentru fiecare traducere, așa că alegi între înregistrări diferite. ▶ pornește naratorul cu ea de la versetul curent.": "YouVersion has one recording per translation, so you choose between recordings. ▶ starts that narrator from the current verse.", "Ziua": "Day", "Mai mult": "More", "activă": "on", "americană": "American", "amestecat, pentru tine": "mixed, for you", "australiană": "Australian", "azi": "today", "britanică": "British", "calitate înaltă · online": "high quality · online", "ce aplicație e deschisă": "which app is open", "deblocări azi": "unlocks today", "din fișier APK": "from an APK file", "din plan terminată!": "of the plan done!", "doar ca să te ajute să nu mai dai scroll fără sens.": "only to help you stop mindless scrolling.", "doar când alegi tu": "only when you choose", "ebraică": "Hebrew", "ecranul de pauză": "the pause screen", "engleză": "English", "engleză (KJV)": "English (KJV)", "greacă": "Greek", "indiană": "Indian", "indisponibilă în browser": "not available in browser", "mai jos, sună mai bărbătesc": "lower, sounds more masculine", "mesajele, nu salvează ce e pe ecran și": "messages, doesn't save what's on screen and", "min": "min", "min, apoi se blochează": "min, then it blocks", "minute după ce ai citit": "minutes after reading", "minute libere înainte de blocare": "free minutes before blocking", "nu trimite nimic": "sends nothing", "opriri azi": "stops today", "opriri total": "stops total", "oprită": "off", "pe internet.": "over the internet.", "pornește serviciul „Scroll Biblia – pauză de la scroll” din Accesibilitate.": "turn on the “Scroll Biblia – pauză de la scroll” service in Accessibility.", "puțin mai jos": "slightly lower", "până": "until", "record zile": "best streak", "rezultate": "results", "română": "Romanian", "română (Cornilescu)": "Romanian (Cornilescu)", "română + engleză": "Romanian + English", "verset azi": "verse today", "versete": "verses", "versete azi": "verses today", "versete diferite parcurse": "different verses read", "versete total": "verses total", "versete/zi · total în perioadă:": "verses/day · period total:", "zi": "day", "zi la rând": "day streak", "zile": "days", "zile de recuperat": "days to catch up", "zile la rând": "day streak", "zile ·": "days ·", "· Biblia": "· Bible", "· Strong": "· Strong", "· acum mai ai până la": "· you now have until", "· apare în": "· appears in", "· azi ar fi ziua": "· today would be day", "· diacriticele nu contează · sau alege cartea de mai jos": "· diacritics don't matter · or choose a book below", "+ KJV · română, engleză sau pronunția din ebraică/greacă (agape, shalom, elohim) · toate formele cuvântului · sau alege cartea de mai jos": "+ Cornilescu · English, Romanian or Hebrew/Greek pronunciation (agape, shalom, elohim) · all word forms · or choose a book below", "· instalată": "· installed", "· oprit": "· off", "· pornit": "· on", "· ziua": "· day", "· între": "· between", "Îmbărbătare": "Encouragement", "Îmi place": "Like", "Înainte să pornești blocarea": "Before you turn on blocking", "Încearcă din nou": "Try again", "Început:": "Started:", "Înțelepciune": "Wisdom", "îți arată progresul lui. Fără plan bifat, bara arată progresul în toată Biblia.": "tab show its progress. With no plan selected, the bar shows progress through the whole Bible.", "Șterge toate datele (apasă de 2 ori)": "Delete all data (tap twice)", "Șterge versetele salvate, progresul, statisticile, planurile și setările de blocare. Textele Bibliei rămân.": "Deletes saved verses, progress, stats, plans and blocking settings. The Bible texts stay.", "și": "and", "și apasă „Înapoi” sau „Mesaje”": "and taps “Back” or “Messages”", "și, în TikTok / Instagram / YouTube / Facebook, dacă ești pe Reels, Shorts, feed sau mesaje.": "and, in TikTok / Instagram / YouTube / Facebook, whether you're on Reels, Shorts, feed or messages.", "Ține apăsat pe 🎧 Audio oricând ca să revii aici.": "Long-press 🎧 Audio anytime to come back here.", "Ține apăsat pe 🔊 oricând ca să schimbi vocea. Atinge ▶ ca s-o asculți.": "Long-press 🔊 anytime to change the voice. Tap ▶ to hear it.", "– Android întreabă dacă aplicația din care deschizi fișierul (ex. Fișierele mele) poate instala. Apasă": "– Android asks whether the app you open the file from (e.g. My Files) may install. Tap", "– Setări → Aplicații → Scroll Biblia → ⋮ →": "– Settings → Apps → Scroll Biblia → ⋮ →", "– apare la orice aplicație din afara magazinului. Alege": "– shows for any app from outside the store. Choose", "– dacă blochează instalarea: Setări → Securitate și confidențialitate → Auto Blocker → oprește temporar.": "– if it blocks the install: Settings → Security and privacy → Auto Blocker → turn off temporarily.", "– instalează versiunea nouă peste cea veche. Amprenta de mai jos rămâne aceeași, deci datele tale se păstrează.": "– install the new version over the old one. The fingerprint below stays the same, so your data is kept.", "”. Alege cuvântul corespunzător din lista de mai jos (textul românesc nu e aliniat cuvânt cu cuvânt cu originalul).": "”. Pick the matching word from the list below (the Romanian text isn't aligned word-by-word with the original).", "„Doar Shorts / doar Reels” depinde de versiunea YouTube/Instagram. Dacă nu prinde, alege Instagram – toată aplicația.": "“Shorts only / Reels only” depends on the YouTube/Instagram version. If it misses, choose Instagram – whole app.", "„Instalare din surse necunoscute”": "“Install unknown apps”", "„Setare restricționată” la Accesibilitate": "“Restricted setting” for Accessibility", "↺ Îl poți opri oricând din Setări → Accesibilitate.": "↺ You can turn it off anytime in Settings → Accessibility.", "⏱ 1 oră": "⏱ 1 hour", "⏱ 3 ore": "⏱ 3 hours", "⏱ 30 min": "⏱ 30 min", "▶ Începe": "▶ Starts", "⚙ → Instalați datele vocale →": "⚙ → Install voice data →", "⚠ Serviciul de accesibilitate nu e pornit": "⚠ The accessibility service is off", "✎ Alt număr de minute": "✎ Other number of minutes", "✎ Altă": "✎ Other", "✓ Afișează": "✓ Shows", "✓ Plan activ": "✓ Active plan", "✓ Pornit": "✓ On", "✓ Serviciul este activ": "✓ Service is on", "✓ Vede doar": "✓ Sees only", "✓ Ziua": "✓ Day", "✦ Versetul zilei": "✦ Verse of the day", "✨ Toate temele, amestecat": "✨ All topics, mixed", "🇷🇴 Română": "🇷🇴 Romanian", "🇷🇴 Română · Cornilescu": "🇷🇴 Romanian · Cornilescu", "🌅 Până la 7:00": "🌅 Until 7:00", "🌙 Până la 22:00": "🌙 Until 22:00", "🎧 Se pornește naratorul…": "🎧 Starting the narrator…", "📅 Toată ziua": "📅 All day", "🔊 Citire cu voce –": "🔊 Read aloud –", "🔒 Blocat până la": "🔒 Blocked until", "🔒 până": "🔒 until", "🕐 Până la ora…": "🕐 Until time…", "3 ore": "3 hours", "Alege un plan de citire": "Choose a reading plan", "Alege vocea": "Choose the voice", "Cap.": "Ch.", "‹ Cap.": "‹ Ch.", "Cuvinte originale –": "Original words –", "Dragoste": "Love", "Familie": "Family", "Iertare": "Forgiveness", "Niciun rezultat.": "No results.", "Noul Testament": "New Testament", "Vechiul Testament": "Old Testament", "Pace": "Peace", "Scos din salvate": "Removed from saved", "Statistici": "Stats", "Statistici resetate": "Stats reset", "Unde mai apare": "Where else it appears", "Versetele mele": "My verses", "Vocea": "Voice", "Vocea naratorului": "Narrator voice", "din": "of", "din Biblie": "of the Bible", "din magazin": "from a store", "din plan": "of plan", "minute": "minutes", "plan": "plan", "Apreciate (": "Liked (", "Trimiteri (": "Cross-references (", "Ambele": "Both", "Neverificat": "Not watched", "Bucurie": "Joy", "Audio": "Audio", "Progres resetat": "Progress reset", "Bravo! Ai citit": "Well done! You read", "deblocat": "unlocked", "Caută": "Search", "Meniu": "Menu", "Citește": "Read", "trimiteri": "cross-refs", "Permisiuni": "Permissions", "Date salvate local": "Data stored locally", "Sunet": "Sound", "Medie:": "Average:", "toate": "all"};
const UI_SW = S.uiLang === 'sw' && !!window.UI_SWD; /* Kiswahili: UI + Bible (Neno) + timeline; dictionaries stay in English */
const UI_EN = S.uiLang === 'en' || UI_SW;
if (UI_SW && window.BOOKS_SW) BK.ro = window.BOOKS_SW;
const L = (ro, en) => UI_SW ? (window.UI_SWD[en] != null ? window.UI_SWD[en] : en) : UI_EN ? en : ro;
const PRI = UI_EN && !UI_SW ? 'en' : 'ro', SEC = PRI === 'en' ? 'ro' : 'en';

const I18N_PH = { 'Caută: cuvinte, carte, „Ioan 3:16”, „G25”': 'Search: words, book, “John 3:16”, “G25”' };
function trTxt(t) { const k = t.trim(); if (!k) return t; let v = I18N[k]; if (v == null && UI_SW) v = k; if (v != null && UI_SW && window.UI_SWD[v] != null) v = window.UI_SWD[v]; return v == null ? t : t.replace(k, v); }
function T(s) { if (!UI_EN || typeof s !== 'string') return s; return s.replace(/(^|>)([^<>]+)(?=<|$)/g, (m, a, t) => a + trTxt(t)).replace(/placeholder="([^"]*)"/g, (m, p) => 'placeholder="' + (I18N_PH[p] || p) + '"'); }
let saveT = 0;
/* study notes live in IndexedDB (no 5 MB localStorage limit); everything else stays in localStorage */
const NDB = { db: null, ready: false, fallback: false };
function idb(cb) { if (NDB.db) { cb(NDB.db); return; } try { const r = indexedDB.open('scrollBiblia', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => { NDB.db = r.result; cb(NDB.db); }; r.onerror = () => cb(null); } catch (e) { cb(null); } }
function saveState() {
  /* notes are always copied to IndexedDB; they leave localStorage only when they grow past 1.5 MB */
  const nj = JSON.stringify(S.notes || []), big = nj.length > 1.5e6, drop = NDB.ready && !NDB.fallback && big;
  try { localStorage.setItem(KEY, JSON.stringify(S, function (k, v) { return drop && this === S && k === 'notes' ? undefined : v; })); } catch (e) {}
  if (NDB.ready && !NDB.fallback) idb(db => { if (!db) return; try { db.transaction('kv', 'readwrite').objectStore('kv').put(JSON.parse(nj), 'notes'); } catch (e) {} });
}
idb(db => {
  if (!db) { NDB.fallback = true; NDB.ready = true; return; }
  try { const rq = db.transaction('kv').objectStore('kv').get('notes');
    rq.onsuccess = () => { const v = rq.result; const had = JSON.stringify(S.notes || []);
      const newest = a => Math.max(0, ...(a || []).map(n => n.u || 0));
      if (Array.isArray(v) && v.length && (!S.notes || !S.notes.length || newest(v) > newest(S.notes))) S.notes = v; /* else keep localStorage's copy (first run after the update = migration) */
      NDB.ready = true; saveState();
      try { if (typeof STUDY !== 'undefined' && STUDY.open && had !== JSON.stringify(S.notes || [])) { closeStudy(); openStudy(); } } catch (e) {} };
    rq.onerror = () => { NDB.fallback = true; NDB.ready = true; };
  } catch (e) { NDB.fallback = true; NDB.ready = true; }
});
function persist() { clearTimeout(saveT); saveT = setTimeout(() => { saveT = 0; (window.requestIdleCallback || (f => setTimeout(f, 1)))(saveState, { timeout: 2500 }); }, 900); }
function flushSave() { if (saveT) { clearTimeout(saveT); saveT = 0; saveState(); } }
document.addEventListener('visibilitychange', () => { if (document.hidden) flushSave(); });
window.addEventListener('pagehide', flushSave);

const pad = n => (n < 10 ? '0' : '') + n;
const dayKey = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => dayKey(new Date());
function streak() {
  let n = 0; const d = new Date();
  if (!S.days[dayKey(d)]) d.setDate(d.getDate() - 1);
  while (S.days[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

/* ---------- "Pentru tine" algorithm ---------- */
const CUR_RAW = [[42,3,16],[44,8,28],[49,4,13],[23,29,11],[19,3,5],[19,3,6],[22,41,10],[5,1,9],[18,23,1],[18,23,4],[18,46,1],[18,46,10],[39,6,33],[39,11,28],[39,11,29],[49,4,6],[49,4,7],[44,12,2],[44,15,13],[44,5,8],[44,6,23],[44,8,38],[44,8,39],[47,2,20],[48,2,8],[48,2,9],[57,11,1],[57,13,5],[58,1,5],[59,5,7],[61,1,9],[61,4,8],[61,4,19],[45,13,4],[45,13,13],[46,5,17],[46,12,9],[22,40,31],[22,26,3],[22,53,5],[24,3,22],[24,3,23],[18,27,1],[18,34,8],[18,37,4],[18,37,5],[18,91,1],[18,91,2],[18,103,2],[18,118,24],[18,119,105],[18,121,1],[18,121,2],[18,139,14],[18,145,18],[18,147,3],[19,16,3],[19,18,10],[19,22,6],[20,3,1],[34,3,18],[32,6,8],[1,14,14],[4,31,6],[42,1,1],[42,8,12],[42,10,10],[42,11,25],[42,14,1],[42,14,6],[42,14,27],[42,15,5],[42,15,13],[42,16,33],[39,5,14],[39,5,16],[39,7,7],[39,19,26],[39,28,20],[40,9,23],[40,10,27],[41,1,37],[41,6,31],[43,1,8],[47,5,22],[47,5,23],[47,6,9],[48,4,32],[48,6,10],[49,1,6],[49,4,8],[50,3,23],[51,5,16],[51,5,17],[51,5,18],[53,4,12],[54,1,7],[54,3,16],[57,4,12],[57,12,1],[58,4,8],[59,2,9],[61,3,1],[65,3,20],[65,21,4],[8,16,7],[13,7,14],[15,8,10],[16,4,14],[17,19,25],[22,43,2],[22,54,10],[22,55,8],[22,55,9],[23,31,3],[23,33,3],[25,36,26],[26,3,17],[35,3,17],[38,3,10],[45,10,13],[45,16,14],[46,4,18],[18,16,11],[18,19,14],[18,30,5],[18,32,8],[18,51,10],[18,62,1],[18,73,26],[18,84,11],[18,100,4]];
const CUR = CUR_RAW.filter(([b, c, v]) => VC[b] && VC[b][c - 1] >= v).map(([b, c, v]) => G(b, c - 1, v - 1));
window.__CUR_OK = CUR.length + '/' + CUR_RAW.length;

// chapters with genealogies / lists (1-based) to skip in random feed
const SKIP = { 0: [5, 10, 11, 36, 46], 3: [1, 2, 3, 4, 7, 26, 33, 34], 5: [12, 13, 15, 16, 17, 18, 19, 21], 12: [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 23, 24, 25, 26, 27], 14: [2, 8, 10], 15: [3, 7, 10, 11, 12], 1: [6, 25, 26, 27, 28, 30, 35, 36, 37, 38, 39], 2: [1, 2, 3, 4, 5, 6, 7, 11, 12, 13, 14, 15], 25: [40, 41, 42, 43, 45, 46, 47, 48] };
const skipSet = new Set(); for (const b in SKIP) SKIP[b].forEach(c => skipSet.add(b + ':' + (c - 1)));
skipSet.add('39:0'); skipSet.add('41:2');
const BASEW = VC.map((_, b) => {
  if (b === 18) return 4; if (b === 19) return 2.5; if (b >= 39 && b <= 42) return 2.4; if (b >= 44 && b <= 64) return 2.6;
  if (b === 22) return 1.8; if (b === 65 || b === 43) return 1.2; if ([2, 3, 12, 13, 14, 15, 25].includes(b)) return .35; return .8;
});
function weights() {
  const w = BASEW.slice();
  for (const g in S.liked) { const r = ref(+g); w[r.b] += .35; }
  for (const g in S.saved) { const r = ref(+g); w[r.b] += .35; }
  return w;
}
const recentSet = new Set(S.recent);
function markRecent(g) { S.recent.push(g); recentSet.add(g); if (S.recent.length > 600) recentSet.delete(S.recent.shift()); }
function randomVerse() {
  const w = weights(); const sum = w.reduce((a, b) => a + b, 0);
  for (let tries = 0; tries < 60; tries++) {
    let x = Math.random() * sum, b = 0; while (x > w[b]) { x -= w[b]; b++; }
    b = Math.min(b, NB - 1);
    const c = Math.floor(Math.random() * VC[b].length);
    if (skipSet.has(b + ':' + c)) continue;
    const v = Math.floor(Math.random() * VC[b][c]);
    const g = G(b, c, v);
    if (recentSet.has(g)) continue;
    const t = BIB.ro[b][c][v]; const L = t.length;
    if (L < 45 || L > 300) continue;
    if (/^(și|Şi|Și)\b/i.test(t) && tries < 40) continue; // avoid verses that start mid-thought
    return g;
  }
  return Math.floor(Math.random() * TOTAL);
}
let fyCount = 0;
function nextForYou() {
  if (S.topic && TOPICS.find(t => t[0] === S.topic)) return nextTopic();
  fyCount++;
  if (fyCount % 5 === 0) {
    const pool = CUR.filter(g => !recentSet.has(g));
    if (pool.length) return { g: pool[Math.floor(Math.random() * pool.length)] };
  }
  return { g: randomVerse() };
}
function verseOfDay() {
  const d = new Date(); const n = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5) + d.getFullYear() * 7;
  return CUR[n % CUR.length];
}

/* ---------- reading plans ---------- */
const PLANS = [
  { id: 'an', t: L('Biblia într-un an', 'The Bible in a year'), d: L('Toată Biblia, în ordine, ~3–4 capitole pe zi', 'The whole Bible in order, ~3–4 chapters a day'), books: [0, 66], days: 365 },
  { id: 'cron', t: L('Biblia cronologic într-un an', 'Chronological Bible in a year'), d: L('Toată Biblia în ordinea evenimentelor: Iov după Geneza 11, Psalmii lângă David, prorocii lângă împărații lor, epistolele în Faptele apostolilor', 'The whole Bible in the order events happened'), seq: [[0,1,11],[17,1,42],[0,12,50],[1,1,40],[2,1,27],[3,1,36],[4,1,34],[18,90,90],[5,1,24],[6,1,21],[7,1,4],[8,1,31],[12,1,10],[9,1,24],[12,11,29],[18,1,72],[10,1,11],[13,1,9],[19,1,31],[21,1,8],[20,1,12],[18,73,89],[10,12,22],[13,10,20],[11,1,8],[30,1,1],[28,1,3],[11,9,14],[13,21,25],[31,1,4],[29,1,9],[11,15,16],[13,26,28],[27,1,14],[22,1,39],[32,1,7],[11,17,20],[13,29,32],[18,91,110],[11,21,23],[13,33,35],[33,1,3],[35,1,3],[23,1,52],[34,1,3],[11,24,25],[13,36,36],[24,1,5],[25,1,48],[26,1,12],[22,40,66],[14,1,6],[36,1,2],[37,1,14],[18,111,150],[16,1,10],[14,7,10],[15,1,13],[38,1,4],[41,1,3],[39,1,4],[42,1,4],[40,1,16],[39,5,28],[41,4,24],[42,5,21],[43,1,14],[58,1,5],[47,1,6],[43,15,18],[51,1,5],[52,1,3],[43,19,19],[45,1,16],[46,1,13],[44,1,16],[43,20,28],[48,1,6],[49,1,4],[50,1,4],[56,1,1],[53,1,6],[55,1,3],[59,1,5],[57,1,13],[54,1,4],[60,1,3],[64,1,1],[61,1,5],[62,1,1],[63,1,1],[65,1,22]], days: 365 },
  { id: 'nt90', t: L('Noul Testament în 90 de zile', 'New Testament in 90 days'), d: L('De la Matei la Apocalipsa, ~3 capitole pe zi', 'Matthew to Revelation, ~3 chapters a day'), books: [39, 66], days: 90 },
  { id: 'ev30', t: L('Evangheliile în 30 de zile', 'The Gospels in 30 days'), d: 'Matei, Marcu, Luca, Ioan', books: [39, 43], days: 30 },
  { id: 'fe40', t: L('Faptele și Epistolele în 40 de zile', 'Acts and the Epistles in 40 days'), d: L('Biserica primară și scrisorile apostolilor', 'The early church and the apostles\' letters'), books: [43, 65], days: 40 },
  { id: 'ps30', t: L('Psalmii în 30 de zile', 'Psalms in 30 days'), d: L('5 psalmi pe zi, pentru rugăciune', '5 psalms a day, for prayer'), books: [18, 19], days: 30 },
  { id: 'pr31', t: L('Proverbele în 31 de zile', 'Proverbs in 31 days'), d: L('Un capitol de înțelepciune pe zi', 'One chapter of wisdom a day'), books: [19, 20], days: 31 }
];
const PCACHE = {};
function planData(id) {
  if (PCACHE[id]) return PCACHE[id];
  const P = PLANS.find(p => p.id === id); const ch = [];
  if (P.seq) P.seq.forEach(([b, c0, c1]) => { for (let c = c0 - 1; c < c1; c++) ch.push([b, c, VC[b][c]]); });
  else for (let b = P.books[0]; b < P.books[1]; b++) for (let c = 0; c < VC[b].length; c++) ch.push([b, c, VC[b][c]]);
  const tot = ch.reduce((a, x) => a + x[2], 0); const days = []; let i = 0, cum = 0;
  for (let d = 0; d < P.days; d++) {
    const left = P.days - d; const day = [];
    if (d === P.days - 1) { while (i < ch.length) { day.push(ch[i]); cum += ch[i++][2]; } }
    else {
      const target = tot * (d + 1) / P.days;
      do { day.push(ch[i]); cum += ch[i++][2]; } while (i < ch.length - (left - 1) && Math.abs(cum + ch[i][2] - target) < Math.abs(cum - target));
    }
    days.push(day);
  }
  const verses = [], dayOf = [], dayStart = [];
  days.forEach((day, d) => { dayStart.push(verses.length); day.forEach(([b, c, n]) => { for (let v = 0; v < n; v++) { verses.push(G(b, c, v)); dayOf.push(d); } }); });
  return PCACHE[id] = { P, days, verses, dayOf, dayStart };
}
function planState(id) { S.plans = S.plans || {}; return S.plans[id] || (S.plans[id] = { start: today(), done: {}, pos: 0 }); }
/* verses read *inside* the plan (since it started) – only these complete a day */
const PBITS = {};
function planBits(id) {
  if (PBITS[id]) return PBITS[id];
  const pd = planData(id), st = planState(id), n = Math.ceil(pd.verses.length / 8); const a = new Uint8Array(n);
  if (st.rb) { try { const bin = atob(st.rb); for (let i = 0; i < Math.min(n, bin.length); i++) a[i] = bin.charCodeAt(i); } catch (e) {} }
  return PBITS[id] = a;
}
function planIdx(id) { const pd = planData(id); if (!pd.idx) { pd.idx = new Map(); pd.verses.forEach((g, i) => pd.idx.set(g, i)); } return pd.idx; }
function planMark(id, g) {
  const i = planIdx(id).get(g); if (i == null) return -1;
  const a = planBits(id); if (!(a[i >> 3] & (1 << (i & 7)))) { a[i >> 3] |= 1 << (i & 7); let s2 = ''; for (let k = 0; k < a.length; k++) s2 += String.fromCharCode(a[k]); planState(id).rb = btoa(s2); }
  return planData(id).dayOf[i];
}
const planHas = (id, i) => !!(planBits(id)[i >> 3] & (1 << (i & 7)));
/* schedule status: 'done' | 'late' (overdue) | 'today' | 'ahead' */
function dayStatus(id, d) {
  const pd = planData(id), st = planState(id); if (dayStat(pd, st, d).done) return 'done';
  const cal = planCalendarDay(id) - 1; return d < cal ? 'late' : d === cal ? 'today' : 'ahead';
}
function planBehind(id) { const pd = planData(id), st = planState(id), cal = Math.min(planCalendarDay(id) - 1, pd.days.length); let n = 0; for (let d = 0; d < cal; d++) if (!dayStat(pd, st, d).done) n++; return n; }
function dayLabel(day, l) {
  const parts = []; let cur = null;
  day.forEach(([b, c]) => { if (cur && cur.b === b && cur.c2 === c - 1) cur.c2 = c; else { cur = { b, c1: c, c2: c }; parts.push(cur); } });
  return parts.map(x => BK[l][x.b] + ' ' + (x.c1 + 1) + (x.c2 > x.c1 ? '–' + (x.c2 + 1) : '')).join('; ');
}
function dayStat(pd, st, d) {
  const a = pd.dayStart[d], e = d + 1 < pd.days.length ? pd.dayStart[d + 1] : pd.verses.length; let r = 0;
  const id = pd.P.id; for (let i = a; i < e; i++) r += planHas(id, i) ? 1 : 0;
  return { read: st.done[d] ? e - a : r, tot: e - a, done: !!st.done[d] || r === e - a };
}
function planProgress(id) {
  const pd = planData(id), st = planState(id); let r = 0, dd = 0, first = -1;
  for (let d = 0; d < pd.days.length; d++) { const x = dayStat(pd, st, d); r += x.read; if (x.done) dd++; else if (first < 0) first = d; }
  return { p: pct(r, pd.verses.length), daysDone: dd, next: first < 0 ? pd.days.length - 1 : first, total: pd.days.length };
}
function planCalendarDay(id) { const st = planState(id); return Math.floor((new Date(today() + 'T12:00:00') - new Date(st.start + 'T12:00:00')) / 864e5) + 1; }

/* ---------- human narrator (YouVersion) ---------- */
const USFM = 'GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV'.split(' ');
const NARR_VERS = {
  ro: [{ id: 191, ab: 'VDC', t: 'Cornilescu 1924 (VDC)', d: L('Textul din aplicație · sincronizare cea mai bună', 'Same text as the app · best sync') }, { id: 2311, ab: 'EDCR', t: L('Cornilescu revizuită 2024 (EDCR)', 'Cornilescu revised 2024 (EDCR)'), d: L('Doar Noul Testament · la Vechiul Testament se folosește VDC', 'New Testament only · Old Testament uses VDC') }],
  en: [{ id: 1, ab: 'KJV', t: 'King James Version (KJV)', d: L('Textul din aplicație', 'Same text as the app') }]
};
function narrVer(l) { const k = (S.narrVer || {})[l]; return NARR_VERS[l].find(v => v.ab === k) || NARR_VERS[l][0]; }
function narrVerFor(g, l) { const v = narrVer(l); return v.ab === 'EDCR' && ref(g).b < 39 ? NARR_VERS.ro[0] : v; } /* EDCR audio exists only for the New Testament */
function narratorUrl(g, l) { const r = ref(g); const v = narrVerFor(g, l); return 'https://www.bible.com/audio-bible/' + v.id + '/' + USFM[r.b] + '.' + (r.c + 1) + '.' + v.ab; }
function openNarrVoices() {
  const sec = l => '<div class="sec">' + (l === 'ro' ? L('🇷🇴 Română', '🇷🇴 Romanian') : '🇬🇧 English') + '</div>' + NARR_VERS[l].map(v => { const on = narrVer(l).ab === v.ab; return '<div class="vrow ' + (on ? 'on' : '') + '" data-nl="' + l + '" data-nv="' + v.ab + '"><span class="chk">' + (on ? '✓' : '') + '</span><span class="bt"><b>' + v.t + '</b><small>' + v.d + '</small></span><button class="vplay" data-pl="' + l + '" data-pv="' + v.ab + '">▶</button></div>'; }).join('');
  const h = L('<p class="hint" style="margin-top:0">YouVersion are o singură înregistrare pentru fiecare traducere, așa că alegi între înregistrări diferite. ▶ pornește naratorul cu ea de la versetul curent.</p>', '<p class="hint" style="margin-top:0">YouVersion has one recording per translation, so you choose between recordings. ▶ starts that narrator from the current verse.</p>') + (UI_SW ? '<div class="sec">🇹🇿 Kiswahili</div><p class="hint">' + window.UI_SWD['__narr_sw'] + '</p>' : sec('ro')) + sec('en') + L('<p class="hint">Ține apăsat pe 🎧 Audio oricând ca să revii aici.</p>', '<p class="hint">Long-press 🎧 Audio anytime to come back here.</p>');
  openSheet(L('Vocea naratorului', 'Narrator voice'), '<button class="btn" id="toSleep" style="margin-bottom:12px">' + I.moon + ' ' + L('Noapte bună · timer de somn', 'Good night · sleep timer') + '</button>' + h, body => {
    body.querySelector('#toSleep').onclick = () => openSleep(true);
    const pick = (l, ab) => { S.narrVer = S.narrVer || {}; S.narrVer[l] = ab; persist(); haptic(); };
    body.querySelectorAll('.vrow').forEach(r => r.onclick = e => { if (e.target.closest('.vplay')) return; pick(r.dataset.nl, r.dataset.nv); sheetStack.pop(); openNarrVoices(); if (NARR.on) { const g = curG(); narrStop(); narrStart(g); } });
    body.querySelectorAll('.vplay').forEach(b => b.onclick = () => { pick(b.dataset.pl, b.dataset.pv); if (b.dataset.pl === 'en') S.lang = 'en'; else if (S.lang === 'en') S.lang = 'ro'; persist(); const g = curG(); closeSheet(); if (NARR.on) narrStop(); narrStart(g); });
  }, sheetOpen());
}
const NARR = { on: false, b: -1, c: -1, base: 0, cum: [], tot: 1, intro: 2.5, d: 0, idx: -1, auto: false, seekTo: -1, loading: false };
function narrPrep(b, c) {
  const l = S.lang === 'en' ? 'en' : 'ro'; NARR.b = b; NARR.c = c; NARR.base = G(b, c, 0); NARR.lang = l;
  NARR.cum = [0]; for (let v = 0; v < VC[b][c]; v++) NARR.cum.push(NARR.cum[v] + txt(G(b, c, v), l).length + 14);
  NARR.tot = NARR.cum[NARR.cum.length - 1]; NARR.d = 0; NARR.idx = -1; NARR.loading = true; NARR.tim = null; NARR.startV = 0;
}
const narrTime = i => NARR.tim && NARR.tim[i] != null ? NARR.tim[i] : NARR.intro + (NARR.d - NARR.intro) * NARR.cum[i] / NARR.tot;
/* real verse start times from the YouVersion page (same recording) → exact scroll sync */
window.onNarrTiming = list => {
  if (!NARR.on || !Array.isArray(list)) return; const n = VC[NARR.b][NARR.c], tim = new Array(n).fill(null);
  list.forEach(x => { const m = String(x[0]).split('+')[0].match(/\.(\d+)$/); if (!m) return; const v = +m[1] - 1; if (v >= 0 && v < n && isFinite(x[1]) && tim[v] == null) tim[v] = +x[1]; });
  if (tim.filter(x => x != null).length < Math.max(2, n * 0.8)) return; /* partial timing → keep the length-based estimate */
  if (tim[0] == null) tim[0] = 0;
  for (let i = 1; i < n; i++) if (tim[i] == null) { let j = i; while (j < n && tim[j] == null) j++; const a = tim[i - 1], e = j < n ? tim[j] : a + 4 * (j - i + 1); for (let k = i; k < j; k++) tim[k] = a + (e - a) * (k - i + 1) / (j - i + 1); i = j; }
  NARR.tim = tim;
  if (NARR.startV > 0 && NARR.d) { NR.narrSeek(tim[NARR.startV]); NARR.idx = NARR.startV; } NARR.startV = 0;
};
function narrIdxAt(t) { if (NARR.tim) { let i = 0; while (i < NARR.tim.length - 1 && NARR.tim[i + 1] <= t + 0.15) i++; return i; } if (t <= NARR.intro) return 0; const x = (t - NARR.intro) / Math.max(1, NARR.d - NARR.intro) * NARR.tot; let i = 0; while (i < NARR.cum.length - 2 && NARR.cum[i + 1] <= x) i++; return i; }
function narrStart(g) {
  if (UI_SW && S.lang !== 'en') { NARR.on = false; ttsStart(); return; } /* no YouVersion recording of this Swahili text: read it with the phone's Swahili voice */
  if (!NR || !NR.narrStart) { toast(L('Naratorul merge doar în aplicația de pe telefon', 'The narrator only works in the phone app')); return; }
  if (TTS.on) ttsStop();
  const r = ref(g); NARR.on = true; narrPrep(r.b, r.c); NARR.seekTo = r.v; NARR.startV = r.v;
  if (narrVer(NARR.lang).ab === 'EDCR' && r.b < 39) toast(L('EDCR are audio doar pentru Noul Testament · se folosește VDC', 'EDCR audio is New Testament only · using VDC'));
  if (mode === T('plan')) refresh(); /* reading plan: stay in the plan, the narrator follows its verses */
  else if (mode !== 'read' || curG() !== g) setMode('read', g); else refresh();
  NR.narrStart(narratorUrl(g, NARR.lang));
  toast(L('🎧 Se pornește naratorul…', '🎧 Starting the narrator…'));
}
function narrStop() { NARR.on = false; try { NR && NR.narrStop && NR.narrStop(); } catch (e) {} refresh(); }
window.onNarrFail = why => {
  if (!NARR.on) return; const g = curG(); const url = narratorUrl(g, NARR.lang); narrStop();
  openSheet(L('Naratorul nu a pornit', 'The narrator didn\'t start'), L('<p class="wdef">Nu am reușit să pornesc înregistrarea din YouVersion pentru acest capitol.</p><p class="hint">Verifică internetul și încearcă din nou. Între timp poți asculta cu vocea telefonului, tot aici.', '<p class="wdef">I couldn\'t start the YouVersion recording for this chapter.</p><p class="hint">Check your internet and try again. Meanwhile you can listen with the phone\'s voice, right here.') + (why ? ' (cod: ' + esc(String(why)) + ')' : '') + L('</p><button class="btn" id="nre">Încearcă din nou</button><button class="btn ghost" id="ntts">', '</p><button class="btn" id="nre">Try again</button><button class="btn ghost" id="ntts">') + I.speaker + L(' Ascultă cu vocea telefonului</button>', ' Listen with the phone\'s voice</button>'), body => {
    body.querySelector('#ntts').onclick = () => { closeSheet(); if (S.lang === 'both') { S.lang = 'ro'; persist(); } ttsStart(); };
    body.querySelector('#nre').onclick = () => { closeSheet(); narrStart(g); };
  });
};
window.onNarrInfo = () => {};
/* verses heard from the narrator count as read, even with the screen off or the app in the background */
function narrCount(from, to) {
  if (from == null || from < 0 || to <= from) return; to = Math.min(to, from + 40);
  for (let i = from; i < to; i++) { const g = NARR.base + i; if (g >= 0 && g < TOTAL) countRead(g); }
}
function narrMeta() {
  try { if (!NR || !NR.narrMeta) return; const v = Math.max(0, NARR.idx) + 1; const bi = (window.BOOK_INFO || [])[NARR.b]; NR.narrMeta(BK[NARR.lang === 'en' ? 'en' : 'ro'][NARR.b] + ' ' + (NARR.c + 1), L('Versetul ', 'Verse ') + v + ' · ' + narrVer(NARR.lang).ab);
    if (bi && S.bookArt !== 0 && NARR.artB !== NARR.b) { NARR.artB = NARR.b; bookArtPng(NARR.b, png => { try { if (NR.narrArtPng) NR.narrArtPng(png); else if (NR.narrArt) NR.narrArt(bi[0], (window.BOOK_SECT_COLOR || {})[bi[1]] || '#888888', BK.ro[NARR.b]); } catch (e) {} }); } } catch (e) {}
}
window.narrStopFromNotif = () => { NARR.on = false; refresh(); };
/* ⏮ / ⏭ from the notification, lock screen or headphones: previous / next verse */
window.narrSkip = d => {
  if (!NARR.on || !NARR.d || !NR || !NR.narrSeek) return;
  const n = VC[NARR.b][NARR.c]; const i = Math.max(0, Math.min(n - 1, Math.max(0, NARR.idx) + d));
  NARR.skip = true; NR.narrSeek(narrTime(i) + 0.05);
};
window.onNarr = (t, d, playing, ended) => {
  if (!NARR.on) return;
  if (d > 0) { if (NARR.loading) { NARR.loading = false; toast('🎧 ' + BK[NARR.lang][NARR.b] + ' ' + (NARR.c + 1)); narrMeta(); } NARR.d = d; }
  if (!NARR.d) return;
  if (NARR.seekTo > 0) { const st = narrTime(NARR.seekTo); NARR.seekTo = -1; if (NARR.tim) NARR.startV = 0; NR.narrSeek(st); NARR.idx = narrIdxAt(st); return; }
  NARR.seekTo = -1;
  if (ended || (NARR.d && t >= NARR.d - 0.3 && !playing)) { // next chapter
    narrCount(NARR.idx, VC[NARR.b][NARR.c]); /* the last verses of the chapter were heard too */
    if (SLEEP.on && SLEEP.chap > 0 && --SLEEP.left <= 0) { sleepEnd(); return; }
    let b = NARR.b, c = NARR.c + 1; if (c >= VC[b].length) { b++; c = 0; }
    if (b >= NB) { narrStop(); return; }
    if (mode === T('plan') && S.plan) { /* next chapter of the plan (plans can jump between books) */
      const pd = planData(S.plan), from = PL.base + PL.i; let ix = -1;
      for (let i = Math.max(0, from); i < pd.verses.length; i++) { const r = ref(pd.verses[i]); if (r.b !== NARR.b || r.c !== NARR.c) { ix = i; break; } }
      if (ix < 0) { narrStop(); return; }
      const g = pd.verses[ix], r = ref(g); narrPrep(r.b, r.c); NARR.seekTo = r.v; NARR.startV = r.v;
      NARR.auto = true; PL = { base: ix, i: 0 }; refresh(); onShown(); NARR.auto = false;
      NR.narrStart(narratorUrl(g, NARR.lang)); return;
    }
    narrPrep(b, c); const g = G(b, c, 0); NARR.auto = true; setMode('read', g); NARR.auto = false;
    NR.narrStart(narratorUrl(g, NARR.lang)); return;
  }
  const idx = narrIdxAt(t); if (idx === NARR.idx) return;
  if (!NARR.skip) narrCount(NARR.idx, idx); NARR.skip = false; NARR.idx = idx; narrMeta();
  const target = NARR.base + idx; const cg = curG(); if (target === cg) return;
  NARR.auto = true;
  if (mode === T('plan') && S.plan) {
    const nx = itemAt(cur() + 1);
    if (nx && nx.g === target) go(1);
    else { const pd = planData(S.plan), from = PL.base + PL.i; for (let i = Math.max(0, from - 5); i < Math.min(pd.verses.length, from + 200); i++) if (pd.verses[i] === target) { PL = { base: i, i: 0 }; refresh(); onShown(); break; } }
  } else if (mode === 'read' && target === cg + 1) go(1); else { RD = { base: target, i: 0 }; if (mode !== 'read') setMode('read', target); else { refresh(); onShown(); } }
  NARR.auto = false;
};
/* ---------- Good night: listen with a sleep timer ---------- */
const SLEEP = { on: false, until: 0, chap: 0, left: 0, t: 0, iv: 0 };
function sleepLeftTxt() {
  if (!SLEEP.on) return '';
  if (SLEEP.until) { const m = Math.max(0, Math.ceil((SLEEP.until - Date.now()) / 60000)); return m + ' min'; }
  return SLEEP.left + ' ' + (SLEEP.left === 1 ? L('cap.', 'ch.') : L('cap.', 'ch.'));
}
function sleepStartG(what) {
  const d = new Date(), doy = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5);
  if (what === 'psa') return G(18, (doy - 1) % 150, 0);
  if (what === 'pro') return G(19, Math.min(30, d.getDate() - 1), 0);
  if (what === 'chap') { const r = ref(curG()); return G(r.b, r.c, 0); }
  return curG();
}
function openSleep(push) {
  const P = Object.assign({ what: 'cont', kind: 'min', min: 30, chap: 1, dim: true }, S.sleepPref || {});
  const opt = (k, v, t) => '<button data-' + k + '="' + v + '" class="' + (String(P[k === 'mn' ? 'min' : k === 'ch' ? 'chap' : k]) === String(v) && (k === 'what' || (k === 'mn' ? P.kind === 'min' : P.kind === 'chap')) ? 'sl-opt on' : 'sl-opt') + '">' + t + '</button>';
  const r0 = ref(curG());
  const h = (SLEEP.on ? '<div class="sleep-now">' + I.moon + '<div><b>' + L('Timer pornit', 'Timer running') + '</b><small>' + L('Se oprește în ', 'Stops in ') + sleepLeftTxt() + '</small></div><button class="btn ghost" id="slMore">+15 min</button><button class="btn" id="slStop">' + L('Oprește', 'Stop') + '</button></div>' : '') +
    '<div class="sec">' + L('Ce asculți', 'What to listen to') + '</div><div class="chips big sl-what">' +
      opt('what', 'cont', L('De unde am rămas', 'Where I left off') + '<small>' + esc(label(curG(), S.lang === 'en' ? 'en' : 'ro')) + '</small>') +
      opt('what', 'chap', L('Capitolul curent', 'Current chapter') + '<small>' + esc(BK[S.lang === 'en' ? 'en' : 'ro'][r0.b] + ' ' + (r0.c + 1)) + '</small>') +
      opt('what', 'psa', L('Psalmul zilei', 'Psalm of the day')) + opt('what', 'pro', L('Proverbele zilei', 'Proverbs of the day')) + '</div>' +
    '<div class="sec">' + L('Oprește după', 'Stop after') + '</div><div class="chips sl-dur">' +
      [15, 30, 45, 60, 90].map(m => opt('mn', m, m + ' min')).join('') + [1, 2, 3].map(c => opt('ch', c, c + (c === 1 ? L(' capitol', ' chapter') : L(' capitole', ' chapters')))).join('') + '</div>' +
    '<div class="row"><span>' + L('Ecran întunecat cu versetul', 'Dark screen with the verse') + '<br><small class="muted">' + L('Doar versetul curent, foarte discret', 'Only the current verse, very dim') + '</small></span><button class="sw ' + (P.dim ? 'on' : '') + '" id="slDim"></button></div>' +
    '<p class="hint">' + (!NR ? L('Pe iPhone citirea se face cu vocea telefonului.', 'On iPhone the phone voice reads.') : L('Ascultă cu naratorul. Sunetul scade încet la final, apoi se oprește.', 'Listens with the narrator. The sound fades out at the end, then stops.')) + ' ' + L('Poți închide ecranul telefonului.', 'You can turn the screen off.') + '</p>' +
    '<button class="btn" id="slGo" style="width:100%;margin-top:6px">' + I.moon + ' ' + (SLEEP.on ? L('Repornește', 'Restart') : L('Pornește', 'Start')) + '</button>';
  openSheet(L('Noapte bună 🌙', 'Good night 🌙'), h, body => {
    const save = () => { S.sleepPref = P; persist(); };
    body.querySelectorAll('[data-what]').forEach(b => b.onclick = () => { P.what = b.dataset.what; save(); body.querySelectorAll('[data-what]').forEach(x => x.classList.toggle('on', x === b)); hap(0); });
    const dur = () => body.querySelectorAll('.sl-dur button').forEach(x => x.classList.toggle('on', P.kind === 'min' ? x.dataset.mn == P.min : x.dataset.ch == P.chap));
    body.querySelectorAll('[data-mn]').forEach(b => b.onclick = () => { P.kind = 'min'; P.min = +b.dataset.mn; save(); dur(); hap(0); });
    body.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => { P.kind = 'chap'; P.chap = +b.dataset.ch; save(); dur(); hap(0); });
    body.querySelector('#slDim').onclick = e => { P.dim = !P.dim; e.currentTarget.classList.toggle('on', P.dim); save(); };
    body.querySelector('#slGo').onclick = () => { closeSheet(); sleepStart(P); };
    const st = body.querySelector('#slStop'); if (st) st.onclick = () => { closeSheet(); sleepEnd(true); };
    const mo = body.querySelector('#slMore'); if (mo) mo.onclick = () => { sleepExtend(15); closeSheet(); };
  }, push && sheetOpen());
}
function sleepStart(P) {
  if (NARR.on) narrStop(); if (TTS.on) ttsStop();
  const g = sleepStartG(P.what);
  SLEEP.on = true; SLEEP.chap = P.kind === 'chap' ? P.chap : 0; SLEEP.left = SLEEP.chap;
  SLEEP.until = P.kind === 'min' ? Date.now() + P.min * 60000 : 0;
  clearTimeout(SLEEP.t);
  if (SLEEP.until) { try { NR && NR.narrSleep && NR.narrSleep(P.min * 60000); } catch (e) {} SLEEP.t = setTimeout(() => { if (SLEEP.on && (!NR || !NARR.on || !NR.narrSleep)) sleepEnd(); }, P.min * 60000 + 1500); }
  if (S.lang === 'both') { S.lang = 'ro'; persist(); }
  setMode('read', g);
  if (!NR || !NR.narrStart) ttsStart(); else narrStart(g);
  hap(1); remLearn('sleep'); if (P.dim) sleepScreen(true); try { window.__awakePoke && __awakePoke(); } catch (e) {}
  clearInterval(SLEEP.iv); SLEEP.iv = setInterval(sleepTick, 1000); sleepTick();
}
function sleepExtend(min) {
  if (!SLEEP.on) return; if (!SLEEP.until) { SLEEP.left += 1; toast(L('+1 capitol', '+1 chapter')); return; }
  SLEEP.until += min * 60000; const ms = SLEEP.until - Date.now();
  try { NR && NR.narrSleep && NR.narrSleep(ms); } catch (e) {} clearTimeout(SLEEP.t); SLEEP.t = setTimeout(() => { if (SLEEP.on && (!NR || !NARR.on)) sleepEnd(); }, ms + 1500);
  toast('+' + min + ' min'); sleepTick();
}
function sleepEnd(manual) {
  SLEEP.on = false; clearTimeout(SLEEP.t); clearInterval(SLEEP.iv);
  try { NR && NR.narrSleep && NR.narrSleep(0); } catch (e) {}
  if (NARR.on) narrStop(); if (TTS.on) ttsStop();
  sleepScreen(false); const c = $('#sleepChip'); if (c) c.remove(); sleepBtn();
  if (!manual) toast(L('Noapte bună 🌙', 'Good night 🌙'));
}
window.onSleepEnd = () => { NARR.on = false; refresh(); sleepEnd(); };
function sleepBtn() { const b = $('#btnSleep'); if (!b) return; b.classList.toggle('on', SLEEP.on); b.innerHTML = I.moon + '<span>' + (SLEEP.on ? sleepLeftTxt() : L('Somn', 'Sleep')) + '</span>'; }
function sleepTick() {
  sleepBtn();
  if (!SLEEP.on) return;
  if (!NARR.on && !TTS.on && !NARR.loading) { /* audio stopped by user */ }
  let c = $('#sleepChip');
  const scr = $('#sleepScr');
  if (c) c.remove();
  if (scr && !scr.classList.contains('hidden')) {
    const l = S.lang === 'en' ? 'en' : 'ro', g = curG();
    scr.querySelector('.ss-v').textContent = txt(g, l); scr.querySelector('.ss-r').textContent = label(g, l) + ' · ⏾ ' + sleepLeftTxt();
  }
  if (SLEEP.until && Date.now() > SLEEP.until + 25000) sleepEnd();
}
function sleepScreen(on) {
  let s = $('#sleepScr');
  if (!on) { if (s) s.classList.add('hidden'); return; }
  if (!s) {
    s = document.createElement('div'); s.id = 'sleepScr';
    s.innerHTML = '<div class="ss-moon">' + I.moon + '</div><p class="ss-v"></p><div class="ss-r"></div><div class="ss-b"><button data-s="more">+15 min</button><button data-s="hide">' + L('Ascunde', 'Hide') + '</button><button data-s="stop">' + L('Oprește', 'Stop') + '</button></div>';
    document.body.appendChild(s);
    s.onclick = e => { const b = e.target.closest('[data-s]'); if (!b) { s.classList.toggle('show-b'); return; } const k = b.dataset.s; if (k === 'more') sleepExtend(15); else if (k === 'hide') { s.classList.add('hidden'); sleepTick(); } else sleepEnd(true); };
  }
  s.classList.remove('hidden', 'show-b'); sleepTick();
}
/* keep the screen on while reading; let it sleep after 30 min without touching, and always during the sleep timer */
(function () {
  if (!A || !A.keepAwake) return; let t = 0, on = null;
  const set = v => { if (v !== on) { on = v; try { A.keepAwake(v); } catch (e) {} } };
  const poke = () => { clearTimeout(t); if (SLEEP.on) { set(false); return; } set(true); t = setTimeout(() => set(false), 30 * 60000); };
  ['touchstart', 'wheel', 'keydown', 'mousedown'].forEach(ev => document.addEventListener(ev, poke, { passive: true, capture: true }));
  window.__awakePoke = poke; poke();
})();
window.onLaunch = what => { if (what === 'armor') { openArmor(); return; } if (what === 'sleep') openSleep(); else if (what === 'read') { closeSheet(); setMode('read'); } };

/* ---------- The armor of God (Ephesians 6:10-18): daily check-in, 3-second hold, streak, Android notification ---------- */
const ARM_IC = '<svg viewBox="0 0 24 24"><path d="M12 2.6l7.4 2.6v6.1c0 4.8-3.2 8.6-7.4 10.1-4.2-1.5-7.4-5.3-7.4-10.1V5.2z"/><path d="M12 7v9M8.8 10.2h6.4"/></svg>';
const ARM_PIECES = [
  [13, '🎗️', ['Mijlocul încins cu adevărul', 'The belt of truth']],
  [13, '🛡️', ['Platoșa neprihănirii', 'The breastplate of righteousness']],
  [14, '👣', ['Picioarele încălțate cu râvna Evangheliei păcii', 'Feet shod with the gospel of peace']],
  [15, '🔰', ['Scutul credinței', 'The shield of faith']],
  [16, '⛑️', ['Coiful mântuirii', 'The helmet of salvation']],
  [16, '⚔️', ['Sabia Duhului – Cuvântul lui Dumnezeu', 'The sword of the Spirit – the word of God']],
  [17, '🙏', ['Rugăciunea, în toată vremea, prin Duhul', 'Prayer, at all times, in the Spirit']]
];
function armS() { if (!S.armor) S.armor = { on: true, days: {} }; if (!S.armor.days) S.armor.days = {}; return S.armor; }
function armDone() { return !!armS().days[today()]; }
function armStreak() { const D = armS().days; let n = 0; const d = new Date(); if (!D[dayKey(d)]) d.setDate(d.getDate() - 1); while (D[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); } return n; }
function armBest() { const k = Object.keys(armS().days).sort(); let best = 0, run = 0, prev = null; k.forEach(x => { const d = new Date(x + 'T12:00'); run = prev && (d - prev) / 864e5 < 1.5 ? run + 1 : 1; best = Math.max(best, run); prev = d; }); return best; }
function armMerge() { try { if (A && A.armorHist) { const h = String(A.armorHist() || ''); let ch = false; h.split(',').forEach(k => { if (/^\d{4}-\d\d-\d\d$/.test(k) && !armS().days[k]) { armS().days[k] = 1; ch = true; } }); if (ch) persist(); return ch; } } catch (e) {} return false; }
function armSync() { try { armMerge(); if (A && A.armorSet) A.armorSet(armS().on !== false, S.remAuto !== false && S.eveRead !== false); if (A && A.armorDone && armDone()) A.armorDone(today()); } catch (e) {} }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && armMerge() && sheetStack.length) { const top = document.querySelector('.arm'); if (top) { sheetStack.pop(); openArmor(); } } });
function armVerse(v) { const B = window.BIBLE_RO; return B && B[48] && B[48][5] ? (UI_EN && window.BIBLE_EN ? txt(G(48, 5, v), 'en') : B[48][5][v]) : ''; }
function armWeek() { // last 7 days, oldest first
  const out = []; const d = new Date(); d.setDate(d.getDate() - 6);
  for (let i = 0; i < 7; i++) { const k = dayKey(d); out.push([k, !!armS().days[k], ['Du', 'Lu', 'Ma', 'Mi', 'Jo', 'Vi', 'Sâ'][d.getDay()]]); d.setDate(d.getDate() + 1); }
  return out;
}
function openArmor(push) {
  const a = armS(), done = armDone(), st = armStreak(), h = new Date().getHours();
  const risk = !done && h >= 18 && st > 0;
  const html = '<div class="arm">' +
    '<div class="arm-hero' + (done ? ' ok' : '') + '"><div class="arm-shield">' + ARM_IC + '</div>' +
      '<div class="arm-st"><b>' + st + '</b><span>' + (st === 1 ? L('zi la rând', 'day streak') : L('zile la rând', 'day streak')) + '</span><small>' + L('record ', 'best ') + Math.max(armBest(), st) + '</small></div></div>' +
    '<div class="arm-week">' + armWeek().map(x => '<i class="' + (x[1] ? 'on' : '') + (x[0] === today() ? ' now' : '') + '"><b>' + (x[1] ? '✓' : '') + '</b>' + x[2] + '</i>').join('') + '</div>' +
    (risk ? '<p class="arm-risk">🔥 ' + L('Seria de ', 'Your ') + st + L(' zile e în pericol – ia armura până la miezul nopții.', '-day streak is at risk – put on the armor before midnight.') + '</p>' : '') +
    (done ? '<div class="arm-done"><svg viewBox="0 0 24 24" class="check"><path d="M5 12.5l4.5 4.5L19 7.5" pathLength="1"/></svg><b>' + L('Ai luat armura azi', 'You put on the armor today') + '</b><small>' + L('Mâine dimineață la 7 primești din nou mementoul.', 'Tomorrow at 7 am you get the reminder again.') + '</small></div>'
      : '<button class="arm-hold" id="armHold"><svg viewBox="0 0 100 100" class="arm-ring"><circle cx="50" cy="50" r="46"/><circle cx="50" cy="50" r="46" class="p" pathLength="1"/></svg><span class="arm-hi">' + ARM_IC + '</span><b>' + L('Ține apăsat 3 secunde', 'Hold for 3 seconds') + '</b><small>' + L('am luat armura lui Dumnezeu', 'I have put on the armor of God') + '</small></button>') +
    '<blockquote class="arm-q">„' + esc(armVerse(10)) + '”<cite>' + L('Efeseni 6:11', 'Ephesians 6:11') + '</cite></blockquote>' +
    '<ul class="arm-list">' + ARM_PIECES.map(p => '<li><span>' + p[1] + '</span><div><b>' + L(p[2][0], p[2][1]) + '</b></div></li>').join('') + '</ul>' +
    '<div class="row arm-row"><span>' + L('Notificare zilnică', 'Daily notification') + '<br><small class="muted">' + L('la 7:00 · rămâne în bara de notificări până o bifezi, direct din notificare (✓ Am luat armura) sau aici', 'at 7:00 · stays in the notification shade until you tick it, right from the notification (✓ I put on the armor) or here') + '</small></span><button class="sw ' + (a.on !== false ? 'on' : '') + '" id="armSw"></button></div>' +
    (WEB ? '<p class="warn">' + L('Notificările funcționează doar în aplicația Android.', 'Notifications only work in the Android app.') + '</p>' : (A && A.armorTest && !done ? '<button class="btn ghost" id="armTest">' + L('Arată notificarea acum (test)', 'Show the notification now (test)') + '</button>' : '')) +
    '<button class="btn ghost" id="armRead">' + L('Citește Efeseni 6:10-18', 'Read Ephesians 6:10-18') + '</button>' +
    '</div>';
  openSheet(L('Armura lui Dumnezeu', 'The armor of God'), html, body => {
    const sw = body.querySelector('#armSw'); sw.onclick = () => { a.on = a.on === false; persist(); sw.classList.toggle('on', a.on !== false); hap(0); armSync(); };
    const t = body.querySelector('#armTest'); if (t) t.onclick = () => { try { A.armorTest(); } catch (e) {} toast(L('Notificarea a fost trimisă', 'Notification sent')); };
    body.querySelector('#armRead').onclick = () => { closeSheet(); setMode('read', G(48, 5, 9)); };
    const b = body.querySelector('#armHold'); if (!b) return;
    const HOLD = 3000; let t0 = 0, raf = 0, fired = false, lastTick = 0;
    const ring = b.querySelector('.p');
    const set = f => { ring.style.strokeDashoffset = String(1 - f); b.style.setProperty('--f', f); };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; b.classList.remove('holding'); if (!fired) { ring.style.transition = 'stroke-dashoffset .25s cubic-bezier(.2,.8,.2,1)'; set(0); } };
    const step = now => { const f = Math.min(1, (now - t0) / HOLD); set(f); const sec = Math.floor(f * 3); if (sec > lastTick) { lastTick = sec; hap(0); }
      if (f >= 1) { fired = true; b.classList.remove('holding'); b.classList.add('fired'); armCheckIn(); return; } raf = requestAnimationFrame(step); };
    b.addEventListener('pointerdown', e => { if (fired) return; e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} ring.style.transition = 'none'; t0 = performance.now(); lastTick = 0; b.classList.add('holding'); hap(0); raf = requestAnimationFrame(step); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => b.addEventListener(ev, stop));
    b.addEventListener('contextmenu', e => e.preventDefault());
  }, push);
}
function armCheckIn() {
  armS().days[today()] = 1; persist(); hap(1);
  try { if (A && A.armorDone) A.armorDone(today()); } catch (e) {}
  try { confetti(); } catch (e) {}
  setTimeout(() => { if (sheetStack.length) sheetStack.pop(); openArmor(); }, 650);
}
try { armSync(); } catch (e) {}

/* ---------- reading reminders (Android notifications) – automatic, learned from your habits ---------- */
function remLearn(kind) { // remember at what hour you usually read / start the sleep timer
  const d = new Date(), m = d.getHours() * 60 + d.getMinutes(); const k = kind === 'sleep' ? 'sleepTimes' : 'readTimes';
  S[k] = (S[k] || []).concat(m).slice(-30); persist(); remApply();
}
function remMedian(list, lo, hi) { const a = (list || []).filter(m => m >= lo && m <= hi).sort((x, y) => x - y); return a.length >= 2 ? a[a.length >> 1] : null; }
const hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
function remCfg() {
  const on = S.remAuto !== false, rt = S.readTimes, st = S.sleepTimes;
  const mm = remMedian(rt, 300, 660), em = remMedian(rt, 840, 1290), sm = remMedian(st, 1140, 1439);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  return {
    m: { on, t: hm(mm != null ? clamp(mm + 45, 390, 690) : 480), learned: mm != null },
    e: { on, t: hm(em != null ? clamp(em + 45, 990, 1290) : 1140), learned: em != null },
    n: { on: on && (st || []).length > 0, t: hm(sm != null ? clamp(sm - 10, 1200, 1430) : 1335), learned: sm != null }
  };
}
function remApply() { try { if (A && A.setReminders) A.setReminders(JSON.stringify(remCfg())); } catch (e) {} }
function remSummary() { return S.remAuto === false ? L('oprite', 'off') : L('automate', 'automatic'); }
function openReminders() {
  const r = remCfg(), on = S.remAuto !== false;
  const line = (ic, t, x, d) => '<div class="rem-row"><div class="rem-t"><b>' + ic + ' ' + t + '</b><small>' + d + '</small></div><span class="rem-h">' + (x.on ? (/^\d/.test(x.t) ? '~ ' : '') + x.t : '—') + '</span></div>';
  const h = (WEB ? '<p class="warn">' + L('Notificările funcționează doar în aplicația Android. Pe iPhone (versiunea web) nu se pot trimite mementouri.', 'Notifications only work in the Android app. The iPhone (web) version cannot send reminders.') + '</p>' : '') +
    '<div class="row"><span>' + L('Mementouri automate', 'Automatic reminders') + '<br><small class="muted">' + L('Nu trebuie să setezi nimic', 'Nothing to set up') + '</small></span><button class="sw ' + (on ? 'on' : '') + '" id="remSw"></button></div>' +
    '<p class="hint">' + L('Primești un memento doar dacă nu ai citit încă în ziua respectivă. Orele se potrivesc singure după când citești de obicei: dimineața, după trezire, sau spre seară, după lucru. Dacă citești dimineața, nu mai primești mementoul de seară.', 'You only get a reminder if you have not read yet that day. The times adapt to when you usually read: in the morning after you wake up, or towards evening after work. If you read in the morning, you will not get the evening one.') + '</p>' +
    line('☀️', L('Dimineața', 'Morning'), r.m, r.m.learned ? L('după ora la care citești de obicei', 'after your usual reading time') : L('implicit, până învăț obiceiul tău', 'default, until I learn your habit')) +
    line('🏠', L('După lucru', 'After work'), r.e, r.e.learned ? L('după ora la care citești de obicei', 'after your usual reading time') : L('implicit, până învăț obiceiul tău', 'default, until I learn your habit')) +
    ((NOGATE || IOSG) ? '' : line('📱', L('Mai mult scroll decât Biblie', 'More scrolling than Bible'), { on: on, t: L('automat', 'auto') }, L('dacă azi ai stat cu cel puțin 10 minute mai mult pe Instagram, TikTok, YouTube sau Facebook decât în Biblie (max. 2 pe zi), chiar dacă ai citit deja', 'if today you spent at least 10 minutes more on Instagram, TikTok, YouTube or Facebook than in the Bible (max. 2 a day), even if you already read'))) +
    '<div class="rem-row"><div class="rem-t"><b>🔥 ' + L('Seria de citit', 'Reading streak') + '</b><small>' + L('seara la 18, 21, 22 și 23, doar dacă n-ai citit încă azi', 'in the evening at 6, 9, 10 and 11 pm, only if you have not read yet today') + '</small></div><button class="sw ' + (on && S.eveRead !== false ? 'on' : '') + '" id="remEve"></button></div>' +
    line('🌙', L('Noapte bună', 'Good night'), r.n, r.n.on ? L('înainte de ora la care pornești de obicei timerul de somn', 'before you usually start the sleep timer') : L('pornește singur după ce folosești timerul de somn', 'turns on by itself once you use the sleep timer')) +
    '<p class="hint">' + L('Seria (zile la rând) se resetează dacă sari o zi.', 'Your streak resets if you skip a day.') + '</p>';
  openSheet(L('Mementouri de citire', 'Reading reminders'), h, body => {
    body.querySelector('#remEve').onclick = e => { S.eveRead = S.eveRead === false; persist(); e.currentTarget.classList.toggle('on', S.eveRead !== false); hap(0); armSync(); };
    body.querySelector('#remSw').onclick = e => { S.remAuto = S.remAuto === false; persist(); e.currentTarget.classList.toggle('on', S.remAuto !== false); hap(0); remApply(); armSync(); sheetStack.pop(); openReminders(); };
  }, sheetOpen());
}
try { remApply(); if (A && A.streakInfo) A.streakInfo(streak()); if (A && A.readToday && S.days[today()]) A.readToday(today(), streak()); } catch (e) {}

function narrUserMoved(g) { // user swiped manually while narrating
  if (!NARR.on || NARR.auto || !NARR.d) return;
  const r = ref(g);
  if (r.b === NARR.b && r.c === NARR.c) { NARR.idx = r.v; NR.narrSeek(narrTime(r.v)); }
  else { narrPrep(r.b, r.c); NARR.seekTo = r.v; NARR.startV = r.v; NR.narrStart(narratorUrl(g, NARR.lang)); }
}

/* ---------- read aloud (TTS) ---------- */
const TTS = { on: false, g: -1, q: [], seq: 0 };
window.onTtsReady = ok => { if (TTS.on && ok) ttsSpeakCur(); };
function ttsStart() {
  if (!A || !A.ttsSpeak) {
    if (!window.speechSynthesis) { toast(L('Citirea cu voce nu e disponibilă aici', 'Read-aloud isn\'t available here')); return; }
  }
  TTS.on = true; refresh(); ttsSpeakCur(); toast(L('🔊 Citire cu voce – ', '🔊 Read aloud – ') + (S.lang === 'en' ? L('engleză (KJV)', 'English (KJV)') : S.lang === 'both' ? L('română + engleză', 'Romanian + English') : L('română (Cornilescu)', 'Romanian (Cornilescu)')));
}
/* plan + read aloud: count each spoken verse, dim screen after 4 verses, stop at the end of the day's reading */
const PA = { n: 0, scr: false };
function planAudioScr(on) {
  if (!on) { if (PA.scr) { PA.scr = false; if (!SLEEP.on) sleepScreen(false); } return; }
  if (SLEEP.on) return; PA.scr = true; sleepScreen(true); planAudioTick();
}
function planAudioTick() {
  const s = $('#sleepScr'); if (!PA.scr || !s) return; s.classList.add('pa'); const it = itemAt(cur()); if (!it || !S.plan) return;
  const pd = planData(S.plan), d = pd.dayOf[it.pix], a = pd.dayStart[d], e = d + 1 < pd.days.length ? pd.dayStart[d + 1] : pd.verses.length, l = S.lang === 'en' ? 'en' : 'ro', g = curG();
  s.querySelector('.ss-v').textContent = txt(g, l); s.querySelector('.ss-r').textContent = label(g, l) + ' · ' + L('Ziua ', 'Day ') + (d + 1) + ' · ' + (it.pix - a + 1) + '/' + (e - a);
}
function ttsStop() { PA.n = 0; planAudioScr(false); TTS.on = false; TTS.q = []; TTS.g = -1; try { A && A.ttsStop ? A.ttsStop() : window.speechSynthesis && speechSynthesis.cancel(); } catch (e) {} refresh(); }
function ttsSpeakCur() {
  if (!TTS.on) return; const g = curG(); TTS.g = g; planAudioTick();
  if (S.lang === 'both' && !WEB) { ttsStop(); return; }
  TTS.q = [[S.lang === 'en' ? 'en' : 'ro', txt(g, S.lang === 'en' ? 'en' : 'ro')]];
  ttsNext();
}
function ttsNext() {
  if (!TTS.on) return;
  const it = TTS.q.shift();
  if (!it) { // verse finished -> next verse
    if (mode === T('plan') && S.plan) { const pi = itemAt(cur()); if (pi && pi.g === TTS.g) { countRead(TTS.g); const pd = planData(S.plan), d = pd.dayOf[pi.pix];
      if (pi.pix + 1 >= pd.verses.length || pd.dayOf[pi.pix + 1] !== d) { ttsStop(); sleepEnd(true); toast('✓ ' + L('Ziua ', 'Day ') + (d + 1) + L(' citită · audio oprit', ' read · audio stopped')); haptic(); return; }
      if (++PA.n === 4) planAudioScr(true); } }
    if (SLEEP.on && SLEEP.chap > 0) { const r0 = ref(curG()), r1 = ref(Math.min(TOTAL - 1, curG() + 1)); if ((r0.c !== r1.c || r0.b !== r1.b) && --SLEEP.left <= 0) { sleepEnd(); return; } }
    setTimeout(() => { if (TTS.on && !sheetOpen()) go(1); else if (TTS.on) ttsSpeakCur(); }, 450); return;
  }
  const id = 'u' + (++TTS.seq); TTS.id = id;
  const text = it[1].replace(/[„”"«»‹›]/g, '');
  if (A && A.ttsSpeak) {
    const vc = (S.voice || {})[it[0]] || {}; const r = A.ttsSpeak(text, UI_SW && it[0] === 'ro' ? 'sw' : it[0], id, S.ttsRate || 0.95, vc.p || 1, vc.n || '');
    if (r === -2) { A.ttsInit && A.ttsInit(); setTimeout(() => { if (TTS.on && TTS.id === id) { TTS.q.unshift(it); ttsNext(); } }, 900); }
    else if (r === -1) { ttsStop(); toast(it[0] === 'en' ? L('Lipsește vocea engleză', 'English voice missing') : (UI_SW ? 'Sauti ya Kiswahili haipo' : L('Lipsește vocea română', 'Romanian voice missing'))); openTtsHelp(it[0]); }
  } else {
    const u = new SpeechSynthesisUtterance(text); u.lang = it[0] === 'en' ? 'en-US' : UI_SW ? 'sw' : 'ro-RO'; u.rate = S.ttsRate || 0.95; u.pitch = ((S.voice || {})[it[0]] || {}).p || 1;
    u.onend = () => window.onTtsDone(id); speechSynthesis.cancel(); speechSynthesis.speak(u);
  }
}
window.onTtsDone = (id, err) => { if (!TTS.on || id !== TTS.id) return; ttsNext(); };
function voiceOptions(l) {
  let vs = null;
  try { if (A && A.ttsVoices) { const r = A.ttsVoices(l); vs = r && r !== 'null' ? JSON.parse(r) : null; } } catch (e) {}
  if (vs === null && A && A.ttsVoices) return null;
  if (!vs && window.speechSynthesis) vs = speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith(l)).map(v => ({ n: v.name, c: v.lang.slice(3), net: !v.localService, q: 400 }));
  vs = (vs || []).filter(v => !/-language$/.test(v.n));
  const pref = l === 'en' ? ['US', 'GB'] : ['RO'];
  vs.sort((a, b) => (b.net - a.net) || (pref.indexOf(a.c) < 0) - (pref.indexOf(b.c) < 0) || b.q - a.q);
  const seen = new Set(); const out = [];
  for (const v of vs) { const k = v.n.replace(/-(local|network)$/, ''); if (seen.has(k)) continue; seen.add(k); out.push(v); if (out.length >= 3) break; }
  const opts = out.map((v, i) => ({ n: v.n, p: 1, label: L('Vocea ', 'Voice ') + (i + 1) + (v.c ? ' · ' + ({ US: L('americană', 'American'), GB: L('britanică', 'British'), AU: L('australiană', 'Australian'), IN: L('indiană', 'Indian'), RO: L('română', 'Romanian') }[v.c] || v.c) : ''), sub: v.net ? L('calitate înaltă · online', 'high quality · online') : 'offline' }));
  if (opts.length) {
    const best = opts[0];
    if (opts.length < 3) opts.push({ n: best.n, p: 0.82, label: L('Vocea 1 · ton grav', 'Voice 1 · deep tone'), sub: L('mai jos, sună mai bărbătesc', 'lower, sounds more masculine') });
    if (opts.length < 3) opts.push({ n: best.n, p: 0.9, label: L('Vocea 1 · ton mediu', 'Voice 1 · medium tone'), sub: L('puțin mai jos', 'slightly lower') });
  }
  return opts;
}
function openVoicePicker(retry) {
  if (A && A.ttsInit) A.ttsInit();
  const ro = voiceOptions('ro'), en = voiceOptions('en');
  if ((ro === null || en === null) && !retry) { toast(L('Se pregătesc vocile…', 'Preparing voices…')); setTimeout(() => openVoicePicker(true), 900); return; }
  S.voice = S.voice || {};
  const sec = (l, opts, title) => {
    let h = '<div class="sec">' + title + '</div>';
    if (!opts || !opts.length) return h + L('<div class="hint">Nicio voce instalată pentru această limbă. <a id="tset', '<div class="hint">No voice installed for this language. <a id="tset') + l + L('" style="color:#ffd166;text-decoration:underline">Instalează din setări</a></div>', '" style="color:#ffd166;text-decoration:underline">Install from settings</a></div>');
    const cur = S.voice[l] || {};
    return h + opts.map((o, i) => { const on = (cur.n || opts[0].n) === o.n && (cur.p || 1) === o.p; return '<div class="vrow ' + (on ? 'on' : '') + '" data-l="' + l + '" data-i="' + i + '"><span class="chk">' + (on ? '✓' : '') + '</span><span class="bt"><b>' + esc(o.label) + '</b><small>' + esc(o.sub) + '</small></span><button class="vplay" data-tl="' + l + '" data-ti="' + i + '">▶</button></div>'; }).join('');
  };
  let h = L('<p class="hint" style="margin-top:0">Ține apăsat pe 🔊 oricând ca să schimbi vocea. Atinge ▶ ca s-o asculți.</p><button class="brow" id="vnarr">', '<p class="hint" style="margin-top:0">Long-press 🔊 anytime to change the voice. Tap ▶ to hear it.</p><button class="brow" id="vnarr">') + tile(I.headphones, '#2b4560') + L('<span class="bt"><b>Narator uman (YouVersion)</b><small>Capitolul curent, citit de un om, sincronizat cu versetele · necesită internet</small></span><span class="chev">›</span></button>', '<span class="bt"><b>Human narrator (YouVersion)</b><small>Current chapter, read by a person, synced with the verses · needs internet</small></span><span class="chev">›</span></button>');
  h += sec('ro', ro, L('🇷🇴 Română · Cornilescu', '🇷🇴 Romanian · Cornilescu')) + sec('en', en, '🇬🇧 English · KJV');
  h += L('<div class="row"><span>Viteză</span><input type="range" id="vrate" min="0.6" max="1.4" step="0.05" value="', '<div class="row"><span>Speed</span><input type="range" id="vrate" min="0.6" max="1.4" step="0.05" value="') + (S.ttsRate || 0.95) + '"></div>';
  h += L('<p class="hint">Vocile sunt cele instalate pe telefon (Google/Samsung). Pentru voci mai naturale: Setări → Ieșire text în vorbire → Google → Instalați datele vocale → alege varianta de calitate înaltă.</p><button class="btn ghost" id="tsetAll">Setări voce Android</button>', '<p class="hint">These are the voices installed on the phone (Google/Samsung). For more natural voices: Settings → Text-to-speech output → Google → Install voice data → pick the high-quality option.</p><button class="btn ghost" id="tsetAll">Android voice settings</button>');
  const OP = { ro, en };
  openSheet(L('Alege vocea', 'Choose the voice'), h, body => {
    const sample = { ro: 'Domnul este Păstorul meu: nu voi duce lipsă de nimic.', en: 'The Lord is my shepherd; I shall not want.' };
    body.querySelectorAll('.vrow').forEach(r => r.onclick = e => {
      if (e.target.closest('.vplay')) return;
      const o = OP[r.dataset.l][+r.dataset.i]; S.voice[r.dataset.l] = { n: o.n, p: o.p }; persist(); haptic();
      body.querySelectorAll('.vrow[data-l="' + r.dataset.l + '"]').forEach(x => { x.classList.toggle('on', x === r); x.querySelector('.chk').textContent = x === r ? '✓' : ''; });
      if (TTS.on) { TTS.g = -1; ttsSpeakCur(); }
    });
    body.querySelectorAll('.vplay').forEach(b => b.onclick = () => {
      const l = b.dataset.tl, o = OP[l][+b.dataset.ti];
      if (A && A.ttsSpeak) A.ttsSpeak(sample[l], l, 'test', S.ttsRate || 0.95, o.p, o.n);
      else if (window.speechSynthesis) { const u = new SpeechSynthesisUtterance(sample[l]); u.lang = l === 'en' ? 'en-US' : 'ro-RO'; u.pitch = o.p; speechSynthesis.cancel(); speechSynthesis.speak(u); }
    });
    body.querySelector('#vnarr').onclick = () => { closeSheet(); narrStart(curG()); };
    body.querySelector('#vrate').oninput = e => { S.ttsRate = +e.target.value; persist(); };
    ['tsetro', 'tseten', 'tsetAll'].forEach(id => { const x = body.querySelector('#' + id); x && (x.onclick = () => A && A.openTtsSettings && A.openTtsSettings()); });
  }, sheetOpen());
}
function openTtsHelp(l) {
  openSheet(L('Voce pentru citire', 'Read-aloud voice'), L('<p class="wdef">Telefonul nu are instalată vocea ', '<p class="wdef">The phone doesn\'t have this voice installed: ') + (l === 'en' ? L('engleză', 'English') : L('română', 'Romanian')) + L('.</p><ol class="steps"><li>Setări → Administrare generală → <b>Ieșire text în vorbire</b></li><li>Alege motorul <b>Google</b> (sau Samsung)</li><li>⚙ → Instalați datele vocale → <b>', '.</p><ol class="steps"><li>Settings → General management → <b>Text-to-speech output</b></li><li>Choose the engine <b>Google</b> (or Samsung)</li><li>⚙ → Install voice data → <b>') + (l === 'en' ? 'English (United States)' : L('Română', 'Romanian')) + L('</b></li></ol><button class="btn" id="tset">Deschide setările de voce</button>', '</b></li></ol><button class="btn" id="tset">Open voice settings</button>'), body => { body.querySelector('#tset').onclick = () => A && A.openTtsSettings && A.openTtsSettings(); });
}


/* ---------- topics (Tematic) ---------- */
const TOPICS = [
  ['imb', '💪', L('Îmbărbătare', 'Encouragement'), 'JOS 1:9, ISA 41:10, DEU 31:6, PHP 4:13, PSA 27:1, PSA 27:14, ISA 40:31, 2TI 1:7, PSA 31:24, 1CO 16:13, 2CH 32:7, PSA 46:1, ROM 8:31, HEB 13:6, ISA 43:2, 1CH 28:20, EPH 6:10, PSA 138:3, 2CO 4:16, 2CO 4:17'],
  ['buc', '😊', L('Bucurie', 'Joy'), 'PHP 4:4, NEH 8:10, PSA 16:11, PSA 118:24, ROM 15:13, JHN 15:11, PSA 30:5, PSA 126:3, JAS 1:2, 1TH 5:16, ISA 61:10, HAB 3:18, PSA 5:11, LUK 2:10, JHN 16:24, PRO 17:22, PSA 32:11, PSA 100:1, PSA 100:2, ZEP 3:17'],
  ['tri', '💧', L('Tristețe și mângâiere', 'Sadness and comfort'), 'PSA 34:18, MAT 5:4, PSA 147:3, REV 21:4, 2CO 1:3, 2CO 1:4, JHN 14:1, PSA 42:11, ISA 61:3, ISA 53:4, LAM 3:22, LAM 3:23, PSA 23:4, JHN 16:22, ROM 8:18, 1TH 4:13, PSA 56:8, MAT 11:28, PSA 73:26, PSA 30:5'],
  ['fri', '🛡️', L('Frică', 'Fear'), 'ISA 41:10, PSA 56:3, 2TI 1:7, PSA 23:4, JHN 14:27, ISA 43:1, PSA 118:6, 1JN 4:18, PSA 27:1, MAT 10:31, LUK 12:32, PSA 91:5, ISA 35:4, DEU 31:8, ROM 8:15, PSA 46:2'],
  ['gri', '🍃', L('Griji și neliniște', 'Worry and anxiety'), 'PHP 4:6, PHP 4:7, 1PE 5:7, MAT 6:34, MAT 6:25, MAT 6:26, PSA 55:22, PRO 3:5, PRO 3:6, PSA 94:19, ISA 26:3, MAT 11:28, MAT 11:29, PSA 37:5, LUK 12:25'],
  ['pac', '🕊️', L('Pace', 'Peace'), 'JHN 14:27, ISA 26:3, PHP 4:7, ROM 5:1, NUM 6:24, NUM 6:25, NUM 6:26, COL 3:15, PSA 4:8, 2TH 3:16, PSA 29:11, ISA 9:6, JHN 16:33, MAT 5:9, ROM 12:18'],
  ['dra', '❤️', L('Dragoste', 'Love'), '1CO 13:4, 1CO 13:7, 1CO 13:13, JHN 3:16, 1JN 4:8, 1JN 4:19, ROM 5:8, ROM 8:39, JHN 15:13, JHN 13:34, 1JN 3:18, EPH 3:19, JER 31:3, 1PE 4:8, COL 3:14'],
  ['cre', '🙏', L('Credință', 'Faith'), 'HEB 11:1, HEB 11:6, ROM 10:17, MRK 11:24, 2CO 5:7, EPH 2:8, MAT 17:20, JAS 1:6, GAL 2:20, ROM 1:17, MRK 9:23, 1PE 1:7, HAB 2:4, PRO 3:5'],
  ['spe', '🌅', L('Speranță', 'Hope'), 'JER 29:11, ROM 15:13, ROM 5:5, ISA 40:31, LAM 3:24, LAM 3:25, HEB 6:19, ROM 8:28, PSA 33:22, PSA 71:5, 1PE 1:3, ROM 12:12, PSA 39:7, PRO 23:18'],
  ['ier', '🤍', L('Iertare', 'Forgiveness'), '1JN 1:9, EPH 4:32, COL 3:13, PSA 103:12, ISA 1:18, MAT 6:14, MIC 7:18, PSA 32:1, ACT 3:19, LUK 6:37, ISA 43:25, PSA 86:5, MRK 11:25'],
  ['mul', '🌾', L('Mulțumire', 'Thankfulness'), '1TH 5:18, PSA 107:1, PSA 100:4, COL 3:17, PSA 118:1, EPH 5:20, PSA 136:1, PSA 9:1, 2CO 9:15, PSA 95:2, COL 2:7'],
  ['put', '⛰️', L('Putere și tărie', 'Strength'), 'PHP 4:13, ISA 40:29, 2CO 12:9, 2CO 12:10, PSA 18:2, PSA 28:7, EPH 6:10, NEH 8:10, PSA 73:26, ISA 12:2, HAB 3:19, EXO 15:2'],
  ['int', '📜', L('Înțelepciune', 'Wisdom'), 'JAS 1:5, PRO 9:10, PRO 2:6, PSA 111:10, PRO 4:7, COL 3:16, PRO 16:3, PRO 19:20, ECC 12:13, PSA 32:8, PSA 119:105, PRO 3:13'],
  ['sin', '🫂', L('Singurătate', 'Loneliness'), 'DEU 31:6, HEB 13:5, PSA 68:6, MAT 28:20, PSA 27:10, JHN 14:18, PSA 139:7, PSA 139:8, PSA 25:16, ISA 49:15, ISA 41:10'],
  ['vin', '🩹', L('Boală și vindecare', 'Sickness and healing'), 'JER 17:14, JAS 5:15, ISA 53:5, PSA 103:2, PSA 103:3, PSA 41:3, EXO 15:26, 3JN 1:2, PSA 147:3, MAL 4:2, JER 30:17'],
  ['rug', '🕯️', L('Rugăciune', 'Prayer'), 'PHP 4:6, MAT 7:7, 1TH 5:17, JER 33:3, JAS 5:16, MAT 6:6, 1JN 5:14, PSA 145:18, ROM 8:26, MAT 21:22, JHN 14:13'],
  ['man', '🔥', L('Mânie și răbdare', 'Anger and patience'), 'EPH 4:26, JAS 1:19, JAS 1:20, PRO 15:1, PRO 14:29, PRO 16:32, COL 3:8, ECC 7:9, PSA 37:8, GAL 5:22, GAL 5:23, ROM 12:21'],
  ['isp', '⚔️', L('Ispită', 'Temptation'), '1CO 10:13, JAS 1:12, JAS 4:7, HEB 4:15, HEB 2:18, MAT 26:41, GAL 5:16, 1PE 5:8, 1PE 5:9, PSA 119:11, EPH 6:11'],
  ['cal', '🧭', L('Călăuzire', 'Guidance'), 'PSA 32:8, ISA 30:21, PSA 119:105, PRO 16:9, PSA 37:23, JER 29:11, ISA 58:11, PSA 25:4, PSA 25:5, PRO 3:5, PRO 3:6, JAS 1:5'],
  ['fam', '🏠', L('Familie', 'Family'), 'JOS 24:15, EPH 6:1, EPH 6:4, PRO 22:6, COL 3:18, COL 3:19, COL 3:20, PSA 127:3, EPH 5:25, 1TI 5:8, DEU 6:6, DEU 6:7, GEN 2:24']
];
const TPOOL = {};
function topicPool(id) {
  if (TPOOL[id]) return TPOOL[id];
  const T = TOPICS.find(t => t[0] === id); const seeds = [];
  T[3].split(',').forEach(x => { const m = x.trim().match(/^(\w+) (\d+):(\d+)$/); if (!m) return; const b = USFM.indexOf(m[1]), c = +m[2] - 1, v = +m[3] - 1; if (b >= 0 && VC[b][c] > v) seeds.push(G(b, c, v)); });
  const more = []; const set = new Set(seeds);
  seeds.forEach(g => xrefs(g).slice(0, 4).forEach(x => { if (!x.span && !set.has(x.g)) { const L = txt(x.g, 'ro').length; if (L >= 40 && L <= 300) { set.add(x.g); more.push(x.g); } } }));
  return TPOOL[id] = { seeds, more };
}
let tq = [];
function nextTopic() {
  const P = topicPool(S.topic);
  if (!tq.length) {
    const sh = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(v => v[1]);
    const a = sh(P.seeds), b = sh(P.more); tq = [];
    while (a.length || b.length) { if (a.length) tq.push(a.shift()); if (a.length) tq.push(a.shift()); if (b.length) tq.push(b.shift()); }
    const recent = FY.items.slice(-8).map(i => i.g); tq = tq.filter(g => !recent.includes(g)).concat(tq.filter(g => recent.includes(g)));
  }
  return { g: tq.shift(), topic: S.topic };
}
function setTopic(id) {
  S.topic = id || ''; persist(); tq = [];
  FY.items = []; FY.i = 0; fyCount = 0;
  if (mode !== 'foryou') setMode('foryou'); else { refresh(); onShown(); }
  updateTopicTab(); haptic();
  const T = TOPICS.find(t => t[0] === id); toast(T ? T[1] + ' ' + T[2] : L('✨ Toate temele, amestecat', '✨ All topics, mixed'));
}
function updateTopicTab() { const b = document.querySelector('.tabs [data-mode=foryou]'); if (!b) return; const T = TOPICS.find(t => t[0] === S.topic); b.innerHTML = L('Tematic', 'Topics') + (T ? ' <i class="tdot">' + T[1] + '</i>' : ''); }
function openTopics() {
  let h = L('<p class="hint" style="margin-top:0">Alege ce vrei să citești. Butonul „Tematic” din dreapta te aduce aici oricând.</p><div class="tgrid">', '<p class="hint" style="margin-top:0">Choose what you want to read. The “Topics” button on the right brings you here anytime.</p><div class="tgrid">');
  h += '<button class="tcard ' + (!S.topic ? 'on' : '') + L('" data-t=""><span>✨</span><b>Toate</b><small>amestecat, pentru tine</small></button>', '" data-t=""><span>✨</span><b>All</b><small>mixed, for you</small></button>');
  h += TOPICS.map(t => '<button class="tcard ' + (S.topic === t[0] ? 'on' : '') + '" data-t="' + t[0] + '"><span>' + t[1] + '</span><b>' + t[2] + '</b><small>' + (topicPool(t[0]).seeds.length + topicPool(t[0]).more.length) + L(' versete</small></button>', ' verses</small></button>')).join('');
  h += '</div>';
  openSheet(L('Ce dorești să citești?', 'What would you like to read?'), h, body => body.querySelectorAll('[data-t]').forEach(x => x.onclick = () => { closeSheet(); setTopic(x.dataset.t); }), sheetOpen());
}


/* ---------- engraved line motifs (paper / night themes) ---------- */
const MOTIFS = [
  // sun over hills
  '<svg viewBox="0 0 200 200"><circle cx="100" cy="78" r="24"/><path d="M100 36v-14M100 134v0M58 78H42M158 78h-16M70 48 60 38M130 48l10-10M70 108l-10 10M130 108l10 10"/><path d="M8 172c30-34 52-52 78-46 20 5 30 22 46 20 22-3 34-28 60-26"/><path d="M8 186c40-22 80-26 110-16s50 8 74-4"/></svg>',
  // olive branch
  '<svg viewBox="0 0 200 200"><path d="M30 178C70 140 112 98 172 30"/><path d="M58 150c-20-4-30-18-32-30 18 2 30 14 32 30zM62 148c4-20 18-30 30-32-2 18-14 30-30 32zM96 112c-20-4-30-18-32-30 18 2 30 14 32 30zM100 110c4-20 18-30 30-32-2 18-14 30-30 32zM132 74c-20-4-30-18-32-30 18 2 30 14 32 30zM136 72c4-20 18-30 30-32-2 18-14 30-30 32z"/><circle cx="84" cy="140" r="7"/><circle cx="120" cy="104" r="7"/></svg>',
  // wheat
  '<svg viewBox="0 0 200 200"><path d="M100 190V40"/><path d="M100 58c-14-6-20-18-18-30 12 6 18 16 18 30zM100 58c14-6 20-18 18-30-12 6-18 16-18 30zM100 84c-14-6-20-18-18-30 12 6 18 16 18 30zM100 84c14-6 20-18 18-30-12 6-18 16-18 30zM100 110c-14-6-20-18-18-30 12 6 18 16 18 30zM100 110c14-6 20-18 18-30-12 6-18 16-18 30zM100 136c-14-6-20-18-18-30 12 6 18 16 18 30zM100 136c14-6 20-18 18-30-12 6-18 16-18 30z"/><path d="M100 40V18M88 30l-4-16M112 30l4-16"/><path d="M100 160c-20 0-34 10-40 24M100 160c20 0 34 10 40 24"/></svg>',
  // dove with leaf
  '<svg viewBox="0 0 200 200"><path d="M30 118c26-30 70-36 104-22 10-14 24-18 36-12-8 4-12 10-14 18-12 30-50 46-92 38-14-3-26-10-34-22z"/><path d="M84 100c4-34 22-60 52-74-2 30-14 54-36 72"/><path d="M164 90l14 2-12 6"/><circle cx="154" cy="88" r="2.4"/><path d="M60 128c-16 8-30 10-44 6 10-6 18-12 24-20"/><path d="M178 92c8 6 12 14 12 22-8-4-14-10-16-18"/></svg>'
];

/* ---------- pager ---------- */
const feed = $('#feed');
let mode = 'foryou';
const FY = { items: [], i: 0 };
let PL = { base: 0, i: 0 };
let RD = { base: S.readPos || 0, i: 0 };
function cur() { return mode === 'foryou' ? FY.i : mode === T('plan') ? PL.i : RD.i; }
function itemAt(k) {
  if (mode === 'foryou') {
    if (k < 0) return null;
    while (FY.items.length <= k) FY.items.push(nextForYou());
    return FY.items[k];
  }
  if (mode === T('plan')) {
    if (!S.plan) return null; const pd = planData(S.plan); const ix = PL.base + k;
    return ix >= 0 && ix < pd.verses.length ? { g: pd.verses[ix], pday: pd.dayOf[ix], pix: ix } : null;
  }
  const g = RD.base + k; return g >= 0 && g < TOTAL ? { g } : null;
}

const PAL = [
  ['#1d2b64', '#0d1328', '#5b6cff', '#c86dd7'], ['#3a1c71', '#120a24', '#d76d77', '#ffaf7b'], ['#0f3443', '#06141a', '#34e89e', '#2b86c5'],
  ['#41295a', '#160d20', '#2f0743', '#ff6a88'], ['#232526', '#0e0f10', '#5a5f66', '#9a8478'], ['#16222a', '#080d10', '#3a6073', '#93b5a4'],
  ['#4b134f', '#170518', '#c94b4b', '#f7b733'], ['#1f1c2c', '#0a0910', '#928dab', '#5d4e8c'], ['#0b486b', '#04131c', '#f56217', '#3a7bd5'],
  ['#2c3e50', '#0d1218', '#4ca1af', '#c4e0e5'], ['#42275a', '#140b1c', '#734b6d', '#e0a96d'], ['#134e5e', '#061a1f', '#71b280', '#1e9e8f'],
  ['#3e1f1f', '#140909', '#b24592', '#f15f79'], ['#1a2a6c', '#0a0f26', '#b21f1f', '#fdbb2d']
];

const slots = [-1, 0, 1].map(() => { const el = document.createElement('div'); el.className = 'card'; el.innerHTML = '<div class="blob a"></div><div class="blob b"></div><div class="bgx"></div><div class="bookart"></div><div class="motif"></div><div class="content"></div><div class="actions"></div>'; feed.appendChild(el); el._key = null; return el; });

/* ---------- card backgrounds: every style is built in layers from the verse's 4 palette colours ---------- */
const BGS = [['classic', L('Clasic', 'Classic')], ['mount', L('Munți', 'Mountains')], ['ocean', L('Ocean', 'Ocean')], ['glass', L('Vitraliu', 'Stained glass')], ['plain', L('Simplu', 'Plain')]];
const bgStyle = () => BGS.some(x => x[0] === S.bgs) ? S.bgs : 'classic';
/* real sky: sunrise/sunset for today (NOAA approximation, ±3 min), Romania by default; moon phase from the synodic month */
const SKY_LAT = 45.9, SKY_LON = 24.9;
function sunTimes(d) {
  const r = Math.PI / 180, y = d.getFullYear(), n = Math.round((Date.UTC(y, d.getMonth(), d.getDate()) - Date.UTC(y, 0, 0)) / 864e5), B = r * 360 / 365 * (n - 81);
  const eq = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B), dec = 23.44 * Math.sin(B) * r, la = SKY_LAT * r;
  const cH = (Math.sin(-0.833 * r) - Math.sin(la) * Math.sin(dec)) / (Math.cos(la) * Math.cos(dec)), H = Math.acos(Math.max(-1, Math.min(1, cH))) / r;
  const noon = 720 - 4 * SKY_LON - eq, base = Date.UTC(y, d.getMonth(), d.getDate());
  return [base + (noon - 4 * H) * 6e4, base + (noon + 4 * H) * 6e4];
}
function realSky(now) {
  now = now || Date.now(); const d = new Date(now), [rise, set] = sunTimes(d);
  if (now >= rise && now <= set) return { sun: true, t: (now - rise) / (set - rise) };
  let a, b; if (now > set) { a = set; b = sunTimes(new Date(now + 864e5))[0]; } else { a = sunTimes(new Date(now - 864e5))[1]; b = rise; }
  return { sun: false, t: (now - a) / (b - a) };
}
function moonPhase(now) { const syn = 29.530588853, ref = Date.UTC(2000, 0, 6, 18, 14); return (((((now || Date.now()) - ref) / 864e5) % syn) + syn) % syn / syn; }
function bgRng(seed) { let x = (seed * 7919 + 104729) % 2147483647 || 1; return () => (x = x * 48271 % 2147483647) / 2147483647; }
function bgLayers(st, p, seed) {
  const R = bgRng(seed + 1), id = 'b' + seed + st;
  if (st === 'aurora') return '<i class="au a1"></i><i class="au a2"></i><i class="au a3"></i><i class="au-glow"></i>';
  if (st === 'paper') return '<i class="paper"></i><i class="vign"></i>';
  if (st === 'glass') {
    const C = 5, Rw = 9, W = 100, H = 180, pt = [];
    for (let r = 0; r < Rw; r++) { pt.push([]); for (let c = 0; c < C; c++) { const ex = c === 0 || c === C - 1, ey = r === 0 || r === Rw - 1; pt[r].push([c * W / (C - 1) + (ex ? 0 : (R() - .5) * 16), r * H / (Rw - 1) + (ey ? 0 : (R() - .5) * 14)]); } }
    const cols = [p[0], p[2], p[3], p[2], p[3], '#ffffff'];
    let t = ''; const tri = (a, b, c) => { t += '<path d="M' + a + 'L' + b + 'L' + c + 'Z" fill="' + cols[Math.floor(R() * cols.length)] + '" fill-opacity="' + (.06 + R() * .24).toFixed(2) + '"/>'; };
    for (let r = 0; r < Rw - 1; r++) for (let c = 0; c < C - 1; c++) { const a = pt[r][c], b = pt[r][c + 1], d = pt[r + 1][c], e = pt[r + 1][c + 1]; if (R() < .5) { tri(a, b, e); tri(a, e, d); } else { tri(a, b, d); tri(b, e, d); } }
    return '<svg class="gl-svg" viewBox="0 0 100 180" preserveAspectRatio="none"><defs><radialGradient id="' + id + '" cx="' + (20 + R() * 60).toFixed(0) + '%" cy="18%" r="70%"><stop offset="0" stop-color="#fff6d8" stop-opacity=".55"/><stop offset="1" stop-color="#fff6d8" stop-opacity="0"/></radialGradient></defs><g class="panes">' + t + '</g><rect width="100" height="180" fill="url(#' + id + ')"/></svg>';
  }
  if (st === 'dunes') {
    const sx = 15 + R() * 70; let w = '';
    for (let k = 0; k < 4; k++) {
      const base = 112 + k * 17, amp = 6 + R() * 8, ph = R() * 6.28, fr = 1.2 + R() * 1.6; let d = 'M0,180 L0,' + base;
      for (let x = 0; x <= 100; x += 5) d += ' L' + x + ',' + (base + Math.sin(x / 100 * 6.28 * fr + ph) * amp).toFixed(1);
      w += '<path d="' + d + ' L100,180 Z" fill="' + (k % 2 ? p[3] : p[2]) + '" fill-opacity="' + (.16 + k * .09).toFixed(2) + '"/>';
    }
    return '<svg class="du-svg" viewBox="0 0 100 180" preserveAspectRatio="none"><defs><radialGradient id="' + id + '"><stop offset="0" stop-color="' + p[3] + '" stop-opacity=".75"/><stop offset=".45" stop-color="' + p[3] + '" stop-opacity=".22"/><stop offset="1" stop-color="' + p[3] + '" stop-opacity="0"/></radialGradient></defs><ellipse cx="' + sx.toFixed(0) + '" cy="52" rx="34" ry="19" fill="url(#' + id + ')"/>' + w + '</svg>';
  }
  /* sun and moon walk across the sky verse after verse: 12 verses the sun rises left → sets right, then 12 the moon (above the text) */
  const sky = (hz, top) => {
    let sun, t; if (S.skyMode === 'real') { const k = realSky(); sun = k.sun; t = Math.max(.02, Math.min(.98, k.t)); } else { const ph = S.skyMode === 'rand' ? Math.floor(bgRng(seed * 31 + 7)() * 24) : ((seed % 24) + 24) % 24; sun = ph < 12; t = ((ph % 12) + .5) / 12; } const e = Math.sin(Math.PI * t);
    const cx = 6 + t * 88, cy = hz - e * (hz - top), low = e < .45;
    const defs = '<radialGradient id="' + id + 'g"><stop offset="0" stop-color="' + (sun ? (low ? '#ffb070' : '#fff3d6') : '#c9d4ff') + '" stop-opacity="' + (sun ? .9 : .55) + '"/><stop offset=".25" stop-color="' + (sun ? (low ? '#ff9a5a' : '#fff3d6') : '#c9d4ff') + '" stop-opacity="' + (sun ? .38 : .2) + '"/><stop offset="1" stop-color="#fff3d6" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="' + id + 'w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8a4c" stop-opacity="0"/><stop offset="' + (hz / 180 * .9).toFixed(2) + '" stop-color="#ff8a4c" stop-opacity=".22"/><stop offset="' + (hz / 180 * 1.15).toFixed(2) + '" stop-color="#ffb070" stop-opacity=".1"/><stop offset="1" stop-color="#ff8a4c" stop-opacity="0"/></linearGradient>';
    let h = '';
    if (sun) { if (low) h += '<rect width="100" height="180" fill="url(#' + id + 'w)"/>'; h += '<ellipse cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" rx="' + (low ? 40 : 26) + '" ry="' + (low ? 20 : 14) + '" fill="url(#' + id + 'g)"/><circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="3.4" fill="' + (low ? '#ffd2a0' : '#fff6e0') + '" fill-opacity=".9"/>'; }
    else { let st2 = ''; for (let k = 0; k < 34; k++) st2 += '<circle cx="' + (R() * 100).toFixed(1) + '" cy="' + (R() * (hz - 6)).toFixed(1) + '" r="' + (.12 + R() * .3).toFixed(2) + '" fill="#fff" fill-opacity="' + (.3 + R() * .6).toFixed(2) + '"' + (R() < .2 ? ' class="tw" style="animation-delay:' + (R() * 4).toFixed(1) + 's"' : '') + '/>';
      h += '<rect class="nt" width="100" height="180" fill="#050a1e" fill-opacity=".28"/><g class="stars">' + st2 + '</g><ellipse cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" rx="18" ry="10" fill="url(#' + id + 'g)"/><circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="2.6" fill="#eef1ff" fill-opacity=".92"/>' + (() => { const f = S.skyMode === 'real' ? moonPhase() : .3, off = (f < .5 ? 1 - f * 2 : -(f * 2 - 1)) * 5.4; return Math.abs(off) > 5.2 ? '' : '<circle cx="' + (cx + off).toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="2.65" fill="#0b1030" fill-opacity=".55"/>'; })(); }
    return { defs, h, sun, cx, low };
  };
  if (st === 'mount') {
    /* 4 mountain ranges (midpoint displacement), farther = paler, mist between them */
    const ridge = (base, amp) => { const n = 32, h = new Array(n + 1); h[0] = base - R() * amp; h[n] = base - R() * amp; let step = n, a = amp;
      while (step > 1) { const hf = step / 2; for (let i = hf; i < n; i += step) h[i] = (h[i - hf] + h[i + hf]) / 2 - (R() - .35) * a; a *= .58; step = hf; }
      return 'M0,180 ' + h.map((y, i) => 'L' + (i * 100 / n).toFixed(1) + ',' + Math.max(10, y).toFixed(1)).join(' ') + ' L100,180 Z'; };
    const k0 = sky(60, 12);
    let m = ''; const L4 = [[68, 34, p[2], .30], [90, 32, p[3], .38], [112, 28, p[2], .55], [136, 24, p[1], .92]];
    L4.forEach(([b, a, c, o], k) => { m += '<path class="mt m' + k + '" d="' + ridge(b, a) + '" fill="' + c + '" fill-opacity="' + o + '"/>'; if (k < 3) m += '<rect class="mist" x="0" y="' + (b + 8) + '" width="100" height="26" fill="url(#' + id + 'f)"/>'; });
    return '<svg class="mt-svg ' + (k0.sun ? 'sun' : 'moon') + '" viewBox="0 0 100 180" preserveAspectRatio="none"><defs>' + k0.defs + '<linearGradient id="' + id + 'f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".09"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' + k0.h + m + '</svg>';
  }
  if (st === 'ocean') {
    /* horizon above the text, sea with slow waves and the sun/moon's path of light on the water */
    const hz = 62, k0 = sky(hz - 1, 12);
    let sea = '<rect x="0" y="' + hz + '" width="100" height="' + (180 - hz) + '" fill="url(#' + id + 's)"/>';
    let gl = ''; for (let k = 0; k < 16; k++) { const y = hz + 2 + k * k * .42, w = 3 + k * 1.1; gl += '<ellipse class="gl' + (k % 3) + '" cx="' + (k0.cx + (R() - .5) * k * .9).toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="' + w.toFixed(1) + '" ry=".45" fill="' + (k0.sun ? (k0.low ? '#ffc08a' : '#fff4d8') : '#dfe6ff') + '" fill-opacity="' + (.55 - k * .028).toFixed(2) + '"/>'; }
    let wv = ''; [[hz + 10, 1.1, p[3], .18, 30], [hz + 30, 1.8, p[2], .22, 24], [hz + 58, 2.6, p[3], .26, 19], [hz + 92, 3.4, p[2], .32, 15]].forEach(([y, a, c, o, dur], k) => {
      const ph = R() * 6.28; let d = 'M0,180 L0,' + y; for (let x = 0; x <= 200; x += 4) d += ' L' + x + ',' + (y + Math.sin(x / 50 * 6.28 + ph) * a).toFixed(2); d += ' L200,180 Z';
      wv += '<path class="wv" style="animation-duration:' + dur + 's" d="' + d + '" fill="' + c + '" fill-opacity="' + o + '"/>'; });
    return '<svg class="oc-svg ' + (k0.sun ? 'sun' : 'moon') + '" viewBox="0 0 100 180" preserveAspectRatio="none"><defs>' + k0.defs + '<linearGradient id="' + id + 's" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + p[2] + '" stop-opacity=".45"/><stop offset="1" stop-color="' + p[1] + '" stop-opacity=".9"/></linearGradient></defs>' + k0.h + sea + wv + gl + '<rect x="0" y="' + (hz - .3) + '" width="100" height=".5" fill="#fff" fill-opacity=".18"/></svg>';
  }
  return '';
}
const TABF = () => Math.min(innerWidth, innerHeight) >= 600 ? 1.4 : 1;
function fontFor(len) { const base = len < 70 ? 25 : len < 130 ? 22 : len < 200 ? 19.5 : len < 280 ? 18 : 16.5; return Math.round(base * (S.vfs || 1) * TABF()) + 'px'; }
/* ---------- book infographics (narrator + reading plan) ---------- */
const bookCtx = () => NARR.on || mode === T('plan');
const bIcon = (b, sz) => '<svg viewBox="0 0 24 24" width="' + (sz || 24) + '" height="' + (sz || 24) + '" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + ((window.BOOK_ICONS || [])[b] || '') + '</svg>';
/* 512×512 picture of the book (line icon + section colour + name) for the notification / lock screen */
function bookArtPng(b, done) {
  try {
    const bi = BOOK_INFO[b], col = (window.BOOK_SECT_COLOR || {})[bi[1]] || '#888888', name = BK[S.lang === 'en' ? 'en' : 'ro'][b];
    const cv = document.createElement('canvas'); cv.width = cv.height = 512; const x = cv.getContext('2d');
    const g = x.createLinearGradient(0, 0, 512, 512); g.addColorStop(0, col); g.addColorStop(1, '#0d0c12'); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
    const im = new Image();
    im.onload = () => { x.drawImage(im, 136, 70, 240, 240); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = 'bold 44px sans-serif'; x.fillText(name.toUpperCase(), 256, 420); done(cv.toDataURL('image/png').split(',')[1]); };
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="240" height="240" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">' + BOOK_ICONS[b] + '</svg>');
  } catch (e) {}
}
function bookTile(b, cls) { const bi = (window.BOOK_INFO || [])[b]; if (!bi || S.bookArt === 0) return ''; return '<span class="' + (cls || 'pd-art') + '" style="--bc:' + ((window.BOOK_SECT_COLOR || {})[bi[1]] || '#888') + '" title="' + esc(BK.ro[b]) + '">' + bIcon(b, 24) + '</span>'; }
function dayArt(pd, d) { const a = pd.dayStart[d], e = d + 1 < pd.days.length ? pd.dayStart[d + 1] - 1 : pd.verses.length - 1; const b1 = ref(pd.verses[a]).b, b2 = ref(pd.verses[e]).b; return '<span class="pd-arts">' + bookTile(b1) + (b2 !== b1 ? bookTile(b2) : '') + '</span>'; }
function bookArtOn() { return S.bookArt !== 0 && !!window.BOOK_INFO && bookCtx(); }
function bookInfoOn() { return S.bookInfo !== 0 && !!window.BOOK_INFO; }
function bookArtHtml(b) {
  const bi = BOOK_INFO[b]; if (!bi) return ''; const c = (window.BOOK_SECT_COLOR || {})[bi[1]] || '#888';
  return '<div class="ba-tint" style="--bc:' + c + '"></div><div class="ba-sym" style="color:' + c + '">' + bIcon(b, 160) + '</div><div class="ba-name">' + esc(BK[S.lang === 'en' ? 'en' : 'ro'][b]) + '</div>';
}
function openBookInfo(b) {
  const bi0 = (window.BOOK_INFO || [])[b]; if (!bi0) return; const en = S.lang === 'en'; const be = UI_EN && window.BOOK_INFO_EN && BOOK_INFO_EN[b]; const bi = be ? [bi0[0], be[0], be[1], be[2], be[3], bi0[5], bi0[6].map((p, i) => [be[4][i] || p[0], p[1], p[2]])] : bi0;
  const c = (window.BOOK_SECT_COLOR || {})[bi0[1]] || '#888', nch = VC[b].length, nv = VC[b].reduce((a, x) => a + x, 0);
  const kg = G(b, bi[5][0] - 1, bi[5][1] - 1), main = en ? 'en' : 'ro';
  const parts = bi[6], w = p => Math.max(4, (p[2] - p[1] + 1) / nch * 100);
  const h = '<div class="binfo-card" style="--bc:' + c + '">' +
    '<div class="bi-head"><div class="bi-sym">' + bIcon(b, 36) + '</div><div><div class="bi-sec">' + esc(bi[1]) + ' · ' + L('cartea ', 'book ') + (b + 1) + L(' din 66', ' of 66') + '</div><h3>' + esc(BK[main][b]) + '</h3></div></div>' +
    '<div class="bi-stats"><div><b>' + odo(nch) + '</b><small>' + L('capitole', 'chapters') + '</small></div><div><b>' + odo(nv) + '</b><small>' + L('versete', 'verses') + '</small></div><div><b>' + Math.max(1, Math.round(nv / 18)) + ' min</b><small>' + L('lectură', 'reading') + '</small></div></div>' +
    '<div class="bi-row"><span>✍️ ' + L('Autor', 'Author') + '</span><b>' + esc(bi[2]) + '</b></div>' +
    '<div class="bi-row"><span>🕰️ ' + L('Perioadă', 'Period') + '</span><b>' + esc(bi[3]) + '</b></div>' +
    '<div class="bi-theme">' + esc(bi[4]) + '</div>' +
    '<div class="bi-lbl">' + L('Structura cărții', 'Book outline') + '</div><div class="bi-bar">' + parts.map((p, i) => '<span style="flex:' + w(p) + ';opacity:' + (1 - i * 0.13) + '" title="' + esc(p[0]) + '"></span>').join('') + '</div>' +
    '<ol class="bi-parts">' + parts.map((p, i) => '<li><i style="opacity:' + (1 - i * 0.13) + '"></i>' + esc(p[0]) + ' <small>' + (p[1] === p[2] ? L('cap. ', 'ch. ') + p[1] : L('cap. ', 'ch. ') + p[1] + '–' + p[2]) + '</small></li>').join('') + '</ol>' +
    '<div class="bi-lbl">' + L('Verset-cheie', 'Key verse') + '</div><button class="bi-key" data-bigo="' + kg + '"><span>„' + esc(txt(kg, main).replace(/^[\s„“"«]+|[\s”"»]+$/g, '')) + '”</span><small>' + esc(label(kg, main)) + ' ›</small></button>' +
    '<p class="hint">' + L('Autorul și perioada: tradiția, iar unde cercetarea modernă diferă, apare „discutat”. Orientativ, după Easton’s Bible Dictionary (1897) și International Standard Bible Encyclopedia (1915).', 'Author and period follow tradition; “debated” marks where modern scholarship differs. Orientative, after Easton’s Bible Dictionary (1897) and the International Standard Bible Encyclopedia (1915).') + '</p></div>';
  openSheet(L('Despre carte', 'About the book'), h, body => {
    const k = body.querySelector('[data-bigo]'); if (k) k.onclick = () => { closeSheet(); setMode('read', +k.dataset.bigo); };
    odoRoll(body, 0); decode(body.querySelector('.bi-head h3'), BK[main][b]);
  });
}
function fillCard(el, it) {
  const key = it ? (bookArtOn() ? 'BA' : '') + (S.il ? 'IL' : '') + (S.topic || '') + (NARR.on ? 'N' : '') + (TTS.on ? 'T' : '') + mode + (it.pix != null ? 'p' + it.pix : '') + it.g + S.lang + curVer('ro') + curVer('en') + S.vfs + (S.bgs || '') + TABF() + (it.votd ? 'v' : '') + (S.liked[it.g] ? 'L' : '') + (S.saved[it.g] ? 'S' : '') : 'none';
  if (el._key === key) return; el._key = key;
  if (!it) { el.querySelector('.content').innerHTML = ''; el.querySelector('.actions').innerHTML = ''; el.style.visibility = 'hidden'; return; }
  el.style.visibility = '';
  const g = it.g; const p = PAL[(g * 37 + 11) % PAL.length];
  const mi = (g * 13 + 5) % MOTIFS.length; if (el._m !== mi) { el._m = mi; el.querySelector('.motif').innerHTML = MOTIFS[mi]; }
  el.style.setProperty('--c1', p[0]); el.style.setProperty('--c2', p[1]); el.style.setProperty('--c3', p[2]); el.style.setProperty('--c4', p[3]);
  { const bs = bgStyle(), bk = bs + ':' + g + (S.skyMode === 'real' && (bs === 'mount' || bs === 'ocean') ? ':' + Math.floor(Date.now() / 6e5) : ''); if (el._bk !== bk) { el._bk = bk; el.dataset.bg = bs; el.querySelector('.bgx').innerHTML = bgLayers(bs, p, g); } }
  { const ba = el.querySelector('.bookart'), on = bookArtOn(), bb = on ? ref(g).b : -1; if (ba._b !== bb) { ba._b = bb; ba.innerHTML = on ? bookArtHtml(bb) : ''; } el.classList.toggle('hasart', on); }
  const main = S.lang === 'both' ? PRI : S.lang === 'en' ? 'en' : 'ro';
  const t1 = txt(g, main);
  let h = '';
  if (it.votd) h += L('<div class="badge">✦ Versetul zilei</div>', '<div class="badge">✦ Verse of the day</div>');
  else if (it.topic) { const T = TOPICS.find(t => t[0] === it.topic); if (T) h += '<div class="badge topic">' + T[1] + ' ' + T[2] + '</div>'; }
  if (it.pday != null) { const pd = planData(S.plan); const start = pd.dayStart[it.pday] === it.pix; h += '<div class="badge plan st-' + dayStatus(S.plan, it.pday) + '">' + (start ? L('▶ Începe ', '▶ Starts ') : '') + L('Ziua ', 'Day ') + (it.pday + 1) + L(' din ', ' of ') + pd.days.length + '</div>'; }
  h += '<p class="verse" style="font-size:' + fontFor(t1.length * (S.il ? 2.2 : 1) + (S.lang === 'both' ? 60 : 0)) + '">' + rich(g, main) + '</p>';
  if (S.il) h += '<div class="il" data-ilg="' + g + '"' + (ref(g).b < 39 ? ' dir="rtl"' : '') + '><div class="il-ld">' + L('Se încarcă textul original…', 'Loading the original text…') + '</div></div>';
  if (S.lang === 'both') h += '<p class="verse2" style="font-size:' + Math.round(16 * (S.vfs || 1) * TABF()) + 'px">' + rich(g, SEC) + '</p>';
  h += '<div class="ref">' + esc(label(g, main)) + ' <small class="vab">' + verAbbr(main, g) + '</small>' + (S.lang === 'both' ? ' · ' + esc(label(g, SEC)) + ' <small class="vab">' + verAbbr(SEC, g) + '</small>' : '') + '</div>';
  if (mode === 'read' || mode === T('plan')) { const r = ref(g); h += L('<div class="pos">Versetul ', '<div class="pos">Verse ') + (r.v + 1) + L(' din ', ' of ') + VC[r.b][r.c] + '</div>'; }
  const nx = xrefs(g).length;
  h += '<div class="chips">' + (bookInfoOn() ? '<button class="chip binfo" data-binfo="' + ref(g).b + '"><span>ⓘ ' + esc(BK[main === 'en' ? 'en' : 'ro'][ref(g).b]) + '</span></button>' : '') + '<button class="chip more" data-vm="' + g + '" aria-label="' + L('Mai mult: persoane, locuri, traduceri, trimiteri', 'More: people, places, translations, references') + '"><span>⋯ ' + L('Mai mult', 'More') + '</span></button></div>';
  el.querySelector('.content').innerHTML = h; if (S.il) ilFill(el.querySelector('.il'), g);
  const RL = UI_SW ? 'SW' : 'RO'; const langLbl = S.lang === 'ro' ? RL : S.lang === 'en' ? 'EN' : RL + '+EN';
  const TT = TOPICS.find(t => t[0] === S.topic);
  el.querySelector('.actions').innerHTML =
    '<button data-act="like" class="' + (S.liked[g] ? 'on' : '') + '">' + I.heart + L('<span>Îmi place</span></button>', '<span>Like</span></button>') +
    '<button data-act="save" class="' + (S.saved[g] ? 'on' : '') + '">' + I.save + '<span>' + (S.saved[g] ? L('Salvat', 'Saved') : L('Salvează', 'Save')) + '</span></button>' +
    '<button data-act="narr" class="' + (NARR.on || TTS.on ? 'on playing' : '') + '">' + (NARR.on || TTS.on ? I.stop : I.headphones) + '<span>' + (NARR.on || TTS.on ? T('Stop') : T('Audio')) + '</span></button>' +
    '<button data-act="more" aria-label="' + L('Opțiuni', 'Options') + '"><svg viewBox="0 0 24 24"><g fill="currentColor" stroke="none"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></g></svg><span>' + L('Opțiuni', 'Options') + '</span></button>' +
    '<button data-act="il" class="' + (S.il ? 'on' : '') + '" aria-label="' + L('Text original', 'Original text') + '"><div class="lang ilb">אΩ</div><span>' + L('Original', 'Original') + '</span></button>' +
    '<button data-act="lang"><div class="lang">' + (S.lang === 'both' ? '⇄' : langLbl) + '</div><span>' + langLbl + '</span></button>';
  el._g = g;
}

let H = window.innerHeight;
function layout(drag, anim) {
  const k = cur();
  slots.forEach((el, idx) => {
    const d = idx - 1;
    const it = itemAt(k + d);
    fillCard(el, it);
    el.classList.toggle('anim', !!anim);
    el.style.transform = 'translate3d(0,' + (d * H + (drag || 0)) + 'px,0)';
  });
}
// Keep slot order stable relative to index: rotate slots on navigation
function go(delta) {
  const k = cur() + delta;
  if (!itemAt(k)) { layout(0, true); if (TTS.on && delta > 0) ttsStop(); return; }
  if (delta > 0) slots.push(slots.shift()); else if (delta < 0) slots.unshift(slots.pop());
  if (mode === 'foryou') FY.i = k; else if (mode === T('plan')) PL.i = k; else RD.i = k;
  // the slot that wrapped around jumps across the screen: place it without animation first
  const wrapped = delta > 0 ? slots[2] : slots[0];
  wrapped.classList.remove('anim'); fillCard(wrapped, itemAt(k + (delta > 0 ? 1 : -1)));
  wrapped.style.transform = 'translate3d(0,' + ((delta > 0 ? 1 : -1) * H) + 'px,0)';
  requestAnimationFrame(() => { layout(0, true); slots.forEach(s => { if (s === wrapped) s.classList.remove('anim'); }); });
  hap(0); onShown();
}
/* ---------- progress: unique verses ever (bitset) + unique per day ---------- */
const BITS = new Uint8Array(Math.ceil(TOTAL / 8));
try { if (S.bits) { const bin = atob(S.bits); for (let i = 0; i < bin.length && i < BITS.length; i++) BITS[i] = bin.charCodeAt(i); } } catch (e) {}
let readCount = 0; for (let i = 0; i < BITS.length; i++) { let x = BITS[i]; while (x) { readCount += x & 1; x >>= 1; } }
const hasRead = g => (BITS[g >> 3] >> (g & 7)) & 1;
function saveBits() { let bin = ''; for (let i = 0; i < BITS.length; i += 4096) bin += String.fromCharCode.apply(null, BITS.subarray(i, i + 4096)); S.bits = btoa(bin); }
let todaySet = new Set(S.todayKey === today() ? (S.todaySeen || []) : []);
// un verset se socotește citit doar după ce a stat minimum 3 secunde pe ecran
const READ_MS = 3000; let readTimer = 0;
function countRead(g) {
  const t = today();
  if (S.todayKey !== t) { S.todayKey = t; S.todaySeen = []; todaySet = new Set(); }
  if (!todaySet.has(g)) { todaySet.add(g); S.todaySeen.push(g); S.days[t] = (S.days[t] || 0) + 1; S.total = (S.total || 0) + 1; if (S.days[t] === 1) { try { A && A.readToday && A.readToday(t, streak()); } catch (e) {} remLearn('read'); } }
  if (!hasRead(g)) { BITS[g >> 3] |= 1 << (g & 7); readCount++; saveBits(); }
  if (S.plan) { const d = planMark(S.plan, g); const pd = planData(S.plan), st = planState(S.plan); if (d >= 0 && !st.done[d] && dayStat(pd, st, d).done) { st.done[d] = 1; toast(L('✓ Ziua ', '✓ Day ') + (d + 1) + L(' din plan terminată!', ' of the plan done!')); haptic(); confetti(); } }
  persist(); updateStats();
}
function onShown() {
  const it = itemAt(cur()); if (!it) return;
  const g = it.g, k = cur(), m = mode;
  clearTimeout(readTimer);
  readTimer = setTimeout(() => { if (cur() === k && mode === m && !document.hidden) countRead(g); }, READ_MS);
  if (mode === 'foryou') markRecent(g); else if (mode === T('plan')) { planState(S.plan).pos = it.pix; } else S.readPos = g;
  persist(); if (GT) gateTick(); if (mode === T('plan')) updateStats();
  if (TTS.on && TTS.g !== g) ttsSpeakCur();
  if (NARR.on && mode === 'read') narrUserMoved(g);
}
const pct = (a, b) => b ? a / b * 100 : 0;
const fmtPct = x => (x > 0 && x < 0.1 ? '<0,1' : x.toFixed(x < 10 ? 1 : 0).replace('.', ',')) + '%';
function updateStats() {
  const s = streak(); const n = S.days[today()] || 0;
  let lbl, p, lblCls = '';
  if (mode === 'read') {
    const r = ref(curG()); const l = S.lang === 'en' ? 'en' : 'ro';
    p = pct(r.v + 1, VC[r.b][r.c]); lbl = BK[l][r.b] + ' ' + (r.c + 1) + ' · ' + (r.v + 1) + '/' + VC[r.b][r.c];
  } else if (S.plan) {
    const pp = planProgress(S.plan); const P = planData(S.plan).P; p = pp.p;
    const bh = planBehind(S.plan); lblCls = bh ? 'late' : 'ok'; const it0 = itemAt(cur()); lbl = P.t + L(' · ziua ', ' · day ') + (pp.next + 1) + '/' + pp.total + ' · ' + fmtPct(p) + (it0 ? ' (' + slabel(it0.g, S.lang === 'en' ? 'en' : 'ro') + ')' : '') + (bh ? L(' · în urmă ', ' · behind ') + bh : '');
  } else { p = pct(readCount, TOTAL); lbl = L('Biblia parcursă ', 'Bible read ') + fmtPct(p); }
  $('#pfill').style.width = Math.max(p, .6) + '%';
  $('#plabel').textContent = lbl; $('#plabel').className = lblCls;
  { const st = $('#stats'), pv = st._v || [s, n]; st.innerHTML = '🔥 ' + odo(s) + (s === 1 ? L(' zi', ' day') : L(' zile', ' days')) + '  ·  ' + odo(n) + (n === 1 ? L(' verset azi', ' verse today') : L(' versete azi', ' verses today'));
    if (st._v && (pv[0] !== s || pv[1] !== n)) { const ds = st.querySelectorAll('.odn'); if (pv[0] !== s) odoRoll({ querySelectorAll: () => [ds[0]] }, pv[0]); if (pv[1] !== n) odoRoll({ querySelectorAll: () => [ds[1]] }, pv[1]); } st._v = [s, n]; }
  pushWidget();
}
let wLast = '', wT = 0;
function pushWidget() {
  clearTimeout(wT); wT = setTimeout(() => {
    try {
      if (!A || !A.widgetData) return;
      const s = streak(); let txt, pr;
      if (S.plan) { const pp = planProgress(S.plan); txt = '🔥 ' + s + (s === 1 ? L(' zi', ' day') : L(' zile', ' days')) + ' · ' + planData(S.plan).P.t + L(' · ziua ', ' · day ') + (pp.next + 1) + '/' + pp.total; pr = pp.p; }
      else { pr = pct(readCount, TOTAL); txt = '🔥 ' + s + (s === 1 ? L(' zi la rând', ' day streak') : L(' zile la rând', ' day streak')) + L(' · Biblia ', ' · Bible ') + fmtPct(pr) + ' · ' + (S.days[today()] || 0) + L(' azi', ' today'); }
      const key = S.lang + txt + Math.round(pr * 10);
      if (key === wLast) return; wLast = key;
      A.widgetData(S.lang === 'en' ? 'en' : 'ro', txt, Math.round(pr * 10));
    } catch (e) {}
  }, 1500);
}
window.openFromWidget = g => { closeSheet(); try { closePlans(); } catch (e) {} setMode('read', g); };

/* ---------- statistics with charts ---------- */
function bookProgress() {
  const out = []; let g = 0;
  for (let b = 0; b < NB; b++) { let n = 0, t = 0; for (const c of VC[b]) for (let v = 0; v < c; v++, g++, t++) n += hasRead(g); out.push([n, t]); }
  return out;
}
function bestStreak() {
  const ks = Object.keys(S.days).filter(k => S.days[k]).sort(); let best = 0, run = 0, prev = null;
  for (const k of ks) { const d = new Date(k + 'T12:00:00'); run = prev && (d - prev) / 864e5 < 1.5 ? run + 1 : 1; best = Math.max(best, run); prev = d; }
  return best;
}
function donut(p, size, label) {
  const r = 52, C = 2 * Math.PI * r, f = C * Math.min(p, 100) / 100;
  return '<svg class="donut" viewBox="0 0 130 130" style="width:' + size + 'px;height:' + size + 'px"><circle cx="65" cy="65" r="' + r + '" stroke="#2a2836" stroke-width="13" fill="none"/>' +
    '<circle cx="65" cy="65" r="' + r + '" stroke="url(#dg)" stroke-width="13" fill="none" stroke-linecap="round" stroke-dasharray="' + f.toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 65 65)"/>' +
    '<defs><linearGradient id="dg" x1="0" x2="1"><stop offset="0" stop-color="#ffd166"/><stop offset="1" stop-color="#ff8a5c"/></linearGradient></defs>' +
    '<text x="65" y="66" text-anchor="middle" class="dn1">' + fmtPct(p) + '</text><text x="65" y="86" text-anchor="middle" class="dn2">' + label + '</text></svg>';
}
function openStats(range) {
  range = range || 14;
  const bp = bookProgress(); const l = S.lang === 'en' ? 'en' : 'ro';
  const sum = (a, b) => bp.slice(a, b).reduce((x, y) => [x[0] + y[0], x[1] + y[1]], [0, 0]);
  const ot = sum(0, 39), nt = sum(39, 66);
  // bars: one per day up to a month, one per week up to 6 months, one per calendar month for a year
  /* 1 year = the last 12 calendar months, this one included */
  const R = range === 365 ? (() => { const a = new Date(), t = new Date(); a.setMonth(a.getMonth() - 11, 1); a.setHours(12, 0, 0, 0); t.setHours(12, 0, 0, 0); return Math.round((t - a) / 864e5) + 1; })() : range;
  const days = []; const d = new Date(); d.setDate(d.getDate() - R + 1);
  for (let i = 0; i < R; i++) { days.push([dayKey(d), d.getDate(), d.getDay(), d.getMonth()]); d.setDate(d.getDate() + 1); }
  const dv = days.map(x => S.days[x[0]] || 0); const tot = dv.reduce((a, b) => a + b, 0); const avg = tot / R;
  const unit = range <= 31 ? 'd' : range <= 190 ? 'w' : 'm';
  const MON = UI_EN ? ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] : ['ian', 'feb', 'mar', 'apr', 'mai', 'iun', 'iul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  let B = [];
  if (unit === 'd') B = days.map((x, i) => ({ v: dv[i], lb: range <= 14 ? (UI_SW ? 'JJJJAIJ' : UI_EN ? 'SMTWTFS' : 'DLMMJVS')[x[2]] : x[1] }));
  else if (unit === 'w') { for (let e = R; e > 0; e -= 7) { const a = Math.max(0, e - 7); B.unshift({ v: dv.slice(a, e).reduce((p, q) => p + q, 0), lb: days[a][1] + ' ' + MON[days[a][3]] }); } }
  else { let cur = null; days.forEach((x, i) => { if (!cur || cur.m !== x[3]) { cur = { m: x[3], v: 0, lb: MON[x[3]].slice(0, 3) }; B.push(cur); } cur.v += dv[i]; }); }
  const vals = B.map(x => x.v), n = B.length, mx = Math.max(10, ...vals);
  const bAvg = unit === 'd' ? avg : tot / n;
  const W = 340, Hh = 150, bw = W / n;
  let bars = '';
  const step = Math.ceil(mx / 4 / 5) * 5 || 5;
  for (let y = step; y <= mx; y += step) { const yy = Hh - y / mx * Hh; bars += '<line x1="0" x2="' + W + '" y1="' + yy + '" y2="' + yy + '" class="gl"/><text x="' + (W - 2) + '" y="' + (yy - 3) + '" class="gt" text-anchor="end">' + y + '</text>'; }
  const every = unit === 'w' ? Math.max(1, Math.ceil(n / 5)) : n <= 14 ? 1 : unit === 'd' ? 5 : 1;
  vals.forEach((v, i) => {
    const h = v / mx * Hh; const x = i * bw + bw * .18; const isT = i === n - 1;
    bars += '<rect x="' + x.toFixed(1) + '" y="' + (Hh - h).toFixed(1) + '" width="' + (bw * .64).toFixed(1) + '" height="' + Math.max(h, v ? 2 : 0).toFixed(1) + '" rx="3" class="' + (isT ? 'bt' : 'bb') + '"/>';
    if (v && n <= 14) bars += '<text x="' + (x + bw * .32).toFixed(1) + '" y="' + (Hh - h - 4).toFixed(1) + '" class="bv" text-anchor="middle">' + v + '</text>';
    if ((n - 1 - i) % every === 0) bars += '<text x="' + (x + bw * .32).toFixed(1) + '" y="' + (Hh + 15) + '" class="bl" text-anchor="middle">' + B[i].lb + '</text>';
  });
  bars += '<line x1="0" x2="' + W + '" y1="' + (Hh - bAvg / mx * Hh).toFixed(1) + '" y2="' + (Hh - bAvg / mx * Hh).toFixed(1) + '" class="avg"/>';
  const ws = [0, 0, 0, 0, 0, 0, 0];
  for (const k in S.days) ws[new Date(k + 'T12:00:00').getDay()] += S.days[k];
  const wmx = Math.max(1, ...ws);
  let h = '<div class="menu-stats"><div class="stat"><b>' + streak() + L('</b><span>zile la rând</span></div><div class="stat"><b>', '</b><span>day streak</span></div><div class="stat"><b>') + bestStreak() + L('</b><span>record zile</span></div><div class="stat"><b>', '</b><span>best streak</span></div><div class="stat"><b>') + (S.days[today()] || 0) + L('</b><span>versete azi</span></div></div>', '</b><span>verses today</span></div></div>');
  h += '<div class="pcard">' + donut(pct(readCount, TOTAL), 132, L('din Biblie', 'of the Bible')) + '<div class="pside"><div class="big">' + readCount.toLocaleString('ro-RO') + '<small> / ' + TOTAL.toLocaleString('ro-RO') + L('</small></div><div class="hint" style="margin:0 0 10px">versete diferite parcurse</div>', '</small></div><div class="hint" style="margin:0 0 10px">different verses read</div>').replace('</div>', '<br><small>' + L('Un verset se numără după ce stai minimum 3 secunde pe el.', 'A verse counts after you stay on it for at least 3 seconds.') + '</small></div>') +
    L('<div class="tlab"><span>Vechiul Testament</span><span>', '<div class="tlab"><span>Old Testament</span><span>') + fmtPct(pct(ot[0], ot[1])) + '</span></div><div class="tbar"><i style="width:' + pct(ot[0], ot[1]) + '%"></i></div>' +
    L('<div class="tlab"><span>Noul Testament</span><span>', '<div class="tlab"><span>New Testament</span><span>') + fmtPct(pct(nt[0], nt[1])) + '</span></div><div class="tbar"><i style="width:' + pct(nt[0], nt[1]) + '%"></i></div></div></div>';
  const RG = [[7, L('7z', '7d')], [14, L('14z', '14d')], [30, L('1L', '1M')], [90, L('3L', '3M')], [180, L('6L', '6M')], [365, L('1A', '1Y')]];
  h += '<div class="sec stx">' + (unit === 'd' ? L('Versete pe zi', 'Verses per day') : unit === 'w' ? L('Versete pe săptămână', 'Verses per week') : L('Versete pe lună', 'Verses per month')) + '</div><div class="seg mini strg" role="group" aria-label="' + L('Perioada', 'Period') + '">' + RG.map(([v, t]) => '<button data-r="' + v + '" class="' + (range === v ? 'on' : '') + '" aria-label="' + ({ 7: L('7 zile', '7 days'), 14: L('14 zile', '14 days'), 30: L('1 lună', '1 month'), 90: L('3 luni', '3 months'), 180: L('6 luni', '6 months'), 365: L('1 an', '1 year') })[v] + '">' + t + '</button>').join('') + '</div>';
  h += '<div class="chart"><svg viewBox="0 -14 ' + W + ' ' + (Hh + 34) + '" class="bars">' + bars + L('</svg><div class="hint">Medie: ', '</svg><div class="hint">Average: ') + avg.toFixed(1).replace('.', ',') + L(' versete/zi · total în perioadă: ', ' verses/day · period total: ') + tot + '</div></div>';
  { // armor of God: streak, totals and a GitHub-style day grid for the chosen period
    const AD = armS().days, ak = Object.keys(AD), inR = days.filter(x => AD[x[0]]).length;
    const first = new Date(); first.setDate(first.getDate() - R + 1); first.setDate(first.getDate() - first.getDay()); // start on Sunday
    let cells = ''; const dd = new Date(first), end = new Date(); let col = 0, row = 0;
    const startK = days[0][0];
    while (dd <= end) { const k = dayKey(dd); const out = k < startK; cells += '<i class="' + (out ? 'x' : AD[k] ? 'on' : '') + (k === today() ? ' now' : '') + '" style="grid-column:' + (col + 1) + ';grid-row:' + (row + 1) + '" title="' + k + '"></i>'; row++; if (row === 7) { row = 0; col++; } dd.setDate(dd.getDate() + 1); }
    h += '<div class="sec stx">' + L('Armura lui Dumnezeu', 'The armor of God') + '</div>' +
      '<button class="armst" id="stArm"><div class="menu-stats"><div class="stat"><b>' + armStreak() + '</b><span>' + L('zile la rând', 'day streak') + '</span></div><div class="stat"><b>' + Math.max(armBest(), armStreak()) + '</b><span>' + L('record zile', 'best streak') + '</span></div><div class="stat"><b>' + inR + '<small>/' + R + '</small></b><span>' + L('zile în perioadă', 'days in period') + '</span></div></div>' +
      (R <= 31 ? '<div class="armcal">' + days.map(x => '<i class="' + (AD[x[0]] ? 'on' : '') + (x[0] === today() ? ' now' : '') + '"><b>' + (AD[x[0]] ? '✓' : x[1]) + '</b><span>' + (UI_EN ? ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] : ['Du', 'Lu', 'Ma', 'Mi', 'Jo', 'Vi', 'Sâ'])[x[2]] + '</span></i>').join('') + '</div>'
        : '<div class="armgrid" style="grid-template-columns:repeat(' + (col + (row ? 1 : 0)) + ',1fr)">' + cells + '</div>') +
      '<div class="hint">' + (armDone() ? L('✓ Luată azi', '✓ Put on today') : L('Neluată azi – atinge ca s-o iei', 'Not yet today – tap to put it on')) + ' · ' + L('total ', 'total ') + ak.length + L(' zile', ' days') + '</div></button>';
  }
  h += L('<div class="sec">Pe zilele săptămânii</div><div class="wk">', '<div class="sec">By day of week</div><div class="wk">') + [1, 2, 3, 4, 5, 6, 0].map(i => '<div><div class="wcol"><i style="height:' + pct(ws[i], wmx) + '%"></i></div><span>' + (UI_EN ? ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] : ['Du', 'Lu', 'Ma', 'Mi', 'Jo', 'Vi', 'Sâ'])[i] + '</span></div>').join('') + '</div>';
  h += L('<div class="sec">Progres pe cărți</div>', '<div class="sec">Progress by book</div>');
  for (let b = 0; b < NB; b++) {
    if (b === 39) h += L('<div class="sec" style="opacity:.35">Noul Testament</div>', '<div class="sec" style="opacity:.35">New Testament</div>');
    const p = pct(bp[b][0], bp[b][1]);
    h += '<button class="bk" data-b="' + b + '"><span class="bn">' + esc(BK[l][b]) + '</span><span class="bbar"><i style="width:' + p + '%"></i></span><span class="bp">' + (p >= 100 ? '✓' : fmtPct(p)) + '</span></button>';
  }
  openSheet(L('Statistici', 'Stats'), h, body => {
    body.querySelectorAll('[data-r]').forEach(x => x.onclick = () => { sheetStack.pop(); openStats(+x.dataset.r); });
    body.querySelectorAll('.bk').forEach(x => x.onclick = () => openChapters(+x.dataset.b));
    const sa = body.querySelector('#stArm'); if (sa) sa.onclick = () => openArmor(true);
  }, sheetOpen());
}

/* touch / gestures */
let ty = 0, tx = 0, tt = 0, dy = 0, dx = 0, axis = '', dragging = false, moved = false, lastTap = 0, tapT = 0;
const TABS = [T('plan'), 'read'];
function swipeTab(dir) {
  const i = mode === 'foryou' ? (dir > 0 ? 1 : 0) : TABS.indexOf(mode) + dir; if (i < 0 || i >= TABS.length) { feed.animate([{ transform: 'translateX(' + (-dir * 40) + 'px)' }, { transform: 'none' }], { duration: 240 }); haptic(); if (i < 0) openMenu(); else openSearch(); return; }
  haptic(); setMode(TABS[i]);
  feed.animate([{ transform: 'translateX(' + (dir * 60) + 'px)', opacity: .35 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
}
function tapTarget(t) {
  const iw = t.closest && t.closest('[data-ils]'); if (iw) { if (iw.dataset.ils) openWord(iw.dataset.ils, false, curG()); return true; }
  if (t.closest && t.closest('.il')) return true;
  const ov = t.closest('[data-onv]'); if (ov) { openOnv(ov.dataset.onv, +ov.dataset.g); return true; }
  const c = t.closest('[data-x]'); if (c) { openVerse(+c.dataset.x); return true; }
  const vm = t.closest('[data-vm]'); if (vm) { openVerseMore(+vm.dataset.vm); return true; }
  const bi = t.closest('[data-binfo]'); if (bi) { openBookInfo(+bi.dataset.binfo); return true; }
  const m = t.closest('[data-v]'); if (m) { openVerse(+m.dataset.v, false, 'xr'); return true; }
  return false;
}
function wordTap(t) {
  const w = t.closest && t.closest('.w'); if (!w) return;
  w.classList.add('tap'); setTimeout(() => w.classList.remove('tap'), 400);
  const g = curG();
  { const ro = S.lang === 'ro' || (S.lang === 'both' && !w.closest('.verse2')) || /[ăâîșşțţ]/i.test(w.textContent); DEX_W = ro ? { w: dexWord(w.textContent), el: w, at: Date.now() } : null; }
  const code = w.dataset.s ? (w.dataset.s.split(' ').filter(x => x !== 'H853')[0] || w.dataset.s.split(' ')[0]) : null;
  loadDict(err => loadNave(() => loadLex(() => loadAlign(() => {
    const oc = code || (/^[A-Za-z’'\-]+$/.test(w.textContent) && S.lang !== 'ro' && curVer('en') !== 'kjv' ? enAlign(g, w.textContent) : null) || alignRo(g, w.textContent, w);
    const go = () => oc ? openWord(oc, false, g) : openVerse(g, false, 'words', w.textContent);
    const x = !err && dMatch(g, w.textContent); if (x && (DICT_E[x.hw] || DICT_H[x.hw])) dictPop(w, x, go, oc); else go(); }))));
}
let lpT = 0, lpFired = false;
feed.addEventListener('touchstart', e => { lpFired = false; clearTimeout(lpT); if (e.target.closest('[data-act=narr]')) lpT = setTimeout(() => { lpFired = true; haptic(); !NR ? openVoicePicker() : openNarrVoices(); }, 550);
  else if (e.target.closest('[data-act=like]')) lpT = setTimeout(() => { lpFired = true; haptic(); openSaveTo(curG()); }, 550);
  else if (e.target.closest('[data-act=lang]')) lpT = setTimeout(() => { lpFired = true; haptic(); openVersions(); }, 550); }, { passive: true });
feed.addEventListener('touchmove', e => { const t = e.touches[0]; if (Math.abs(t.clientY - ty) > 10 || Math.abs(t.clientX - tx) > 10) clearTimeout(lpT); }, { passive: true });
let ilBox = null, ilStart = 0, ilScr = false;
feed.addEventListener('touchstart', e => { if (e.touches.length > 1) return; ilBox = e.target.closest && e.target.closest('.il'); if (ilBox && ilBox.scrollHeight <= ilBox.clientHeight + 4) ilBox = null; ilStart = ilBox ? ilBox.scrollTop : 0; ilScr = false; ty = e.touches[0].clientY; tx = e.touches[0].clientX; tt = Date.now(); dy = 0; dx = 0; axis = ''; dragging = true; moved = false; }, { passive: true });
feed.addEventListener('touchmove', e => {
  if (!dragging) return; dy = e.touches[0].clientY - ty; dx = e.touches[0].clientX - tx;
  if (!axis && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) axis = Math.abs(dx) > Math.abs(dy) * 1.2 ? 'x' : 'y';
  if (Math.abs(dy) > 8 || Math.abs(dx) > 8) moved = true;
  if (axis === 'x') { feed.style.transform = 'translateX(' + dx * .25 + 'px)'; return; }
  if (ilBox && axis === 'y') { const mx = ilBox.scrollHeight - ilBox.clientHeight, t = ilStart - dy; if (ilScr || (t >= 0 && t <= mx)) { ilScr = true; ilBox.scrollTop = Math.max(0, Math.min(mx, t)); return; } }
  let d = dy; const k = cur();
  if ((d > 0 && !itemAt(k - 1)) || (d < 0 && !itemAt(k + 1))) d = d * .25;
  layout(d, false);
}, { passive: true });
feed.addEventListener('touchend', e => {
  if (!dragging) return; dragging = false;
  const dt = Date.now() - tt; const v = dy / Math.max(dt, 1);
  if (ilScr) { ilScr = false; ilBox = null; return; }
  if (moved && axis === 'x') {
    feed.style.transform = '';
    if (Math.abs(dx) > 70 || Math.abs(dx) / Math.max(dt, 1) > .5) swipeTab(dx < 0 ? 1 : -1);
    return;
  }
  if (moved) {
    if (dy < -H * .18 || v < -.45) go(1); else if (dy > H * .18 || v > .45) go(-1); else layout(0, true);
    return;
  }
  clearTimeout(lpT);
  const tgt = e.target.closest('[data-act]');
  if (lpFired) { lpFired = false; e.preventDefault(); return; }
  if (tgt) { act(tgt.dataset.act, tgt); e.preventDefault(); return; }
  if (tapTarget(e.target)) { e.preventDefault(); return; }
  const now = Date.now();
  if (now - lastTap < 300) { lastTap = 0; clearTimeout(tapT); const c = e.changedTouches[0]; doubleLike(c.clientX, c.clientY); }
  else { lastTap = now; const t = e.target; clearTimeout(tapT); tapT = setTimeout(() => wordTap(t), 300); }
});
// desktop testing: wheel, keys, clicks
let wheelLock = 0;
feed.addEventListener('wheel', e => { const n = Date.now(); if (n < wheelLock) return; if (Math.abs(e.deltaY) > 20) { wheelLock = n + 450; go(e.deltaY > 0 ? 1 : -1); } }, { passive: true });
feed.addEventListener('click', e => { if ('ontouchstart' in window) return; const t = e.target.closest('[data-act]'); if (t) { act(t.dataset.act, t); return; } if (tapTarget(e.target)) return; clearTimeout(tapT); const tg = e.target; tapT = setTimeout(() => wordTap(tg), 300); });
feed.addEventListener('contextmenu', e => { if (e.target.closest('[data-act=narr]')) { e.preventDefault(); !NR ? openVoicePicker() : openNarrVoices(); } else if (e.target.closest('[data-act=like]')) { e.preventDefault(); openSaveTo(curG()); } else if (e.target.closest('[data-act=lang]')) { e.preventDefault(); openVersions(); } });
feed.addEventListener('dblclick', e => { if (!('ontouchstart' in window)) { clearTimeout(tapT); doubleLike(e.clientX, e.clientY); } });
document.addEventListener('keydown', e => { if (!$('#sheet').classList.contains('hidden')) return; if (e.key === 'ArrowDown' || e.key === ' ') go(1); if (e.key === 'ArrowUp') go(-1); });
window.addEventListener('resize', () => { H = window.innerHeight; try { applyTheme(); } catch (e) {} layout(0, false); });
// iOS Safari: toolbars and the home-indicator area change the visible height without a normal resize
try { if (window.visualViewport) visualViewport.addEventListener('resize', () => { const h = Math.round(visualViewport.height); if (Math.abs(h - H) > 2) { H = window.innerHeight; layout(0, false); } }); } catch (e) {}
window.addEventListener('orientationchange', () => setTimeout(() => { H = window.innerHeight; layout(0, false); }, 300));

function haptic() { hap(2); }
function hap(k) { if (!S.haptics) return; try { if (A && A.hapticKind) A.hapticKind(k); else if (A && A.haptic) A.haptic(); else if (navigator.vibrate) navigator.vibrate(k === 1 ? 18 : 6); } catch (e) {} }
function vmLabel() { const v = +S.vm || 0; return v === 0 ? L('normal', 'normal') : v < 0 ? L('mai aproape', 'closer') + ' (' + v + ' px)' : L('mai departe', 'farther') + ' (+' + v + ' px)'; }
function applyA11y() {
  const r = document.documentElement; r.style.setProperty('--lh', S.lh || 1.46); r.classList.toggle('hc', !!S.hc);
  /* the text-size setting also enlarges buttons, menus and sheets (unless turned off) */
  const vm = +S.vm || 0; r.style.setProperty('--vmL', vm + 'px'); r.style.setProperty('--vmR', Math.max(0, vm) + 'px');
  r.style.setProperty('--uiz', S.uiz === 0 ? 1 : Math.max(1, Math.min(1.4, +S.fs || 1)));
  /* two-finger zoom: allowed unless blocked in Settings */
  const vp = document.querySelector('meta[name=viewport]'); if (vp) vp.content = 'width=device-width,initial-scale=1,viewport-fit=cover' + (S.zlock ? ',maximum-scale=1,user-scalable=no' : ',maximum-scale=5');
  r.classList.toggle('zoomok', !S.zlock); r.classList.toggle('vsh', S.vsh !== 0);
}
applyA11y();
/* ===== micro-interactions: theme wipe, odometer, text decode, toast stack, checkmark draw, swipe + delete collapse ===== */
const RM = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
function themeWipe(ev, change) {
  const x = ev && ev.clientX != null ? ev.clientX : innerWidth / 2, y = ev && ev.clientY != null ? ev.clientY : innerHeight / 2;
  if (!document.startViewTransition || RM()) { change(); return; }
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(change).ready.then(() => document.documentElement.animate({ clipPath: ['circle(0 at ' + x + 'px ' + y + 'px)', 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)'] }, { duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
}
/* odometer: digits roll like a mechanical counter; keeps existing columns so only transforms change */
function odo(n) { return '<span class="odn" data-v="' + n + '">' + String(n).split('').map(d => /\d/.test(d) ? '<span class="odo"><span class="odo-col" style="transform:translateY(-' + d * 10 + '%)">' + '0123456789'.split('').map(k => '<span>' + k + '</span>').join('') + '</span></span>' : d).join('') + '</span>'; }
function odoRoll(root, from) { if (RM()) return; root.querySelectorAll('.odn').forEach(el => { const cols = el.querySelectorAll('.odo-col'), v = el.dataset.v, f = String(from != null ? from : 0).padStart(v.length, '0'); cols.forEach((c, i) => { const fd = /\d/.test(f[i]) ? +f[i] : 0; c.style.transition = 'none'; c.style.transform = 'translateY(-' + fd * 10 + '%)'; }); el.offsetWidth; cols.forEach((c, i) => { c.style.transition = ''; c.style.transitionDelay = (cols.length - i) * 30 + 'ms'; c.style.transform = 'translateY(-' + v.replace(/\D/g, '')[i] * 10 + '%)'; }); }); }
/* text decode: random letters settle left to right */
function decode(el, text, ms) { if (!el) return; if (RM()) { el.textContent = text; return; } ms = ms || 650; const ch = 'ABCDEFGHIJKLMNOPRSTUVZĂÂÎȘȚ'; const t0 = performance.now();
  (function f(now) { const p = Math.min((now - t0) / ms, 1), k = Math.floor(p * text.length); el.textContent = text.slice(0, k) + text.slice(k).split('').map(c => c === ' ' ? ' ' : ch[Math.random() * ch.length | 0]).join(''); if (p < 1) requestAnimationFrame(f); })(t0); }
/* toast stack (newest in front, older ones smaller behind; tap the stack to fan it out; swipe sideways to dismiss) */
function toastStack() { let w = document.getElementById('toasts'); if (!w) { w = document.createElement('div'); w.id = 'toasts'; document.body.appendChild(w); w.addEventListener('click', e => { if (!e.target.closest('button')) w.classList.toggle('open'); }); } return w; }
function toastRelayout() { const w = toastStack(); const ts = [...w.querySelectorAll('.tst:not(.out)')].reverse(); ts.forEach((t, i) => { t.style.setProperty('--i', i); t.style.zIndex = 50 - i; t.classList.toggle('hid', i > 2); }); if (!ts.length) w.classList.remove('open'); }
function toastPush(build, ms) { const w = toastStack(), t = document.createElement('div'); t.className = 'tst in'; build(t); w.appendChild(t); requestAnimationFrame(() => requestAnimationFrame(() => t.classList.remove('in'))); toastRelayout();
  const kill = () => { if (t.classList.contains('out')) return; t.classList.add('out'); toastRelayout(); setTimeout(() => { t.remove(); toastRelayout(); }, 320); };
  let left = ms, t0 = Date.now(), tm = setTimeout(kill, left);
  t.onpointerenter = () => { clearTimeout(tm); left -= Date.now() - t0; }; t.onpointerleave = () => { t0 = Date.now(); tm = setTimeout(kill, Math.max(800, left)); };
  let sx = null; t.addEventListener('pointerdown', e => { sx = e.clientX; t.style.transition = 'none'; });
  t.addEventListener('pointermove', e => { if (sx == null) return; const dx = e.clientX - sx; t.style.transform = 'translateX(' + dx + 'px)'; t.style.opacity = String(1 - Math.min(1, Math.abs(dx) / 160)); });
  const up = e => { if (sx == null) return; const dx = e.clientX - sx; sx = null; t.style.transition = ''; t.style.opacity = ''; if (Math.abs(dx) > 70) { hap(0); t.style.transform = 'translateX(' + (dx > 0 ? 400 : -400) + 'px)'; clearTimeout(tm); setTimeout(kill, 10); } else t.style.transform = ''; };
  t.addEventListener('pointerup', up); t.addEventListener('pointercancel', up);
  return kill; }
/* checkmark that draws itself */
let PLAN_JUST = -1;
const CHECK = '<svg viewBox="0 0 24 24" class="ck"><path d="M5 12.5l4.5 4.5L19 7.5" pathLength="1"/></svg>';
/* swipe a list row left to reveal delete; past 40% it deletes (collapse + undo toast) */
function swipeRows(body, sel, onDel) {
  body.querySelectorAll(sel).forEach(row => {
    if (row._sw) return; row._sw = 1; const wrap = document.createElement('div'); wrap.className = 'sw-wrap'; row.parentNode.insertBefore(wrap, row); wrap.appendChild(row);
    const act = document.createElement('div'); act.className = 'sw-act'; act.innerHTML = I.trash; wrap.insertBefore(act, row);
    let sx = null, sy = 0, dx = 0, lock = 0; const W = () => wrap.offsetWidth;
    row.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; dx = 0; lock = 0; });
    row.addEventListener('pointermove', e => { if (sx == null) return; const ddx = e.clientX - sx, ddy = e.clientY - sy; if (!lock) { if (Math.abs(ddx) > 8 && Math.abs(ddx) > Math.abs(ddy)) { lock = 1; row.setPointerCapture(e.pointerId); row.style.transition = 'none'; } else if (Math.abs(ddy) > 8) { sx = null; return; } else return; }
      dx = Math.min(0, ddx); const max = 90; if (dx < -max) dx = -max + (dx + max) * .3 * (W() > 300 ? 2.5 : 1); row.style.transform = 'translateX(' + dx + 'px)'; const k = Math.min(1, -dx / (W() * .4)); act.style.setProperty('--k', k.toFixed(2)); act.classList.toggle('arm', -dx > W() * .4); });
    const up = () => { if (sx == null) return; sx = null; if (!lock) return; row._moved = Date.now(); row.style.transition = ''; if (-dx > W() * .4) { hap(1); row.style.transform = 'translateX(-110%)'; setTimeout(() => collapse(wrap).then(() => onDel(row)), 160); } else { row.style.transform = ''; act.classList.remove('arm'); } };
    row.addEventListener('pointerup', up); row.addEventListener('pointercancel', up);
    row.addEventListener('click', e => { if (row._moved && Date.now() - row._moved < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
  });
}
/* delete collapse: fade/scale, then height to 0, so the list doesn't jump */
function collapse(el) { if (RM() || !el.animate) { el.remove(); return Promise.resolve(); }
  return el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.95) translateX(-8px)' }], { duration: 180, easing: 'ease-out', fill: 'forwards' }).finished.then(() => { const h = el.offsetHeight; return el.animate([{ height: h + 'px' }, { height: '0px', marginTop: '0px', marginBottom: '0px', paddingTop: '0px', paddingBottom: '0px' }], { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }).finished; }).then(() => el.remove()); }
function toastUndo(m, undo) { let kill; kill = toastPush(t => { t.innerHTML = '<span></span> <button class="tundo">' + L('Anulează', 'Undo') + '</button>'; t.firstChild.textContent = m; t.querySelector('.tundo').onclick = e => { e.stopPropagation(); undo(); kill && kill(); }; }, 5000); }
window.sbToast = m => toast(m);
function toast(m) { const w = document.getElementById('toasts'), last = w && w.lastElementChild; if (last && !last.classList.contains('out') && last.textContent === m) return; toastPush(t => { t.textContent = m; }, 2200); }
function curG() { const it = itemAt(cur()); return it ? it.g : 0; }
function refresh() { slots.forEach(s => s._key = null); layout(0, false); }

function doubleLike(x, y) {
  const g = curG(); if (!S.liked[g]) { S.liked[g] = Date.now(); persist(); }
  haptic();
  const b = document.createElement('div'); b.className = 'burst'; b.innerHTML = I.heartFill; b.style.left = x + 'px'; b.style.top = y + 'px';
  document.body.appendChild(b); setTimeout(() => b.remove(), 850); refresh();
}
function act(a) {
  const g = curG();
  if (a === 'il') { S.il = S.il ? 0 : 1; persist(); hap(0); refresh(); toast(S.il ? L('Text original pornit · atinge un cuvânt pentru detalii', 'Original text on · tap a word for details') : L('Text original oprit', 'Original text off')); return; }
  if (a === 'save') { openSaveTo(g); hap(1); return; }
  if (a === 'like') { if (S.liked[g]) { const was = S.liked[g]; delete S.liked[g]; hap(0); toastUndo(L('Scos de la „Îmi place”', 'Removed from likes'), () => { S.liked[g] = was; persist(); refresh(); }); } else { S.liked[g] = Date.now(); hap(1); } persist(); refresh(); }
  else if (a === 'save') { if (S.saved[g]) { delete S.saved[g]; toast(L('Scos din salvate', 'Removed from saved')); } else { S.saved[g] = Date.now(); haptic(); toast(L('Salvat', 'Saved')); } persist(); refresh(); }
  else if (a === 'ctx') openChapter(g);
  else if (a === 'share') share(g);
  else if (a === 'topic') openTopics();
  else if (a === 'more') openMore(g);
  else if (a === 'narr') { if (NARR.on) narrStop(); else if (TTS.on) ttsStop(); else if (!NR) ttsStart(); else narrStart(g); }
  else if (a === 'tts') { if (TTS.on) ttsStop(); else ttsStart(); }
  else if (a === 'lang') { S.lang = S.lang === PRI ? SEC : S.lang === SEC ? 'both' : PRI; if (S.lang === 'both' && TTS.on) ttsStop(); else if (TTS.on) { TTS.g = -1; setTimeout(ttsSpeakCur, 50); } persist(); refresh(); toast(S.lang === 'ro' ? L('Română', 'Romanian') + ' · ' + verAbbr('ro') : S.lang === 'en' ? 'English · ' + verAbbr('en') : L('Română + English', 'Romanian + English')); if (!S.verHint) { S.verHint = 1; persist(); setTimeout(() => toast(L('Ține apăsat pe butonul de limbă ca să alegi traducerea', 'Long-press the language button to choose the translation')), 1800); } }
}
function openMore(g) {
  const TT = TOPICS.find(t => t[0] === S.topic);
  const h = '<div class="ios">' +
    '<div class="grp">' +
    '<button class="mitem" data-mo="topic">' + I.tags + '<span>' + L('Tematic', 'Topics') + '</span><small>' + (TT ? TT[1] + ' ' + TT[2] : L('toate', 'all')) + '</small></button>' +
    '<button class="mitem" data-mo="share">' + I.share + '<span>' + L('Distribuie', 'Share') + '</span><small>›</small></button>' +
    '<button class="mitem" data-mo="save">' + I.save + '<span>' + L('Salvează', 'Save') + '</span><small>›</small></button>' +
    '<button class="mitem" data-mo="ctx">' + I.book + '<span>' + L('Citește tot capitolul', 'Read the whole chapter') + '</span><small>›</small></button>' +
    '<button class="mitem" data-mo="ver">' + I.book + '<span>' + L('Alege traducerea', 'Choose the translation') + '</span><small>' + verAbbr(S.lang === 'en' ? 'en' : 'ro') + ' ›</small></button>' +
    '<button class="mitem" data-mo="voice">' + I.headphones + '<span>' + L('Alege vocea pentru audio', 'Choose the audio voice') + '</span><small>›</small></button>' +
    '<button class="mitem" data-mo="copy">' + '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8"/></svg>' + '<span>' + L('Copiază textul', 'Copy text') + '</span></button>' +
    '</div><div class="sec">' + L('Textul Bibliei', 'Bible text') + '</div>' +
    '<div class="seg wide">' + [['ro', UI_SW ? 'Kiswahili' : L('Română', 'Romanian')], ['en', 'English'], ['both', L('Ambele', 'Both')]].map(([v, t]) => '<button data-ml="' + v + '" class="' + (S.lang === v ? 'on' : '') + '">' + t + '</button>').join('') + '</div></div>';
  openSheet(label(g, S.lang === 'en' ? 'en' : 'ro'), h, body => {
    body.querySelectorAll('[data-mo]').forEach(b => b.onclick = () => {
      const k = b.dataset.mo; hap(0);
      if (k === 'ver') { openVersions(); return; }
      if (k === 'voice') { !NR ? openVoicePicker() : openNarrVoices(); return; }
      if (k === 'topic') openTopics();
      else if (k === 'save') openSaveTo(g);
      else if (k === 'share') { closeSheet(); share(g); }
      else if (k === 'ctx') { closeSheet(); openChapter(g); }
      else if (k === 'copy') { const l = S.lang === 'en' ? 'en' : 'ro'; const t = '„' + txt(g, l) + '”\n— ' + label(g, l); try { A && A.copyText ? A.copyText(t) : clipCopy(t); } catch (e) {} closeSheet(); toast(L('Copiat', 'Copied')); }
    });
    body.querySelectorAll('[data-ml]').forEach(b => b.onclick = () => { S.lang = b.dataset.ml; persist(); hap(0); body.querySelectorAll('[data-ml]').forEach(x => x.classList.toggle('on', x === b)); refresh(); });
  });
}
function share(g) {
  const l = S.lang === 'en' ? 'en' : 'ro';
  let s = '„' + txt(g, l) + '”\n— ' + label(g, l) + ' (' + VER[l] + ')';
  if (S.lang === 'both') s += '\n\n"' + txt(g, 'en') + '"\n— ' + label(g, 'en') + ' (KJV)';
  if (A && A.share) A.share(s);
  else if (navigator.share) navigator.share({ text: s }).catch(() => {});
  else { try { clipCopy(s); toast(L('Copiat', 'Copied')); } catch (e) {} }
}

/* ---------- modes ---------- */
function setMode(m, g) {
  if (NARR.on && m !== 'read' && m !== T('plan') && !NARR.auto) narrStop();
  const prevMode = mode; mode = m;
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.mode === m));
  if (m === 'read') { RD = { base: g != null ? g : (S.readPos || 0), i: 0 }; }
  if (m === T('plan')) {
    if (!S.plan) { mode = prevMode === T('plan') ? 'read' : prevMode; document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.mode === mode)); openPlans(); toast(L('Alege un plan de citire', 'Choose a reading plan')); return; }
    const pd = planData(S.plan), pp = planProgress(S.plan);
    const st0 = planState(S.plan), sp = st0.pos;
    PL = { base: g != null ? g : (sp != null && sp >= 0 && sp < pd.verses.length && sp > 0) ? sp : (() => { const a = pd.dayStart[pp.next], e = pp.next + 1 < pd.days.length ? pd.dayStart[pp.next + 1] : pd.verses.length; for (let i = a; i < e; i++) if (!hasRead(pd.verses[i])) return i; return a; })(), i: 0 };
  }
  refresh(); onShown(); updateStats();
}
document.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => { if (b.dataset.mode !== mode) setMode(b.dataset.mode); }));

/* ---------- sheet ---------- */
let sheetStack = [];
function openSheet(title, html, mount, push) {
  if (!push) sheetStack = [];
  sheetStack.push({ title, html, mount });
  renderSheet();
}
function renderSheet() {
  const top = sheetStack[sheetStack.length - 1];
  $('#sheetTitle').textContent = top.title; $('#sheetBody').innerHTML = top.html; $('#sheetBody').scrollTop = 0; $('#sheet').scrollTop = 0; document.documentElement.scrollTop = document.body.scrollTop = 0;
  $('#sheetBack').classList.toggle('hidden', sheetStack.length < 2);
  $('#sheet').classList.remove('hidden'); $('#scrim').classList.remove('hidden'); document.documentElement.classList.add('sheeted');
  $('#sheetBody').classList.toggle('ios', top.title === L('Setări', 'Settings') || top.title === 'Settings');
  $('#sheetBody').scrollTop = 0;
  $('#sheet').style.setProperty('--fs', S.fs);
  top.mount && top.mount($('#sheetBody'));
  $('#sheetBody').querySelectorAll('.sw').forEach(b => { b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', b.classList.contains('on') ? 'true' : 'false'); if (!b.getAttribute('aria-label')) { const row = b.closest('.row') || b.parentElement; const t = row ? (row.querySelector('span,b') || row).textContent.trim() : ''; if (t) b.setAttribute('aria-label', t.slice(0, 80)); } });
}
function scrollTo(body, el, center, smooth) {
  const top = el.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop - (center ? (body.clientHeight - el.offsetHeight) / 2 : 8);
  body.scrollTo({ top: Math.max(0, top), behavior: smooth ? 'smooth' : 'auto' });
}
function closeSheet() { document.documentElement.classList.remove('sheet-over'); document.documentElement.classList.remove('sheeted'); $('#sheet').classList.add('hidden'); $('#scrim').classList.add('hidden'); sheetStack = []; }
function sheetBack() { if (sheetStack.length > 1) { sheetStack.pop(); renderSheet(); } else closeSheet(); }
$('#sheetClose').innerHTML = I.close; $('#sheetBack').innerHTML = I.back;
$('#sheetClose').onclick = closeSheet; $('#scrim').onclick = closeSheet; $('#sheetBack').onclick = sheetBack;
let backAt = 0;
window.onAndroidBack = function () {
  if (COACH.on) { coachStop(); return true; }
  { const p = $('#fnPop'); if (p) { p.remove(); return true; } }
  { const o = $('#ctxOv'); if (o) { o.remove(); return true; } }
  if (sheetOpen() && $('#gcPage')) { closeSheet(); return true; }
  if ($('#gcPage')) { gcClose(); return true; }
  if (sheetOpen() && $('#atlas')) { closeSheet(); return true; }
  if ($('#atlas')) { atClose(); return true; }
  if ($('#chron')) { crClose(); return true; }
  { const z = $('#sleepScr'); if (z && z.offsetParent !== null && getComputedStyle(z).display !== 'none' && !z.classList.contains('hidden')) { z.click(); return true; } }
  if (STUDY.open && $('#sheet').classList.contains('hidden')) { if (stClosePv()) return true; { const fb = $('#stFindBox'); if (fb && !fb.classList.contains('hidden')) { stToggleFind(false); return true; } } if (stGoBack()) return true; const pp = $('#stPop'); if (pp && !pp.classList.contains('hidden')) { pp.classList.add('hidden'); return true; } closeStudy(); return true; } if (GT && !GT.done && !GT.hidden && $('#sheet').classList.contains('hidden')) { GT.hidden = true; renderGate(); return true; } if (!$('#sheet').classList.contains('hidden')) { sheetBack(); return true; } if (!$('#drawer').classList.contains('hidden')) { closePlans(); return true; } if (mode !== 'read') { setMode('read'); return true; } const now = Date.now(); if (now - backAt < 2200) return false; backAt = now; toast(L('Mai apasă o dată ca să ieși', 'Press back again to exit')); return true; };

function openChapter(g, push) {
  const r = ref(g); const l = S.lang === 'en' ? 'en' : 'ro';
  const vs = (BIB[l] || BIB.ro)[r.b][r.c].map((t, i) => txt(G(r.b, r.c, i), BIB[l] ? l : 'ro'));
  let h = '<button class="btn" data-go="' + g + '">' + I.book + L(' Citește de aici</button><button class="btn ghost" id="narr">', ' Read from here</button><button class="btn ghost" id="narr">') + I.headphones + L(' Ascultă cu narator</button>', ' Listen with narrator</button>');
  if (r.c > 0) h += '<button class="btn ghost" data-ch="' + G(r.b, r.c - 1, 0) + L('">‹ Cap. ', '">‹ Ch. ') + r.c + '</button>';
  if (r.c < VC[r.b].length - 1) h += '<button class="btn ghost" data-ch="' + G(r.b, r.c + 1, 0) + L('">Cap. ', '">Ch. ') + (r.c + 2) + ' ›</button>';
  h += L('<div class="hint" style="margin:0 0 8px">Atinge un verset pentru trimiteri și cuvintele originale.</div><div class="chapter">', '<div class="hint" style="margin:0 0 8px">Tap a verse for cross-references and original words.</div><div class="chapter">') + vs.map((t, i) => '<p data-g="' + G(r.b, r.c, i) + '" class="' + (i === r.v ? 'hl' : '') + '"><sup>' + (i + 1) + '</sup>' + esc(t) + '</p>').join('') + '</div>';
  const mount = body => {
    const hl = body.querySelector('.hl'); if (hl && r.v > 1) setTimeout(() => scrollTo(body, hl, true), 30);
    body.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { closeSheet(); setMode('read', +b.dataset.go); });
    body.querySelector('#narr').onclick = () => { closeSheet(); narrStart(g); };
    body.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => { sheetStack.pop(); openChapter(+b.dataset.ch, true); });
    body.querySelectorAll('.chapter p').forEach(p => p.onclick = () => { body.querySelectorAll('.chapter p').forEach(q => q.classList.remove('hl')); p.classList.add('hl'); body.querySelector('[data-go]').dataset.go = p.dataset.g; openVerse(+p.dataset.g, true); });
  };
  openSheet(BK[l][r.b] + ' ' + (r.c + 1), h, mount, push || sheetStack.length > 0 && !$('#sheet').classList.contains('hidden'));
}

function booksHtml(list) {
  const l = S.lang === 'en' ? 'en' : 'ro'; const cb = ref(S.readPos || 0).b;
  const ic = false; /* icons only in the reading plan */
  const btn = b => '<button data-b="' + b + '" class="' + (b === cb ? 'cur' : '') + (ic ? ' wic' : '') + '"' + (ic ? ' style="--bc:' + ((window.BOOK_SECT_COLOR || {})[BOOK_INFO[b][1]] || '#888') + '"' : '') + '>' + (ic ? '<i class="bk-ic">' + bIcon(b, 18) + '</i>' : '') + esc(BK[l][b]) + '</button>';
  if (list) return '<div class="grid">' + list.map(btn).join('') + '</div>';
  let h = L('<div class="sec">Vechiul Testament</div><div class="grid">', '<div class="sec">Old Testament</div><div class="grid">');
  for (let b = 0; b < 39; b++) h += btn(b);
  h += L('</div><div class="sec">Noul Testament</div><div class="grid">', '</div><div class="sec">New Testament</div><div class="grid">');
  for (let b = 39; b < NB; b++) h += btn(b);
  return h + '</div>';
}
function openBooks() { openSearch(); }
function openChapters(b) {
  const l = S.lang === 'en' ? 'en' : 'ro'; const rp = ref(S.readPos || 0);
  let h = '<div class="grid ch">';
  for (let c = 0; c < VC[b].length; c++) h += '<button data-c="' + c + '" class="' + (rp.b === b && rp.c === c ? 'cur' : '') + '">' + (c + 1) + '</button>';
  h += '</div>';
  openSheet(BK[l][b], h, body => body.querySelectorAll('[data-c]').forEach(x => x.onclick = () => openVersePick(b, +x.dataset.c)), true);
}
function openVersePick(b, c) {
  const l = S.lang === 'en' ? 'en' : 'ro'; const rp = ref(S.readPos || 0);
  let h = '<button class="btn" id="whole">' + I.book + L(' Citește tot capitolul</button><div class="sec">Alege versetul</div><div class="grid ch">', ' Read the whole chapter</button><div class="sec">Choose the verse</div><div class="grid ch">');
  for (let v = 0; v < VC[b][c]; v++) h += '<button data-v="' + v + '" class="' + (rp.b === b && rp.c === c && rp.v === v ? 'cur' : '') + '">' + (v + 1) + '</button>';
  h += '</div>';
  openSheet(BK[l][b] + ' ' + (c + 1), h, body => {
    body.querySelector('#whole').onclick = () => { closeSheet(); setMode('read', G(b, c, 0)); };
    body.querySelectorAll('[data-v]').forEach(x => x.onclick = () => { closeSheet(); setMode('read', G(b, c, +x.dataset.v)); });
  }, true);
}

function listItems(gs, empty, withDel, lang) {
  if (!gs.length) return '<div class="empty">' + empty + '</div>';
  const l = lang || (S.lang === 'en' ? 'en' : 'ro');
  return gs.map(g => '<div class="item" data-g="' + g + '"><div class="t"><div class="r">' + esc(label(g, l)) + '</div><div class="x">' + esc(txt(g, l)) + '</div></div>' + (withDel ? '<button class="del" data-del="' + g + '">' + I.trash + '</button>' : '') + '</div>').join('');
}
function sysDark() {
  try { if (A && A.sysNight) return !!A.sysNight(); } catch (e) {}
  try { return matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) { return true; }
}
function isDay() { const m = S.mode || 'auto'; return m === 'day' || (m === 'auto' && !sysDark()); }
function applyTheme() {
  const day = isDay(), el = document.documentElement;
  el.classList.add('classic'); el.classList.toggle('day', day); el.classList.toggle('en', !!UI_EN); el.classList.toggle('tab', Math.min(innerWidth, innerHeight) >= 600);
  const mc = document.querySelector('meta[name=theme-color]'); if (mc) mc.content = day ? '#f5f2eb' : '#0b0b10';
  try { A && A.setBars && A.setBars(day ? '#f5f2eb' : '#0b0b10', day); } catch (e) {}
}
window.onSysTheme = () => { applyTheme(); };
try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme()); } catch (e) {}
applyTheme();
S.cols = S.cols || [];
function colById(id) { return S.cols.find(c => c.id === id); }
function saveVerse(g) { if (!S.saved[g]) { S.saved[g] = Date.now(); persist(); refresh(); } }
function unsaveVerse(g) { delete S.saved[g]; S.cols.forEach(c => delete c.items[g]); persist(); refresh(); }
function coverStyle(seed) { const p = PAL[(seed * 37 + 11) % PAL.length]; return 'background:linear-gradient(150deg,' + p[2] + ',' + p[0] + ' 55%,' + p[1] + ')'; }
function openSaveTo(g, push) {
  saveVerse(g);
  if (S.lastCol && colById(S.lastCol) && !S.cols.some(c => c.items[g])) { colById(S.lastCol).items[g] = Date.now(); persist(); }
  const l = S.lang === 'en' ? 'en' : 'ro';
  let h = '<div class="svhead"><div class="svcover" style="' + coverStyle(g) + '">' + I.save + '</div><div><b>' + L('Salvat', 'Saved') + ' ✓</b><small>' + esc(label(g, l)) + ' · ' + esc(txt(g, l).slice(0, 60)) + '…</small></div></div>';
  h += '<div class="sec">' + L('Adaugă în colecție', 'Add to collection') + '</div>';
  h += S.cols.map(c => { const on = !!c.items[g]; const n = Object.keys(c.items).length; return '<button class="crow ' + (on ? 'on' : '') + '" data-c="' + c.id + '"><span class="ccov" style="' + coverStyle(n + c.id.length * 7) + '"></span><span class="bt"><b>' + esc(c.name) + '</b><small>' + n + ' ' + L(n === 1 ? 'verset' : 'versete', n === 1 ? 'verse' : 'verses') + '</small></span><span class="chk">' + (on ? '✓' : '') + '</span></button>'; }).join('');
  h += '<div class="newcol"><input id="ncn" class="search" maxlength="40" placeholder="' + L('Colecție nouă (ex. Rugăciune, Familie)', 'New collection (e.g. Prayer, Family)') + '"><button class="btn" id="ncb" style="margin:0">' + L('Creează', 'Create') + '</button></div>';
  h += '<button class="btn ghost" id="unsv" style="margin-top:18px;color:#ff8a8a">' + L('Scoate din salvate', 'Remove from saved') + '</button>';
  openSheet(L('Salvează în colecție', 'Save to collection'), h, body => {
    body.querySelectorAll('.crow').forEach(r => r.onclick = () => { const c = colById(r.dataset.c); if (c.items[g]) delete c.items[g]; else { c.items[g] = Date.now(); S.lastCol = c.id; haptic(); } persist(); r.classList.toggle('on', !!c.items[g]); r.querySelector('.chk').textContent = c.items[g] ? '✓' : ''; const n = Object.keys(c.items).length; r.querySelector('small').textContent = n + ' ' + L(n === 1 ? 'verset' : 'versete', n === 1 ? 'verse' : 'verses'); });
    const mk = () => { const v = body.querySelector('#ncn').value.trim(); if (!v) { body.querySelector('#ncn').focus(); return; } const c = { id: 'c' + Date.now(), name: v, items: {} }; c.items[g] = Date.now(); S.cols.unshift(c); S.lastCol = c.id; persist(); haptic(); toast(L('Colecția „' + v + '” a fost creată', 'Collection “' + v + '” created')); sheetStack.pop(); openSaveTo(g, true); };
    body.querySelector('#ncb').onclick = mk;
    body.querySelector('#ncn').onkeydown = e => { if (e.key === 'Enter') mk(); };
    body.querySelector('#unsv').onclick = () => { const was = S.saved[g], cs = S.cols.filter(c => c.items[g]).map(c => [c, c.items[g]]); unsaveVerse(g); toastUndo(L('Scos din salvate', 'Removed from saved'), () => { if (was) S.saved[g] = was; cs.forEach(([c, v]) => c.items[g] = v); persist(); refresh(); }); sheetBack(); };
  }, push || sheetOpen());
}
function openSaved(which) {
  which = which || 'saved';
  let h = '<div class="seg" style="margin-bottom:12px;display:inline-flex"><button data-w="saved" class="' + (which === 'saved' ? 'on' : '') + '">' + L('Salvate', 'Saved') + ' (' + Object.keys(S.saved).length + ')</button><button data-w="liked" class="' + (which === 'liked' ? 'on' : '') + '">' + L('Apreciate', 'Liked') + ' (' + Object.keys(S.liked).length + ')</button></div>';
  if (which === 'liked') {
    const gs = Object.keys(S.liked).sort((a, b) => S.liked[b] - S.liked[a]).map(Number);
    h += listItems(gs, L('Niciun verset apreciat încă.<br>Atinge de două ori un verset.', 'No liked verses yet.<br>Double-tap a verse.'), true);
  } else {
    const all = Object.keys(S.saved).sort((a, b) => S.saved[b] - S.saved[a]).map(Number);
    const l = S.lang === 'en' ? 'en' : 'ro';
    const card = (id, name, gs) => '<button class="ccard" data-open="' + id + '"><div class="ccover2" style="' + coverStyle(gs[0] != null ? gs[0] : name.length) + '">' + (gs[0] != null ? '<span>' + esc(txt(gs[0], l).slice(0, 70)) + '…</span>' : '<span class="empty2">' + I.save + '</span>') + '</div><b>' + esc(name) + '</b><small>' + gs.length + ' ' + L(gs.length === 1 ? 'verset' : 'versete', gs.length === 1 ? 'verse' : 'verses') + '</small></button>';
    h += '<div class="cgrid">' + card('all', L('Toate salvatele', 'All saved'), all);
    S.cols.forEach(c => { const gs = Object.keys(c.items).sort((a, b) => c.items[b] - c.items[a]).map(Number); h += card(c.id, c.name, gs); });
    h += '<button class="ccard new" data-new="1"><div class="ccover2 plus">+</div><b>' + L('Colecție nouă', 'New collection') + '</b><small>&nbsp;</small></button></div>';
    if (!all.length) h += '<p class="hint">' + L('Salvează un verset: ține apăsat pe ❤ sau deschide versetul și apasă „Salvează”.', 'Save a verse: long-press ❤ or open the verse and tap “Save”.') + '</p>';
  }
  openSheet(L('Versetele mele', 'My verses'), h, body => {
    body.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { sheetStack.pop(); openSaved(b.dataset.w); });
    body.querySelectorAll('[data-del]').forEach(b => b.onclick = ev => { ev.stopPropagation(); const g = b.dataset.del, at = S.liked[g], row = b.closest('.item'); delete S.liked[g]; persist(); refresh(); collapse(row.closest('.sw-wrap') || row); toastUndo(L('Scos din apreciate', 'Removed from liked'), () => { S.liked[g] = at; persist(); refresh(); sheetStack.pop(); openSaved(which); }); });
    swipeRows(body, '.item[data-g]', row => { const g = row.dataset.g, at = S.liked[g]; if (at == null) return; delete S.liked[g]; persist(); refresh(); toastUndo(L('Scos din apreciate', 'Removed from liked'), () => { S.liked[g] = at; persist(); refresh(); sheetStack.pop(); openSaved(which); }); });
    body.querySelectorAll('.item').forEach(it => it.onclick = () => openVerse(+it.dataset.g, true));
    body.querySelectorAll('[data-open]').forEach(b => b.onclick = () => openCollection(b.dataset.open));
    const nb = body.querySelector('[data-new]'); nb && (nb.onclick = () => openNewCollection());
  }, sheetStack.length > 0 && !$('#sheet').classList.contains('hidden'));
}
function openNewCollection() {
  const h = '<input id="ncn" class="search" maxlength="40" placeholder="' + L('Numele colecției', 'Collection name') + '"><div class="grid hb" style="margin-top:12px">' + (UI_EN ? ['Prayer', 'Promises', 'Family', 'Encouragement', 'To memorize', 'Sermon'] : ['Rugăciune', 'Promisiuni', 'Familie', 'Încurajare', 'De memorat', 'Predică']).map(x => '<button data-q="' + x + '">' + x + '</button>').join('') + '</div><button class="btn" id="ok" style="width:100%;justify-content:center;margin-top:16px">' + L('Creează colecția', 'Create collection') + '</button>';
  openSheet(L('Colecție nouă', 'New collection'), h, body => {
    const inp = body.querySelector('#ncn');
    body.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { inp.value = b.dataset.q; });
    const mk = () => { const v = inp.value.trim(); if (!v) { inp.focus(); return; } S.cols.unshift({ id: 'c' + Date.now(), name: v, items: {} }); persist(); haptic(); sheetStack.pop(); sheetStack.pop(); openSaved('saved'); };
    body.querySelector('#ok').onclick = mk; inp.onkeydown = e => { if (e.key === 'Enter') mk(); };
  }, true);
}
function openCollection(id) {
  const isAll = id === 'all'; const c = isAll ? null : colById(id);
  const src = isAll ? S.saved : c.items;
  const gs = Object.keys(src).sort((a, b) => src[b] - src[a]).map(Number);
  let h = '';
  if (!isAll) h += '<div class="colbar"><button class="btn ghost" id="ren" style="margin:0">✎ ' + L('Redenumește', 'Rename') + '</button><button class="btn ghost" id="delc" style="margin:0;color:#ff8a8a">' + L('Șterge colecția', 'Delete collection') + '</button></div><div id="renbox" class="newcol hidden"><input id="rnv" class="search" maxlength="40" value="' + esc(c.name) + '"><button class="btn" id="rnok" style="margin:0">OK</button></div>';
  h += listItems(gs, isAll ? L('Nimic salvat încă.<br>Apasă pe semnul de carte de pe un verset.', 'Nothing saved yet.<br>Tap the bookmark on a verse.') : L('Colecția e goală.<br>Când salvezi un verset, bifeaz-o.', 'This collection is empty.<br>Tick it when you save a verse.'), true);
  if (!isAll && gs.length) h += '<p class="hint">' + L('🗑 scoate versetul doar din această colecție.', '🗑 removes the verse from this collection only.') + '</p>';
  openSheet(isAll ? L('Toate salvatele', 'All saved') : c.name, h, body => {
    body.querySelectorAll('.item').forEach(it => it.onclick = () => openVerse(+it.dataset.g, true));
    const rm = g => { const snap = { s: S.saved[g], cols: S.cols.map(k => k.items[g]) }; if (isAll) unsaveVerse(g); else { delete c.items[g]; persist(); }
      toastUndo(L('Scos din salvate', 'Removed from saved'), () => { if (snap.s != null) S.saved[g] = snap.s; S.cols.forEach((k, i) => { if (snap.cols[i] != null) k.items[g] = snap.cols[i]; }); persist(); refresh(); sheetStack.pop(); openCollection(id); }); };
    body.querySelectorAll('[data-del]').forEach(b => b.onclick = ev => { ev.stopPropagation(); const row = b.closest('.item'); rm(+b.dataset.del); collapse(row.closest('.sw-wrap') || row); });
    swipeRows(body, '.item[data-g]', row => rm(+row.dataset.g));
    if (!isAll) {
      body.querySelector('#ren').onclick = () => body.querySelector('#renbox').classList.toggle('hidden');
      body.querySelector('#rnok').onclick = () => { const v = body.querySelector('#rnv').value.trim(); if (v) { c.name = v; persist(); } sheetStack.pop(); openCollection(id); };
      body.querySelector('#delc').onclick = () => { if (!confirmTwice('dc' + id)) return; S.cols = S.cols.filter(x => x.id !== id); persist(); toast(L('Colecția a fost ștearsă (versetele rămân salvate)', 'Collection deleted (verses stay saved)')); sheetStack.pop(); sheetStack.pop(); openSaved('saved'); };
    }
  }, true);
}

/* search */
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[șş]/g, 's').replace(/[țţ]/g, 't').toLowerCase();
const NORMC = {};
function normAll(l) { if (NORMC[l]) return NORMC[l]; if (!BIB[l]) { if (l === 'en') loadData('en'); return new Array(TOTAL).fill(''); } const a = new Array(TOTAL); let i = 0; for (const b of BIB[l]) for (const c of b) for (const v of c) a[i++] = norm(l === 'en' ? v.replace(/\{([^|}]*)\|[\d.]+\}/g, '$1') : v); return NORMC[l] = a; }
/* word forms: 'iubire' -> 'iub' matches iubit, iubește…; 'loving' -> 'lov' matches love, loved, loveth */
function qStem(ns, l) {
  if (!/^[a-z]{4,}$/.test(ns)) return null;
  let st;
  if (l === 'en') st = ns.replace(/(ings?|eth|est|edst|ed|es|s|ly|ness|er)$/, '');
  else { st = alStem(ns) || ns; st = st.replace(/(ire|are|ere|ure|ir|ar|er|ur|it|at|ut|esc|este|eau)$/, ''); }
  if (st.length < 3 || (st.length < 4 && ns.length < 6)) return null; return st === ns ? null : st;
}
function wordCount(l, ns) { if (!/^[a-z]+$/.test(ns)) return 0; const arr = normAll(l), re = new RegExp('(?:^|[^a-z])' + ns + '(?![a-z])'); let n = 0; for (let i = 0; i < TOTAL; i++) if (re.test(arr[i])) n++; return n; }
function verseHits(l, ns, max, mode) {
  const arr = normAll(l), hits = [], seen = new Set(); const wre = mode === 'word' && /^[a-z ]+$/.test(ns) ? new RegExp('(?:^|[^a-z])' + ns + '(?![a-z])') : null;
  for (let i = 0; i < TOTAL && hits.length < max; i++) if (wre ? wre.test(arr[i]) : arr[i].includes(ns)) { hits.push(i); seen.add(i); }
  const st = mode === 'word' ? null : qStem(ns, l), forms = {}; if (st) { const re = new RegExp('(?:^|[^a-z])(' + st + '[a-z]*)', 'g');
    for (let i = 0; i < TOTAL; i++) { re.lastIndex = 0; let m, any = 0; while ((m = re.exec(arr[i]))) { forms[m[1]] = (forms[m[1]] || 0) + 1; any = 1; } if (any && !seen.has(i) && hits.length < max) { hits.push(i); seen.add(i); } } }
  return { hits, st, forms: Object.keys(forms).sort((a, b) => forms[b] - forms[a]).slice(0, 10) };
}
const HEBR = /[\u0590-\u05FF]/, GRKR = /[\u0370-\u03FF\u1F00-\u1FFF]/;
const hNorm = s => String(s).replace(/[\u0591-\u05C7]/g, '').replace(/[ךםןףץ]/g, c => ({ 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' })[c]).replace(/[^\u05D0-\u05EA]/g, '');
const gNorm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ς/g, 'σ').replace(/[^α-ω]/g, '');
const tNorm = s => String(s).replace(/<[^>]*>/g, '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/g, '');
let EN_IX = null, LEX_FAM = null, LEX_N = null, CODE_FQ = null, RO_DEFN = null;
function codeFreq(k) { if (!CODE_FQ) { CODE_FQ = {}; const ix = enIndex(); for (const w in ix) for (const c in ix[w]) CODE_FQ[c] = (CODE_FQ[c] || 0) + ix[w][c]; } return CODE_FQ[k] || 0; }
/* phonetic key so Latin-letter pronunciations match: 'aw-hab' = 'ahab' = 'ahav'; 'ag-ah-pay' = 'agape' */
const pKey = x => tNorm(x).replace(/aw/g, 'a').replace(/ah(?![aeiou])/g, 'a').replace(/a[iy]|e[iy]/g, 'e').replace(/ee/g, 'i').replace(/oo|ou/g, 'u').replace(/ow/g, 'o').replace(/ph/g, 'f').replace(/[kc]h/g, 'h').replace(/ck|q|c/g, 'k').replace(/tz/g, 'ts').replace(/x/g, 'ks').replace(/y/g, 'i').replace(/[wv]/g, 'b').replace(/(.)\1+/g, '$1').replace(/(.)h$/, '$1');
const pKeys = (t, p) => [...new Set(String(t || '').replace(/<[^>]*>/g, '').split(/\s{2,}|,\s*/).concat(String(p || '').split(/\s+/)).map(pKey).filter(x => x.length >= 2))];
function lev1(a, b) { if (Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i); }
function enIndex() { if (EN_IX) return EN_IX; const ix = {}, re = /\{([^|}]*)\|([\d.]+)\}/g;
  BIB.en.forEach((bk, b) => { const P = b >= 39 ? 'G' : 'H'; bk.forEach(ch => ch.forEach(v => { let m; re.lastIndex = 0; while ((m = re.exec(v))) { const w = m[1].toLowerCase().replace(/[^a-z]/g, ''); if (!w) continue; m[2].split('.').forEach(n => { if (n === '853') return; const o = ix[w] || (ix[w] = {}); o[P + n] = (o[P + n] || 0) + 1; }); } })); });
  return EN_IX = ix; }
function lexFamily(code) {
  if (!LEX_FAM) { LEX_FAM = {}; for (const [P, TB] of [['H', LEX_H], ['G', LEX_G]]) for (const n in TB) ((TB[n][3] || '').match(/[HG]\d+/g) || []).forEach(r => { (LEX_FAM[r] = LEX_FAM[r] || []).push(P + n); }); }
  const TB = code[0] === 'H' ? LEX_H : LEX_G, own = TB[+code.slice(1)]; const up = own ? ((own[3] || '').match(/[HG]\d+/g) || []) : [];
  const out = []; up.forEach(r => { if (r !== code && !out.includes(r)) out.push(r); (LEX_FAM[r] || []).forEach(k => { if (k !== code && !out.includes(k)) out.push(k); }); }); (LEX_FAM[code] || []).forEach(k => { if (!out.includes(k)) out.push(k); });
  return out.filter(k => lexEntry(k)).slice(0, 8);
}
/* any language -> Strong codes: Hebrew/Greek letters, transliteration (agape, shalom), English (KJV tags) or Romanian (alignment table) */
function origFind(s, cb) {
  loadLex(() => loadAlign(() => {
    const sc = {}, add = (k, w) => { if (lexEntry(k)) sc[k] = (sc[k] || 0) + w * (0.35 + Math.min(1, Math.log10(codeFreq(k) + 1) / 2.5)); };
    if (!LEX_N) { LEX_N = { H: {}, G: {} }; for (const n in LEX_H) LEX_N.H[n] = [hNorm(LEX_H[n][0]), pKeys(LEX_H[n]._t || LEX_H[n][1], LEX_H[n][2])]; for (const n in LEX_G) LEX_N.G[n] = [gNorm(LEX_G[n][0]), pKeys(LEX_G[n]._t || LEX_G[n][1], LEX_G[n][2])]; }
    if (HEBR.test(s) || GRKR.test(s)) { const P = HEBR.test(s) ? 'H' : 'G', q = P === 'H' ? hNorm(s) : gNorm(s); if (q) for (const n in LEX_N[P]) { const w = LEX_N[P][n][0]; if (w === q) add(P + n, 100); else if (q.length >= 2 && w.startsWith(q)) add(P + n, 20 - Math.min(15, w.length - q.length)); } }
    else if (!/\s/.test(s.trim()) || /-/.test(s)) { const t = pKey(s.replace(/\s+/g, '')), fq = c => { let n = 0; const ix = enIndex(); return 0; };
      const w0 = norm(s).replace(/[^a-z]/g, ''), known = w0.length >= 3 && (wordCount('ro', w0) > 0 || wordCount('en', w0) > 0);
      if (t.length >= 3) for (const P of ['H', 'G']) for (const n in LEX_N[P]) { const ks = LEX_N[P][n][1]; if (ks.includes(t)) add(P + n, known ? 0 : 70); else if (!known && t.length >= 4 && ks.some(a => lev1(a, t))) add(P + n, 30); else if (!known && t.length >= 4 && ks.some(a => a.startsWith(t))) add(P + n, 10); }
      const w = s.toLowerCase().replace(/[^a-z]/g, ''), ix = enIndex(); if (w.length >= 3 && ix[w]) { const o = ix[w], mx = Math.max(...Object.values(o)); for (const k in o) if (o[k] >= mx * 0.15) add(k, 55 * o[k] / mx); }
      const isRo = /[ăâîșşțţ]/i.test(s) || wordCount('ro', norm(s)) > 0 || !(w.length >= 3 && ix[w]);
      if (isRo && !UI_SW && window.LEX_RO) { const q = norm(s).replace(/[^a-z]/g, ''); if (q.length >= 3) { if (!RO_DEFN) { RO_DEFN = {}; for (const k in LEX_RO) RO_DEFN[k] = ' ' + norm(LEX_RO[k]).replace(/[^a-z]+/g, ' ') + ' '; }
        const qs = qStem(q, 'ro') || q, re = qs.length >= 4 ? new RegExp(' ' + qs + '[a-z]{0,6} ') : / ^/; for (const k in RO_DEFN) { const d = RO_DEFN[k], p = d.indexOf(' ' + q + ' '); if (p >= 0) add(k, p < 40 ? 28 : 14); else if (re.test(d.slice(0, 60))) add(k, 8); } } }
      if (window.RO_AL && isRo) { const st = alStem(s), q2 = qStem(norm(s), 'ro'), ks = Object.keys(RO_AL).filter(k => k === st || (q2 && k.startsWith(q2))), agg = {};
        ks.forEach(k => RO_AL[k].split(';').forEach(p => { const [c, v] = p.split(':'); if (c !== 'NULL') agg[c] = (agg[c] || 0) + (+v) * (k === st ? 2 : 1); }));
        const mx = Math.max(0, ...Object.values(agg)); for (const c in agg) if (mx > 0 && agg[c] >= mx * 0.3) add(c, 60 * agg[c] / mx); } }
    cb(Object.keys(sc).sort((a, b) => sc[b] - sc[a]).slice(0, 6));
  }));
}
function parseRef(q) {
  const m = norm(q).trim().match(/^(.+?)\s*(\d+)(?:\s*[:.,\s]\s*(\d+))?$/); if (!m) return null;
  const name = m[1].trim().replace(/\s+/g, ' '); if (!name) return null;
  for (const l of ['ro', 'en']) for (let b = 0; b < NB; b++) {
    const n = norm(BK[l][b]);
    if (n === name || (name.length >= 2 && n.startsWith(name))) {
      const c = +m[2] - 1, v = m[3] ? +m[3] - 1 : 0;
      if (VC[b][c] && v < VC[b][c]) return G(b, c, v);
    }
  }
  return null;
}
let lastQ = '';
function openSearch() {
  lastQ = '';
  const h = L('<div class="sbar"><input class="search" id="q" placeholder="Caută: cuvinte, carte, „Ioan 3:16”, „G25”" autocomplete="off"><button id="qx" class="qx hidden">✕</button></div><div class="hint">Caută în ', '<div class="sbar"><input class="search" id="q" placeholder="Search: words, book, “John 3:16”, “G25”" autocomplete="off"><button id="qx" class="qx hidden">✕</button></div><div class="hint">Searching ') + (S.lang === 'en' ? 'KJV' : 'Cornilescu') + L(' · diacriticele nu contează · sau alege cartea de mai jos</div><div id="res"></div><div id="browse">', ' · diacritics don\'t matter · or choose a book below</div><div id="res"></div><div id="browse">') + booksHtml() + '</div>';
  openSheet(L('Caută și alege', 'Search & browse'), h, body => {
    const q = body.querySelector('#q'); const res = body.querySelector('#res'); const br = body.querySelector('#browse'); const qx = body.querySelector('#qx'); let t = 0;
    const bindBooks = el => el.querySelectorAll('[data-b]').forEach(x => x.onclick = () => openChapters(+x.dataset.b));
    bindBooks(br);
    const cur = br.querySelector('.cur'); cur && setTimeout(() => scrollTo(body, cur, true), 30);
    qx.onclick = () => { q.value = ''; lastQ = ''; run(); q.focus(); };
    const run = () => {
      const s = q.value.trim(); lastQ = q.value; qx.classList.toggle('hidden', !s);
      if (s.length < 2) { res.innerHTML = ''; br.classList.remove('hidden'); return; }
      br.classList.add('hidden');
      const nq = norm(s); const bm = []; for (let b = 0; b < NB; b++) if (norm(BK.ro[b]).startsWith(nq) || norm(BK.en[b]).startsWith(nq) || (nq.length >= 3 && norm(BK.ro[b]).includes(nq))) bm.push(b);
      const booksPart = bm.length ? '<div class="q-books">' + L('<div class="sec">Cărți</div>', '<div class="sec">Books</div>') + booksHtml(bm) + '</div>' : '';
      const l = S.lang === 'en' ? 'en' : 'ro';
      const sm = s.trim().match(/^([HhGg])\s*0*(\d{1,4})$/);
      if (sm) { const code = sm[1].toUpperCase() + (+sm[2]); if (lexEntry(code)) { res.innerHTML = T('<div class="sec">Strong</div><button class="mitem" id="goS">') + I.book + code + ' – ' + esc(lexEntry(code)[0]) + ' (' + esc(lexEntry(code)[1]) + ')</button>'; res.querySelector('#goS').onclick = () => openWord(code, true); } else { loadLex(run); res.innerHTML = L('<div class="empty">Se încarcă dicționarul…</div>', '<div class="empty">Loading dictionary…</div>'); } return; }
      const rg = parseRef(s); let out = booksPart;
      if (rg != null) out += L('<div class="sec">Referință</div>', '<div class="sec">Reference</div>') + listItems([rg], '', false);
      const ns = norm(s); const arr = normAll(l); const hits = [];
      if (ns.length >= 2) for (let i = 0; i < TOTAL && hits.length < 200; i++) if (arr[i].includes(ns)) hits.push(i);
      const moreBtn = '<button class="btn ghost qmore" id="qMore">⋯ ' + L('Mai mult: toate formele, engleză/română, cuvinte originale', 'More: all forms, Romanian/English, original words') + '</button>';
      if (!hits.length && rg == null) out += '<div class="empty">' + L('Niciun rezultat.', 'No results.') + '</div>' + moreBtn;
      else { if (hits.length) out += '<div class="sec">' + (hits.length >= 200 ? '200+' : hits.length) + L(' rezultate</div>', ' results</div>') + listItems(hits, '', false); out += moreBtn; }
      res.innerHTML = out; if (ns.length >= 3) searchMore(res, s);
      res.querySelector('#qMore').onclick = () => openSearchMore(s);
      if (ns.length >= 3) res.querySelectorAll('.x').forEach(x => { const raw = x.textContent; const nr = norm(raw); const p = nr.indexOf(ns); if (p >= 0) x.innerHTML = esc(raw.slice(0, p)) + '<mark>' + esc(raw.slice(p, p + ns.length)) + '</mark>' + esc(raw.slice(p + ns.length)); });
      res.querySelectorAll('.item').forEach(it => it.onclick = () => openVerse(+it.dataset.g, true));
      bindBooks(res);
    };
    q.oninput = () => { clearTimeout(t); t = setTimeout(run, 280); };
    q.onkeydown = e => { if (e.key === 'Enter') { clearTimeout(t); run(); q.blur(); } };
    if (lastQ) { q.value = lastQ; run(); }
  });
}


/* extended search (behind “More”): original Hebrew/Greek words + family, every word form, the other language */
function openSearchMore(s) {
  const l = S.lang === 'en' ? 'en' : 'ro', ns = norm(s).trim(), scr = HEBR.test(s) || GRKR.test(s);
  let pl = l, sl = l === 'en' ? 'ro' : 'en';
  if (!scr && /^[a-z]{3,}$/.test(ns) && wordCount(l, ns) === 0 && wordCount(sl, ns) > 0) { pl = sl; sl = l; }
  const A = scr ? { hits: [], forms: [] } : verseHits(pl, ns, 150), B = scr || ns.length < 3 ? { hits: [] } : verseHits(sl, ns, 150, 'word');
  const lname = x => x === 'en' ? 'KJV (' + L('engleză', 'English') + ')' : 'Cornilescu (' + L('română', 'Romanian') + ')';
  let h = '<div class="hint">' + L('Pentru „', 'For “') + esc(s) + L('”: cuvântul original, toate formele și cealaltă limbă. Poți scrie și pronunția din ebraică/greacă cu litere obișnuite (agape, shalom, ruach).', '”: the original word, every form and the other language. You can also type the Hebrew/Greek pronunciation in normal letters (agape, shalom, ruach).') + '</div>';
  h += '<div class="sec">' + L('Cuvântul original (ebraică / greacă)', 'Original word (Hebrew / Greek)') + '</div><div id="smO"><div class="hint">' + L('Se caută…', 'Searching…') + '</div></div>';
  if (A.forms.length > 1) h += '<div class="sec">' + L('Forme găsite', 'Word forms found') + '</div><div class="qforms">' + A.forms.map(f => '<button class="chip" data-qf="' + esc(f) + '">' + esc(f) + '</button>').join('') + '</div>';
  if (A.hits.length) h += '<div class="sec">' + L('Toate formele', 'All forms') + ' · ' + lname(pl) + ' · ' + (A.hits.length >= 150 ? '150+' : A.hits.length) + '</div>' + listItems(A.hits, '', false, pl);
  if (B.hits.length) h += '<div class="sec">' + L('Și în ', 'Also in ') + lname(sl) + ' · ' + B.hits.length + '</div>' + listItems(B.hits, '', false, sl);
  openSheet(L('Mai mult', 'More') + ': ' + s, h, body => {
    body.querySelectorAll('.item').forEach(it => it.onclick = () => openVerse(+it.dataset.g, true));
    body.querySelectorAll('[data-qf]').forEach(b => b.onclick = () => { lastQ = b.dataset.qf; sheetBack(); });
    const orow = (k, fam) => { const e = lexEntry(k); return '<button class="mitem' + (fam ? ' fam' : '') + '" data-so="' + k + '"><b>' + (fam ? '↳ ' : '') + k + ' · <span class="' + (k[0] === 'H' ? 'heb' : 'grk') + '">' + esc(e[0]) + '</span> ' + esc(e[1]) + '</b><small>' + esc(shortDef(e, k)) + '</small></button>'; };
    origFind(s, ks => { const box = body.querySelector('#smO'); if (!box || !box.isConnected) return;
      if (!ks.length) { box.innerHTML = '<div class="empty">' + L('Niciun cuvânt original găsit.', 'No original word found.') + '</div>'; return; }
      const fam = lexFamily(ks[0]).filter(k => !ks.includes(k)).slice(0, 5);
      box.innerHTML = ks.map(k => orow(k)).join('') + (fam.length ? '<div class="hint">' + L('Familia cuvântului ' + ks[0] + ' (rădăcină și derivate):', 'Word family of ' + ks[0] + ' (root and derivatives):') + '</div>' + fam.map(k => orow(k, 1)).join('') : '');
      box.querySelectorAll('[data-so]').forEach(b => b.onclick = () => openWord(b.dataset.so, true)); });
  }, true);
}

/* global search: people, timeline, dictionary, topics shown above the verse hits */
function searchMore(res, s) {
  const box = document.createElement('div'); box.className = 'sm'; const qb = res.querySelector('.q-books'); res.insertBefore(box, qb ? qb.nextSibling : res.firstChild); res.dataset.q = s;
  const nz = x => (x || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''), v = nz(s), dv = dNorm(s);
  const sec = (t, items) => items.length ? '<div class="sec">' + t + '</div>' + items.join('') : '';
  const row = (attr, icon, title, sub) => '<button class="mitem" ' + attr + '><b>' + icon + ' ' + esc(title) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</button>';
  const parts = { o: '', p: '', c: '', d: '', n: '' };
  const un = unitsFind(s); const paint = () => { if (!box.isConnected || res.dataset.q !== s) return; box.innerHTML = sec('📏 ' + L('Unități de măsură', 'Units of measure'), un.map(u => '<button class="mitem" data-su="' + u[0] + '"><b>' + esc(u[2][unitLi()]) + '</b><small>' + esc(UI_EN ? u[3].replace(/(\d),(\d)/g, '$1.$2') : u[3]) + '</small></button>')) + sec(L('Persoane', 'People'), parts.p ? parts.p : []) + sec(L('Cronologie', 'Timeline'), parts.c ? parts.c : []) + sec(L('Dicționar', 'Dictionary'), parts.d ? parts.d : []) + sec(L('Teme', 'Topics'), parts.n ? parts.n : []); bind(); };
  const bind = () => {
    box.querySelectorAll('[data-so]').forEach(b => b.onclick = () => openWord(b.dataset.so, true));
    box.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => openPerson(+b.dataset.sp));
    box.querySelectorAll('[data-su]').forEach(b => b.onclick = () => openUnits(b.dataset.su, true));
    box.querySelectorAll('[data-sc]').forEach(b => b.onclick = () => { const i = +b.dataset.sc; closeSheet(); CR.mode = 'm'; openChron(); const t0 = Date.now(); const w = () => { if (!$('#crSc') || !window.CHRON) { if (Date.now() - t0 < 4000) setTimeout(w, 100); return; } crGoItem(i); }; setTimeout(w, 200); });
    box.querySelectorAll('[data-sd]').forEach(b => b.onclick = () => DICT_E[b.dataset.sd] ? openDict(b.dataset.sd, true) : dictPop(b, { hw: b.dataset.sd }));
    box.querySelectorAll('[data-sn]').forEach(b => b.onclick = () => openNave(b.dataset.sn, true));
  };
  box.innerHTML = '<div class="hint">' + L('Se caută și în persoane, cronologie, dicționar, teme…', 'Also searching people, timeline, dictionary, topics…') + '</div>';
  loadPeople(() => { if (window.PEOPLE) { const ps = PEOPLE.map((p, i) => [p, i]).filter(([p]) => p.c && (nz(p.n).includes(v) || nz(p.e).includes(v))).sort((a, b) => b[0].c - a[0].c).slice(0, 4); parts.p = ps.map(([p, i]) => row('data-sp="' + i + '"', '👤', UI_EN ? (p.e || p.n) : p.n, '')); }
    loadChron(() => { crLang(); const its = CHRON.it; const hit = []; its.forEach((it, i) => { if (hit.length < 4 && nz(it[0]).includes(v)) hit.push(row('data-sc="' + i + '"', '🕰', it[0], crYear(it[2]))); }); parts.c = hit; paint();
      loadDict(err => { if (!err && window.DICT_E) { const keys = Object.keys(DICT_E).concat(Object.keys(DICT_H || {}).filter(k => !DICT_E[k])); const hit = []; for (const k of keys) { if (hit.length >= 4) break; if (dNorm(k).startsWith(dv) || dNorm(dTitle(k)).startsWith(dv)) hit.push(row('data-sd="' + esc(k) + '"', '📚', dTitle(k), (dMean(k) || '').slice(0, 40))); } parts.d = hit; paint(); }
        loadNave(e2 => { if (!e2 && window.NAVE) { const hit = []; for (const k of Object.keys(NAVE)) { if (hit.length >= 4) break; if (dNorm(k).startsWith(dv) || dNorm(nvName(k)).startsWith(dv)) hit.push(row('data-sn="' + esc(k) + '"', '🏷', nvName(k), '')); } parts.n = hit; paint(); } }); }); }); });
}

/* ---------- first-run tour ---------- */
function openTour(force) {
  if (document.getElementById('tour')) return;
  const cards = [
    ['👆', L('Citește cu degetul', 'Read with your thumb'), L('Trage în sus pentru următorul verset. Atinge „Mai mult” sub verset pentru persoane, locuri, traduceri și trimiteri.', 'Swipe up for the next verse. Tap “More” under the verse for people, places, translations and cross-references.')],
    ['📖', L('Atinge orice cuvânt', 'Tap any word'), L('Vezi dicționarul biblic și cuvântul original din ebraică sau greacă, cu numărul Strong.', 'See the Bible dictionary and the original Hebrew or Greek word with its Strong number.')],
    ['🔍', L('O singură căutare', 'One search'), L('Caută versete, persoane, cronologie, dicționar și teme din același câmp.', 'Search verses, people, timeline, dictionary and topics from one box.')],
    ['☰', L('Meniu și limbă', 'Menu and language'), L('Din meniu: Ghid complet, Mod studiu, Cronologie, Planuri. Butonul RO/EN schimbă toată aplicația; ține-l apăsat pentru traduceri.', 'In the menu: Full guide, Study mode, Timeline, Plans. The RO/EN button switches the whole app; long-press it for translations.')]
  ];
  let i = 0; const el = document.createElement('div'); el.id = 'tour'; document.body.appendChild(el);
  const done = () => { el.remove(); if (!force) { S.tour = 1; persist(); } };
  const draw = () => { const c = cards[i]; el.innerHTML = '<div class="tr-card" role="dialog" aria-modal="true"><div class="tr-ic">' + c[0] + '</div><h3>' + c[1] + '</h3><p>' + c[2] + '</p><div class="tr-dots">' + cards.map((_, k) => '<i class="' + (k === i ? 'on' : '') + '"></i>').join('') + '</div><div class="tr-bt"><button class="btn ghost" id="trSk">' + L('Sari', 'Skip') + '</button><button class="btn" id="trNx">' + (i === cards.length - 1 ? L('Gata', 'Done') : L('Înainte', 'Next')) + '</button></div></div>'; el.querySelector('#trSk').onclick = done; el.querySelector('#trNx').onclick = () => { if (i === cards.length - 1) done(); else { i++; draw(); } }; };
  draw();
}

/* ---------- full guide: what each feature does and a button that takes you there ---------- */
function guideItems() {
  const g = () => curG();
  return [
    ['sec', L('Citire', 'Reading')],
    ['📖', L('Citește versete', 'Read verses'), L('Trage cu degetul în sus pentru următorul verset și în jos pentru cel dinainte. Sub verset apare butonul „Mai mult”, cu trimiteri, persoane, locuri și traduceri.', 'Swipe up for the next verse and down for the previous one. Under the verse is a “More” button with cross-references, people, places and translations.'), [L('Ești deja pe ecranul de citire.', 'You are already on the reading screen.')], L('Du-mă la citire', 'Take me to reading'), () => closeSheet()],
    ['🔤', L('Atinge un cuvânt', 'Tap a word'), L('Atingi un cuvânt din verset și vezi cuvântul original din ebraică sau greacă, cu numărul Strong, și explicația lui din dicționar.', 'Tap a word in a verse to see the original Hebrew or Greek word with its Strong number, and its dictionary entry.'), [L('1. Atinge un cuvânt din verset.', '1. Tap a word in the verse.'), L('2. Citește explicația din fereastra care apare.', '2. Read the explanation in the window that opens.')], L('Du-mă la citire', 'Take me to reading'), () => { closeSheet(); toast(L('Atinge un cuvânt din verset', 'Tap a word in the verse')); }],
    ['🧭', L('Explorează versetul', 'Explore the verse'), L('Butonul „Explorează” de sub verset arată cuvintele originale, locul din cronologie, persoanele și harta acelui verset, într-un singur loc.', 'The Explore button under a verse shows the original words, the place in the timeline, the people and the map for that verse, all in one place.'), [L('1. Atinge versetul curent.', '1. Tap the current verse.'), L('2. Atinge 🧭 Explorează.', '2. Tap 🧭 Explore.')], L('Deschide pentru versetul curent', 'Open for the current verse'), () => { closeSheet(); openVerse(g()); }],
    ['♥', L('Îmi place și salvează', 'Like and save'), L('Inima marchează un verset drag. Semnul de carte îl salvează într-o colecție. Dacă greșești, apare butonul Anulează.', 'The heart marks a favorite. The bookmark saves it into a collection. If you slip, an Undo button appears.'), [L('Pe panoul din dreapta: ♥ Îmi place, 🔖 Salvează.', 'On the right panel: ♥ Like, 🔖 Save.')], L('Arată-mi salvatele', 'Show my saved'), () => openSaved('saved')],
    ['⋯', L('Mai mult (sub verset)', 'More (under the verse)'), L('Butonul „Mai mult” de sub fiecare verset deschide Persoane, Locații, Traduceri, Trimiteri, Cronologie și Cuvinte originale, fiecare ca buton.', 'The “More” button under each verse opens People, Places, Translations, Cross-references, Timeline and Original words, each as a button.'), [L('Sub textul versetului: ⋯ Mai mult.', 'Under the verse text: ⋯ More.')], L('Deschide pentru versetul curent', 'Open for the current verse'), () => { closeSheet(); openVerseMore(g()); }],
    ['⚙', L('Opțiuni (panoul din dreapta)', 'Options (right panel)'), L('Distribuie versetul, copiază textul, citește tot capitolul sau alege o temă. Le găsești sub butonul „Opțiuni” (⋯) din panoul din dreapta.', 'Share the verse, copy the text, read the whole chapter or choose a topic. They are under the “Options” (⋯) button on the right panel.'), [], L('Deschide „Opțiuni”', 'Open “Options”'), () => { closeSheet(); openMore(g()); }],
    ['🔍', L('Căutare', 'Search'), L('Un singur câmp caută cărți, versete, unități de măsură, persoane, cronologie, dicționar și teme. Cărțile Bibliei apar primele („Prov” → Proverbele). Scrie cel puțin 3 litere.', 'One box searches books, verses, units of measure, people, timeline, dictionary and topics. Bible books come first (“Prov” → Proverbs). Type at least 3 letters.'), [L('Lupa 🔍 din dreapta sus.', 'The 🔍 magnifier at the top right.')], L('Deschide căutarea', 'Open search'), () => { closeSheet(); openSearch(); }],
    ['🖼', L('Despre carte (infografic)', 'About the book (infographic)'), L('Pentru fiecare din cele 66 de cărți: autorul, perioada, tema și structura pe capitole, cu o iconiță minimalistă. Pornești iconițele și infograficul din Setări; la prima instalare sunt oprite.', 'For each of the 66 books: author, period, theme and chapter outline, with a minimal icon. Turn the icons and the infographic on in Settings; they are off on a fresh install.'), [L('Setări → Iconițele cărților / Despre carte.', 'Settings → Book icons / About the book.'), L('Apoi atinge numele cărții de sub verset.', 'Then tap the book name under the verse.')], L('Arată-mi infograficul', 'Show me the infographic'), () => { closeSheet(); openBookInfo(ref(curG()).b); }],
    ['sec', L('Studiu', 'Study')],
    [I.chron, L('Cronologie biblică', 'Biblical timeline'), L('O singură linie de la Geneza la Apocalipsa. Ciupește sau folosește +/− pentru zoom, atinge un nume pentru detalii, folosește filtrele ca să estompezi ce nu te interesează.', 'One line from Genesis to Revelation. Pinch or use +/− to zoom, tap a name for details, use the filters to dim what you do not need.'), [L('Meniu ☰ → Cronologie biblică.', 'Menu ☰ → Biblical timeline.'), L('Bara colorată de sus te duce rapid în orice epocă.', 'The colored bar at the top jumps to any era.')], L('Deschide cronologia', 'Open the timeline'), () => { closeSheet(); openChron(); }],
    ['🌳', L('Arbore genealogic', 'Family tree'), L('Două vederi: „Planșa ilustrată” (de la Adam la cei 12 fii ai lui Iacov, cu pictograme și axa anilor lumii) și „Toate genealogiile” (~900 de persoane legate de Adam, până la Isus, așezate după anii în care au trăit, cu axa anilor fixă în stânga și căutare după nume; verde = linia lui Isus). Tragi ca să te miști, ciupești pentru zoom.', 'Two views: “Illustrated chart” (Adam to the 12 sons of Jacob, with pictograms and a years-of-the-world axis) and “All genealogies” (all ~800 people linked to Adam, down to Jesus, with name search; green = the line of Jesus). Drag to move, pinch to zoom.'), [L('Cronologie → atinge o persoană (ex. Avraam).', 'Timeline → tap a person (e.g. Abraham).'), L('În cardul persoanei, jos: „Arbore genealogic”.', 'At the bottom of the person card: “Family tree”.')], L('Deschide arborele', 'Open the tree'), () => { closeSheet(); openGChart('avraam'); }],
    ['📏', L('Unități de măsură (sistem metric)', 'Units of measure (metric)'), L('Cot, siclu, efă, talant și alte 24 de unități, transformate în metri, grame și litri, fiecare cu versetul ei. Sub fiecare unitate e un convertor: scrii un număr și vezi rezultatul (300 de coți ≈ 133,5 m).', 'Cubit, shekel, ephah, talent and 24 more units, converted to metres, grams and litres, each with its verse. Under every unit is a converter: type a number and see the result (300 cubits ≈ 133.5 m).'), [L('Meniu ☰ → Citire și studiu → Dicționar → Unități de măsură.', 'Menu ☰ → Reading & study → Dictionary → Units of measure.'), L('Sau caută „cot”, „siclu”, „efă”.', 'Or search “cubit”, “shekel”, “ephah”.')], L('Deschide unitățile', 'Open the units'), () => openUnits(null, true)],
    ['📚', L('Dicționar biblic', 'Bible dictionary'), L('Mii de articole (Easton, Hitchcock), traduse în română. Cauți un nume sau un cuvânt și citești explicația.', 'Thousands of entries (Easton, Hitchcock), translated into Romanian. Search a name or word and read the entry.'), [L('Meniu ☰ → Citire și studiu → Dicționar.', 'Menu ☰ → Reading & study → Dictionary.')], L('Deschide dicționarul', 'Open the dictionary'), () => openDictSearch()],
    ['🏷', L('Biblia pe teme', 'Bible by topic'), L('Versete grupate pe teme (Nave): de exemplu iertare, rugăciune, credință.', 'Verses grouped by topic (Nave): for example forgiveness, prayer, faith.'), [L('Meniu ☰ → Citire și studiu → Biblia pe teme.', 'Menu ☰ → Reading & study → Bible by topic.')], L('Deschide temele', 'Open topics'), () => openNaveSearch()],
    ['✡', L('Numele lui Dumnezeu', 'Names of God'), L('Numele și titlurile lui Dumnezeu din Scriptură, cu sensul lor.', 'The names and titles of God in Scripture, with their meaning.'), [L('Meniu ☰ → Citire și studiu → Numele lui Dumnezeu.', 'Menu ☰ → Reading & study → Names of God.')], L('Deschide', 'Open'), () => openGodNames()],
    ['✍', L('Mod studiu și notițe', 'Study mode and notes'), L('Scrii notițe cu versete incluse, pe foi separate. Le descarci ca document Word (.doc), o foaie sau toate.', 'Write notes with verses included, on separate sheets. Download them as a Word (.doc) file, one sheet or all.'), [L('Meniu ☰ → Mod studiu · notițe.', 'Menu ☰ → Study mode · notes.'), L('Titlul foii → „Foile mele” → ⬇.', 'Sheet title → “My sheets” → ⬇.')], L('Deschide modul studiu', 'Open study mode'), () => { closeSheet(); openStudy(); }],
    ['🎧', L('Narator în Biblia de studiu', 'Narrator in the study Bible'), L('În modul studiu, butonul 🎧 de lângă lupă citește capitolul cu voce. Versetul citit se colorează și pagina se derulează singură; la final trece la capitolul următor.', 'In study mode, the 🎧 button next to the magnifier reads the chapter aloud. The verse being read is highlighted and the page scrolls by itself; at the end it moves to the next chapter.'), [L('Meniu ☰ → Mod studiu · notițe → Biblia.', 'Menu ☰ → Study mode · notes → Bible.'), L('Bara cu numele capitolului → 🎧.', 'Chapter bar → 🎧.')], L('Deschide modul studiu', 'Open study mode'), () => { closeSheet(); openStudy(); }],
    ['sec', L('Obiceiuri', 'Habits')],
    ['📅', L('Planuri de citire', 'Reading plans'), L('Planuri pe zile, inclusiv unul cronologic într-un an. Bifezi zilele citite, iar citirea audio bifează singură versetele și se oprește la finalul zilei.', 'Day-by-day plans, including a one-year chronological plan. You tick days as read, and audio reading ticks verses by itself and stops at the end of the day.'), [L('Rail stânga: 📅 Planuri.', 'Left rail: 📅 Plans.')], L('Deschide planurile', 'Open plans'), () => openPlans()],
    ['🔊', L('Audio și somn', 'Audio and sleep'), L('Ascultă cu narator uman (YouVersion) sincronizat pe versete sau cu vocea telefonului. Versetele ascultate se numără și cu ecranul stins. În notificare și pe ecranul de blocare ai ⏮ ⏸ ⏭ și Stop. Temporizatorul de somn oprește singur audio și stinge ecranul.', 'Listen with a human narrator (YouVersion) synced verse by verse, or with the phone’s voice. Verses you hear count even with the screen off. The notification and lock screen have ⏮ ⏸ ⏭ and Stop. The sleep timer stops the audio and dims the screen by itself.'), [L('Panoul din dreapta: 🎧 Audio. Rail stânga: 🌙 Somn.', 'Right rail: 🎧 Audio. Left rail: 🌙 Sleep.')], L('Deschide somnul', 'Open sleep'), () => openSleep(true)],
    ['📊', L('Statistici și progres', 'Stats and progress'), L('Zile la rând, versete citite azi și total. Un verset se numără după 3 secunde pe ecran.', 'Streak, verses read today and total. A verse counts after 3 seconds on screen.'), [L('Meniu ☰ → Statistici și progres.', 'Menu ☰ → Stats and progress.')], L('Deschide statisticile', 'Open stats'), () => openStats()],
    ...(NOGATE ? [] : [['🛡', L('Pauză de la scroll', 'Scroll break'), L('Înainte de TikTok, Reels sau Shorts îți cere câteva versete. Alegi minutele libere înainte de blocare și câte versete deblochează. Pe iPhone merge prin Scurtături (Shortcuts).', 'Before TikTok, Reels or Shorts it asks for a few verses. You choose the free minutes before blocking and how many verses unlock. On iPhone it works through Shortcuts.'), [L('Meniu ☰ → Blocare aplicații de scrolling.', 'Menu ☰ → Block scrolling apps.')], L('Deschide blocarea', 'Open blocking'), () => openBlock()]]),
    ['sec', L('Personalizare', 'Personalize')],
    ['🌐', L('Limbi și traduceri', 'Languages and translations'), L('Butonul 🌐 schimbă toată aplicația: Română, English sau Kiswahili (Biblia Neno, interfața și cronologia; restul în engleză). Din Setări alegi traducerea (VDC, BTF, KJV, WEB…) pentru fiecare limbă. La prima pornire aplicația e în română.', 'The 🌐 button switches the whole app: Română, English or Kiswahili (Neno Bible, interface and timeline; the rest in English). In Settings you choose the translation (VDC, BTF, KJV, WEB…) for each language. On first start the app is in Romanian.'), [L('Setări → Limbi și traduceri → Traduceri.', 'Settings → Languages and translations → Translations.')], L('Alege traducerea', 'Choose translation'), () => openVersions()],
    ['📱', L('iPhone și calculator', 'iPhone and computer'), L('Pe iPhone o instalezi cu Sideloadly (fișierul .ipa de pe GitHub). Pe calculator o deschizi în browser: modul studiu pornește singur pe ecrane mari, cu text mai mare și ferestre centrate.', 'On iPhone you install it with Sideloadly (the .ipa file from GitHub). On a computer you open it in the browser: study mode starts by itself on large screens, with bigger text and centred dialogs.'), [L('Meniu ☰ → Instalează pe iPhone.', 'Menu ☰ → Install on iPhone.')], L('Vezi pașii pentru iPhone', 'See the iPhone steps'), () => openInstall()],
    ['⚙', L('Setări', 'Settings'), L('Mărime text, spațiu între rânduri, contrast ridicat, aspect zi/noapte, voce, mementouri.', 'Text size, line spacing, high contrast, day/night look, voice, reminders.'), [L('Meniu ☰ → Setări.', 'Menu ☰ → Settings.')], L('Deschide setările', 'Open settings'), () => openSettings()],
    ['☁', L('Progres între dispozitive', 'Progress across devices'), L('Exportă progresul într-un fișier și importă-l pe celălalt dispozitiv. Se adună, nu se șterge nimic.', 'Export your progress to a file and import it on the other device. It adds up; nothing is erased.'), [L('Setări → Sincronizare telefon ↔ PC.', 'Settings → Phone ↔ PC sync.')], L('Deschide sincronizarea', 'Open sync'), () => openSyncSetup()]
  ];
}
/* ---------- interactive guided tour: rings the real control, explains it with an example; tap the ring or Next ---------- */
const COACH = { on: false, i: 0, raf: 0, el: null, steps: [], lastFind: 0, scrolled: null };
function coachSteps() {
  const q1 = s => document.querySelector(s);
  const cc = () => [...document.querySelectorAll('#feed .card')].find(c => { const r = c.getBoundingClientRect(); return r.top > -innerHeight / 2 && r.top < innerHeight / 2; }) || q1('#feed .card');
  const inC = s => { const c = cc(); return c ? c.querySelector(s) : null; };
  const word = () => { const c = cc(); if (!c) return null; const ws = [...c.querySelectorAll('.verse .w')]; return ws.find(w => /^(Dumnezeu|God|Domnul|LORD|Isus|Jesus)$/.test(w.textContent)) || ws.sort((a, b) => b.textContent.length - a.textContent.length)[0] || null; };
  const reset = () => { const p = q1('#fnPop'); if (p) p.remove(); const o = q1('#ctxOv'); if (o) o.remove(); if (q1('#study')) closeStudy(); if (sheetOpen()) closeSheet(); crClose(); gcClose(); };
  const G_ABR = 299, G_ACTS = 27366; /* Geneza 12:1 (Avraam), Faptele 13:4 (prima călătorie a lui Pavel) */
  const ensureMore = g => { const p = q1('#fnPop'); if (p) p.remove(); const o = q1('#ctxOv'); if (o) o.remove(); if (!q1('#sheet:not(.hidden) [data-vm2]') || !(q1('#sheetTitle') || {}).textContent.includes(slabel(g, S.lang === 'en' ? 'en' : 'ro').split(' ')[0])) openVerseMore(g); };
  const ensureMap = () => { if (!q1('#ctxOv .gm-box')) { reset(); openVerseMore(G_ACTS); setTimeout(() => { const b = q1('[data-vm2=m]'); b && b.click(); }, 500); } };
  const ensurePerson = () => { const p = q1('#fnPop'); if (p) p.remove(); if (!q1('#ctxOv .pp-stats')) openPerson(57); };
  const ensureStudy = pane => { if (!q1('#study')) { reset(); openStudy(); } if (pane) setTimeout(() => { const b = q1('#study [data-pane=split]'); if (b && !b.classList.contains('on')) b.click(); }, 300); };
  const menuItem = (m, lib) => () => { if (!q1('#sheet [data-m="' + m + '"]') || q1('#sheet').classList.contains('hidden')) { crClose(); lib ? openLibMenu() : openMenu(); } };
  return [
    { t: L('Bine ai venit în turul ghidat', 'Welcome to the guided tour'), x: L('Te port prin toate funcțiile, una câte una. Încercuiesc locul din aplicație: atinge zona încercuită ca să încerci funcția, sau apasă „Următorul”.', 'I take you through every feature, one by one. I circle the spot in the app: tap the circled area to try it, or press “Next”.'), ex: L('Poți ieși oricând cu „Ieși”. Turul îl găsești din nou în Meniu ☰ → Ghid complet.', 'You can leave anytime with “Exit”. Find the tour again in Menu ☰ → Full guide.'), pre: reset },
    { el: () => inC('.verse'), t: L('Versetul', 'The verse'), x: L('Aici citești. Trage cu degetul în sus pentru următorul verset și în jos pentru cel dinainte.', 'This is where you read. Swipe up for the next verse and down for the previous one.'), ex: L('Geneza 1:1 → trage în sus → Geneza 1:2.', 'Genesis 1:1 → swipe up → Genesis 1:2.'), pre: reset },
    { el: word, live: 1, t: L('Atinge un cuvânt', 'Tap a word'), x: L('Orice cuvânt din verset se poate atinge. Afli ce înseamnă și care e cuvântul original din ebraică sau greacă.', 'Every word in the verse can be tapped. You learn its meaning and the original Hebrew or Greek word.'), ex: L('Atinge „Dumnezeu” → în ebraică e אלהים, Elohim (H430).', 'Tap “God” → in Hebrew it is אלהים, Elohim (H430).') },
    { el: () => q1('#fnPop .fn-r'), live: 1, pre: () => setTimeout(() => { if (!q1('#fnPop')) { const w = word(); w && wordTap(w); } }, 700), t: L('Cuvântul original', 'The original word'), x: L('În fereastra mică vezi cuvântul ebraic/grecesc, pronunția și numărul Strong. Atinge-l pentru pagina completă a cuvântului.', 'The small window shows the Hebrew/Greek word, its pronunciation and Strong number. Tap it for the word’s full page.'), ex: L('אלהים · el-o-heem’ · H430 → atinge.', 'אלהים · el-o-heem’ · H430 → tap.') },
    { el: () => q1('#sheet:not(.hidden) .wcard'), pre: () => { const p = q1('#fnPop'); if (p) p.remove(); if (!q1('#sheet:not(.hidden) .wcard')) openWord('H430'); }, t: L('Pagina cuvântului', 'The word page'), x: L('Pronunția, numele cuvântului, sensul, cum e tradus și toate versetele în care apare. Butonul de mai jos pune explicația în notițele tale.', 'Pronunciation, the word’s name, meaning, how it is translated and every verse where it occurs. The button below adds the explanation to your notes.'), ex: L('Elohim apare încă din Geneza 1:1; derulează în jos ca să vezi celelalte versete.', 'Elohim appears from Genesis 1:1; scroll down for the other verses.') },
    { el: () => inC('.chips .more'), live: 1, pre: reset, t: L('Mai mult', 'More'), x: L('Sub fiecare verset: persoane, locuri, traduceri, trimiteri, cronologie și cuvinte originale, toate într-un singur buton.', 'Under every verse: people, places, translations, cross-references, timeline and original words, all in one button.'), ex: L('Atinge „Mai mult”.', 'Tap “More”.') },
    { el: () => { const b = q1('#sheet:not(.hidden) [data-vm2]'); return b ? b.parentElement : null; }, pre: () => { if (!q1('#sheet:not(.hidden) [data-vm2]')) openVerseMore(curG()); }, t: L('Totul despre verset', 'Everything about the verse'), x: L('Alegi ce vrei să vezi: persoanele și locurile din verset, aceeași frază în alte traduceri, versetele înrudite sau locul ei în cronologie.', 'Choose what to see: the people and places in the verse, the same sentence in other translations, related verses or its place in the timeline.'), ex: L('Geneza 1:1 → Trimiteri → Ioan 1:1 „La început era Cuvântul”.', 'Genesis 1:1 → Cross-references → John 1:1 “In the beginning was the Word”.') },
    { el: () => q1('#sheet:not(.hidden) [data-vm2=p]'), live: 1, pre: () => ensureMore(G_ABR), t: L('Persoanele din verset', 'People in the verse'), x: L('Fiecare persoană pomenită în verset are fișa ei. Am deschis Geneza 12:1, unde Dumnezeu îl cheamă pe Avraam.', 'Every person mentioned in the verse has a profile. I opened Genesis 12:1, where God calls Abraham.'), ex: L('Atinge „Persoane”.', 'Tap “People”.') },
    { el: () => q1('#sheet:not(.hidden) .pp-mini'), live: 1, pre: () => { if (!q1('#sheet:not(.hidden) .pp-mini')) { ensureMore(G_ABR); setTimeout(() => { const b = q1('[data-vm2=p]'); b && b.click(); }, 400); } }, t: L('Alege persoana', 'Pick the person'), x: L('Lista cu toți cei pomeniți în verset.', 'The list of everyone mentioned in the verse.'), ex: L('Atinge „Avraam”.', 'Tap “Abraham”.') },
    { el: () => q1('#ctxOv .pp-stats'), pre: ensurePerson, t: L('Fișa persoanei', 'The person’s profile'), x: L('De câte ori e pomenit, în câte cărți și vârsta sau domnia, fiecare cu versetul-sursă. Sub ele e un rezumat după textul biblic.', 'How often they are mentioned, in how many books, their age or reign, each with the source verse. Below is a summary from the biblical text.'), ex: L('Avraam: 275 de mențiuni, 27 de cărți, 175 de ani (Gen. 25:7).', 'Abraham: 275 mentions, 27 books, 175 years (Gen. 25:7).') },
    { el: () => { const c = [...document.querySelectorAll('#ctxOv .pp-sec')].find(x => x.querySelector('.pp-ev')); return c || null; }, pre: ensurePerson, t: L('Repere din viață', 'Life milestones'), x: L('Momentele principale în ordine, fiecare cu versetul lui. Atinge versetul ca să-l citești.', 'The main moments in order, each with its verse. Tap the verse to read it.'), ex: L('Pleacă din Ur → chemarea (Gen. 12:1) → legământul → Isaac → muntele Moria.', 'Leaves Ur → the call (Gen. 12:1) → covenant → Isaac → Mount Moriah.') },
    { el: () => { const f = q1('#ctxOv .pp-fam'); return f ? f.closest('.pp-sec') : null; }, pre: ensurePerson, t: L('Familia', 'Family'), x: L('Părinți, frați, soț/soție și copii. Atinge un nume ca să sari direct la fișa acelei persoane.', 'Parents, siblings, spouse and children. Tap a name to jump straight to that person.'), ex: L('Avraam → Isaac → Iacov → cei 12 fii.', 'Abraham → Isaac → Jacob → the 12 sons.') },
    { el: () => q1('#ctxOv .cr-go'), pre: ensurePerson, t: L('Persoana în cronologie', 'The person on the timeline'), x: L('Te duce pe linia timpului, exact unde a trăit persoana.', 'Takes you to the timeline, right where the person lived.'), ex: L('Avraam → c. 2000 î.Hr., lângă Isaac și Iacov.', 'Abraham → c. 2000 BC, next to Isaac and Jacob.') },
    { el: () => q1('#sheet:not(.hidden) [data-vm2=m]'), live: 1, pre: () => { const o = q1('#ctxOv'); if (o) o.remove(); ensureMore(G_ACTS); }, t: L('Harta și călătoriile', 'Map and journeys'), x: L('Pentru versetele cu locuri apare „Locații pe hartă”. Am deschis Faptele 13:4, începutul primei călătorii a lui Pavel.', 'Verses with places show “Locations on the map”. I opened Acts 13:4, the start of Paul’s first journey.'), ex: L('Atinge „Locații”.', 'Tap “Locations”.') },
    { el: () => q1('#ctxOv .gm-box'), pre: ensureMap, t: L('Harta', 'The map'), x: L('Locurile din verset sunt numerotate. Atinge un număr ca să afli despre loc. Ciupește sau folosește +/− pentru zoom.', 'Places in the verse are numbered. Tap a number to learn about the place. Pinch or use +/− to zoom.'), ex: L('1 = Cipru, 2 = Seleucia.', '1 = Cyprus, 2 = Seleucia.') },
    { el: () => q1('#ctxOv .gm-z2') || q1('#ctxOv .gm-z'), pre: ensureMap, t: L('Teren și trasee', 'Terrain and routes'), x: L('„Aproape / Regiune / Toată harta” schimbă cât vezi. „Teren” arată deșertul, munții și câmpiile. „Trasee” desenează călătoriile.', '“Near / Region / Whole map” changes how much you see. “Terrain” shows desert, mountains and plains. “Routes” draws the journeys.'), ex: L('Pornește „Teren” ca să vezi munții Taurus pe care i-a traversat Pavel.', 'Turn on “Terrain” to see the Taurus mountains Paul crossed.') },
    { el: () => q1('#ctxOv .gm-leg'), pre: ensureMap, t: L('Modul de deplasare', 'How they travelled'), x: L('Fiecare porțiune de drum are o iconiță: 🚶 pe jos, ⛵ cu corabia, 🐫 caravană, 🫏 cu măgarul, 🛞 cu carul.', 'Each stretch of road has an icon: 🚶 on foot, ⛵ by ship, 🐫 caravan, 🫏 by donkey, 🛞 by cart.'), ex: L('Antiohia 🚶 Seleucia ⛵ Cipru.', 'Antioch 🚶 Seleucia ⛵ Cyprus.') },
    { el: () => q1('#ctxOv .gm-steps'), pre: ensureMap, t: L('Călătoria pas cu pas', 'The journey step by step'), x: L('Toate opririle, în ordine, cu modul de deplasare între ele. Atinge o oprire ca să citești versetul. Iconițele estompate înseamnă „presupus”, nu scris în text.', 'All stops in order with the way they travelled between them. Tap a stop to read its verse. Faded icons mean “presumed”, not stated in the text.'), ex: L('Antiohia → Seleucia → Salamina → Pafos → Perga → Antiohia Pisidiei…', 'Antioch → Seleucia → Salamis → Paphos → Perga → Pisidian Antioch…') },
    { el: () => q1('#ctxOv .gm-rinfo[data-rinfo]'), live: 1, pre: ensureMap, t: L('Distanță și timp', 'Distance and time'), x: L('Afli câți kilometri are drumul și cât a durat, separat pentru fiecare mod de deplasare.', 'See how many kilometres the route is and how long it took, separately for each way of travel.'), ex: L('Atinge „📏 Distanță și timp”.', 'Tap “📏 Distance & time”.') },
    { el: () => q1('#fnPop .gm-ri') || q1('#fnPop'), pre: () => { ensureMap(); setTimeout(() => { if (!q1('#fnPop .gm-ri')) { const b = q1('#ctxOv .gm-rinfo[data-rinfo]'); b && b.click(); } }, 900); }, t: L('Kilometri și zile', 'Kilometres and days'), x: L('Distanța e în linie dreaptă, deci drumul real a fost mai lung. Zilele sunt o estimare după viteza medie (categoria D), cu sursa trecută.', 'Distance is a straight line, so the real road was longer. Days are an estimate from average speed (category D), with the source given.'), ex: L('Pe jos 20–30 km pe zi, cu corabia 90–200 km pe zi.', 'On foot 20–30 km a day, by ship 90–200 km a day.') },
    { el: () => inC('[data-act=like]'), pre: reset, t: L('Îmi place', 'Like'), x: L('Marchezi versetele dragi. Le regăsești în Meniu → Citire și studiu.', 'Mark verses you love. Find them in Menu → Reading & study.'), ex: L('Ioan 3:16 → ♥. Dacă ai greșit, apare „Anulează”.', 'John 3:16 → ♥. If you slip, “Undo” appears.') },
    { el: () => inC('[data-act=save]'), t: L('Salvează', 'Save'), x: L('Salvezi versetul într-o colecție a ta, de exemplu „Promisiuni” sau „Pentru predică”.', 'Save the verse into a collection of yours, for example “Promises” or “For a sermon”.'), ex: L('Psalmul 23:1 → Salvează → colecția „Încurajare”.', 'Psalm 23:1 → Save → “Encouragement” collection.') },
    { el: () => inC('[data-act=narr]'), t: L('Audio', 'Audio'), x: L('Aplicația citește cu voce tare și trece singură la versetul următor.', 'The app reads aloud and moves on to the next verse by itself.'), ex: L('Pornești audio la Psalmul 1 și asculți tot capitolul.', 'Start audio at Psalm 1 and listen to the whole chapter.') },
    { el: () => inC('[data-act=more]'), t: L('Opțiuni', 'Options'), x: L('Distribuie versetul ca imagine, copiază textul, citește capitolul întreg sau schimbă tema.', 'Share the verse as an image, copy the text, read the whole chapter or change the theme.'), ex: L('Trimite Filipeni 4:13 pe WhatsApp ca imagine.', 'Send Philippians 4:13 on WhatsApp as an image.') },
    { el: () => inC('[data-act=lang]'), t: L('Limba versetului', 'Verse language'), x: L('Comuți versetul între română și engleză. Ține apăsat ca să alegi traducerea (VDC, BTF, KJV, WEB…).', 'Switch the verse between Romanian and English. Long-press to choose the translation (VDC, BTF, KJV, WEB…).'), ex: L('Geneza 1:1 în română → atingi → „In the beginning God created…”.', 'Genesis 1:1 in English → tap → the Romanian text.') },
    { el: () => inC('[data-act=il]'), pre: reset, t: L('Textul original', 'Original text'), x: L('Pornește textul original sub verset: cuvintele ebraice sau grecești în ordinea lor, cu pronunția și traducerea fiecărui cuvânt. Atinge un cuvânt ca să-i vezi pagina.', 'Shows the original text under the verse: the Hebrew or Greek words in their order, with the pronunciation and translation of each word. Tap a word to see its page.'), ex: L('Geneza 1:1 → בְּרֵאשִׁית be.re.Shit „început” · בָּרָא ba.Ra „a făcut” · אֱלֹהִים Elohim „Dumnezeu”.', 'Genesis 1:1 → בְּרֵאשִׁית be.re.Shit “in beginning” · בָּרָא ba.Ra “he created” · אֱלֹהִים Elohim “God”.') },
    { el: () => q1('#btnSearch'), live: 1, pre: reset, t: L('Căutare', 'Search'), x: L('Un singur câmp pentru tot: versete, persoane, cronologie, dicționar, teme și cuvinte originale.', 'One box for everything: verses, people, timeline, dictionary, topics and original words.'), ex: L('Atinge lupa.', 'Tap the magnifier.') },
    { el: () => q1('#sheet:not(.hidden) #q'), pre: () => { if (!q1('#sheet:not(.hidden) #q')) openSearch(); const i = q1('#q'); if (i && !i.value) { i.value = UI_EN ? 'love' : 'iubire'; i.dispatchEvent(new Event('input')); } }, t: L('Scrie cum știi', 'Type the way you know'), x: L('Scrie un cuvânt, o carte sau o referință. Rezultatele apar în timp ce scrii.', 'Type a word, a book or a reference. Results appear as you type.'), ex: L('„iubire”, „Ioan 3:16”, „Psalmi”.', '“love”, “John 3:16”, “Psalms”.') },
    { el: () => q1('#sheet:not(.hidden) #qMore'), live: 1, pre: () => { if (!q1('#sheet:not(.hidden) #q')) { openSearch(); const i = q1('#q'); if (i) { i.value = UI_EN ? 'love' : 'iubire'; i.dispatchEvent(new Event('input')); } } }, t: L('Mai mult', 'More'), x: L('Dacă vrei mai mult sau nu găsești nimic: toate formele cuvântului, rezultatele din cealaltă limbă și cuvântul original din ebraică/greacă.', 'If you want more or find nothing: every form of the word, results in the other language and the original Hebrew/Greek word.'), ex: L('iubire → iubit, iubește, iubesc… + agape, ahav.', 'love → loved, loveth… + agape, ahav.') },
    { el: () => q1('#sheet:not(.hidden) #smO [data-so]') || q1('#sheet:not(.hidden) #smO'), live: 1, pre: () => { if (!q1('#sheet:not(.hidden) #smO')) openSearchMore(UI_EN ? 'love' : 'iubire'); }, t: L('Cuvântul original găsit', 'The original word found'), x: L('Căutarea îți recomandă cuvintele din ebraică și greacă care stau în spatele traducerii, plus familia lor (rădăcină și derivate).', 'Search recommends the Hebrew and Greek words behind the translation, plus their family (root and derivatives).'), ex: L('iubire → ἀγαπάω agapao (G25), אהב ahav (H157) → familia: agape, agapetos.', 'love → ἀγάπη agape (G26), אהב ahav (H157) → family: agapao, agapetos.') },
    { el: () => q1('[data-mode=plan]'), pre: reset, t: L('Plan și Citește', 'Plan and Read'), x: L('„Citește” e fluxul de versete. „Plan” îți arată citirea de azi din planul ales.', '“Read” is the verse feed. “Plan” shows today’s reading from your chosen plan.'), ex: L('Plan cronologic într-un an → azi: Geneza 1–3.', 'One-year chronological plan → today: Genesis 1–3.') },
    { el: () => q1('#btnUiLang'), t: L('Limba aplicației', 'App language'), x: L('Globul 🌐 schimbă toată aplicația: română, engleză sau swahili (Biblia, meniurile și cronologia). „RO” din dreapta schimbă doar limba versetului.', 'Switch the whole app: Romanian, English or Kiswahili (Bible, menus and timeline). The language button on the right only switches the verse.'), ex: L('RO → EN: meniul devine „Settings”, „Search”…', 'EN → RO: the menu becomes „Setări”, „Caută”…') },
    { el: () => q1('#btnPlans'), t: L('Planuri de citire', 'Reading plans'), x: L('Alegi un plan și citești pe zile. Planul ține minte unde ai rămas, chiar dacă schimbi planul sau închizi aplicația; jos vezi ziua, procentul și versetul la care ești.', 'Pick a plan and read day by day. The plan remembers where you stopped, even if you switch plans or close the app; at the bottom you see the day, the percentage and your current verse.'), ex: L('„Noul Testament în 90 de zile · ziua 1/90 · 2% (Mat. 1:8)”.', '“New Testament in 90 days · day 1/90 · 2% (Matt. 1:8)”.') },
    { el: () => q1('#btnSleep'), t: L('Somn', 'Sleep'), x: L('Ascultă Biblia la culcare; temporizatorul oprește singur audio și stinge ecranul.', 'Listen to the Bible at bedtime; the timer stops the audio and dims the screen.'), ex: L('Psalmii, 20 de minute → apoi se oprește.', 'Psalms, 20 minutes → then it stops.') },
    { el: () => q1('#btnMenu'), live: 1, t: L('Meniul', 'The menu'), x: L('Aici sunt studiul, cronologia, dicționarul, statisticile și setările.', 'Study, timeline, dictionary, stats and settings live here.'), ex: L('Atinge ☰.', 'Tap ☰.') },
    { el: () => q1('#sheet:not(.hidden) [data-m=study]'), live: 1, pre: menuItem('study'), t: L('Mod studiu și notițe', 'Study mode and notes'), x: L('Scrii notițe pe foi separate și pui versete în ele. Le descarci ca document Word.', 'Write notes on separate sheets and put verses in them. Download them as a Word document.'), ex: L('Atinge ca să-l deschizi.', 'Tap to open it.') },
    { el: () => q1('#study [data-pane=split]'), live: 1, pre: () => ensureStudy(), t: L('Biblia și foaia, împreună', 'Bible and sheet together'), x: L('„Biblia” arată doar textul, „Notițe” doar foaia, iar „Ambele” le pune una sub alta, ca să muți versetele ușor.', '“Bible” shows only the text, “Notes” only the sheet, and “Both” stacks them so moving verses is easy.'), ex: L('Atinge „Ambele”.', 'Tap “Both”.') },
    { el: () => q1('#study #stBook'), pre: () => ensureStudy(1), t: L('Alege cartea și capitolul', 'Choose book and chapter'), x: L('Atinge numele ca să alegi cartea și capitolul. ‹ și › trec la capitolul anterior sau următor; lupa caută în Biblie.', 'Tap the name to pick book and chapter. ‹ and › go to the previous or next chapter; the magnifier searches the Bible.'), ex: L('Geneza 1 → Ioan 3.', 'Genesis 1 → John 3.') },
    { el: () => q1('#study #stPlay'), pre: () => ensureStudy(1), t: L('Ascultă capitolul', 'Listen to the chapter'), x: L('🎧 citește capitolul cu voce. Versetul citit se colorează și pagina se derulează singură.', '🎧 reads the chapter aloud. The verse being read is highlighted and the page scrolls by itself.'), ex: L('Atinge 🎧, apoi ■ ca să oprești.', 'Tap 🎧, then ■ to stop.') },
    { el: () => { const v = document.querySelectorAll('#study .sv'); return v[2] || v[0] || null; }, live: 1, pre: () => ensureStudy(1), t: L('Atinge un verset', 'Tap a verse'), x: L('Sub verset apar trei butoane: cuvintele originale, trimiterile și „În foaie”.', 'Three buttons appear under the verse: original words, cross-references and “Into the sheet”.'), ex: L('Atinge „Dumnezeu a zis: Să fie lumină!”.', 'Tap “God said, Let there be light”.') },
    { el: () => q1('#study [data-va=a]'), live: 1, pre: () => { ensureStudy(1); setTimeout(() => { if (!q1('#study [data-va=a]')) { const v = document.querySelectorAll('#study .sv'); (v[2] || v[0]) && (v[2] || v[0]).click(); } }, 700); }, t: L('Pune versetul în foaie', 'Put the verse into the sheet'), x: L('„În foaie” adaugă versetul, cu referința, acolo unde e cursorul. Poți și să ții apăsat pe verset și să-l tragi în foaie.', '“Into the sheet” adds the verse, with its reference, where the cursor is. You can also long-press a verse and drag it onto the sheet.'), ex: L('Atinge „În foaie” → apare „Geneza 1:3 — Dumnezeu a zis…”.', 'Tap “Into the sheet” → “Genesis 1:3 — God said…” appears.') },
    { el: () => q1('#study #stPaper'), pre: () => ensureStudy(1), t: L('Foaia ta', 'Your sheet'), x: L('Aici scrii. Bara de deasupra are îngroșat, cursiv, evidențiere, culori, mărime, subtitlu și listă.', 'You write here. The bar above has bold, italic, highlight, colours, size, heading and list.'), ex: L('Titlu „Lumina” + Geneza 1:3 + Ioan 8:12 + notițele tale.', 'Title “Light” + Genesis 1:3 + John 8:12 + your notes.') },
    { el: () => q1('#study #stNew'), pre: () => ensureStudy(1), t: L('Foi noi și lista foilor', 'New sheets and the sheet list'), x: L('„+” face o foaie nouă. Atinge titlul de sus ca să treci de la o foaie la alta.', '“+” makes a new sheet. Tap the title at the top to switch between sheets.'), ex: L('O foaie pentru fiecare predică sau studiu.', 'One sheet per sermon or study.') },
    { el: () => q1('#study #stMore'), pre: () => ensureStudy(1), t: L('Descarcă și tipărește', 'Download and print'), x: L('De aici descarci foaia ca document Word (.doc) sau o tipărești.', 'From here you download the sheet as a Word document (.doc) or print it.'), ex: L('„Lumina.doc” → îl trimiți pe e-mail.', '“Light.doc” → send it by e-mail.') },
    { el: () => q1('#study #stExit'), live: 1, pre: () => ensureStudy(1), t: L('Ieși din studiu', 'Leave study'), x: L('Totul se salvează singur. Săgeata te întoarce la versete.', 'Everything saves by itself. The arrow takes you back to the verses.'), ex: L('Atinge săgeata.', 'Tap the arrow.') },
    { el: () => q1('#sheet:not(.hidden) [data-m=chron]'), live: 1, pre: menuItem('chron'), t: L('Cronologie biblică', 'Biblical timeline'), x: L('O singură linie de la Geneza la Apocalipsa, cu evenimente, persoane și împărați.', 'One line from Genesis to Revelation with events, people and kings.'), ex: L('Atinge ca s-o deschizi.', 'Tap to open it.') },
    { el: () => q1('#chron .cr-flt') || q1('#chron'), pre: () => { if (!q1('#chron')) { closeSheet(); openChron(); } }, t: L('Filtre și zoom', 'Filters and zoom'), x: L('Ciupește sau folosește +/− pentru zoom. Filtrele estompează ce nu te interesează. Atinge un nume pentru detalii.', 'Pinch or use +/− to zoom. Filters fade what you don’t need. Tap a name for details.'), ex: L('Filtrul „Regi” → îi vezi pe David, Solomon, Ezechia pe linie.', '“Kings” filter → David, Solomon, Hezekiah on the line.') },
    { el: () => q1('#gcPage .gc-vp'), pre: () => { if (!q1('#gcPage')) openGChart('avraam'); }, t: L('Arbore genealogic', 'Family tree'), x: L('În cardul oricărei persoane cu familie, jos e „Arbore genealogic”. Sus alegi „Planșa ilustrată” sau „Toate genealogiile”, cu căutare după nume.', 'In the card of anyone with family, at the bottom is “Family tree”. At the top choose “Illustrated chart” or “All genealogies”, with name search.'), ex: L('Atinge „Iacov” → scara spre cer, Geneza 28:12.', 'Tap “Jacob” → the ladder to heaven, Genesis 28:12.') },
    { el: () => q1('#sheet:not(.hidden) [data-m=lib]'), live: 1, pre: () => { gcClose(); crClose(); menuItem('lib')(); }, t: L('Citire și studiu', 'Reading & study'), x: L('Salvate, planuri, dicționar, teme, numele lui Dumnezeu și versetul zilei.', 'Saved, plans, dictionary, topics, names of God and verse of the day.'), ex: L('Atinge ca să vezi lista.', 'Tap to see the list.') },
    { el: () => q1('#sheet:not(.hidden) [data-m=dict]'), pre: menuItem('dict', 1), t: L('Dicționar biblic', 'Bible dictionary'), x: L('Mii de articole (Easton, Hitchcock), traduse în română.', 'Thousands of entries (Easton, Hitchcock).'), ex: L('„Betel” → „casa lui Dumnezeu”, cu istoria locului.', '“Bethel” → “house of God”, with the place’s history.') },
    { el: () => q1('#sheet:not(.hidden) #dUnits'), pre: () => { if (!q1('#sheet:not(.hidden) #dUnits')) openDictSearch(); }, t: L('Unități de măsură', 'Units of measure'), x: L('Cot, siclu, efă, talant… în metri, grame și litri, cu un convertor sub fiecare.', 'Cubit, shekel, ephah, talent… in metres, grams and litres, with a converter under each.'), ex: L('300 de coți (corabia lui Noe) ≈ 133,5 m.', '300 cubits (Noah’s ark) ≈ 133.5 m.') },
    { el: () => q1('#sheet:not(.hidden) [data-m=nave]'), pre: menuItem('nave', 1), t: L('Biblia pe teme', 'Bible by topic'), x: L('Versete grupate pe teme (Nave).', 'Verses grouped by topic (Nave).'), ex: L('„Iertare” → toate versetele despre iertare.', '“Forgiveness” → every verse about forgiveness.') },
    { el: () => q1('#sheet:not(.hidden) [data-m=gnames]'), live: 1, pre: menuItem('gnames', 1), t: L('Numele lui Dumnezeu', 'Names of God'), x: L('57 de nume și titluri, cu cuvântul original, versetul-cheie și sursa.', '57 names and titles with the original word, key verse and source.'), ex: L('Atinge ca să le vezi.', 'Tap to see them.') },
    { el: () => q1('#sheet:not(.hidden) .gn'), pre: () => { if (!q1('#sheet:not(.hidden) .gn')) openGodNames(); }, t: L('Un nume, explicat', 'One name, explained'), x: L('Numele în română, cuvântul original, numărul Strong, versetul și sursa. Atinge pentru verset.', 'The name, the original word, Strong number, verse and source. Tap for the verse.'), ex: L('El Shaddai → „Dumnezeul cel Atotputernic”, Geneza 17:1.', 'El Shaddai → “God Almighty”, Genesis 17:1.') },
    { el: () => q1('#sheet:not(.hidden) [data-m=set]'), pre: menuItem('set'), t: L('Setări', 'Settings'), x: L('Fundalul versetelor (7 stiluri), mărimea versetului, cât de aproape de margini stă textul, spațiu între rânduri, contrast ridicat, zi/noapte, voce, mementouri și sincronizare.', 'Text size, line spacing, high contrast, day/night, voice, reminders and sync.'), ex: L('Memento la 7:00 cu sunet de harpă.', 'Reminder at 7:00 with a harp sound.') },
    { t: L('Gata! 🎉', 'Done! 🎉'), x: L('Ai văzut toate funcțiile principale. Turul îl reiei oricând din Meniu ☰ → Ghid complet.', 'You’ve seen all the main features. Replay the tour anytime from Menu ☰ → Full guide.'), ex: L('Sfat: atinge orice cuvânt din versetul de azi.', 'Tip: tap any word in today’s verse.'), pre: reset, end: 1 }
  ];
}
const CH_IDX = { base: [1, 5, 6, 20, 21, 22, 23, 24, 30, 31, 33], orig: [2, 3, 4, 25], ppl: [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19], search: [26, 27, 28, 29], study: [35, 36, 37, 38, 39, 40, 41, 42, 43], more: [32, 34, 44, 45, 46, 47, 48, 49, 50, 51], sum: [1, 2, 5, 25, 26, 32] };
function chName(k) { return ({ base: L('Citire și butoane', 'Reading and buttons'), orig: L('Cuvinte originale', 'Original words'), ppl: L('Persoane, hartă, călătorii', 'People, map, journeys'), search: L('Căutare', 'Search'), study: L('Mod studiu', 'Study mode'), more: L('Planuri, cronologie, meniu', 'Plans, timeline, menu'), sum: L('Tur sumar', 'Quick tour'), all: L('Tur complet', 'Full tour') })[k]; }
function coachSet(set) {
  const all = coachSteps(); if (!set || set === 'all') return all;
  const q1 = s => document.querySelector(s), idx = CH_IDX[set] || [];
  const pick = idx.map(i => all[i]).filter(Boolean);
  const intro = { t: set === 'sum' ? L('Tur sumar', 'Quick tour') : L('Prima dată aici? ', 'First time here? ') + chName(set), x: set === 'sum' ? L('Îți arăt în ' + (pick.length + 2) + ' pași ce e mai important, apoi unde găsești celelalte tururi.', 'In ' + (pick.length + 2) + ' steps I show you the essentials, then where the other tours are.') : L('Îți arăt în ' + pick.length + ' pași cum funcționează, pe un exemplu. Atinge zona încercuită sau „Următorul”.', 'I show you in ' + pick.length + ' steps how it works, on an example. Tap the circled area or “Next”.'), ex: L('Nu acum? Apasă „Ieși”; turul îl găsești oricând în Meniu ☰ → Ghid complet.', 'Not now? Press “Exit”; find the tour anytime in Menu ☰ → Full guide.'), pre: () => {} };
  const tail = [];
  const clean = () => { const p = q1('#fnPop'); if (p) p.remove(); const o = q1('#ctxOv'); if (o) o.remove(); if (q1('#study')) closeStudy(); if (sheetOpen()) closeSheet(); crClose(); gcClose(); };
  if (set === 'sum') {
    tail.push({ el: () => q1('#btnMenu'), live: 1, pre: clean, t: L('Unde sunt celelalte tururi', 'Where the other tours are'), x: L('Toate tururile sunt în meniu. Atinge ☰.', 'All tours live in the menu. Tap ☰.'), ex: L('Meniu ☰ → Ghid complet.', 'Menu ☰ → Full guide.') });
    tail.push({ el: () => q1('#sheet:not(.hidden) [data-m=guide]'), pre: () => { if (!q1('#sheet:not(.hidden) [data-m=guide]')) openMenu(); }, t: L('Ghid complet', 'Full guide'), x: L('Aici alegi turul complet sau doar un capitol: cuvinte originale, persoane și hartă, căutare, mod studiu, planuri. În plus, prima dată când folosești o funcție nouă, îți arăt automat un tur scurt al ei.', 'Pick the full tour or a single chapter here: original words, people and map, search, study mode, plans. Also, the first time you use a new feature, a short tour of it starts by itself.'), ex: L('Deschizi prima dată harta → pornește turul „Persoane, hartă, călătorii”.', 'Open the map for the first time → the “People, map, journeys” tour starts.') });
  }
  tail.push({ t: L('Gata! 🎉', 'Done! 🎉'), x: set === 'sum' ? L('Ai văzut ce e mai important. Restul îl descoperi pe rând, cu tururi scurte la prima folosire.', 'You’ve seen the essentials. The rest comes as short tours the first time you use it.') : L('Asta a fost tot pentru „' + chName(set) + '”.', 'That’s it for “' + chName(set) + '”.'), ex: L('Celelalte tururi: Meniu ☰ → Ghid complet.', 'Other tours: Menu ☰ → Full guide.'), pre: clean, end: 1 });
  return [intro].concat(pick, tail);
}
function wordHint() {
  if (S.wordHint || !S.tour || COACH.on || document.getElementById('tour') || sheetOpen() || document.querySelector('#ctxOv,#chron,#study')) return;
  const c = [...document.querySelectorAll('#feed .card')].find(x => { const r = x.getBoundingClientRect(); return r.top > -innerHeight / 2 && r.top < innerHeight / 2; }); if (!c) return;
  const ws = [...c.querySelectorAll('.verse .w')]; const w = ws.find(x => /^(Dumnezeu|God|Domnul|LORD|Isus|Jesus)$/.test(x.textContent)) || ws.slice().sort((a, b) => b.textContent.length - a.textContent.length)[0]; if (!w) return;
  S.wordHint = 1; persist();
  const r = w.getBoundingClientRect(), b = document.createElement('div'); b.className = 'whint-b'; b.textContent = L('👆 Atinge un cuvânt ca să vezi originalul', '👆 Tap a word to see the original');
  document.body.appendChild(b); b.style.left = Math.max(10, Math.min(innerWidth - b.offsetWidth - 10, r.left + r.width / 2 - b.offsetWidth / 2)) + 'px'; b.style.top = Math.max(70, r.top - b.offsetHeight - 12) + 'px';
  w.classList.add('whint'); const off = () => { b.remove(); w.classList.remove('whint'); document.removeEventListener('pointerdown', off, true); };
  document.addEventListener('pointerdown', off, true); setTimeout(off, 5000);
}
function subTour(ch) {
  if (!S.tour || S.coachDone || COACH.on || document.getElementById('tour')) return; S.chSeen = S.chSeen || {}; if (S.chSeen[ch]) return;
  S.chSeen[ch] = 1; persist(); setTimeout(() => { if (!COACH.on) coachStart(0, ch); }, 800);
}
function openTourMenu() {
  const n = k => (k === 'all' ? coachSteps().length : (CH_IDX[k] || []).length + (k === 'sum' ? 4 : 2));
  const row = (k, ic, sub) => '<button class="mitem" data-tr="' + k + '"><b>' + ic + ' ' + esc(chName(k)) + '</b><small>' + n(k) + L(' pași', ' steps') + (sub ? ' · ' + sub : '') + '</small></button>';
  const h = '<p class="hint">' + L('Alege un tur. Atingi zona încercuită ca să încerci funcția sau „Următorul” ca să mergi mai departe.', 'Pick a tour. Tap the circled area to try a feature or “Next” to move on.') + '</p>' +
    row('all', '▶', L('toate funcțiile, ~6 min', 'every feature, ~6 min')) + row('sum', '⚡', L('ce e mai important, ~1 min', 'the essentials, ~1 min')) +
    '<div class="sec">' + L('Pe capitole', 'By chapter') + '</div>' + row('base', '📖') + row('orig', 'אΩ') + row('ppl', '🗺') + row('search', '🔍') + row('study', '✍') + row('more', '🕰') +
    '<div class="sec">' + L('Fără tur', 'Without a tour') + '</div><button class="mitem" data-tr="list"><b>📋 ' + L('Lista funcțiilor', 'Feature list') + '</b><small>' + L('ce face fiecare funcție, cu buton spre ea', 'what each feature does, with a button to it') + '</small></button>';
  openSheet(L('Ghid complet', 'Full guide'), h, body => body.querySelectorAll('[data-tr]').forEach(b => b.onclick = () => { const k = b.dataset.tr; if (k === 'list') { openGuide(); return; } closeSheet(); setTimeout(() => coachStart(0, k), 250); }));
}
function openWelcome() {
  if (document.getElementById('tour')) return;
  const el = document.createElement('div'); el.id = 'tour'; document.body.appendChild(el);
  el.innerHTML = '<div class="tr-card wl" role="dialog" aria-modal="true"><div class="tr-ic">👋</div><h3>' + L('Bun venit în Scroll Biblia', 'Welcome to Scroll Biblia') + '</h3><p>' + L('Vrei să-ți arăt cum funcționează? Turul încercuiește butoanele reale și îți dă exemple.', 'Shall I show you how it works? The tour circles the real buttons and gives examples.') + '</p>' +
    '<button class="btn" data-w="all">▶ ' + L('Tur complet', 'Full tour') + ' <small>~6 min</small></button><button class="btn ghost" data-w="sum">⚡ ' + L('Tur sumar', 'Quick tour') + ' <small>~1 min</small></button><button class="btn ghost" data-w="skip">' + L('Sari peste', 'Skip') + '</button>' +
    '<p class="tr-note">' + L('Dacă sari, îți arăt câte un tur scurt prima dată când folosești o funcție nouă.', 'If you skip, I show a short tour the first time you use a new feature.') + '</p></div>';
  el.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { const w = b.dataset.w; el.remove(); S.tour = 1; persist(); if (w !== 'skip') setTimeout(() => coachStart(0, w), 200); else { toast(L('Turul e oricând în Meniu → Ghid complet', 'The tour is always in Menu → Full guide')); setTimeout(wordHint, 2200); } });
}
function coachStart(at, set) {
  coachStop(); COACH.set = set || 'all'; if (/^(all|sum|orig)$/.test(COACH.set)) S.wordHint = 1; COACH.steps = coachSet(set); COACH.on = true; COACH.i = at || 0;
  const o = document.createElement('div'); o.id = 'coach';
  o.innerHTML = '<div class="cb" data-b="t"></div><div class="cb" data-b="b"></div><div class="cb" data-b="l"></div><div class="cb" data-b="r"></div><div class="cring"></div><div class="ccard" role="dialog" aria-live="polite"></div>';
  document.body.appendChild(o);
  o.querySelectorAll('.cb').forEach(b => { b.onclick = e => e.stopPropagation(); b.addEventListener('touchmove', e => e.preventDefault(), { passive: false }); });
  document.addEventListener('click', coachClick, true); document.addEventListener('touchend', coachClick, { capture: true, passive: false }); document.addEventListener('touchstart', coachTS, { capture: true, passive: true });
  coachShow();
  const loop = () => { if (!COACH.on) return; coachPlace(); COACH.raf = requestAnimationFrame(loop); }; loop();
}
function coachStop() { COACH.on = false; cancelAnimationFrame(COACH.raf); document.removeEventListener('click', coachClick, true); document.removeEventListener('touchend', coachClick, { capture: true }); document.removeEventListener('touchstart', coachTS, { capture: true }); const o = document.getElementById('coach'); if (o) o.remove(); }
function coachClick(e) {
  if (!COACH.on || COACH.busy) return; const st = COACH.steps[COACH.i]; const el = COACH.el;
  if (e.target.closest && e.target.closest('#coach .ccard')) return;
  const touch = e.type === 'touchend'; if (!touch && Date.now() - (COACH.tAt || 0) < 900) { if (COACH.swallow) { e.preventDefault(); e.stopPropagation(); } return; }
  const pt = touch && e.changedTouches && e.changedTouches[0], tg = pt ? document.elementFromPoint(pt.clientX, pt.clientY) || e.target : e.target;
  if (st && el && el.contains(tg)) { const i = COACH.i; if (touch) { COACH.tAt = Date.now(); COACH.swallow = !st.live; }
    if (st.live) setTimeout(() => { if (COACH.on && COACH.i === i) coachGo(1); }, 650); else { e.preventDefault(); e.stopPropagation(); coachGo(1); } }
}
function coachTS(e) { if (!COACH.on || COACH.busy) return; const st = COACH.steps[COACH.i], el = COACH.el; if (st && el && !st.live && el.contains(e.target)) e.stopPropagation(); }
function coachGo(d) { const n = COACH.i + d; if (n < 0) return; if (n >= COACH.steps.length) { coachStop(); return; } COACH.i = n; coachShow(); }
function coachShow() {
  const st = COACH.steps[COACH.i], card = document.querySelector('#coach .ccard'); if (!card) return;
  COACH.el = null; COACH.busy = 1; try { st.pre && st.pre(); } catch (e) {} COACH.busy = 0;
  COACH.el = null; COACH.lastFind = 0; COACH.t0 = Date.now(); COACH.scrolled = null;
  const n = COACH.steps.length;
  card.innerHTML = '<div class="cc-n">' + (COACH.i + 1) + ' / ' + n + '<div class="cc-bar"><i style="width:' + Math.round((COACH.i + 1) / n * 100) + '%"></i></div></div><h3>' + esc(st.t) + '</h3><p>' + esc(st.x) + '</p>' + (st.ex ? '<div class="cc-ex"><b>' + L('Exemplu', 'Example') + '</b> ' + esc(st.ex) + '</div>' : '') +
    (st.el ? '<div class="cc-tip">' + (st.live ? L('👆 Atinge zona încercuită ca s-o încerci', '👆 Tap the circled area to try it') : L('👆 Atinge zona încercuită sau „Următorul”', '👆 Tap the circled area or “Next”')) + '</div>' : '') +
    '<div class="cc-btns"><button class="cc-x">' + L('Ieși', 'Exit') + '</button>' + (COACH.i ? '<button class="cc-p">←</button>' : '') + (st.end ? '<button class="cc-l">' + L('Alte tururi', 'Other tours') + '</button><button class="cc-nx">' + L('Gata', 'Done') + '</button>' : '<button class="cc-nx">' + (COACH.i ? L('Următorul →', 'Next →') : L('Începe →', 'Start →')) + '</button>') + '</div>';
  card.querySelector('.cc-x').onclick = () => { coachStop(); toast(L('Turul e în Meniu → Ghid complet', 'The tour is in Menu → Full guide')); };
  const p = card.querySelector('.cc-p'); if (p) p.onclick = () => coachGo(-1);
  card.querySelector('.cc-nx').onclick = () => { if (st.end && COACH.set === 'all') { S.coachDone = 1; persist(); } coachGo(1); };
  const l = card.querySelector('.cc-l'); if (l) l.onclick = () => { coachStop(); if (COACH.set === 'all') { S.coachDone = 1; persist(); } openTourMenu(); };
  coachPlace();
}
function coachPlace() {
  const o = document.getElementById('coach'); if (!o) return; const st = COACH.steps[COACH.i]; const W = innerWidth, H = innerHeight;
  const now = Date.now(); if (st.el && (!COACH.el || !COACH.el.isConnected || now - COACH.lastFind > 400)) { let e = null; try { e = st.el(); } catch (x) {} COACH.el = e && e.getBoundingClientRect().width ? e : null; COACH.lastFind = now; }
  const el = COACH.el, ring = o.querySelector('.cring'), card = o.querySelector('.ccard'), bs = o.querySelectorAll('.cb');
  if (el && COACH.scrolled !== el && el.closest('#sheetBody, #chron, #ctxOv, #study')) { COACH.scrolled = el; try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (x) {} }
  let r = el ? el.getBoundingClientRect() : null;
  if (r) { const p = 6; r = { l: Math.max(2, r.left - p), t: Math.max(2, r.top - p), r: Math.min(W - 2, r.right + p), b: Math.min(H - 2, r.bottom + p) }; }
  if (!r) { ring.style.display = 'none'; bs[0].style.cssText = 'left:0;top:0;width:100%;height:100%'; for (let i = 1; i < 4; i++) bs[i].style.cssText = 'display:none'; o.classList.add('dim'); card.style.top = ''; card.style.bottom = Math.max(16, (H - card.offsetHeight) / 2) + 'px'; return; }
  o.classList.remove('dim'); ring.style.display = ''; ring.style.cssText = 'left:' + r.l + 'px;top:' + r.t + 'px;width:' + (r.r - r.l) + 'px;height:' + (r.b - r.t) + 'px';
  bs[0].style.cssText = 'left:0;top:0;width:100%;height:' + r.t + 'px'; bs[1].style.cssText = 'left:0;top:' + r.b + 'px;width:100%;height:' + (H - r.b) + 'px';
  bs[2].style.cssText = 'left:0;top:' + r.t + 'px;width:' + r.l + 'px;height:' + (r.b - r.t) + 'px'; bs[3].style.cssText = 'left:' + r.r + 'px;top:' + r.t + 'px;width:' + (W - r.r) + 'px;height:' + (r.b - r.t) + 'px';
  const ch = card.offsetHeight, below = H - r.b, above = r.t;
  if (below >= ch + 24 || below >= above) { card.style.top = Math.min(H - ch - 12, r.b + 14) + 'px'; card.style.bottom = ''; } else { card.style.top = Math.max(12, r.t - ch - 14) + 'px'; card.style.bottom = ''; }
}
function guidePill() {
  let b = document.getElementById('guideBack'); if (b) b.remove();
  b = document.createElement('button'); b.id = 'guideBack'; b.textContent = '← ' + L('Ghid', 'Guide'); document.body.appendChild(b);
  const off = () => { b.remove(); clearTimeout(t); }, t = setTimeout(off, 25000);
  b.onclick = () => { off(); closeSheet(); openGuide(); };
}
function openGuide() {
  const it = guideItems();
  let h = '<button class="btn" id="gdTour">▶ ' + L('Pornește turul interactiv', 'Start the interactive tour') + '</button><div class="gd-i">' + L('Alege o funcție: îți explic ce face și te duc direct în locul potrivit din aplicație.', 'Pick a feature: I explain what it does and take you straight to the right place in the app.') + '</div>';
  it.forEach((x, k) => { h += x[0] === 'sec' ? '<div class="sec">' + x[1] + '</div>' : '<button class="mitem" data-g="' + k + '"><b>' + x[0] + ' ' + esc(x[1]) + '</b><small>›</small></button>'; });
  openSheet(L('Ghid complet', 'Full guide'), h, body => (body.querySelector('#gdTour').onclick = () => { closeSheet(); setTimeout(() => coachStart(0), 250); }, body).querySelectorAll('[data-g]').forEach(b => b.onclick = () => {
    const x = it[+b.dataset.g];
    const d = '<div class="gd-d"><div class="gd-ic">' + x[0] + '</div><h3>' + esc(x[1]) + '</h3><p>' + esc(x[2]) + '</p>' + (x[3].length ? '<div class="gd-w"><b>' + L('Unde găsești', 'Where to find it') + '</b>' + x[3].map(t => '<div>' + esc(t) + '</div>').join('') + '</div>' : '') + '<button class="btn" id="gdGo">' + esc(x[4]) + '</button></div>';
    openSheet(x[1], d, b2 => { b2.querySelector('#gdGo').onclick = () => { x[5](); setTimeout(guidePill, 350); }; }, sheetOpen());
  }));
}

/* ---------- study: verse sheet, cross references, original words ---------- */
let lexCbs = null;
function loadLex(cb) {
  if (window.LEX_H) { cb && cb(); return; }
  if (lexCbs) { cb && lexCbs.push(cb); return; }
  lexCbs = cb ? [cb] : [];
  const sc = document.createElement('script'); sc.src = 'strongs.js';
  const done = () => { const c = lexCbs; lexCbs = null; c.forEach(f => f()); };
  sc.onload = () => {
    const r = document.createElement('script'); r.src = 'strongs_ro.js'; r.onload = done; r.onerror = done; document.body.appendChild(r);
  };
  document.body.appendChild(sc);
}
const roDef = code => (!UI_EN && window.LEX_RO && LEX_RO[code]) || null;
const meaning = (code, e) => roDef(code) || e[3] || '';
const SUP = { e: 'ᵉ', a: 'ᵃ', o: 'ᵒ', i: 'ⁱ', u: 'ᵘ' };
function lexClean(t) { // the Strong's source has some markup in the transliteration/pronunciation fields
  if (typeof t !== 'string' || (t.indexOf('<') < 0 && t.indexOf('{') < 0)) return t;
  return t.replace(/<hi rend="super">([^<]*)<\/hi>/g, (m, x) => x.split('').map(ch => SUP[ch] || ch).join(''))
    .replace(/<[^>]+>/g, '').replace(/\s*\}\s*\{\s*/g, ' / ').replace(/[{}]/g, '').replace(/\s+/g, ' ').trim();
}
function lexEntry(code) {
  if (!window.LEX_H) return null; const n = +code.slice(1); const e = (code[0] === 'H' ? LEX_H : LEX_G)[n] || null;
  if (e && !e._c) { if (!e._t) try { Object.defineProperty(e, '_t', { value: e[1] }); } catch (x) {} for (let i = 0; i < e.length; i++) e[i] = lexClean(e[i]); e[0] = e[0].replace(/\s{2,}/g, ' · '); e[1] = e[1].replace(/\s{2,}/g, ' · '); if (e[2] && e[2].trim()) { e[1] = e[2].trim().replace(/\s{2,}/g, ' · '); e[2] = ''; } try { Object.defineProperty(e, '_c', { value: 1 }); } catch (x) {} }
  return e;
}
const ETYM = /^\s*(?:\((?:caldeeană|aramaică)\)\s*;?\s*)?(?:(?:o |un )?(?:rădăcină primară|particulă primară|cuvânt primar|verb primar)|(?:din|plural de la|feminin de la|masculin de la|formă prelungită a|o variantă pentru|la fel ca|corespunzător lui|compară)\b[^;]*|de (?:origine|înrudire|derivare) [^;]*|probabil din[^;]*|poate din[^;]*|aparent din[^;]*)\s*[;,]\s*/i;
const shortDef = (e, code) => { const ro = code && roDef(code); let d = ro || (e[4] || e[3] || ''); if (ro) { d = d.replace(/^[\s,;:]+/, ''); for (let k = 0; k < 3 && ETYM.test(d); k++) d = d.replace(ETYM, ''); d = d.charAt(0).toUpperCase() + d.slice(1); } d = d.replace(/^[-–\s]+/, ''); return d.length > 80 ? d.slice(0, 78) + '…' : d; };
function sheetOpen() { return !$('#sheet').classList.contains('hidden'); }

function chronItemFor(g) {
  if (!window.CHRON) return null; const e = pEncG(g), ch = Math.floor(e / 1000), keep = CR.mode;
  for (const md of [keep, keep === 'g' ? 'm' : 'g']) { CR.mode = md; const its = crItems();
    let k = its.findIndex(it => (it[7] || []).includes(e)); if (k < 0) k = its.findIndex(it => (it[7] || []).some(r => Math.floor(r / 1000) === ch));
    if (k < 0 && window.PEOPLE) { const ps = peopleInVerse(g); if (ps.length) k = its.findIndex(it => ps.indexOf(crPersonIdx(it)) >= 0); }
    if (k < 0) { let bd = 9; its.forEach((it, j) => (it[7] || []).forEach(r => { const d = ch - Math.floor(r / 1000); if (Math.floor(r / 1e6) === Math.floor(e / 1e6) && d >= 0 && d < bd) { bd = d; k = j; } })); }
    if (k >= 0) { CR.mode = keep; return [md, k, its[k]]; } }
  CR.mode = keep; return null;
}
function openChronAtG(g) {
  const x = chronItemFor(g); if (!x) { openChron(); return; }
  closeSheet(); openChron(); const t0 = Date.now();
  const w = () => { if (!$('#crSc') || !window.CHRON) { if (Date.now() - t0 < 4000) setTimeout(w, 80); return; } const y = chronItemFor(g); if (!y) return; if (CR.mode !== y[0]) { CR.mode = y[0]; const seg = document.querySelector('#crMode [data-m="' + y[0] + '"]'); if (seg) { seg.click(); setTimeout(() => crGoItem(chronItemFor(g)[1]), 120); return; } } crGoItem(y[1]); };
  setTimeout(w, 120);
}
function roNames(g) {
  /* best Romanian word of the verse for each original word (Strong code), from the alignment data */
  const out = {}; if (!window.RO_AL) return out; const ws = origWords(g); if (!ws.length) return out;
  const codes = {}; ws.forEach((w, i) => { (codes[w.s] = codes[w.s] || []).push(i); });
  const toks = (txt(g, 'ro').match(/[\p{L}][\p{L}'’-]*/gu) || []), n = toks.length; const best = {};
  toks.forEach((t, k) => { if (t.length < 4) return; const st = alStem(t); let row = st && RO_AL[st]; for (let j = st ? st.length - 1 : 0; !row && j >= 5; j--) row = RO_AL[st.slice(0, j)]; if (!row) return;
    row.split(';').forEach(x => { const [c, d] = x.split(':'); if (c === 'NULL' || !codes[c]) return; const rel = k / Math.max(1, n - 1), pos = Math.min(...codes[c].map(i => Math.abs(i / Math.max(1, ws.length - 1) - rel))); const sc = (+d) * (1.2 - 0.4 * pos); if (sc > 0.2 && (!best[c] || sc > best[c][0])) best[c] = [sc, t]; }); });
  Object.keys(best).forEach(c => out[c] = best[c][1].toLowerCase()); return out;
}
function openExplore(g, ci, ps, pl) {
  const l = S.lang === 'en' ? 'en' : 'ro', r = ref(g), ws = origWords(g), heb = !isNT(g);
  let h = '<div class="xp-c"><div class="xp-t">📜 ' + L('Original · ' + (heb ? 'ebraică' : 'greacă'), 'Original · ' + (heb ? 'Hebrew' : 'Greek')) + '</div><div class="xp-l">' +
    ws.map(w => { const e = lexEntry(w.s) || ['', '', '', '', '']; return '<button class="orow" data-s="' + w.s + '"><span class="oen">' + esc(UI_EN ? w.en : ((window.IL_GLOSS && IL_GLOSS[w.s]) || w.en)) + '</span><span class="oor ' + (heb ? 'heb' : 'grk') + '">' + esc(e[0]) + '</span><span class="otr">' + esc(e[1]) + ' · ' + w.s + '</span><span class="odef">' + esc(shortDef(e, w.s)) + '</span></button>'; }).join('') +
    '</div><div class="xp-n">' + L('Fiecare cuvânt are numele lui (cuvântul din traducere), forma originală, pronunția și sensul. Ordinea e cea din KJV. Atinge un cuvânt pentru dicționar.', 'Each word shows its name (the translated word), the original form, pronunciation and meaning. Order follows the KJV. Tap a word for its lexicon entry.') + '</div></div>';
  if (ci) h += '<button class="xp-c xp-b" data-xv="c"><i>' + I.chron + '</i><span><b>' + L('Cronologie', 'Timeline') + '</b><small>' + esc(String(ci[2][0]).slice(0, 40)) + '</small></span></button>';
  if (ps.length) h += '<div class="xp-c"><div class="xp-t">👤 ' + L('Persoane', 'People') + '</div>' + ps.map(i => pMiniI(i)).join('') + '</div>';
  if (pl.length) h += '<button class="xp-c xp-b" data-xv="m"><i>📍</i><span><b>' + L('Hartă', 'Map') + '</b><small>' + pl.length + ' ' + L('locuri', 'places') + '</small></span></button>';
  openSheet(L('Explorează', 'Explore') + ' · ' + label(g, l), h, body => {
    body.querySelectorAll('[data-s]').forEach(b => b.onclick = () => openWord(b.dataset.s, true, g));
    if (!UI_EN) loadAlign(err => { if (err || !body.isConnected) return; const rn = roNames(g); body.querySelectorAll('.orow').forEach(b => { const w = rn[b.dataset.s], o = b.querySelector('.oen'); if (w && o) o.textContent = w; }); });
    body.querySelectorAll('[data-p]').forEach(x => x.onclick = () => openPerson(+x.dataset.p));
    body.querySelectorAll('[data-xv]').forEach(b => b.onclick = () => { if (b.dataset.xv === 'c') openChronAtG(g); else { closeSheet(); openMap(pl, label(g, l), [r.b, r.c, pEncG(g)]); } });
  }, sheetOpen());
}
function openVerseMore(g) {
  const l = S.lang === 'en' ? 'en' : 'ro', r = ref(g), xs = xrefs(g), main = l;
  const btn = (id, ic, t, sub) => '<button class="vm-b" data-vm2="' + id + '"><i>' + ic + '</i><span><b>' + t + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</span><em>›</em></button>';
  const bi = window.BOOK_INFO && BOOK_INFO[r.b], be = UI_EN && window.BOOK_INFO_EN && BOOK_INFO_EN[r.b];
  const part = bi ? (bi[6] || []).findIndex(p => r.c + 1 >= p[1] && r.c + 1 <= p[2]) : -1;
  const partName = part >= 0 ? ((be && be[4][part]) || bi[6][part][0]) : '';
  const cx = ctxFor(r.b, r.c), cxT = n => { const t = (window.CTX_TR || {})[UI_SW ? 'sw' : UI_EN ? 'en' : '']; return t && t[n.id] ? t[n.id].t : n.t; };
  const top = (bi ? btn('b', '📖', L('Despre carte', 'About the book') + ' · ' + esc(BK[l === 'en' ? 'en' : 'ro'][r.b]), (partName ? L('Ești în: ', 'You are in: ') + esc(partName) + ' · ' : '') + L('autor, perioadă, temă, structură', 'author, period, theme, outline')) : '') +
    cx.map(n => btn('k' + n.id, '🏛', L('Context istoric', 'Historical context'), esc(cxT(n)))).join('');
  const draw = (ps, pl, ci) => top + (ps && ps.length ? btn('p', '👤', L('Persoane', 'People'), ps.length + ' ' + L('în acest verset', 'in this verse')) : '') +
    (pl && pl.length ? btn('m', '📍', L('Locații', 'Places'), pl.length + ' ' + L('pe hartă', 'on the map')) : '') +
    btn('v', '🌐', L('Traduceri', 'Translations'), verAbbr(PRI) + ' · ' + verAbbr(SEC)) +
    btn('cmp', '🔀', L('Compară traducerile', 'Compare translations'), L('toate traducerile, una sub alta', 'all translations, one under another')) +
    btn('cmt', '💬', L('Comentarii', 'Commentaries'), 'Scofield · Meyer · Gaebelein') +
    (xs.length ? btn('x', '🔗', L('Trimiteri', 'Cross-references'), xs.length + ' ' + L('versete', 'verses')) : '') +
    (ci ? btn('c', I.chron, L('Cronologie', 'Timeline'), '') : '') +
    btn('o', '📜', L('Cuvinte originale', 'Original words'), L('ebraică / greacă', 'Hebrew / Greek'));
  openSheet(label(g, l), '<div id="vmBox">' + draw() + '</div>', body => {
    const box = body.querySelector('#vmBox'); let ps = [], pl = [], ci = null;
    const bind = () => box.querySelectorAll('[data-vm2]').forEach(b => b.onclick = () => {
      const k = b.dataset.vm2;
      if (k === 'b') openBookInfo(r.b);
      else if (k[0] === 'k') openCtx(k.slice(1));
      else if (k === 'p') openSheet(L('Persoane', 'People') + ' · ' + label(g, l), ps.map(i => pMiniI(i)).join(''), b2 => b2.querySelectorAll('[data-p]').forEach(x => x.onclick = () => openPerson(+x.dataset.p)), sheetOpen());
      else if (k === 'm') { closeSheet(); openMap(pl, label(g, l), [r.b, r.c, pEncG(g)]); }
      else if (k === 'v') openVersions();
      else if (k === 'cmp') openCompare(g, true);
      else if (k === 'cmt') openComment(g, null, true);
      else if (k === 'x') openSheet(L('Trimiteri', 'Cross-references') + ' · ' + label(g, l), '<div class="chips vm-x">' + xs.map(x => '<button class="chip" data-x="' + x.g + '">' + esc(xlabel(x, main)) + '</button>').join('') + '</div>', b2 => b2.querySelectorAll('[data-x]').forEach(c => c.onclick = () => openVerse(+c.dataset.x, true)), sheetOpen());
      else if (k === 'c') openChronAtG(g);
      else if (k === 'o') openExplore(g, ci, ps, pl);
    });
    bind();
    loadChron(() => loadPeople(() => loadGeo(() => { if (!box.isConnected) return; ps = peopleInVerse(g); pl = placesInVerse(g); ci = chronItemFor(g); box.innerHTML = draw(ps, pl, ci); bind(); })));
  });
}
function vLinks(body, g) {
  const box = body.querySelector('#vlinks'); if (!box) return;
  loadChron(() => loadPeople(() => loadGeo(() => {
    if (!box.isConnected) return; const ps = peopleInVerse(g), pl = placesInVerse(g), ci = chronItemFor(g), l = S.lang === 'en' ? 'en' : 'ro';
    const n = (ci ? 1 : 0) + (ps.length ? 1 : 0) + (pl.length ? 1 : 0);
    box.innerHTML = '<button class="chip" data-vl="x">🧭 ' + L('Explorează', 'Explore') + ' <small>' + L('original', 'original') + (n ? ' · ' + (ci ? L('cronologie', 'timeline') + ' ' : '') + (ps.length ? L('persoane', 'people') + ' ' : '') + (pl.length ? L('hartă', 'map') : '') : '') + '</small></button>';
    box.onclick = e => { const b = e.target.closest('[data-vl]'); if (b) openExplore(g, ci, ps, pl); };
  })));
}
function openVerse(g, push, focus, tapped) {
  if (!window.LEX_H) { loadLex(() => openVerse(g, push, focus, tapped)); return; }
  const l = S.lang === 'en' ? 'en' : 'ro';
  let h = '<div class="vbox"><p class="vt">' + rich(g, l) + '</p>';
  if (S.lang === 'both' || l === 'ro') h += '<p class="vt2">' + rich(g, l === 'ro' ? 'en' : 'ro') + '</p>';
  h += '</div>';
  h += '<button class="btn" data-go="' + g + '">' + I.book + L(' Citește de aici</button><button class="btn ghost" data-chap="', ' Read from here</button><button class="btn ghost" data-chap="') + g + L('">Capitolul</button><button class="btn ghost" data-sv="', '">Chapter</button><button class="btn ghost" data-sv="') + g + '">' + (S.saved[g] ? L('Salvat ✓', 'Saved ✓') : L('Salvează', 'Save')) + '</button><button class="btn ghost" data-nt="' + g + '">' + I.pen + ' ' + L('În notițe', 'To notes') + '</button>';
  const xs = xrefs(g);
  h += L('<div class="sec" id="xr">Trimiteri (', '<div class="sec" id="xr">Cross-references (') + xs.length + ')</div>';
  h += xs.length ? '<div class="chips big">' + xs.map(x => '<button class="chip" data-x="' + x.g + '">' + esc(xlabel(x, l)) + '</button>').join('') + '</div>' : L('<div class="hint">Nu există trimiteri pentru acest verset.</div>', '<div class="hint">No cross-references for this verse.</div>');
  h += '<div class="chips vlinks" id="vlinks"></div>';
  const ws = origWords(g);
  h += L('<div class="sec" id="words">Cuvinte originale – ', '<div class="sec" id="words">Original words – ') + (isNT(g) ? L('greacă', 'Greek') : L('ebraică', 'Hebrew')) + '</div>';
  if (tapped) h += L('<div class="hint">Ai atins „', '<div class="hint">You tapped “') + esc(tapped) + L('”. Alege cuvântul corespunzător din lista de mai jos (textul românesc nu e aliniat cuvânt cu cuvânt cu originalul).</div>', '”. Pick the matching word from the list below (the Romanian text isn\'t aligned word-by-word with the original).</div>');
  h += ws.map(w => { const e = lexEntry(w.s) || ['', '', '', '', '']; return '<button class="orow" data-s="' + w.s + '"><span class="oen">' + esc(UI_EN ? w.en : ((window.IL_GLOSS && IL_GLOSS[w.s]) || w.en)) + '</span><span class="oor ' + (w.s[0] === 'H' ? 'heb' : 'grk') + '">' + esc(e[0]) + '</span><span class="otr">' + esc(e[1]) + ' · ' + w.s + '</span><span class="odef">' + esc(shortDef(e, w.s)) + '</span></button>'; }).join('');
  openSheet(label(g, l), h, body => {
    if (!UI_EN) loadAlign(err => { if (err || !body.isConnected) return; const rn = roNames(g); body.querySelectorAll('.orow').forEach(b => { const w = rn[b.dataset.s], o = b.querySelector('.oen'); if (w && o) o.textContent = w; }); });
    vLinks(body, g);
    body.querySelectorAll('[data-onv]').forEach(b => b.onclick = () => openOnv(b.dataset.onv, +b.dataset.g));
    body.querySelectorAll('[data-x]').forEach(b => b.onclick = () => openVerse(+b.dataset.x, true));
    body.querySelectorAll('.orow').forEach(b => b.onclick = () => openWord(b.dataset.s, true, g));
    body.querySelectorAll('.vbox .w').forEach(w => w.onclick = () => { if (w.dataset.s) openWord(w.dataset.s.split(' ')[0], true, g); else loadAlign(() => { const oc = alignRo(g, w.textContent, w); if (oc) openWord(oc, true, g); else { const t = body.querySelector('#words'); t && scrollTo(body, t, false, true); } }); });
    body.querySelector('[data-go]').onclick = () => { closeSheet(); setMode('read', g); };
    body.querySelector('[data-chap]').onclick = () => openChapter(g, true);
    body.querySelector('[data-sv]').onclick = () => openSaveTo(g, true);
    body.querySelector('[data-nt]').onclick = () => stAddFromSheet({ type: 'v', gs: [g] });
    if (focus) { const t = body.querySelector('#' + focus); t && setTimeout(() => scrollTo(body, t), 40); }
  }, push || sheetOpen());
}

const OCC = {};
function occurrences(code) {
  if (OCC[code]) return OCC[code];
  const nt = code[0] === 'G', n = code.slice(1); const re = new RegExp('\\|(?:[\\d.]*\\.)?' + n + '(?:\\.[\\d.]*)?\\}');
  const out = []; let g = 0; const words = {};
  BIB.en.forEach((bk, b) => bk.forEach(ch => ch.forEach(v => {
    if ((b >= 39) === nt && re.test(v)) {
      out.push(g);
      let m; TAGRE.lastIndex = 0; while ((m = TAGRE.exec(v))) if (m[2].split('.').includes(n)) { const k = m[1].toLowerCase(); words[k] = (words[k] || 0) + 1; }
    }
    g++;
  })));
  return OCC[code] = { gs: out, words: Object.entries(words).sort((a, b) => b[1] - a[1]) };
}
let extCbs = null;
function loadExt(cb) {
  if (window.LEX_EXT && (S.lang === 'en' || UI_SW || window.LEX_EXT_RO || window.__extRoFail)) { cb && cb(); return; }
  if (window.LEX_EXT && !UI_EN && !window.LEX_EXT_RO) { const r = document.createElement('script'); r.src = 'lex_ext_ro.js'; r.onload = () => cb && cb(); r.onerror = () => { window.__extRoFail = 1; cb && cb(); }; document.head.appendChild(r); return; }
  if (extCbs) { cb && extCbs.push(cb); return; }
  extCbs = cb ? [cb] : []; const sc = document.createElement('script'); sc.src = 'lex_ext.js';
  sc.onload = () => {
    const done = () => { const c = extCbs; extCbs = null; c.forEach(f => f()); };
    if (S.lang === 'en') return done();
    const r = document.createElement('script'); r.src = 'lex_ext_ro.js'; r.onload = done; r.onerror = () => { window.__extRoFail = 1; done(); }; document.head.appendChild(r);
  };
  sc.onerror = () => { extCbs = null; toast(L('Lexiconul extins nu s-a putut încărca', 'Extended lexicon failed to load')); };
  document.head.appendChild(sc);
}
/* extended lexicon (STEPBible: abridged BDB for Hebrew, Abbott-Smith for Greek; CC BY)
   Verse references become small * footnotes, Strong numbers become tiny superscripts – both open in a popup,
   so long articles (especially biographies) stay easy to read. Original English and sources sit behind buttons. */
function extHtml(code, showEn) {
  const l = S.lang === 'en' ? 'en' : 'ro'; const ro = l === 'ro' && !UI_EN && (window.LEX_EXT_RO || {})[code];
  const en = (window.LEX_EXT || {})[code]; const ex = (ro && !showEn) ? ro : en;
  if (!ex || !ex.length) return '<p class="hint">' + L('Nu există explicație extinsă pentru acest cuvânt.', 'No extended entry for this word.') + '</p>';
  const all = [];
  const body = ex.map(([gl, h]) => {
    // valid verse anchors -> g numbers
    h = h.replace(/<a data-r="(\d+)\.(\d+)\.(\d+)">[^<]*<\/a>/g, (m, b, c, v) => { b = +b; c = +c - 1; v = +v - 1; if (b >= NB || c < 0 || c >= VC[b].length || v < 0 || v >= VC[b][c]) return ''; return '\u0001' + G(b, c, v) + '\u0002'; });
    // runs of references ("Gen 1:1; Exo 2:3, …", optionally in parentheses) -> one footnote
    h = h.replace(/\(?\s*(?:\u0001\d+\u0002[\s,;]*(?:și|and|cf\.|vezi|see)?[\s,;]*)+\)?/g, run => {
      const gs = [...run.matchAll(/\u0001(\d+)\u0002/g)].map(x => +x[1]); if (!gs.length) return run;
      all.push(...gs); const lead = /^\s/.test(run) ? '' : ''; return lead + '<sup class="fn" data-gs="' + gs.join(',') + '">*' + (gs.length > 1 ? gs.length : '') + '</sup> ';
    });
    // Strong numbers -> tiny superscripts; "(H175)" loses its brackets
    h = h.replace(/\(\s*([HG])0*(\d{1,4})[A-Z]?\s*\)/g, '<sup class="fs" data-s="$1$2">$1$2</sup>')
         .replace(/\b([HG])0*(\d{1,4})[A-Z]?\b(?![^<]*>)/g, '<sup class="fs" data-s="$1$2">$1$2</sup>')
         .replace(/\s+(<sup)/g, '$1').replace(/\(\s*\)/g, '').replace(/\s+([,;.])/g, '$1')
         .replace(/[,;:]\s*(<sup class="fn"[^>]*>[^<]*<\/sup>)/g, '$1').replace(/(<\/sup>)\s*([,;])\s*(?=[.;,]|<br>|$)/g, '$1');
    return '<div class="xs">' + (ex.length > 1 ? '<b class="xg">' + esc(gl) + '</b>' : '') + '<div class="xh">' + h + '</div></div>';
  }).join('');
  const uniq = [...new Set(all)];
  return body + '<div class="xbar">' +
    (uniq.length ? '<button class="xb" data-x="refs" data-gs="' + uniq.join(',') + '">* ' + L('Trimiteri', 'References') + ' <small>' + uniq.length + '</small></button>' : '') +
    (ro ? '<button class="xb" data-x="lang">' + (showEn ? L('Traducerea în română', 'Romanian') : L('Originalul (engleză)', 'Original (English)')) + '</button>' : '') +
    '<button class="xb" data-x="src">' + L('Surse', 'Sources') + '</button></div>';
}
function extSources(code) {
  const heb = code[0] === 'H', n = +code.slice(1);
  return '<div class="xsrcs">' +
    '<p><b>' + (heb ? 'Brown–Driver–Briggs (BDB), <i>A Hebrew and English Lexicon of the Old Testament</i>, 1906' : 'G. Abbott-Smith, <i>A Manual Greek Lexicon of the New Testament</i>, 1922') + '</b><br><small>' + L('Lexicon academic clasic · ediție prescurtată în setul de date STEPBible (Tyndale House, Cambridge), licență CC BY 4.0', 'Classic academic lexicon · abridged edition in the STEPBible dataset (Tyndale House, Cambridge), CC BY 4.0') + '</small></p>' +
    '<p><b>Strong’s Exhaustive Concordance</b>, 1890 · ' + L('numerotarea cuvintelor', 'word numbering') + '</p>' +
    '<p class="xlinks"><a href="https://github.com/STEPBible/STEPBible-Data" data-url>STEPBible-Data (GitHub)</a>' +
    '<a href="https://biblehub.com/' + (heb ? 'hebrew' : 'greek') + '/' + n + '.htm" data-url>Bible Hub · ' + code + '</a>' +
    '<a href="https://www.blueletterbible.org/lexicon/' + code.toLowerCase() + '/kjv/' + (heb ? 'wlc' : 'tr') + '/0-1/" data-url>Blue Letter Bible · ' + code + '</a></p>' +
    (!UI_EN && (window.LEX_EXT_RO || {})[code] ? '<p><small>' + L('Traducerea în română a articolului e făcută pentru această aplicație; pentru citare folosește originalul.', 'The Romanian translation was made for this app; cite the original.') + '</small></p>' : '') + '</div>';
}
/* one small popover for footnotes and Strong superscripts */
/* ---------- DEX online (dexonline.ro): definitions of the Romanian word that was tapped ---------- */
let DEX_W = null;
const HTTP_CB = {};
window.__httpCb = (id, code, body) => { const f = HTTP_CB[id]; delete HTTP_CB[id]; if (f) f(code, body); };
function httpGet(url, cb) {
  if (NR && NR.httpGet) { const id = 'h' + Date.now() + Math.random().toString(36).slice(2, 6); HTTP_CB[id] = cb; setTimeout(() => { if (HTTP_CB[id]) { delete HTTP_CB[id]; cb(-1, ''); } }, 20000); NR.httpGet(url, id); return; }
  const ac = window.AbortController ? new AbortController() : null; const to = setTimeout(() => ac && ac.abort(), 15000);
  fetch(url, ac ? { signal: ac.signal } : {}).then(r => r.text().then(t => { clearTimeout(to); cb(r.status, t); })).catch(() => { clearTimeout(to); cb(-1, ''); });
}
function dexClean(html) {
  const t = document.createElement('template'); t.innerHTML = String(html || '');
  const ok = /^(B|I|EM|STRONG|SUP|SUB|SPAN|ABBR|BR|SMALL)$/;
  (function walk(n) { [...n.childNodes].forEach(c => { if (c.nodeType === 1) { if (/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|TEMPLATE|SVG|MATH)$/i.test(c.tagName)) { c.remove(); return; } if (!ok.test(c.tagName)) { c.replaceWith(...c.childNodes); walk(n); return; } const ti = c.getAttribute('title'); [...c.attributes].forEach(a => c.removeAttribute(a.name)); if (ti && c.tagName === 'ABBR') c.setAttribute('title', ti); walk(c); } }); })(t.content);
  return t.innerHTML;
}
const dexWord = w => String(w || '').replace(/[^\p{L}\-]/gu, '').replace(/ş/g, 'ș').replace(/Ş/g, 'Ș').replace(/ţ/g, 'ț').replace(/Ţ/g, 'Ț').toLowerCase();
function dexLoad(word, cb) {
  const page = 'https://dexonline.ro/definitie/' + encodeURIComponent(word);
  httpGet(page + '/json', (code, txt) => { let d = null; try { d = JSON.parse(txt); } catch (e) {} cb(code, d && Array.isArray(d.definitions) ? d.definitions : [], page); });
}
/* DEX inside the small word window: first definitions right there, the rest one tap away */
function dexInPop(p, word, btn) {
  let box = p.querySelector('.dex-in'); if (box) { box.remove(); btn.classList.remove('on'); fixPop(p); return; }
  box = document.createElement('div'); box.className = 'dex-in'; box.innerHTML = '<div class="hint">' + L('Caut pe dexonline.ro…', 'Searching dexonline.ro…') + '</div>'; btn.after(box); btn.classList.add('on'); fixPop(p);
  dexLoad(word, (code, defs, page) => {
    if (!box.isConnected) return;
    const link = '<button class="fn-more" data-dexurl="' + page + '">' + L('Deschide pe dexonline.ro', 'Open on dexonline.ro') + ' ›</button>';
    if (!defs.length) box.innerHTML = '<p class="dtx">' + (code < 0 ? L('Fără conexiune la dexonline.ro.', 'No connection to dexonline.ro.') : L('Nicio definiție pentru „', 'No definition for “') + esc(word) + L('”.', '”.')) + '</p>' + link;
    else box.innerHTML = defs.slice(0, 3).map(x => '<div class="dex-d"><div class="dex-s">' + esc(x.sourceName || '') + '</div><div class="dex-t" lang="ro">' + dexClean(x.htmlRep || esc(x.internalRep || '')) + '</div></div>').join('') +
      (defs.length > 3 ? '<button class="fn-more" data-dexall>' + L('Toate cele ' + defs.length + ' definiții', 'All ' + defs.length + ' definitions') + ' ›</button>' : '') + link;
    box.querySelectorAll('[data-dexurl]').forEach(a => a.onclick = () => openUrl(a.dataset.dexurl));
    const all = box.querySelector('[data-dexall]'); if (all) all.onclick = () => { p.remove(); openDex(word); };
    fixPop(p); try { btn.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) {}
  });
}
function fixPop(p) { if (!p || !p.isConnected) return; const r = p.getBoundingClientRect(); if (r.bottom > innerHeight - 10) p.style.top = Math.max(10, innerHeight - 10 - p.offsetHeight) + 'px'; }
function openDex(word) {
  word = dexWord(word); if (!word) return; DEX_W = null;
  const page = 'https://dexonline.ro/definitie/' + encodeURIComponent(word);
  openSheet('DEX · ' + word, '<div id="dexBox"><div class="hint">' + L('Caut pe dexonline.ro…', 'Searching dexonline.ro…') + '</div></div>', body => {
    body.addEventListener('click', e => { const a = e.target.closest('[data-dexurl]'); if (a) { e.preventDefault(); openUrl(a.dataset.dexurl); } });
    httpGet(page + '/json', (code, txt) => {
      const box = body.querySelector('#dexBox'); if (!box || !box.isConnected) return;
      let d = null; try { d = JSON.parse(txt); } catch (e) {}
      const defs = d && Array.isArray(d.definitions) ? d.definitions : [];
      const link = '<button class="btn ghost" data-dexurl="' + page + '">' + L('Deschide pe dexonline.ro', 'Open on dexonline.ro') + ' ›</button>';
      if (code < 0 && !defs.length) { box.innerHTML = '<div class="empty">' + L('Nu am putut încărca definițiile de pe dexonline.ro. Verifică conexiunea la internet sau deschide pagina direct.', 'Could not load the definitions from dexonline.ro. Check the internet connection or open the page directly.') + '</div>' + link; return; }
      if (!defs.length) { box.innerHTML = '<div class="empty">' + L('Nicio definiție pentru „', 'No definition for “') + esc(word) + L('”.', '”.') + '</div>' + link; return; }
      const top = defs.slice(0, 14);
      box.innerHTML = top.map(x => '<div class="dex-d"><div class="dex-s">' + esc(x.sourceName || '') + '</div><div class="dex-t" lang="ro">' + dexClean(x.htmlRep || esc(x.internalRep || '')) + '</div></div>').join('') +
        (defs.length > top.length ? '<p class="hint">' + L('Încă ' + (defs.length - top.length) + ' definiții pe site.', (defs.length - top.length) + ' more definitions on the site.') + '</p>' : '') + link +
        '<small class="dsrc">' + L('Definiții din dicționarele publicate pe dexonline.ro; fiecare are sursa trecută deasupra.', 'Definitions from the dictionaries published on dexonline.ro; each shows its source above it.') + '</small>';
    });
  }, true);
}
function fnPop(anchor, html, bind) {
  if (DEX_W && Date.now() - DEX_W.at < 4000 && DEX_W.el === anchor && DEX_W.w) { const dw = DEX_W.w; html += '<button class="fn-more dexb" data-dex>📖 DEX · „' + esc(dw) + '” ›</button>'; const b0 = bind; bind = p => { b0 && b0(p); const x = p.querySelector('[data-dex]'); if (x) x.onclick = () => dexInPop(p, dw, x); }; }
  return fnPop0(anchor, html, bind);
}
function fnPop0(anchor, html, bind) {
  let p = document.getElementById('fnPop'); if (p) p.remove();
  p = document.createElement('div'); p.id = 'fnPop'; p.className = 'fn-pop'; p.innerHTML = html; document.body.appendChild(p);
  const r = anchor.getBoundingClientRect(), w = Math.min(340, innerWidth - 20);
  p.style.width = w + 'px'; p.style.left = Math.max(10, Math.min(innerWidth - w - 10, r.left - w / 2)) + 'px';
  const below = r.bottom + 8, ph = p.offsetHeight; p.style.top = (below + ph < innerHeight - 10 ? below : Math.max(10, r.top - ph - 8)) + 'px';
  const off = e => { if (!p.contains(e.target) && e.target !== anchor) { p.remove(); document.removeEventListener('pointerdown', off, true); } };
  setTimeout(() => document.addEventListener('pointerdown', off, true), 0);
  bind && bind(p); hap(0); return p;
}
function bindExt(box, code, ctx) { // ctx: 'sheet' (word sheet) | 'study'
  const l = S.lang === 'en' ? 'en' : 'ro';
  const openG = g => { const p = document.getElementById('fnPop'); if (p) p.remove(); if (ctx === 'study') stPreview(g, 0); else openVerse(g, true); };
  const openS = c => { const p = document.getElementById('fnPop'); if (p) p.remove(); if (ctx === 'study') stStrongPv(c); else openWord(c, true); };
  const refsHtml = gs => '<div class="fn-h">' + (gs.length === 1 ? L('Trimitere', 'Reference') : gs.length + L(' trimiteri', ' references')) + '</div>' +
    (gs.length === 1 ? '<button class="fn-r one" data-g="' + gs[0] + '"><b>' + esc(slabel(gs[0], l)) + '</b><span>' + esc(txt(gs[0], l)) + '</span></button><button class="fn-more" data-g="' + gs[0] + '">' + L('Deschide versetul', 'Open verse') + ' ›</button>'
      : gs.slice(0, 40).map(g => '<button class="fn-r" data-g="' + g + '"><b>' + esc(slabel(g, l)) + '</b><span>' + esc(txt(g, l).slice(0, 90)) + (txt(g, l).length > 90 ? '…' : '') + '</span></button>').join(''));
  box.onclick = e => {
    const fn = e.target.closest('.fn,[data-x=refs]');
    if (fn) { e.stopPropagation(); const gs = fn.dataset.gs.split(',').map(Number); fnPop(fn, refsHtml(gs), p => p.querySelectorAll('[data-g]').forEach(b => b.onclick = () => openG(+b.dataset.g))); return; }
    const fs = e.target.closest('.fs');
    if (fs) { e.stopPropagation(); const c = fs.dataset.s, en = lexEntry(c);
      fnPop(fs, '<div class="fn-h">' + c + '</div>' + (en ? '<div class="fn-w"><span class="' + (c[0] === 'H' ? 'heb' : 'grk') + '">' + esc(en[0]) + '</span> <i>' + esc(en[1]) + '</i></div><p>' + esc(shortDef(en, c).slice(0, 160)) + '</p>' : '') + '<button class="fn-more" data-s="' + c + '">' + L('Deschide cuvântul', 'Open word') + ' ›</button>',
        p => p.querySelector('[data-s]').onclick = () => openS(c)); return; }
    const x = e.target.closest('[data-x]'); if (!x) return; e.stopPropagation();
    if (x.dataset.x === 'lang') { box.dataset.en = box.dataset.en === '1' ? '' : '1'; box.innerHTML = extHtml(code, box.dataset.en === '1'); hap(0); return; }
    if (x.dataset.x === 'src') fnPop(x, '<div class="fn-h">' + L('Surse', 'Sources') + '</div>' + extSources(code), p => p.querySelectorAll('[data-url]').forEach(a => a.onclick = ev => { ev.preventDefault(); try { A && A.openUrl ? A.openUrl(a.href) : window.open(a.href, '_blank'); } catch (er) {} }));
  };
}
/* Bible dictionary: Easton's Illustrated Bible Dictionary (1897) + Hitchcock's Bible Names (public domain).
   Tapping a word in a verse looks for an entry among the KJV words of that verse; Romanian words are matched
   through the Romanian Strong definitions. Text is the English original for now. */
let dictCbs = null, DIDX = null;
function loadDict(cb) {
  if (window.DICT_E) { cb && cb(); return; }
  if (dictCbs) { cb && dictCbs.push(cb); return; }
  dictCbs = cb ? [cb] : []; const sc = document.createElement('script'); sc.src = 'dict.js';
  const fin = () => { const c = dictCbs; dictCbs = null; c.forEach(f => f()); };
  sc.onload = () => { const r = document.createElement('script'); r.src = 'dict_ro.js'; r.onload = fin; r.onerror = fin; document.head.appendChild(r); };
  sc.onerror = () => { const c = dictCbs; dictCbs = null; toast(L('Dicționarul nu s-a putut încărca', 'Dictionary failed to load')); c.forEach(f => f(1)); };
  document.head.appendChild(sc);
}
const DSTOP = new Set('a an am as at be by do go he i if in is it me my no of on or so to up us we ye o oh lo ah ar er ai ur'.split(' '));
function dIdx() { if (DIDX) return DIDX; DIDX = {}; Object.keys(window.DICT_E || {}).forEach(k => { const l = k.toLowerCase(); if (!DIDX[l]) DIDX[l] = k; }); Object.keys(window.DICT_H || {}).forEach(k => { const l = k.toLowerCase(); if (!DIDX[l]) DIDX[l] = k; }); return DIDX; }
function dLemma(w0, cap) {
  let w = String(w0).replace(/[’']s$/i, '').replace(/[^A-Za-z\- ]/g, '').trim(); if (!w) return null;
  const isCap = /^[A-Z]/.test(w); w = w.toLowerCase(); const I = dIdx(); const c = [w];
  if (/ies$/.test(w)) c.push(w.slice(0, -3) + 'y'); if (/ves$/.test(w)) c.push(w.slice(0, -3) + 'f', w.slice(0, -3) + 'fe'); if (/men$/.test(w)) c.push(w.slice(0, -3) + 'man'); if (/ren$/.test(w)) c.push(w.slice(0, -3));
  if (/es$/.test(w)) c.push(w.slice(0, -2)); if (/s$/.test(w)) c.push(w.slice(0, -1)); else c.push(w + 's');
  for (const x of c) if (I[x] && !DSTOP.has(x) && (x.length > 2 || (isCap && cap))) return I[x];
  return null;
}
function dVerse(g) {
  const raw = rawv(g, 'en'), P = isNT(g) ? 'G' : 'H', out = [], seen = {}; let m; TAGRE.lastIndex = 0;
  while ((m = TAGRE.exec(raw))) {
    const ss = m[2].split('.').filter(n => n !== '853').map(n => P + n), ws = m[1].split(/\s+/);
    for (const w of [m[1]].concat(ws.slice().reverse())) { const hw = dLemma(w, true); if (hw) { if (!seen[hw]) { seen[hw] = 1; out.push({ hw, s: ss, en: m[1] }); } break; } }
  }
  return out;
}
const dNorm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z]/g, '');
const DRO = { chivot: 'Ark', corabi: 'Ark', heruvim: 'Cherub', serafim: 'Seraphim', cort: 'Tabernacle', tabernacol: 'Tabernacle', templ: 'Temple', jertfelnic: 'Altar', altar: 'Altar', tamai: 'Incense', paste: 'Passover', sabat: 'Sabbath', taier: 'Circumcision', circumciz: 'Circumcision', botez: 'Baptism, Christian', legamant: 'Covenant', har: 'Grace', mantuir: 'Salvation', ispasir: 'Atonement', pocainta: 'Repentance', credint: 'Faith', nadejd: 'Hope', dragoste: 'Love', rascumpar: 'Redemption', proroc: 'Prophet', preot: 'Priest', marepreot: 'High priest', levit: 'Levite', fariseu: 'Pharisees', saduche: 'Sadducees', carturar: 'Scribes', vames: 'Publican', samaritean: 'Samaritans', sinagog: 'Synagogue', sinedri: 'Sanhedrim', apostol: 'Apostle', ucenic: 'Disciple', bisericii: 'Church', biseric: 'Church', ingeri: 'Angel', inger: 'Angel', diavol: 'Devil', satan: 'Satan', demon: 'Demon', duhulsfant: 'Holy Ghost', mana: 'Manna', mir: 'Myrrh', smirn: 'Myrrh', tamaia: 'Frankincense', isop: 'Hyssop', smochin: 'Fig', maslin: 'Olive', vita: 'Vine', strugur: 'Grape', cedru: 'Cedar', salcam: 'Shittim', porumb: 'Dove', vultur: 'Eagle', leu: 'Lions', mielu: 'Lamb', miel: 'Lamb', berbec: 'Ram', tap: 'Goat', taur: 'Bullock', capr: 'Goat', camil: 'Camel', magar: 'Ass', sarpe: 'Serpent', sarpel: 'Serpent', balaur: 'Dragon', stea: 'Stars', curcubeu: 'Rainbow', potop: 'Deluge', pustie: 'Wilderness', pustiu: 'Wilderness', cetat: 'City', poart: 'Gate', zid: 'Wall', fantan: 'Well', vistier: 'Treasury', candel: 'Candlestick', sfesnic: 'Candlestick', efod: 'Ephod', urim: 'Urim', tumim: 'Thummim', trambit: 'Trumpets', harf: 'Harp', jug: 'Yoke', secer: 'Harvest', seceris: 'Harvest', aria: 'Threshing', talant: 'Talent', siclu: 'Shekel', dinar: 'Penny', cot: 'Cubit', vamesi: 'Publican', crucea: 'Cross', cruce: 'Cross', rastign: 'Crucifixion', inviere: 'Resurrection of the dead', jertf: 'Sacrifice', ardere: 'Burnt offering', prinos: 'Offering', untdelemn: 'Oil', ungere: 'Anoint', uns: 'Anoint', mesia: 'Messiah', hristos: 'Christ', domnul: 'Lord', dumnezeu: 'God' };
const DROK = Object.keys(DRO).sort((a, b) => b.length - a.length);
function dRo(list, t, only) { for (const k of DROK) if (t.startsWith(k) && (k.length > 4 || t.length <= k.length + 3)) { const hw = DRO[k]; const x = list.find(y => y.hw === hw); if (x) return x; if (!only && DICT_E[hw]) return { hw, s: [], en: hw }; } return null; }
function dMatch(g, word) {
  const list = dVerse(g); if (!list.length) return null; const t = dNorm(word); if (t.length < 3) return null;
  const en = dLemma(word, true); if (en) { const x = list.find(y => y.hw === en); if (x) return x; }
  for (const x of list) if (dNorm(x.hw) === t) return x;
  const ro = dRo(list, t, 1); if (ro) return ro;
  const st = t.length > 5 ? t.slice(0, t.length - 2) : t.length > 3 ? t.slice(0, t.length - 1) : t;
  let best = null, bi = 1e9;
  for (const x of list) for (const s of x.s) {
    const d = (window.LEX_RO || {})[s]; if (!d) continue;
    const words = d.replace(/H\d+|G\d+/g, ' ').split(/[^A-Za-zĂÂÎȘȚăâîșțşţ]+/).map(dNorm).filter(Boolean);
    const i = words.findIndex(z => z.length >= 3 && (z.startsWith(st) || (z.length >= 4 && t.startsWith(z.slice(0, Math.max(4, z.length - 2))))));
    if (i >= 0 && i < bi) { bi = i; best = x; }
  }
  return best || dRo(list, t);
}
const dRO = () => !UI_EN && !!window.DICT_E_RO;
const dParts = (hw, en) => (!en && dRO() && DICT_E_RO[hw]) || DICT_E[hw] || [];
const dIsRo = (hw, en) => !en && dRO() && !!DICT_E_RO[hw];
const dTitle = hw => { const t = dRO() && window.DICT_T_RO && DICT_T_RO[hw]; return t ? t.replace(/\s*\(([^)]+)\)$/, (m, x) => x.toLowerCase() === hw.toLowerCase() ? '' : m) : hw; };
const dMean = hw => (!UI_EN && window.DICT_H_RO && DICT_H_RO[hw]) || (window.DICT_H || {})[hw];
const nvName = k => (!UI_EN && window.NAVE_T_RO && NAVE_T_RO[k]) || (k.charAt(0) + k.slice(1).toLowerCase());
const nvLab = t => (!UI_EN && window.NAVE_L_RO && NAVE_L_RO[t]) || t;
function dPlain(hw) { return dParts(hw).map(p => p.replace(/<a data-r[^>]*>[^<]*<\/a>/g, '').replace(/\(\s*(?:Comp\.|comp\.|See|see)?[\s,;.]*(?:etc\.)?[\s,;.]*\)/g, '').replace(/\s+([,.;:])/g, '$1').replace(/\s{2,}/g, ' ')).join(' '); }
function dictPop(anchor, x, fallback, oc) {
  const hw = x.hw, H = dMean(hw), E = DICT_E[hw]; let t = E ? dPlain(hw) : ''; if (t.length > 420) t = t.slice(0, 400).replace(/\s\S*$/, '') + '…';
  fnPop(anchor, '<div class="fn-h">' + esc(dTitle(hw)) + ' · ' + L('Dicționar biblic', 'Bible dictionary') + '</div>' +
    (oc && lexEntry(oc) ? '<button class="fn-r one dor" data-dorig><b><span class="' + (oc[0] === 'H' ? 'heb' : 'grk') + '">' + esc(lexEntry(oc)[0]) + '</span> · ' + esc(lexEntry(oc)[1]) + ' · ' + oc + '</b><span>' + esc(shortDef(lexEntry(oc), oc)) + '</span></button>' : '') +
    (H ? '<p class="dh"><b>' + L('Sensul numelui', 'Name meaning') + ':</b> ' + esc(H) + '</p>' : '') +
    (t ? '<p class="dtx" lang="' + (dIsRo(hw) ? 'ro' : 'en') + '">' + t + '</p>' : '') +
    (E ? '<button class="fn-more" data-dfull>' + L('Articolul complet', 'Full article') + ' ›</button>' : '') +
    (naveKey(hw) ? '<button class="fn-more" data-dnave>' + L('Versete pe temă (Nave)', 'Verses on this topic (Nave)') + ' ›</button>' : '') +
    (fallback ? '<button class="fn-more" data-dorig>' + (oc ? L('Cuvântul original', 'Original word') : L('Cuvântul original și versetul', 'Original word & verse')) + ' ›</button>' : '') +
    '<small class="dsrc">Easton 1897' + (H ? ' · Hitchcock' : '') + (!UI_EN && !dIsRo(hw) ? ' · ' + L('text original în engleză', 'English original') : '') + '</small>',
    p => { const f = p.querySelector('[data-dfull]'); if (f) f.onclick = () => { p.remove(); openDict(hw); }; p.querySelectorAll('[data-dorig]').forEach(o => o.onclick = () => { p.remove(); fallback(); }); const nv = p.querySelector('[data-dnave]'); if (nv) nv.onclick = () => { p.remove(); openNave(naveKey(hw)); }; });
}
function unitBox(hw) { const u = window.UNITS && UNITS.find(x => x[6] === hw); if (!u) return ''; const li = unitLi();
  return '<div class="un-box" data-unit="' + u[0] + '">📏 <b>' + esc(u[2][li]) + '</b> ' + esc(UI_EN ? u[3].replace(/(\d),(\d)/g, '$1.$2') : u[3]) + ' <small>' + esc(u[4][li]) + ' · ' + L('toate unitățile ›', 'all units ›') + '</small></div>'; }
function dictHtml(hw, en) {
  const all = []; const H = dMean(hw), ro = dIsRo(hw, en), canRo = dRO() && !!DICT_E_RO[hw];
  const body = dParts(hw, en).map(h => {
    h = h.replace(/<a data-r="(\d+)\.(\d+)\.(\d+)">[^<]*<\/a>/g, (m, b, c, v) => { b = +b; c = +c - 1; v = +v - 1; if (b >= NB || c < 0 || c >= VC[b].length || v < 0 || v >= VC[b][c]) return ''; return '\u0001' + G(b, c, v) + '\u0002'; });
    h = h.replace(/\(?\s*(?:(?:Comp\.|comp\.|See|see)\s*)?(?:\u0001\d+\u0002[\s,;.]*(?:and|comp\.|Comp\.)?[\s,;]*)+\)?/g, run => {
      const gs = [...run.matchAll(/\u0001(\d+)\u0002/g)].map(x => +x[1]); if (!gs.length) return run;
      all.push(...gs); return '<sup class="fn" data-gs="' + gs.join(',') + '">*' + (gs.length > 1 ? gs.length : '') + '</sup> ';
    }).replace(/\s+(<sup)/g, '$1').replace(/\s+([,;.])/g, '$1');
    return '<div class="xs"><div class="xh" lang="' + (ro ? 'ro' : 'en') + '">' + h + '</div></div>';
  }).join('');
  const uniq = [...new Set(all)];
  return unitBox(hw) + (H ? '<p class="dh"><b>' + L('Sensul numelui', 'Name meaning') + ' (Hitchcock):</b> ' + esc(H) + '</p>' : '') +
    (!UI_EN && !canRo ? '<p class="hint">' + L('Textul e în engleză (originalul din 1897).', 'English original (1897).') + '</p>' : '') + body +
    '<div class="xbar">' + (uniq.length ? '<button class="xb" data-x="refs" data-gs="' + uniq.join(',') + '">* ' + L('Trimiteri', 'References') + ' <small>' + uniq.length + '</small></button>' : '') +
    (naveKey(hw) ? '<button class="xb" data-dnave="' + naveKey(hw) + '">' + L('Versete pe temă (Nave)', 'Topical verses (Nave)') + '</button>' : '') +
    (canRo ? '<button class="xb" data-dlang>' + (ro ? L('Originalul (engleză)', 'Original (English)') : L('Traducerea în română', 'Romanian')) + '</button>' : '') +
    '<button class="xb" data-dsrc>' + L('Surse', 'Sources') + '</button></div>';
}
const DICT_SRC = () => '<div class="xsrcs"><p><b>M. G. Easton, <i>Illustrated Bible Dictionary</i></b>, ' + L('ed. a 3-a', '3rd ed.') + ', Thomas Nelson, 1897<br><small>' + L('domeniu public · dicționar biblic general', 'public domain · general Bible dictionary') + '</small></p>' +
  '<p><b>Roswell D. Hitchcock, <i>Hitchcock’s Bible Names Dictionary</i></b> ' + L('(din „New and Complete Analysis of the Holy Bible”, sec. XIX)', '(from “New and Complete Analysis of the Holy Bible”, 19th c.)') + '<br><small>' + L('domeniu public · sensul numelor proprii; etimologiile lui sunt adesea depășite', 'public domain · meaning of proper names; its etymologies are often dated') + '</small></p>' +
  (window.DICT_E_RO ? '<p><small>' + L('Traducerea în română a articolelor, a sensurilor numelor și a temelor Nave e făcută pentru această aplicație; pentru citare folosește originalul englez.', 'The Romanian translation was made for this app; cite the English original.') + '</small></p>' : '') +
  '<p class="xlinks"><a href="https://github.com/garydavenport73/eastons-bible-dictionary-json" data-url>Easton · ' + L('text digital (GitHub)', 'digital text (GitHub)') + '</a><a href="https://github.com/BradyStephenson/bible-data" data-url>Hitchcock · BibleData (CC BY 4.0)</a><a href="https://www.biblegateway.com/resources/dictionaries/info/" data-url>Bible Gateway · ' + L('despre dicționare', 'about the dictionaries') + '</a></p></div>';
function openDict(hw, push) {
  if (!window.DICT_E || !window.NAVE) { loadDict(e => !e && loadNave(() => openDict(hw, push))); return; }
  openSheet(dTitle(hw) + ' · ' + L('Dicționar biblic', 'Bible dictionary'), '<div class="wext dict">' + dictHtml(hw) + '</div>', body => {
    const box = body.querySelector('.wext'); bindExt(box, null, 'sheet');
    box.addEventListener('click', e => { const ub = e.target.closest('[data-unit]'); if (ub) { e.stopPropagation(); openUnits(ub.dataset.unit, true); return; } const dl = e.target.closest('[data-dlang]'); if (dl) { e.stopPropagation(); box.dataset.en = box.dataset.en === '1' ? '' : '1'; box.innerHTML = dictHtml(hw, box.dataset.en === '1'); hap(0); return; } const hl = e.target.closest('[data-hw]'); if (hl) { e.stopPropagation(); openDict(hl.dataset.hw, true); return; } const nv = e.target.closest('[data-dnave]'); if (nv) { e.stopPropagation(); openNave(nv.dataset.dnave, true); return; } const s = e.target.closest('[data-dsrc]'); if (!s) return; e.stopPropagation(); fnPop(s, '<div class="fn-h">' + L('Surse', 'Sources') + '</div>' + DICT_SRC(), p => p.querySelectorAll('[data-url]').forEach(a => a.onclick = ev => { ev.preventDefault(); try { A && A.openUrl ? A.openUrl(a.href) : window.open(a.href, '_blank'); } catch (er) {} })); });
  }, push || sheetOpen());
}
/* ---- biblical units of measure in metric (units.js) ---- */
const unitLi = () => UI_EN ? 1 : 0;
function unitRow(u, hi) { const li = unitLi(), r = u[5], g = G(r[0] - 1, r[1] - 1, r[2] - 1);
  return '<div class="un-row' + (hi ? ' on' : '') + '" id="un-' + u[0] + '"><div class="un-n"><b>' + esc(u[2][li]) + '</b><small>' + esc(u[4][li]) + '</small></div><div class="un-v">' + esc(UI_EN ? u[3].replace(/(\d),(\d)/g, '$1.$2') : u[3]) + '</div><button class="chip" data-x="' + g + '">' + esc(slabel(g, S.lang === 'en' ? 'en' : 'ro')) + '</button></div>' +
    '<div class="un-cv" data-cv="' + u[0] + '"><input type="number" inputmode="decimal" min="0" step="any" value="1" aria-label="' + esc(u[2][li]) + '"><span>× ' + esc(u[2][li].split(' (')[0]) + ' =</span><b>' + unitFmt(u, 1) + '</b></div>'; }
/* metric formatting with automatic unit (mm/cm/m/km, g/kg/t, mL/L/m³) */
function unitFmt(u, q) { const b = (window.UNIT_BASE || {})[u[0]]; if (b == null || !(q >= 0)) return '—'; let v = b * q, un;
  if (u[1] === 'L') { if (v < 1) { v *= 10; un = 'mm'; } else if (v < 100) un = 'cm'; else if (v < 100000) { v /= 100; un = 'm'; } else { v /= 100000; un = 'km'; } }
  else if (u[1] === 'W') { if (v < 1000) un = 'g'; else if (v < 1e6) { v /= 1000; un = 'kg'; } else { v /= 1e6; un = 't'; } }
  else { if (v < 1) { v *= 1000; un = 'mL'; } else if (v < 1000) un = 'L'; else { v /= 1000; un = 'm³'; } }
  const d = v >= 1000 ? 0 : v >= 10 ? 1 : 2; const t = (+v.toFixed(d)).toLocaleString(UI_EN ? 'en-GB' : 'ro-RO', { maximumFractionDigits: d });
  return '≈ ' + t + ' ' + un; }
function openUnits(hi, push) {
  if (!window.UNITS) return; const li = unitLi();
  const h = '<p class="hint">' + L('Valori aproximative în sistemul metric: unitățile au variat în timp și de la loc la loc. Scrie un număr sub fiecare unitate ca să calculezi (ex.: corabia lui Noe, 300 de coți).', 'Approximate metric values: the units varied over time and from place to place. Type a number under any unit to convert it (e.g. Noah’s ark, 300 cubits).') + '</p>' +
    Object.keys(UNIT_GROUPS).map(k => '<div class="sec">' + esc(UNIT_GROUPS[k][li]) + '</div>' + UNITS.filter(u => u[1] === k).map(u => unitRow(u, u[0] === hi)).join('')).join('') +
    '<p class="hint">' + L('Surse: ESV Global Study Bible, „Table of Weights and Measures” (Crossway); M. A. Powell, „Weights and Measures”, <i>Anchor Bible Dictionary</i> 6 (1992).', 'Sources: ESV Global Study Bible, “Table of Weights and Measures” (Crossway); M. A. Powell, “Weights and Measures”, <i>Anchor Bible Dictionary</i> 6 (1992).') + '</p>';
  openSheet('📏 ' + L('Unități de măsură biblice', 'Biblical units of measure'), h, body => {
    body.querySelectorAll('[data-x]').forEach(b => b.onclick = () => openVerse(+b.dataset.x, true));
    body.querySelectorAll('[data-cv]').forEach(c => { const u = UNITS.find(x => x[0] === c.dataset.cv), inp = c.querySelector('input'), out = c.querySelector('b'); inp.oninput = () => { out.textContent = unitFmt(u, parseFloat(String(inp.value).replace(',', '.'))); }; inp.onfocus = () => inp.select(); });
    if (hi) { const el = body.querySelector('#un-' + hi); el && setTimeout(() => scrollTo(body, el, true), 40); }
  }, push || sheetOpen());
}
function unitsFind(s) { if (!window.UNITS) return []; const v = norm(s).trim(); if (v.length < 2) return [];
  return UNITS.filter(u => [u[2][0], u[2][1]].some(n => norm(n).split(/[\s(),„”“]+/).some(w => w && w.startsWith(v)) || norm(n).startsWith(v))); }
function openDictSearch() {
  loadDict(err => { if (err) return;
    openSheet(L('Dicționar biblic', 'Bible dictionary'), '<button class="mitem un-entry" id="dUnits"><b>📏 ' + L('Unități de măsură → sistem metric', 'Units of measure → metric') + '</b><small>' + L('cot, siclu, efă, talant…', 'cubit, shekel, ephah, talent…') + '</small></button><input class="search" id="dq" placeholder="' + L('Caută în dicționar (Avraam, altar, cort…)', 'Search the dictionary (Abraham, altar…)') + '" autocomplete="off"><div id="dres"></div><p class="hint">Easton 1897 · Hitchcock · ' + L('atinge un cuvânt dintr-un verset ca să-l deschizi direct', 'tap a word in a verse to open it directly') + '</p>', body => {
      body.querySelector('#dUnits').onclick = () => openUnits(null, true);
      const q = body.querySelector('#dq'), res = body.querySelector('#dres'), keys = Object.keys(DICT_E).concat(Object.keys(DICT_H).filter(k => !DICT_E[k]));
      const run = () => { const v = dNorm(q.value); if (!v) { res.innerHTML = ''; return; } const hit = keys.filter(k => dNorm(k).startsWith(v) || dNorm(dTitle(k)).startsWith(v)).slice(0, 60);
        res.innerHTML = hit.length ? hit.map(k => '<button class="mitem" data-hw="' + esc(k) + '"><b>' + esc(dTitle(k)) + '</b><small>' + esc((dMean(k) || '').slice(0, 40)) + '</small></button>').join('') : '<div class="empty">' + L('Niciun rezultat.', 'No results.') + '</div>';
        res.querySelectorAll('[data-hw]').forEach(b => b.onclick = () => DICT_E[b.dataset.hw] ? openDict(b.dataset.hw, true) : dictPop(b, { hw: b.dataset.hw })); };
      q.oninput = run; setTimeout(() => q.focus(), 60);
    }, sheetOpen());
  });
}
/* Nave's Topical Bible (1896, public domain; data: BibleData by Brady Stephenson, CC BY 4.0) */
let naveCbs = null;
function loadNave(cb) {
  if (window.NAVE) { cb && cb(); return; } if (naveCbs) { cb && naveCbs.push(cb); return; }
  naveCbs = cb ? [cb] : []; const sc = document.createElement('script'); sc.src = 'nave.js';
  sc.onload = () => { const c = naveCbs; naveCbs = null; c.forEach(f => f()); }; sc.onerror = () => { const c = naveCbs; naveCbs = null; toast(L('Temele nu s-au putut încărca', 'Topics failed to load')); c.forEach(f => f(1)); };
  document.head.appendChild(sc);
}
const naveKey = hw => { if (!window.NAVE) return null; const k = String(hw).toUpperCase(); return NAVE[k] ? k : NAVE[k + 'S'] ? k + 'S' : null; };
function naveG(r) { const [b, c, v] = r.split('.').map(Number); if (b >= NB || c < 1 || c > VC[b].length || v < 1 || v > VC[b][c - 1]) return -1; return G(b, c - 1, v - 1); }
function openNave(subj, push) {
  if (!window.NAVE || (!UI_EN && !window.DICT_E)) { loadNave(e => !e && loadDict(() => openNave(subj, push))); return; }
  const it = NAVE[subj]; if (!it) return; const l = S.lang === 'en' ? 'en' : 'ro'; let n = 0;
  const h = '<p class="hint">' + L('Orville J. Nave, <i>Nave’s Topical Bible</i>, 1896' + (window.NAVE_L_RO ? ' · traducere pentru această aplicație' : ' · subtitlurile sunt în engleză (originalul)'), 'Orville J. Nave, <i>Nave’s Topical Bible</i>, 1896') + '</p>' +
    it.map(([t, r]) => {
      if (r === '@') { const k = String(t).toUpperCase().split(',')[0].trim(); return NAVE[k] ? '<button class="mitem nv-see" data-nv="' + esc(k) + '">→ ' + esc(nvName(k)) + '</button>' : '<div class="nv-t muted">→ ' + esc(nvLab(t)) + '</div>'; }
      const gs = r ? r.split(' ').map(naveG).filter(g => g >= 0) : []; n += gs.length;
      return '<div class="nv-i">' + (t ? '<div class="nv-t">' + esc(nvLab(t)) + '</div>' : '') + (gs.length ? '<div class="chips">' + gs.slice(0, 40).map(g => '<button class="chip" data-x="' + g + '">' + esc(slabel(g, l)) + '</button>').join('') + (gs.length > 40 ? '<span class="muted"> +' + (gs.length - 40) + '</span>' : '') + '</div>' : '') + '</div>';
    }).join('');
  openSheet(nvName(subj) + ' · ' + L('Biblia pe teme', 'Topical Bible'), h, body => {
    body.querySelectorAll('[data-x]').forEach(b => b.onclick = () => openVerse(+b.dataset.x, true));
    body.querySelectorAll('[data-nv]').forEach(b => b.onclick = () => openNave(b.dataset.nv, true));
  }, push || sheetOpen());
}
function openNaveSearch() {
  loadNave(err => { if (err) return; loadDict(() => {
    openSheet(L('Biblia pe teme (Nave)', 'Topical Bible (Nave)'), '<input class="search" id="nq" placeholder="' + L('Caută o temă (rugăciune, credință, Avraam…)', 'Search a topic (prayer, faith…)') + '" autocomplete="off"><div id="nres"></div><p class="hint">' + L('5.319 teme · ~78.000 de trimiteri · Nave 1896', '5,319 topics · Nave 1896') + '</p>', body => {
      const q = body.querySelector('#nq'), res = body.querySelector('#nres'), keys = Object.keys(NAVE);
      q.oninput = () => { const v = dNorm(q.value); if (!v) { res.innerHTML = ''; return; } const nk = k => dNorm(k), nr = k => dNorm(nvName(k)); const hit = keys.filter(k => nk(k).startsWith(v) || nr(k).startsWith(v)).concat(keys.filter(k => !(nk(k).startsWith(v) || nr(k).startsWith(v)) && (nk(k).includes(v) || nr(k).includes(v)))).slice(0, 60);
        res.innerHTML = hit.length ? hit.map(k => '<button class="mitem" data-nv="' + esc(k) + '"><b>' + esc(nvName(k)) + '</b><small>' + NAVE[k].length + '</small></button>').join('') : '<div class="empty">' + L('Niciun rezultat.', 'No results.') + '</div>';
        res.querySelectorAll('[data-nv]').forEach(b => b.onclick = () => openNave(b.dataset.nv, true)); };
      setTimeout(() => q.focus(), 60);
    }, sheetOpen());
  }); });
}
/* Names of God: Romanian wording from the Cornilescu verse itself; original word and Strong number from the app's lexicon; article from Easton */
const GNAMES = [
  ['Dumnezeu', 'Elohim', 'H430', [0, 0, 0], 'God'], ['Domnul (Iehova)', 'YHWH', 'H3068', [1, 2, 14], 'Jehovah'], ['Eu sunt Cel ce sunt', 'ehyeh asher ehyeh', 'H1961', [1, 2, 13], 'I Am that I Am'],
  ['Domnul (Stăpânul)', 'Adonai', 'H136', [0, 14, 1], 'Lord'], ['Dumnezeul cel Atotputernic', 'El Shaddai', 'H7706', [0, 16, 0], 'Shaddai'], ['Dumnezeul cel Preaînalt', 'El Elyon', 'H5945', [0, 13, 17], 'Most High'],
  ['Dumnezeul cel veșnic', 'El Olam', 'H5769', [0, 20, 32], null], ['Dumnezeu care mă vede', 'El Roi', 'H7210', [0, 15, 12], null], ['Domnul va purta de grijă', 'YHWH Yireh', 'H3070', [0, 21, 13], 'Jehovah-jireh'],
  ['Domnul, steagul meu', 'YHWH Nissi', 'H3071', [1, 16, 14], 'Jehovah-nissi'], ['Domnul care te vindecă', 'YHWH Rophe', 'H7495', [1, 14, 25], null], ['Domnul păcii', 'YHWH Shalom', 'H3073', [6, 5, 23], 'Jehovah-shalom'],
  ['Domnul oștirilor', 'YHWH Tsevaot', 'H6635', [8, 0, 2], 'Sabaoth'], ['Domnul este Păstorul meu', 'YHWH Roi', 'H7462', [18, 22, 0], 'Shepherd'], ['Domnul, Neprihănirea noastră', 'YHWH Tsidkenu', 'H3072', [23, 22, 5], 'Jehovah-tsidkenu'],
  ['Domnul este aici', 'YHWH Shammah', 'H3074', [25, 47, 34], 'Jehovah-shammah'], ['Stânca', 'Tsur', 'H6697', [4, 31, 3], 'Rock'], ['Sfântul lui Israel', 'Qedosh Yisrael', 'H6918', [22, 0, 3], null],
  ['Cel îmbătrânit de zile', 'Attiq yomin', 'H6268', [26, 6, 8], 'Ancient of days'], ['Emanuel', 'Immanu El', 'H6005', [22, 6, 13], 'Immanuel'], ['Minunat, Sfetnic, Dumnezeu tare, Părintele veșniciilor, Domn al păcii', 'Pele Yoets, El Gibbor…', 'H6382', [22, 8, 5], null],
  ['Cel dintâi și Cel de pe urmă', 'rishon ve-acharon', 'H7223', [22, 43, 5], null], ['Ava (Tată)', 'Abba', 'G5', [40, 13, 35], 'Abba'], ['Cuvântul', 'Logos', 'G3056', [42, 0, 0], 'Word'],
  ['Dumnezeu (El)', 'El', 'H410', [3, 22, 18], 'God', 'ISBE · Baker · JE'], ['Dumnezeu (Eloah)', 'Eloah', 'H433', [18, 17, 30], null, 'ISBE · Baker · JE'], ['Dumnezeul cerurilor (aramaică)', 'Elah', 'H426', [26, 1, 46], null, 'ISBE · Strong'],
  ['Domnul (Iah)', 'Yah', 'H3050', [18, 67, 3], 'Jah', 'Baker · JE'], ['Domnul Dumnezeu', 'YHWH Elohim', 'H3068', [0, 1, 3], null, 'Baker'], ['El-Elohe-Israel (Dumnezeul lui Israel)', 'El Elohe Yisrael', 'H415', [0, 32, 19], null, 'ISBE · JE'],
  ['El-Betel (Dumnezeul Betelului)', 'El Bethel', 'H416', [0, 34, 6], null, 'Baker · Strong'], ['Puternicul lui Iacov', 'Abir Yaakov', 'H46', [0, 48, 23], null, 'ISBE · Baker · JE'], ['Dumnezeul cel viu', 'El Chai', 'H2416', [5, 2, 9], null, 'JE'],
  ['Domnul cel tare și puternic (Viteazul)', 'Gibbor', 'H1368', [18, 23, 7], null, 'ISBE · JE'], ['Dumnezeule drept', 'Tsaddiq', 'H6662', [18, 6, 8], null, 'ISBE'], ['Dumnezeu gelos', 'El Qanna', 'H7067', [1, 33, 13], null, 'ISBE'],
  ['Cel ce judecă tot pământul', 'Shofet kol ha-arets', 'H8199', [0, 17, 24], 'Judge', 'Baker'], ['Războinic viteaz', 'Ish milchamah', 'H4421', [1, 14, 2], null, 'Baker'], ['Tatăl nostru', 'Avinu', 'H1', [22, 62, 15], 'Father', 'Baker'],
  ['Dumnezeul părinților voștri', 'Elohei avoteichem', 'H1', [1, 2, 14], null, 'Baker'], ['Acela de care se teme Isaac (Groaza lui Isaac)', 'Pachad Yitschaq', 'H6343', [0, 30, 41], null, 'Baker'],
  ['Mielul lui Dumnezeu', 'Amnos tou Theou', 'G286', [42, 0, 28], 'Lamb of God'], ['Păstorul cel bun', 'ho Poimen ho kalos', 'G4166', [42, 9, 10], 'Shepherd'], ['Mângâietorul', 'Parakletos', 'G3875', [42, 13, 15], 'Comforter'],
  ['Eu sunt (înainte de Avraam)', 'ego eimi', 'G1510', [42, 7, 57], null], ['Alfa și Omega', 'to Alpha kai to Omega', 'G1', [65, 0, 7], 'A'], ['Cel Atotputernic', 'Pantokrator', 'G3841', [65, 0, 7], 'Almighty'],
  ['Dumnezeu', 'Theos', 'G2316', [53, 1, 4], 'God', 'ISBE · Baker'], ['Domnul', 'Kyrios', 'G2962', [49, 1, 10], 'Lord', 'ISBE · Baker'], ['Tatăl', 'Pater', 'G3962', [39, 5, 8], 'Father', 'ISBE · Baker'],
  ['Stăpâne', 'Despotes', 'G1203', [43, 3, 23], null, 'ISBE'], ['Cel Preaînalt', 'Hypsistos', 'G5310', [41, 0, 31], null, 'ISBE'], ['Împăratul veșniciilor', 'Basileus ton aionon', 'G935', [53, 0, 16], 'King', 'ISBE'],
  ['Împăratul împăraților și Domnul domnilor', 'Basileus basileon, Kyrios kyrion', 'G935', [65, 18, 15], null, 'ISBE'], ['Singurul Stăpânitor', 'Dynastes', 'G1413', [53, 5, 14], null, 'ISBE'],
  ['Păstorul și Episcopul sufletelor', 'Episkopos', 'G1985', [59, 1, 24], 'Bishop', 'ISBE'], ['Isus', 'Iesous', 'G2424', [39, 0, 20], 'Jesus', 'Baker'],
  ['Împărat peste tot pământul', 'Melek', 'H4428', [18, 46, 6], 'King'], ['Foc mistuitor', 'Esh okhlah', 'H784', [4, 3, 23], null], ['Olarul', 'Yotser', 'H3335', [22, 63, 7], 'Potter'],
  ['Ca o mamă care mângâie', 'ke-ish asher immo tenachamennu', 'H517', [22, 65, 12], null], ['Lumina', 'Phos', 'G5457', [61, 0, 4], 'Light'], ['Duh', 'Pneuma', 'G4151', [42, 3, 23], 'Spirit'],
  ['Dragoste', 'Agape', 'G26', [61, 3, 7], 'Love'], ['Cel ce este, Cel ce era și Cel ce vine', 'ho on kai ho en kai ho erchomenos', 'G2064', [65, 0, 7], null], ['Tatăl, Fiul și Sfântul Duh', 'Pater, Huios, Hagion Pneuma', 'G4151', [39, 27, 18], 'Trinity'],
  ['Ca o găină care își strânge puii', 'ornis', 'G3733', [39, 22, 36], null]
];
function openGodNames() {
  loadDict(() => loadLex(() => {
    const l = S.lang === 'en' ? 'en' : 'ro';
    const h = '<p class="hint">' + L('Numele și titlurile lui Dumnezeu, cu forma din Cornilescu, cuvântul original și versetul-cheie. Atinge pentru verset; ⓘ pentru articolul din Easton.', 'Names and titles of God with the original word and key verse.') + '</p>' +
      GNAMES.map(([ro, tr, s, r, hw, src], i) => { const g = G(r[0], r[1], r[2]), e = lexEntry(s); const ok = hw && window.DICT_E && DICT_E[hw];
        return '<div class="gn"><button class="gn-m" data-x="' + g + '"><b>' + esc(l === 'en' ? tr : ro) + '</b><span class="' + (s[0] === 'H' ? 'heb' : 'grk') + '">' + esc(e ? e[0] : '') + '</span><small>' + esc(tr) + ' · ' + s + ' · ' + esc(slabel(g, l)) + (src ? ' · ' + esc(src) : '') + '</small><i>' + esc(txt(g, l).slice(0, 110)) + (txt(g, l).length > 110 ? '…' : '') + '</i></button>' + (ok ? '<button class="gn-i" data-hw="' + esc(hw) + '" aria-label="Easton">ⓘ</button>' : '') + '<button class="gn-i" data-s="' + s + '" aria-label="Strong">' + s + '</button></div>'; }).join('') +
      '<p class="hint">' + L('Surse: textul Cornilescu; Strong’s Hebrew & Greek; Easton 1897. ISBE 1915 – art. „God, Names of”, Edward Mack; Baker’s Evangelical Dictionary of Biblical Theology 1996 – Elmer A. Martens; Jewish Encyclopedia 1906 – „Names of God”. Fiecare nume e verificat în textul ebraic/grecesc al versetului. Unele forme compuse nu au număr Strong propriu; e indicat cuvântul-cheie.', 'Sources: Cornilescu; Strong; Easton 1897; ISBE 1915 (E. Mack); Baker EDBT 1996 (E. A. Martens); Jewish Encyclopedia 1906.') + '</p>';
    openSheet(L('Numele lui Dumnezeu', 'Names of God'), h, body => {
      body.querySelectorAll('[data-x]').forEach(b => b.onclick = () => openVerse(+b.dataset.x, true));
      body.querySelectorAll('[data-hw]').forEach(b => b.onclick = () => openDict(b.dataset.hw, true));
      body.querySelectorAll('.gn-i[data-s]').forEach(b => b.onclick = () => openWord(b.dataset.s, true));
    }, sheetOpen());
  }));
}
/* Romanian word -> original (Hebrew/Greek) word. The Cornilescu text has no Strong tags, so the app uses an
   association table computed from the whole Bible (Cornilescu verse vs KJV-Strong verse, Dice coefficient),
   restricted at tap time to the original words that actually occur in that verse. */
let alCbs = null;
/* interlinear: original Hebrew/Greek words in text order (STEPBible TAHOT/TAGNT, CC BY 4.0), one file per book */
const IL_CB = {};
function loadIL(b, cb) {
  if (!window.IL_GLOSS && !loadIL.g) { loadIL.g = 1; const sg = document.createElement('script'); sg.src = 'il_gloss.js'; document.head.appendChild(sg); }
  if (window.IL && window.IL[b]) { cb(); return; } if (IL_CB[b]) { IL_CB[b].push(cb); return; }
  IL_CB[b] = [cb]; const sc = document.createElement('script'); sc.src = 'il' + b + '.js';
  sc.onload = () => { const c = IL_CB[b] || []; delete IL_CB[b]; c.forEach(f => f()); }; sc.onerror = () => { delete IL_CB[b]; }; document.head.appendChild(sc);
}
function ilRo(c, rn, en, g) {
  /* Romanian gloss: the Cornilescu word aligned in this verse, else the first real meaning from the Romanian Strong lexicon */
  if (c === 'H853') return L('(complement)', '(object)');
  if (c === 'G3588') return L('(articol)', '(the)');
  const PR = { H413: 'la, către', H5921: 'peste, pe', H854: 'cu', H5973: 'cu', H3588: 'căci, că', H834: 'care', H3605: 'tot, toți', H4480: 'din', H3808: 'nu', H408: 'nu', H3651: 'așa', H3478: 'Israel', H5704: 'până la', H996: 'între', H8478: 'sub', H6440: 'înaintea', G2532: 'și', G1722: 'în', G1161: 'iar, dar', G3754: 'că', G1519: 'în, spre', G1537: 'din', G1909: 'pe, peste', G3756: 'nu', G3361: 'nu', G4314: 'către', G575: 'de la', G1223: 'prin', G3326: 'cu, după', G5259: 'de către', G1063: 'căci', G3767: 'deci', G235: 'ci, dar' };
  if (!UI_EN && PR[c]) return PR[c];
  if (rn[c]) { const w = rn[c], cap = w[0].toUpperCase() + w.slice(1); return g != null && txt(g, 'ro').includes(cap) && !txt(g, 'ro').includes(' ' + w) ? cap : w; }
  /* glossary built from Cornilescu: the Romanian word it uses most often for this original word */
  if (window.IL_GLOSS && IL_GLOSS[c]) return IL_GLOSS[c];
  const d = window.LEX_RO && LEX_RO[c]; if (!d) return en;
  for (let seg of String(d).split(';')) { seg = seg.trim();
    if (!seg || /[HG]\d/.test(seg) || /^(din|dintr|rădăcină|plural|aparent|a doua formă|forma|o formă|prescurt|contras|probabil|corespunz|un cuvânt|identic|la fel|variant|vezi|nume|numele|cuvânt|particul|prefix|foarte|folosit)/i.test(seg) || /particulă|primar/i.test(seg)) continue;
    seg = seg.replace(/\([^)]*\)?/g, '').replace(/^(propriu-zis|în special|prin implicație|prin extensie|în general|folosit|figurat|literal)\s*,?\s*/i, '').split(/,| sau |:| în sensul| ca o | în special/)[0].replace(/\s+/g, ' ').trim();
    if (seg.length > 1 && seg.length <= 22) return seg; if (seg.length > 22) break; }
  return en;
}
function ilFill(box, g) {
  if (!box) return; const r = ref(g);
  const draw = ro => {
    if (!box.isConnected || +box.dataset.ilg !== g) return;
    const raw = ((window.IL[r.b] || [])[r.c] || [])[r.v];
    if (!raw) { box.innerHTML = '<div class="il-ld">' + L('Versetul nu apare în textul original folosit.', 'This verse is not in the original text used.') + '</div>'; return; }
    const rn = ro ? roNames(g) : {};
    box.innerHTML = raw.split('|').map(w => { const [o, tr, gl, c] = w.split('~'); let m = gl;
      if (ro && c) m = ilRo(c, rn, gl, g);
      return '<div class="il-w" data-ils="' + c + '"><b' + (c[0] === 'H' ? ' class="heb"' : '') + '>' + esc(o) + '</b><i>' + esc(tr) + '</i><span>' + esc(m) + '</span></div>'; }).join('');
  };
  loadIL(r.b, () => { const ro = !UI_EN && S.lang !== 'en'; draw(false); if (ro) loadLex(() => loadAlign(() => draw(true))); });
}
function loadAlign(cb) {
  if (window.RO_AL) { cb && cb(); return; } if (alCbs) { cb && alCbs.push(cb); return; }
  alCbs = cb ? [cb] : []; const sc = document.createElement('script'); sc.src = 'align.js';
  sc.onload = () => { const c = alCbs; alCbs = null; c.forEach(f => f()); }; sc.onerror = () => { const c = alCbs; alCbs = null; c.forEach(f => f(1)); };
  document.head.appendChild(sc);
}
const AL_SUF = ['urilor', 'ilor', 'ului', 'elor', 'lor', 'ați', 'ul', 'ua', 'ii', 'ei', 'le', 'ea', 'or', 'a', 'e', 'i', 'u'];
function alStem(w) {
  w = String(w).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ş/g, 's').replace(/ţ/g, 't').replace(/[^a-z]/g, '');
  if (w.length < 3) return null; for (const s of AL_SUF) if (w.endsWith(s) && w.length - s.length >= 3) return w.slice(0, -s.length); return w;
}
function alignRo(g, word, el) {
  if (!window.RO_AL) return null;
  const parts = String(word).split(/[-’']/).filter(Boolean).sort((a, b) => b.length - a.length);
  const ws = origWords(g); if (!ws.length) return null; const inV = {}; ws.forEach((w, i) => { (inV[w.s] = inV[w.s] || []).push(i); });
  // relative position of the tapped word in the Romanian verse
  let rel = 0.5; if (el && el.parentNode) { const all = [...el.parentNode.querySelectorAll('.w')]; const k = all.indexOf(el); if (k >= 0 && all.length > 1) rel = k / (all.length - 1); }
  let best = null, bs = 0;
  for (const p of parts) { const st = alStem(p); let row = st && RO_AL[st]; for (let k = st ? st.length - 1 : 0; !row && k >= 5; k--) row = RO_AL[st.slice(0, k)]; if (!row) continue; let nul = 0;
    row.split(';').forEach(t => { const [s, d] = t.split(':'); if (s === 'NULL') { nul = +d; return; } if (!inV[s]) return; const pos = Math.min(...inV[s].map(i => Math.abs(i / Math.max(1, ws.length - 1) - rel)));
      const sc = (+d) * (1.2 - 0.4 * pos); if (sc > bs) { bs = sc; best = s; } });
    if (best && bs < nul) best = null;
    if (best) break; }
  return best;
}
/* Bible versions: the base texts (Cornilescu 1924, KJV with Strong numbers) stay loaded for analysis
   (original words, dictionary, alignment); an alternative version only changes what is displayed. */
const VERS = { ro: [['vdc', 'Cornilescu 1924', 'VDC', 'Dumitru Cornilescu, 1924 · domeniu public'], ['btf', 'Traducerea Fidela', 'BTF', 'Alex Crișan · domeniu public (eBible.org)'], ['lsb', 'Liber Sfânta Biblie', 'LSB', 'doar Noul Testament, ciornă în revizuire · domeniu public (eBible.org)']],
  en: [['kjv', 'King James Version', 'KJV', '1611/1769 · Strong · public domain'], ['web', 'World English Bible', 'WEB', 'modern English · public domain (eBible.org)'], ['bsb', 'Berean Standard Bible', 'BSB', 'modern English · public domain since 2023 (eBible.org)']] };
if (UI_SW) VERS.ro.length = 0; if (UI_SW) VERS.ro.unshift(['swn', 'Kiswahili · Neno', 'SWN', 'Bibilia Takatifu · © Biblica, Inc. · CC BY-SA 4.0 (eBible.org)']);
const VVAR = { swn: 'BIBLE_SW_NENO', btf: 'BIBLE_RO_BTF', lsb: 'BIBLE_RO_LSB', web: 'BIBLE_EN_WEB', bsb: 'BIBLE_EN_BSB' };
function curVer(l) { if (UI_SW && l === 'ro' && window.BIBLE_SW_NENO) return 'swn'; const v = (S.ver || {})[l]; return v && VVAR[v] && window[VVAR[v]] ? v : (l === 'en' ? 'kjv' : 'vdc'); }
function verAbbr(l, g) { const v = curVer(l); if (g != null && VVAR[v] && altv(g, l) == null) return (VERS[l][0][2]); return VERS[l].find(x => x[0] === v)[2]; }
function altv(g, l) { const v = curVer(l); if (!VVAR[v]) return null; const r = ref(g); const t = window[VVAR[v]][r.b] && window[VVAR[v]][r.b][r.c] && window[VVAR[v]][r.b][r.c][r.v]; return t || null; }
function loadVer(v, cb) { if (!VVAR[v] || window[VVAR[v]]) { cb && cb(); return; } toast(L('Se încarcă traducerea…', 'Loading translation…')); const sc = document.createElement('script'); sc.src = 'v_' + v + '.js'; sc.onload = () => cb && cb(); sc.onerror = () => toast(L('Traducerea nu s-a putut încărca', 'Translation failed to load')); document.head.appendChild(sc); }
const ONV = { ro: [['ntr', 'NTR', 'Noua Traducere Românească', 'Biblica, Inc.', 126], ['edcr', 'EDCR', 'Ediția Dumitru Cornilescu Revizuită', 'BFBS / Societatea Biblică Interconfesională', 2311]],
  en: [['niv', 'NIV', 'New International Version', L('engleză modernă, echilibrată', 'modern, balanced English')], ['nkjv', 'NKJV', 'New King James Version', L('limbaj modernizat, păstrează stilul KJV', 'modernized KJV style')], ['esv', 'ESV', 'English Standard Version', L('cuvânt cu cuvânt, literar', 'essentially literal')], ['nasb', 'NASB', 'New American Standard Bible', L('cea mai apropiată de structura originalului', 'closest to the original structure')]] };
function onvUrl(k, g) { const r = ref(g); for (const l of ['ro', 'en']) { const o = ONV[l].find(x => x[0] === k); if (!o) continue;
  return l === 'ro' ? 'https://www.bible.com/bible/' + o[4] + '/' + USFM[r.b] + '.' + (r.c + 1) + '.' + (r.v + 1) + '.' + o[1] : 'https://www.biblegateway.com/passage/?search=' + encodeURIComponent(BK.en[r.b] + ' ' + (r.c + 1) + ':' + (r.v + 1)) + '&version=' + o[1]; } return null; }
function onvLinks(g) { const o = S.onv || {}; return ['ro', 'en'].filter(l => o[l] && (S.lang === 'both' || S.lang === l)).map(l => { const x = ONV[l].find(y => y[0] === o[l]); return x ? ' <span class="onvl" data-onv="' + x[0] + '" data-g="' + g + '">– ' + x[1] + ' ↗</span>' : ''; }).join(''); }
function onvBtns(g) { const o = S.onv || {}; return ['ro', 'en'].filter(l => o[l] && (S.lang === 'both' || S.lang === l)).map(l => { const x = ONV[l].find(y => y[0] === o[l]); return x ? '<button class="chip onv" data-onv="' + x[0] + '" data-g="' + g + '">' + x[1] + ' ↗</button>' : ''; }).join(''); }
function openOnv(k, g) { const u = onvUrl(k, g); if (!u) return; try { A && A.openUrl ? A.openUrl(u) : window.open(u, '_blank'); } catch (e) {} }
const VOTHER = { vdc: ['Cornilescu Bible, 1924', 'Biblia Cornilescu, 1924'], btf: ['Faithful Translation', 'Traducerea Fidelă'], lsb: ['Holy Bible (Liber Sfânta Biblie)', 'Liber Sfânta Biblie'], kjv: ['King James Version', 'Biblia Regelui Iacob (KJV)'], web: ['World English Bible', 'Biblia Engleză Mondială (WEB)'], bsb: ['Berean Standard Bible', 'Biblia Standard Berea (BSB)'] };
function vOther(k, l) { const o = VOTHER[k]; return o ? (l === 'ro' ? '🇬🇧 ' + o[0] : '🇷🇴 ' + o[1]) : ''; }
function openVersions() {
  const grp = l => '<div class="sec">' + (l === 'ro' ? '🇷🇴 ' + L('Română', 'Romanian') : '🇬🇧 English') + '</div>' + VERS[l].map(([k, n, a, d]) => '<button class="mitem vchk' + (curVer(l) === k ? ' on' : '') + '" data-vl="' + l + '" data-vk="' + k + '"><b>' + (curVer(l) === k ? '✓ ' : '') + esc(n) + ' <small>' + a + '</small></b><small class="vnm">' + esc(vOther(k, l)) + '</small><small>' + esc(d) + '</small></button>').join('');
  openSheet(L('Traducerea Bibliei', 'Bible translation'), grp('ro') + grp('en') + '<p class="hint">' + L('Atingerea cuvintelor, dicționarul și cuvintele originale folosesc în continuare Cornilescu și KJV (cu numere Strong) în fundal. Unde o traducere nu are un verset (ex. LSB în Vechiul Testament), se arată Cornilescu sau KJV.', 'Word taps, dictionary and original words still use Cornilescu and KJV (Strong) in the background.') + '</p><p class="hint">' + L('Sunt incluse doar traducerile care pot fi folosite liber, offline. NTR, EDCR, NIV, NKJV, ESV, NASB și Biblia Ortodoxă au drepturi de autor.', 'NTR is copyrighted (Biblica).') + '</p>', body => {
    body.querySelectorAll('[data-vk]').forEach(b => b.onclick = () => { const l = b.dataset.vl, k = b.dataset.vk; loadVer(k, () => { S.ver = Object.assign({}, S.ver || {}, { [l]: k }); if (S.lang !== 'both' && S.lang !== l) S.lang = l; persist(); refresh(); closeSheet(); toast((l === 'ro' ? '🇷🇴 ' : '🇬🇧 ') + VERS[l].find(x => x[0] === k)[1]); }); });
  }, sheetOpen());
}
function enAlign(g, word) {
  const w = String(word).toLowerCase().replace(/[^a-z]/g, ''); if (w.length < 3) return null; const P = isNT(g) ? 'G' : 'H'; const lw = dLemma(w) || w; let m; TAGRE.lastIndex = 0; const raw = rawv(g, 'en');
  while ((m = TAGRE.exec(raw))) { for (const x of m[1].toLowerCase().split(/\s+/)) { const y = x.replace(/[^a-z]/g, ''); if (y === w || (y.length >= 4 && w.length >= 4 && y.slice(0, 5) === w.slice(0, 5)) || (dLemma(y) && dLemma(y) === lw)) { const n = m[2].split('.').filter(z => z !== '853')[0]; if (n) return P + n; } } }
  return null;
}
function wordName(code, e, g) {
  /* name of the word in Romanian or English: a person's name if one is linked, else the first short meaning */
  try { if (window.PEOPLE) { const i = personFor(code, g); if (i >= 0) { const p = PEOPLE[i]; return pShort(UI_EN ? (p.e || p.n) : p.n); } } } catch (x) {}
  let d = shortDef(e, code) || ''; d = d.split(/\s[-–]\s|[;,(:]/)[0].replace(/[.\s]+$/, '').trim(); if (d.length > 32) d = d.slice(0, 30).replace(/\s\S*$/, '') + '…'; return d;
}
/* Romanian words that render a Strong number in the Cornilescu text (from the word alignment) */
function roUse(code, gs) { const cnt = {}, re = new RegExp('(?:^|;)' + code + ':([\\d.e-]+)');
  gs.slice(0, 500).forEach(g => (txt(g, 'ro').match(/[\p{L}][\p{L}'’-]*/gu) || []).forEach(t => { if (t.length < 3) return; const st = alStem(t); let row = st && RO_AL[st]; for (let j = st ? st.length - 1 : 0; !row && j >= 5; j--) row = RO_AL[st.slice(0, j)]; if (!row) return; const m = row.match(re); if (m && +m[1] >= .2) { const k = t.toLowerCase(); cnt[k] = (cnt[k] || 0) + 1; } }));
  return Object.entries(cnt).sort((a, b) => b[1] - a[1]); }
function openWord(code, push, fromG) {
  if (!window.LEX_H) { loadLex(() => openWord(code, push, fromG)); return; }
  if (!window.PEOPLE && typeof loadPeople === 'function') { loadPeople(() => openWord(code, push, fromG)); return; }
  const e = lexEntry(code); const l = S.lang === 'en' ? 'en' : 'ro';
  if (!e) { toast(L('Intrare negăsită: ', 'Entry not found: ') + code); return; }
  const heb = code[0] === 'H';
  const linkify = t => esc(t).replace(/\b([HG])(\d{1,4})\b/g, '<a data-s="$1$2">$1$2</a>');
  const oc = occurrences(code);
  let h = '<div class="wcard"><div class="wor ' + (heb ? 'heb' : 'grk') + '">' + esc(e[0]) + '</div><div class="wtr"><b class="wnm">' + esc(wordName(code, e, fromG)) + '</b> · ' + esc(e[1]) + (e[2] ? ' · <i>' + esc(e[2]) + '</i>' : '') + '</div><div class="wmeta">' + (heb ? L('Ebraică (VT)', 'Hebrew (OT)') : L('Greacă (NT)', 'Greek (NT)')) + T(' · Strong ') + code + L(' · apare în ', ' · appears in ') + oc.gs.length + L(' versete</div></div>', ' verses</div></div>');
  h += personMini(code, fromG) + placeCard(code);
  h += '<button class="btn ghost" id="wnt">' + I.pen + ' ' + L('Pune explicația în notițe', 'Add explanation to notes') + '</button>';
  h += L('<div class="sec">Semnificație și origine</div><p class="wdef">', '<div class="sec">Meaning and origin</div><p class="wdef">') + linkify(meaning(code, e) || '—') + '</p>';
  if (!UI_EN) h += '<div class="sec">Cum e tradus în Cornilescu</div><div class="chips big" id="wro"><span class="hint">Se încarcă…</span></div>';
  else if (e[4]) h += '<div class="sec">How the KJV translates it</div><p class="wdef">' + linkify(e[4]) + '</p>';
  h += '<div class="sec">' + L('Explicație pe larg (lexicon)', 'In-depth (lexicon)') + '</div><div class="wext" id="wext"><p class="hint">' + L('Se încarcă…', 'Loading…') + '</p></div>';
  if (UI_EN && oc.words.length) h += L('<div class="sec">Cuvinte englezești folosite</div><div class="chips big">', '<div class="sec">English words used</div><div class="chips big">') + oc.words.slice(0, 14).map(([w, c]) => '<span class="chip ghost">' + esc(w) + ' <b>' + c + '</b></span>').join('') + '</div>';
  h += L('<div class="sec">Unde mai apare</div>', '<div class="sec">Where else it appears</div>') + listItems(oc.gs.slice(0, 60), L('Nicio apariție.', 'No occurrences.'), false);
  if (oc.gs.length > 60) h += L('<div class="hint">Primele 60 din ', '<div class="hint">First 60 of ') + oc.gs.length + '.</div>';
  openSheet((heb ? L('Ebraică · ', 'Hebrew · ') : L('Greacă · ', 'Greek · ')) + wordName(code, e, fromG) + ' · ' + e[1], h, body => {
    body.querySelector('#wnt').onclick = () => stAddFromSheet({ type: 'w', code, g: fromG }); bindUrls(body); fillPersonMini(body); body.addEventListener('click', ev => { const pm = ev.target.closest('.pp-mini[data-p]'); if (pm) openPerson(+pm.dataset.p); });
    body.querySelectorAll('a[data-s]').forEach(a => a.onclick = () => openWord(a.dataset.s, true));
    if (!UI_EN) loadAlign(() => { const w = body.querySelector('#wro'); if (!w) return; const u = roUse(code, oc.gs).slice(0, 16);
      w.innerHTML = u.length ? u.map(([x, c]) => '<span class="chip ghost">' + esc(x) + ' <b>' + c + '</b></span>').join('') : '<span class="hint">—</span>'; });
    loadExt(() => { const w = body.querySelector('#wext'); if (!w) return; w.innerHTML = extHtml(code); bindExt(w, code, 'sheet'); });
    body.querySelectorAll('.item').forEach(it => it.onclick = () => openVerse(+it.dataset.g, true));
    if (fromG != null) body.querySelectorAll('.item').forEach(it => { if (+it.dataset.g === fromG) it.classList.add('cur'); });
  }, push || sheetOpen());
}

/* ---------- plans drawer (left) ---------- */
function openPlans() {
  const l = S.lang === 'en' ? 'en' : 'ro';
  let h = L('<div class="dhead"><h2>Planuri de citire</h2><button class="icon" id="dclose">', '<div class="dhead"><h2>Reading plans</h2><button class="icon" id="dclose">') + I.close + L('</button></div><div class="dbody"><p class="hint" style="margin:0 0 12px">Bifează un plan: bara de jos și tabul <b>Plan</b> îți arată progresul lui. Fără plan bifat, bara arată progresul în toată Biblia.</p>', '</button></div><div class="dbody"><p class="hint" style="margin:0 0 12px">Select a plan: the bottom bar and the <b>Plan</b> tab show its progress. With no plan selected, the bar shows progress through the whole Bible.</p>');
  PLANS.forEach(P => {
    const on = S.plan === P.id; const st = S.plans && S.plans[P.id]; const pp = st ? planProgress(P.id) : null;
    h += '<div class="pl ' + (on ? 'on' : '') + '"><button class="chk" data-on="' + P.id + '">' + (on ? '✓' : '') + '</button><div class="pt" data-open="' + P.id + '"><b>' + P.t + '</b><span>' + P.d + '</span>' +
      (pp ? '<div class="tbar"><i style="width:' + pp.p + '%"></i></div><small>' + pp.daysDone + L(' din ', ' of ') + pp.total + L(' zile · ', ' days · ') + fmtPct(pp.p) + '</small>' : '<small>' + P.days + L(' zile</small>', ' days</small>')) + '</div></div>';
  });
  h += '</div>';
  $('#drawer').innerHTML = h; $('#drawer').classList.remove('hidden'); $('#dscrim').classList.remove('hidden');
  $('#dclose').onclick = closePlans; $('#dscrim').onclick = closePlans;
  $('#drawer').querySelectorAll('[data-on]').forEach(b => b.onclick = () => {
    const id = b.dataset.on;
    if (S.plan === id) { S.plan = null; toast(L('Plan debifat – bara arată progresul în Biblie', 'Plan unselected – the bar shows Bible progress')); if (mode === T('plan')) setMode('foryou'); }
    else { S.plan = id; planState(id); toast(L('Plan activ: ', 'Active plan: ') + PLANS.find(p => p.id === id).t); if (mode === T('plan')) setMode(T('plan')); }
    haptic(); persist(); updateStats(); openPlans();
  });
  $('#drawer').querySelectorAll('[data-open]').forEach(b => b.onclick = () => openPlanDetail(b.dataset.open));
}
function closePlans() { $('#drawer').classList.add('hidden'); $('#dscrim').classList.add('hidden'); }
function openPlanDetail(id) {
  const pd = planData(id), st = planState(id), l = S.lang === 'en' ? 'en' : 'ro'; const pp = planProgress(id);
  const cal = S.plans[id] ? planCalendarDay(id) : 1;
  let h = '<div class="pcard">' + donut(pp.p, 112, L('din plan', 'of plan')) + '<div class="pside"><div class="big">' + pp.daysDone + '<small> / ' + pp.total + L(' zile</small></div><div class="hint" style="margin:0 0 8px">', ' days</small></div><div class="hint" style="margin:0 0 8px">') + pd.P.d + '</div>' +
    (S.plan === id ? L('<span class="tag on">✓ Plan activ</span>', '<span class="tag on">✓ Active plan</span>') : L('<button class="btn" id="act" style="margin:0">Bifează planul</button>', '<button class="btn" id="act" style="margin:0">Select this plan</button>')) + '</div></div>';
  if (S.plans[id]) { const bh = planBehind(id); h += '<div class="pstat ' + (bh ? 'late' : 'ok') + '">' + (bh ? L('În urmă cu ', 'Behind by ') + bh + (bh === 1 ? L(' zi', ' day') : L(' zile', ' days')) : L('Ești la zi', 'You’re on track')) + '</div>'; }
  h += L('<div class="hint">Început: ', '<div class="hint">Started: ') + st.start.split('-').reverse().join('.') + L(' · azi ar fi ziua ', ' · today would be day ') + Math.min(cal, pp.total) + (pp.next + 1 < cal ? ' · ai ' + (cal - pp.next - 1) + L(' zile de recuperat', ' days to catch up') : '') + '</div>';
  const pos = st.pos != null && st.pos > 0 && st.pos < pd.verses.length ? st.pos : null; let posDay = -1; if (pos != null) for (let d = 0; d < pd.days.length; d++) if (pd.dayStart[d] <= pos) posDay = d; else break;
  const posLbl = pos != null ? slabel(pd.verses[pos], l) : '';
  h += '<button class="btn" id="cont">' + I.book + (pos != null ? L(' Continuă de unde ai rămas', ' Continue where you left off') + ' <span class="pos-v">(' + esc(posLbl) + ')</span>' : L(' Continuă cu ziua ', ' Continue with day ') + (pp.next + 1)) + '</button>';
  h += pd.days.map((day, d) => { const x = dayStat(pd, st, d); const ds = S.plans[id] ? dayStatus(id, d) : (x.done ? 'done' : 'ahead'); return '<div class="pday ' + (x.done ? 'done' : '') + ' st-' + ds + (d === pp.next ? ' next' : '') + '"><button class="chk' + (x.done ? (d === PLAN_JUST ? ' ckanim' : ' ckon') : '') + '" data-d="' + d + '">' + CHECK + '</button><button class="pdl" data-go="' + d + L('"><b>Ziua ', '"><b>Day ') + (d + 1) + '</b><span>' + esc(dayLabel(day, l)) + (d === posDay ? ' <span class="pos-v">(' + esc(posLbl) + ')</span>' : '') + '</span>' + (!x.done && x.read ? '<div class="tbar"><i style="width:' + pct(x.read, x.tot) + '%"></i></div>' : '') + '</button>' + dayArt(pd, d) + '</div>'; }).join('');
  h += L('<button class="btn ghost" id="restart" style="margin-top:16px">Reia planul de la zero</button>', '<button class="btn ghost" id="restart" style="margin-top:16px">Restart the plan</button>');
  openSheet(pd.P.t, h, body => {
    const goDay = d => { closeSheet(); closePlans(); if (S.plan !== id) { S.plan = id; persist(); } setMode(T('plan'), d === posDay && pos != null ? pos : pd.dayStart[d]); };
    const a = body.querySelector('#act'); a && (a.onclick = () => { S.plan = id; persist(); updateStats(); openPlans(); openPlanDetail(id); toast(L('Plan activ', 'Active plan')); });
    body.querySelector('#cont').onclick = () => { closeSheet(); closePlans(); S.plan = id; persist(); setMode(T('plan')); };
    body.querySelectorAll('[data-go]').forEach(b => b.onclick = () => goDay(+b.dataset.go));
    body.querySelectorAll('[data-d]').forEach(b => b.onclick = () => {
      const d = +b.dataset.d; if (st.done[d]) delete st.done[d]; else { st.done[d] = 1; hap(1); confetti(); PLAN_JUST = d; setTimeout(() => { PLAN_JUST = -1; }, 50); }
      persist(); updateStats(); const y = body.scrollTop; sheetStack.pop(); openPlanDetail(id); $('#sheetBody').scrollTop = y; if (!$('#drawer').classList.contains('hidden')) openPlans();
    });
    body.querySelector('#restart').onclick = () => { if (!confirmTwice('rp' + id)) return; S.plans[id] = { start: today(), done: {}, pos: 0 }; delete PBITS[id]; persist(); updateStats(); sheetStack.pop(); openPlanDetail(id); };
    const n = body.querySelector('.pday.next'); n && setTimeout(() => scrollTo(body, n, true), 30);
  }, sheetOpen());
}

/* ---------- scroll gate: read N verses before short-video apps ---------- */
S.gate = Object.assign({ on: false, n: 5, min: 10, apps: ['tt', 'yt', 'igr'], free: 5, freeReset: 60 }, S.gate || {});
if (!S.gate.v2) { const m = { tt: 'ttf', ig: 'igf', igr: 'igf', fb: 'fbf' }; S.gate.apps = [...new Set(S.gate.apps.map(k => m[k] || k))]; S.gate.v2 = 1; }
const GATE_GROUPS = IOSG ? [ /* iPhone: only the whole app can be blocked */
  ['ig', 'Instagram', [['', L('Oprit', 'Off')], ['ig', L('Blocată', 'Blocked')]]],
  ['tt', 'TikTok', [['', L('Oprit', 'Off')], ['tt', L('Blocată', 'Blocked')]]],
  ['yt', 'YouTube', [['', L('Oprit', 'Off')], ['yt', L('Blocată', 'Blocked')]]],
  ['fb', 'Facebook', [['', L('Oprit', 'Off')], ['fb', L('Blocată', 'Blocked')]]]
] : [
  ['tt', 'TikTok', [['', L('Oprit', 'Off')], ['ttf', T('Feed')], ['tt', L('Toată', 'Whole app')]]],
  ['ig', 'Instagram', [['', L('Oprit', 'Off')], ['igr', T('Reels')], ['igf', T('Feed')], ['ig', L('Toată', 'Whole app')]]],
  ['yt', 'YouTube', [['', L('Oprit', 'Off')], ['yt', T('Shorts')]]],
  ['fb', 'Facebook', [['', L('Oprit', 'Off')], ['fbf', T('Feed')], ['fb', L('Toată', 'Whole app')]]]
];
if (IOSG && !S.gate.ios) { S.gate.apps = [...new Set(S.gate.apps.map(k => k.slice(0, 2)))]; S.gate.ios = 1; }
const MODE_DESC = { '': L('Neverificat', 'Not watched'), ttf: L('Scroll blocat · mesajele libere', 'Scrolling blocked · messages open'), tt: L('Toată aplicația blocată', 'Whole app blocked'), igr: L('Doar Reels blocat', 'Only Reels blocked'), igf: L('Feed, Reels, Explore blocate · mesajele libere', 'Feed, Reels, Explore blocked · messages open'), ig: L('Toată aplicația blocată', 'Whole app blocked'), yt: L('Doar Shorts blocat', 'Only Shorts blocked'), fbf: L('Scroll în feed blocat', 'Feed scrolling blocked'), fb: L('Toată aplicația blocată', 'Whole app blocked') };
const groupMode = gr => (GATE_GROUPS.find(x => x[0] === gr)[2].map(o => o[0]).find(k => k && S.gate.apps.includes(k))) || '';
function setGroupMode(gr, k) { const ks = GATE_GROUPS.find(x => x[0] === gr)[2].map(o => o[0]); S.gate.apps = S.gate.apps.filter(a => !ks.includes(a)); if (k) S.gate.apps.push(k); persist(); syncGate(); }
const GATE_APPS = [['tt', 'TikTok'], ['yt', L('YouTube – doar Shorts', 'YouTube – Shorts only')], ['igr', L('Instagram – doar Reels', 'Instagram – Reels only')], ['ig', L('Instagram – toată aplicația', 'Instagram – whole app')], ['fb', 'Facebook']];
function syncGate() { try { if (IOSG) { GB.setGateCfg({ on: !!S.gate.on, apps: S.gate.apps, n: S.gate.n, min: S.gate.min, free: S.gate.free, freeReset: S.gate.freeReset, hard: S.gate.hard || 0 }); return; } A && A.setGate && A.setGate(!!S.gate.on, S.gate.apps.join(','), S.gate.n, S.gate.min); A && A.setFree && A.setFree(S.gate.free, S.gate.freeReset); } catch (e) {} }
if (IOSG) setTimeout(syncGate, 300);
let GT = null, gateTimer = 0;
window.startGate = function (pkg, name) {
  closeSheet(); closePlans();
  GT = { pkg, name, need: S.gate.n, count: 0, seen: new Set(), done: false };
  renderGate(); gateTick();
};
function renderGate() {
  const el = $('#gate');
  if (!GT || (GT.hidden && !GT.done)) { el.className = 'hidden'; return; }
  if (GT.done) {
    el.className = 'done';
    el.innerHTML = '<span class="gt1">✓ ' + esc(GT.name) + L(' deblocat ', ' unlocked ') + S.gate.min + L(' min</span><button class="gbtn" id="gOpen">Deschide</button><button class="gx" id="gStay">✕</button>', ' min</span><button class="gbtn" id="gOpen">Open</button><button class="gx" id="gStay">✕</button>');
    $('#gOpen').onclick = () => { const p = GT.pkg; GT = null; renderGate(); GB && GB.openApp(p); };
    $('#gStay').onclick = () => { GT = null; renderGate(); };
    return;
  }
  el.className = '';
  el.innerHTML = '<span class="gt1">🔒 ' + esc(GT.name) + '</span><span class="gbar"><i style="width:' + (GT.count / GT.need * 100) + '%"></i></span><span class="gt2">' + GT.count + '/' + GT.need + '</span><button class="gx" id="gHome" aria-label="Ascunde">✕</button>';
  $('#gHome').onclick = () => { GT.hidden = true; renderGate(); toast(L('Bara e ascunsă – versetele se numără în continuare', 'Bar hidden – verses are still being counted')); };
}
function gateTick() {
  clearTimeout(gateTimer);
  if (!GT || GT.done) return;
  const k = cur(), m = mode;
  gateTimer = setTimeout(() => {
    if (!GT || GT.done || cur() !== k || mode !== m || sheetOpen()) return;
    const g = curG(); if (GT.seen.has(g)) return;
    GT.seen.add(g); GT.count++; haptic();
    if (GT.count >= GT.need) { GT.done = true; S.gate.unl = S.gate.unl || {}; S.gate.unl[today()] = (S.gate.unl[today()] || 0) + 1; persist(); try { GB && GB.unlock(S.gate.min); } catch (e) {} }
    renderGate();
  }, 3000);
}
function gateSettingsHtml() {
  const on = !!S.gate.on; const svc = A && A.gateServiceOn ? A.gateServiceOn() : false;
  let h = L('<div class="sec">Pauză de la scroll</div>', '<div class="sec">Scroll break</div>');
  h += L('<div class="row"><span>Citește înainte de scurtmetraje<br><small class="muted">Te oprește la TikTok, Shorts, Reels</small></span><button class="sw ', '<div class="row"><span>Read before short videos<br><small class="muted">Stops you at TikTok, Shorts, Reels</small></span><button class="sw ') + (on ? 'on' : '') + '" id="gon"></button></div>';
  if (on && !svc) h += L('<div class="warn"><b>Mai e un pas:</b> pornește serviciul „Scroll Biblia – pauză de la scroll” din Accesibilitate.<br><br>Dacă butonul e gri („Setare restricționată”): Info aplicație → meniul ⋮ (sus-dreapta) → „Permite setările restricționate”, apoi revino aici.<div style="margin-top:10px"><button class="btn" id="ga11y" style="margin:0 8px 0 0">Accesibilitate</button><button class="btn ghost" id="ginfo" style="margin:0">Info aplicație</button></div></div>', '<div class="warn"><b>One more step:</b> turn on the “Scroll Biblia – pauză de la scroll” service in Accessibility.<br><br>If the switch is grey (“Restricted setting”): App info → ⋮ menu (top right) → “Allow restricted settings”, then come back here.<div style="margin-top:10px"><button class="btn" id="ga11y" style="margin:0 8px 0 0">Accessibility</button><button class="btn ghost" id="ginfo" style="margin:0">App info</button></div></div>');
  if (on && svc) h += L('<div class="ok">✓ Serviciul este activ</div>', '<div class="ok">✓ Service is on</div>');
  h += L('<div class="row"><span>Versete de citit</span><div class="stepper"><button id="gm">−</button><b>', '<div class="row"><span>Verses to read</span><div class="stepper"><button id="gm">−</button><b>') + S.gate.n + '</b><button id="gp">+</button></div></div>';
  h += L('<div class="row"><span>Deblochează pentru</span><div class="seg">', '<div class="row"><span>Unlock for</span><div class="seg">') + [5, 10, 15, 30].map(m => '<button data-gmin="' + m + '" class="' + (S.gate.min === m ? 'on' : '') + '">' + m + 'm</button>').join('') + '</div></div>';
  h += L('<div class="hint" style="margin-top:12px">Aplicații verificate:</div>', '<div class="hint" style="margin-top:12px">Watched apps:</div>') + GATE_APPS.map(([k, t]) => '<button class="arow" data-gapp="' + k + '"><span class="chk ' + (S.gate.apps.includes(k) ? 'onc' : '') + '">' + (S.gate.apps.includes(k) ? '✓' : '') + '</span>' + t + '</button>').join('');
  h += L('<p class="hint">Contează doar versetele la care stai minimum 3 secunde. Detectarea „doar Shorts / doar Reels” depinde de versiunea aplicației YouTube/Instagram; dacă nu prinde, alege varianta „toată aplicația”.</p>', '<p class="hint">Only verses you stay on for at least 3 seconds count. Detecting “Shorts only / Reels only” depends on the YouTube/Instagram version; if it misses, choose “whole app”.</p>');
  return h;
}
function mountGateSettings(body) {
  const re = () => { const y = body.scrollTop; sheetStack.pop(); openSettings(); $('#sheetBody').scrollTop = y; };
  body.querySelector('#gon').onclick = () => { S.gate.on = !S.gate.on; persist(); syncGate(); updateBlockBtn(); re(); if (S.gate.on && !(A && A.gateServiceOn && A.gateServiceOn())) toast(L('Pornește serviciul din Accesibilitate', 'Turn on the service in Accessibility')); };
  const a = body.querySelector('#ga11y'); a && (a.onclick = () => requestA11y());
  const b = body.querySelector('#ginfo'); b && (b.onclick = () => A && A.openAppInfo());
  body.querySelector('#gm').onclick = () => { S.gate.n = Math.max(1, S.gate.n - 1); persist(); syncGate(); re(); };
  body.querySelector('#gp').onclick = () => { S.gate.n = Math.min(50, S.gate.n + 1); persist(); syncGate(); re(); };
  body.querySelectorAll('[data-gmin]').forEach(x => x.onclick = () => { S.gate.min = +x.dataset.gmin; persist(); syncGate(); re(); });
  body.querySelectorAll('[data-gapp]').forEach(x => x.onclick = () => { const k = x.dataset.gapp; const i = S.gate.apps.indexOf(k); if (i >= 0) S.gate.apps.splice(i, 1); else S.gate.apps.push(k); persist(); syncGate(); re(); });
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) { updateBlockBtn(); if (sheetStack.length && sheetStack[sheetStack.length - 1].title === L('Blocare', 'Blocking') && sheetOpen()) { sheetStack.pop(); openBlock(); } } if (!document.hidden && !$('#sheet').classList.contains('hidden') && sheetStack.length && sheetStack[sheetStack.length - 1].title === L('Setări', 'Settings')) { sheetStack.pop(); openSettings(); } });

/* ---------- quick block button ---------- */
function hardUntil() { try { return IOSG ? (S.gate.hard || 0) : A && A.hardUntil ? +A.hardUntil() : (S.gate.hard || 0); } catch (e) { return S.gate.hard || 0; } }
function setHard(t) { S.gate.hard = t; persist(); try { A && A.setHardBlock && A.setHardBlock(t); IOSG && syncGate(); } catch (e) {} updateBlockBtn(); }
const hhmm = t => { const d = new Date(t); return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
function updateBlockBtn() {
  const b = $('#btnBlock'); if (!b) return;
  const hard = hardUntil() > Date.now();
  b.classList.toggle('on', !!S.gate.on || hard); b.classList.toggle('hard', hard);
  b.querySelector('span').textContent = hard ? L('până ', 'until ') + hhmm(hardUntil()) : S.gate.on ? L('Activă', 'Active') : L('Blocare', 'Blocking');
}
function openNumber(title, unit, val, min, max, cb) {
  const h = '<div class="numbox"><button class="nb" id="nm">−</button><input id="nv" type="number" inputmode="numeric" min="' + min + '" max="' + max + '" value="' + val + '"><button class="nb" id="np">+</button></div><div class="hint" style="text-align:center">' + unit + L(' · între ', ' · between ') + min + L(' și ', ' and ') + max + '</div><div class="grid hb" style="margin-top:14px">' + [5, 15, 20, 45, 90, 120].filter(x => x >= min && x <= max).map(x => '<button data-q="' + x + '">' + x + '</button>').join('') + L('</div><button class="btn" id="nok" style="width:100%;justify-content:center;margin-top:18px">Salvează</button>', '</div><button class="btn" id="nok" style="width:100%;justify-content:center;margin-top:18px">Save</button>');
  openSheet(title, h, body => {
    const inp = body.querySelector('#nv'); const clamp = v => Math.max(min, Math.min(max, Math.round(+v || min)));
    const step = Math.max(1, Math.round((max - min) / 60));
    body.querySelector('#nm').onclick = () => { inp.value = clamp(+inp.value - step); };
    body.querySelector('#np').onclick = () => { inp.value = clamp(+inp.value + step); };
    body.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { inp.value = b.dataset.q; });
    body.querySelector('#nok').onclick = () => { const v = clamp(inp.value); sheetStack.pop(); cb(v); };
  }, true);
}
function openTimePick(cb) {
  const d = new Date(Date.now() + 2 * 3600e3);
  const h = L('<p class="hint" style="margin-top:0">Aplicațiile alese rămân blocate până la ora asta, fără deblocare prin citit.</p><input id="tv" class="search" type="time" value="', '<p class="hint" style="margin-top:0">The chosen apps stay blocked until this time, with no unlocking by reading.</p><input id="tv" class="search" type="time" value="') + pad(d.getHours()) + ':' + pad(d.getMinutes()) + L('" style="font-size:28px;text-align:center"><button class="btn" id="tok" style="width:100%;justify-content:center;margin-top:18px">Blochează până atunci</button>', '" style="font-size:28px;text-align:center"><button class="btn" id="tok" style="width:100%;justify-content:center;margin-top:18px">Block until then</button>');
  openSheet(L('Blochează până la ora…', 'Block until time…'), h, body => {
    body.querySelector('#tok').onclick = () => { const [H, M] = (body.querySelector('#tv').value || '23:59').split(':').map(Number); const t = new Date(); t.setHours(H, M, 0, 0); if (t.getTime() <= Date.now()) t.setDate(t.getDate() + 1); sheetStack.pop(); cb(t.getTime()); };
  }, true);
}
function blockStats() { try { return IOSG ? GB.blockStats() : A && A.blockStats ? JSON.parse(A.blockStats()) : { today: 0, total: 0 }; } catch (e) { return { today: 0, total: 0 }; } }
const APPICON = { fb2: 0, tt: ['♪', '#111', '#25f4ee'], yt: ['▶', '#ff0033', '#fff'], igr: ['◎', 'linear-gradient(45deg,#f9a31f,#e1306c,#833ab4)', '#fff'], ig: ['◎', 'linear-gradient(45deg,#f9a31f,#e1306c,#833ab4)', '#fff'], fb: ['f', '#1877f2', '#fff'] };
const customBtn = (k, v, presets, u) => '<button data-cust="' + k + '" class="' + (presets.includes(v) ? '' : 'on') + '">' + (presets.includes(v) ? L('✎ Altă', '✎ Other') : '✎ ' + v + u) + '</button>';
const tile = (svg, bg) => '<span class="tile" style="background:' + bg + '">' + svg + '</span>';
function openBlock() {
  const svc = A && A.gateServiceOn ? A.gateServiceOn() : !A ? true : false; const hu = hardUntil(); const hard = hu > Date.now();
  const st = blockStats(); S.gate.unl = S.gate.unl || {}; const unlT = S.gate.unl[today()] || 0;
  let h = '';
  // status header
  h += '<div class="bhead ' + (hard ? 'hard' : S.gate.on ? 'on' : '') + '"><div class="bh-ic">' + (hard ? I.lock : I.shield) + '</div><div><b>' + (hard ? L('Blocare totală până la ', 'Full block until ') + hhmm(hu) : S.gate.on ? L('Protecție activă', 'Protection on') : L('Protecție oprită', 'Protection off')) + '</b><small>' + (svc ? (hard || S.gate.on ? L('Aplicațiile alese sunt verificate', 'The chosen apps are being watched') : L('Pornește pauza ca să te ajute', 'Turn on the break so it can help you')) : L('⚠ Serviciul de accesibilitate nu e pornit', '⚠ The accessibility service is off')) + '</small></div></div>';
  h += '<div class="menu-stats"><div class="stat"><b>' + st.today + L('</b><span>opriri azi</span></div><div class="stat"><b>', '</b><span>stops today</span></div><div class="stat"><b>') + unlT + L('</b><span>deblocări azi</span></div><div class="stat"><b>', '</b><span>unlocks today</span></div><div class="stat"><b>') + st.total + L('</b><span>opriri total</span></div></div>', '</b><span>stops total</span></div></div>');
  // main toggle
  h += L('<div class="sec">Protecție</div>', '<div class="sec">Protection</div>');
  h += '<button class="brow" id="bt1">' + tile(I.shield, '#3b3560') + L('<span class="bt"><b>Pauză de la scroll</b><small>Citești versete ca să deblochezi</small></span><span class="sw ', '<span class="bt"><b>Scroll break</b><small>Read verses to unlock</small></span><span class="sw ') + (S.gate.on ? 'on' : '') + '"></span></button>';
  h += '<button class="brow" id="bhard">' + tile(I.lock, '#5a2b2b') + L('<span class="bt"><b>Blocare totală</b><small>', '<span class="bt"><b>Full block</b><small>') + (hard ? L('Activă până la ', 'Active until ') + hhmm(hu) : L('Fără deblocare, pe o perioadă', 'No unlocking, for a set time')) + '</small></span><span class="chev">›</span></button>';
  h += '<div id="hardopts" class="' + (hard ? '' : 'hidden') + '">' + (hard ? L('<div class="hardbox">🔒 Blocat până la <b>', '<div class="hardbox">🔒 Blocked until <b>') + hhmm(hu) + L('</b><br><button class="btn ghost" id="hoff" style="margin:10px 0 0">Oprește blocarea (apasă de 2 ori)</button></div>', '</b><br><button class="btn ghost" id="hoff" style="margin:10px 0 0">Stop blocking (tap twice)</button></div>') :
    '<div class="grid hb">' + [[30, T('⏱ 30 min')], [60, L('⏱ 1 oră', '⏱ 1 hour')], [180, L('⏱ 3 ore', '⏱ 3 hours')], ['n', L('🌙 Până la 22:00', '🌙 Until 22:00')], ['m', L('🌅 Până la 7:00', '🌅 Until 7:00')], ['d', L('📅 Toată ziua', '📅 All day')], ['c', L('🕐 Până la ora…', '🕐 Until time…')], ['x', L('✎ Alt număr de minute', '✎ Other number of minutes')]].map(([v, t]) => '<button data-h="' + v + '">' + t + '</button>').join('') + '</div>') + '</div>';
  // apps
  h += L('<div class="sec">Aplicații verificate</div>', '<div class="sec">Watched apps</div>');
  h += GATE_GROUPS.map(([gr, name, opts]) => { const ic = APPICON[gr]; const md = groupMode(gr); return '<div class="brow"><span class="tile app" style="background:' + ic[1] + ';color:' + ic[2] + '">' + ic[0] + '</span><span class="bt"><b>' + name + '</b><small>' + MODE_DESC[md] + '</small></span></div><div class="seg wide">' + opts.map(([k, t]) => '<button data-gmode="' + gr + ':' + k + '" class="' + (md === k ? 'on' : '') + '">' + t + '</button>').join('') + '</div>'; }).join('');
  h += L('<p class="hint">💬 <b>Feed</b> = nu poți da scroll prin postări, Reels sau Explore, dar intri liber la mesaje. Pe ecranul de pauză ai și butonul „Mergi la mesaje”.</p>', '<p class="hint">💬 <b>Feed</b> = you can\'t scroll through posts, Reels or Explore, but messages stay open. The pause screen also has a “Go to messages” button.</p>');
  // rules
  const fu = (() => { try { return A && A.freeUntil ? +A.freeUntil() : 0; } catch (e) { return 0; } })(); const iosUsed = IOSG ? GB.usedMin() : -1;
  h += L('<div class="sec">Timp liber înainte de blocare</div>', '<div class="sec">Free time before blocking</div>');
  h += '<div class="brow">' + tile(I.timer, '#4a3a20') + L('<span class="bt"><b>Minute libere</b><small>', '<span class="bt"><b>Free minutes</b><small>') + (S.gate.free ? L('Primești ', 'You get ') + S.gate.free + L(' min, apoi se blochează', ' min, then it blocks') : L('Fără timp liber – se blochează imediat', 'No free time – blocks immediately')) + (fu > Date.now() ? L(' · acum mai ai până la ', ' · you now have until ') + hhmm(fu) : '') + (iosUsed >= 0 && S.gate.free ? L(' · folosit ', ' · used ') + iosUsed + T(' min') : '') + '</small></span></div><div class="seg wide">' + [0, 5, 10, 15, 30].map(m => '<button data-free="' + m + '" class="' + (S.gate.free === m ? 'on' : '') + '">' + (m ? m + T(' min') : L('Deloc', 'None')) + '</button>').join('') + customBtn('free', S.gate.free, [0, 5, 10, 15, 30], T(' min')) + '</div>';
  h += '<div class="brow">' + tile(I.shuffle, '#3a3560') + L('<span class="bt"><b>Timpul liber revine după</b><small>Cât trebuie să treacă până primești iar minutele libere</small></span></div><div class="seg wide">', '<span class="bt"><b>Free time comes back after</b><small>How long until you get free minutes again</small></span></div><div class="seg wide">') + [[30, '30 min'], [60, L('1 oră', '1 hour')], [180, L('3 ore', '3 hours')], [1440, L('O dată/zi', 'Once a day')]].map(([m, t]) => '<button data-fr="' + m + '" class="' + (S.gate.freeReset === m ? 'on' : '') + '">' + t + '</button>').join('') + customBtn('fr', S.gate.freeReset, [30, 60, 180, 1440], T(' min')) + '</div>';
  h += L('<div class="sec">Reguli de deblocare</div>', '<div class="sec">Unlock rules</div>');
  h += '<div class="brow">' + tile(I.book, '#2f4a3a') + L('<span class="bt"><b>Versete de citit</b><small>Minim 3 secunde pe fiecare</small></span><div class="stepper"><button id="gm">−</button><b>', '<span class="bt"><b>Verses to read</b><small>At least 3 seconds each</small></span><div class="stepper"><button id="gm">−</button><b>') + S.gate.n + '</b><button id="gp">+</button></div></div>';
  h += '<div class="brow">' + tile(I.unlock, '#2b4560') + L('<span class="bt"><b>Deblocare pentru</b><small>După ce ai citit</small></span></div><div class="seg wide">', '<span class="bt"><b>Unlock for</b><small>After you\'ve read</small></span></div><div class="seg wide">') + [5, 10, 15, 30, 60].map(m => '<button data-gmin="' + m + '" class="' + (S.gate.min === m ? 'on' : '') + '">' + m + T(' min</button>')).join('') + customBtn('gmin', S.gate.min, [5, 10, 15, 30, 60], T(' min')) + '</div>';
  // service
  if (IOSG) {
    h += L('<div class="sec">Pe iPhone</div>', '<div class="sec">On iPhone</div>');
    h += '<div class="brow">' + tile(I.timer, '#4a3a20') + L('<span class="bt"><b>Folosit din timpul liber</b><small>', '<span class="bt"><b>Free time used</b><small>') + iosUsed + L(' min din ', ' min of ') + (S.gate.free || 0) + L(' min · se socotește doar cât e aplicația deschisă', ' min · only counted while the app is open') + '</small></span></div>';
    h += '<button class="brow" id="gshort">' + tile(I.alert, '#3b3560') + L('<span class="bt"><b>Configurează Scurtăturile</b><small>Pași o singură dată pentru fiecare aplicație</small></span><span class="chev">›</span></button>', '<span class="bt"><b>Set up Shortcuts</b><small>One-time steps for each app</small></span><span class="chev">›</span></button>');
    h += L('<p class="hint">Pe iPhone se blochează toată aplicația. Verificarea se face când o deschizi.</p>', '<p class="hint">On iPhone the whole app is blocked. The check happens when you open it.</p>');
  } else {
  h += L('<div class="sec">Permisiuni</div>', '<div class="sec">Permissions</div>');
  h += '<button class="brow" id="ga11y">' + tile(I.access, svc ? '#2f4a3a' : '#5a3a20') + L('<span class="bt"><b>Serviciu de accesibilitate</b><small>', '<span class="bt"><b>Accessibility service</b><small>') + (svc ? L('✓ Pornit', '✓ On') : L('Oprit – atinge ca să-l pornești', 'Off – tap to turn it on')) + '</small></span><span class="chev">›</span></button>';
  h += '<button class="brow" id="ginfo">' + tile(I.alert, '#4a4458') + L('<span class="bt"><b>Setări restricționate</b><small>Info aplicație → ⋮ → Permite setările restricționate</small></span><span class="chev">›</span></button>', '<span class="bt"><b>Restricted settings</b><small>App info → ⋮ → Allow restricted settings</small></span><span class="chev">›</span></button>');
  h += '<button class="brow" id="bpriv">' + tile(I.shield, '#2f4a3a') + L('<span class="bt"><b>Ce vede blocarea și ce nu</b><small>Confidențialitate și pași de instalare sigură</small></span><span class="chev">›</span></button>', '<span class="bt"><b>What blocking sees and what it doesn\'t</b><small>Privacy and safe install steps</small></span><span class="chev">›</span></button>');
  }
  if (!IOSG) h += L('<p class="hint">„Doar Shorts / doar Reels” depinde de versiunea YouTube/Instagram. Dacă nu prinde, alege Instagram – toată aplicația.</p>', '<p class="hint">“Shorts only / Reels only” depends on the YouTube/Instagram version. If it misses, choose Instagram – whole app.</p>');
  openSheet(L('Blocare', 'Blocking'), h, body => {
    const re = () => { const y = body.scrollTop; sheetStack.pop(); openBlock(); $('#sheetBody').scrollTop = y; };
    body.querySelector('#bt1').onclick = () => { S.gate.on = !S.gate.on; persist(); syncGate(); updateBlockBtn(); haptic(); toast(S.gate.on ? L('Pauza de la scroll e activă', 'Scroll break is on') : L('Pauza de la scroll e oprită', 'Scroll break is off')); re(); if (S.gate.on && A && A.gateServiceOn && !A.gateServiceOn()) requestA11y(); };
    body.querySelector('#bhard').onclick = () => body.querySelector('#hardopts').classList.toggle('hidden');
    body.querySelectorAll('[data-h]').forEach(x => x.onclick = () => {
      const v = x.dataset.h; let t;
      const apply = t => { setHard(t); syncGate(); haptic(); toast(L('Blocat până la ', 'Blocked until ') + hhmm(t)); sheetStack.pop(); openBlock(); };
      if (v === 'c') { openTimePick(apply); return; }
      if (v === 'x') { openNumber(L('Blocare totală', 'Full block'), L('minute', 'minutes'), 90, 5, 720, m => apply(Date.now() + m * 60000)); return; }
      if (v === 'd') { const d = new Date(); d.setHours(23, 59, 0, 0); t = d.getTime(); }
      else if (v === 'm' || v === 'n') { const d = new Date(); const H = v === 'm' ? 7 : 22; if (d.getHours() >= H) d.setDate(d.getDate() + 1); d.setHours(H, 0, 0, 0); t = d.getTime(); }
      else t = Date.now() + (+v) * 60000;
      setHard(t); syncGate(); haptic(); toast(L('Blocat până la ', 'Blocked until ') + hhmm(t)); re();
    });
    const off = body.querySelector('#hoff'); off && (off.onclick = () => { if (!confirmTwice('hoff')) return; setHard(0); toast(L('Blocarea totală e oprită', 'Full block is off')); re(); });
    body.querySelectorAll('[data-cust]').forEach(x => x.onclick = () => {
      const k = x.dataset.cust; const back = () => { sheetStack.pop(); openBlock(); };
      if (k === 'free') openNumber(L('Minute libere', 'Free minutes'), L('minute libere înainte de blocare', 'free minutes before blocking'), S.gate.free || 5, 1, 120, v => { S.gate.free = v; persist(); syncGate(); back(); });
      if (k === 'fr') openNumber(L('Timpul liber revine după', 'Free time comes back after'), L('minute', 'minutes'), S.gate.freeReset, 5, 1440, v => { S.gate.freeReset = v; persist(); syncGate(); back(); });
      if (k === 'gmin') openNumber(L('Deblocare pentru', 'Unlock for'), L('minute după ce ai citit', 'minutes after reading'), S.gate.min, 1, 240, v => { S.gate.min = v; persist(); syncGate(); back(); });
    });
    body.querySelectorAll('[data-free]').forEach(x => x.onclick = () => { S.gate.free = +x.dataset.free; persist(); syncGate(); haptic(); re(); });
    body.querySelectorAll('[data-fr]').forEach(x => x.onclick = () => { S.gate.freeReset = +x.dataset.fr; persist(); syncGate(); haptic(); re(); });
    body.querySelectorAll('[data-gmode]').forEach(x => x.onclick = () => { const [gr, k] = x.dataset.gmode.split(':'); setGroupMode(gr, k); haptic(); re(); });
    body.querySelector('#gm').onclick = () => { S.gate.n = Math.max(1, S.gate.n - 1); persist(); syncGate(); re(); };
    body.querySelector('#gp').onclick = () => { S.gate.n = Math.min(50, S.gate.n + 1); persist(); syncGate(); re(); };
    body.querySelectorAll('[data-gmin]').forEach(x => x.onclick = () => { S.gate.min = +x.dataset.gmin; persist(); syncGate(); re(); });
    const qa = s => body.querySelector(s); qa('#ga11y') && (qa('#ga11y').onclick = () => requestA11y());
    qa('#ginfo') && (qa('#ginfo').onclick = () => A && A.openAppInfo());
    qa('#bpriv') && (qa('#bpriv').onclick = () => openPrivacy());
    qa('#gshort') && (qa('#gshort').onclick = () => openShortcutsGuide());
  }, sheetOpen());
}
function openShortcutsGuide() {
  const apps = GATE_GROUPS.filter(g => groupMode(g[0])).map(g => g[1]); const ex = apps[0] || 'Instagram';
  const st = (n, t, x) => '<div class="sg-step"><b>' + n + '</b><div><div>' + t + '</div>' + (x ? '<small class="muted">' + x + '</small>' : '') + '</div></div>';
  const h = L('<p class="hint" style="margin-top:0">iPhone-ul nu lasă o aplicație să blocheze alta. De aceea folosim aplicația <b>Scurtături</b> (Shortcuts), care e deja pe telefon. Faci asta o singură dată pentru fiecare aplicație blocată', '<p class="hint" style="margin-top:0">iPhone doesn\'t let one app block another, so we use the built-in <b>Shortcuts</b> app. You do this once for each blocked app') + (apps.length ? ': <b>' + apps.join(', ') + '</b>' : '') + '.</p>' +
    L('<div class="sec">1 · Când se deschide</div>', '<div class="sec">1 · When it opens</div>') +
    st(1, L('Deschide <b>Scurtături</b> → jos <b>Automatizare</b> → <b>+</b> (Automatizare nouă)', 'Open <b>Shortcuts</b> → <b>Automation</b> → <b>+</b>')) +
    st(2, L('Alege <b>Aplicație</b> → Aplicație: <b>', 'Choose <b>App</b> → App: <b>') + ex + L('</b> → bifează doar <b>Este deschisă</b> → <b>Rulează imediat</b> → Următorul', '</b> → tick only <b>Is Opened</b> → <b>Run Immediately</b> → Next')) +
    st(3, L('<b>Automatizare nouă goală</b> → Adaugă acțiunea <b>Scroll Biblia → Aplicație deschisă</b> și alege <b>', '<b>New Blank Automation</b> → add <b>Scroll Biblia → App opened</b> and pick <b>') + ex + '</b>', L('Dacă nu apare Scroll Biblia în listă, deschide o dată aplicația și încearcă din nou.', 'If Scroll Biblia isn\'t listed, open the app once and try again.')) +
    st(4, L('Adaugă <b>Dacă</b> (If): <b>Rezultat</b> · <b>este</b> · <b>Adevărat</b>', 'Add <b>If</b>: <b>Result</b> · <b>is</b> · <b>True</b>')) +
    st(5, L('În interiorul lui Dacă adaugă <b>Deschide aplicația → Scroll Biblia</b> → Gata', 'Inside If add <b>Open App → Scroll Biblia</b> → Done')) +
    L('<div class="sec">2 · Când se închide</div>', '<div class="sec">2 · When it closes</div>') +
    st(6, L('Încă o automatizare: <b>Aplicație → ', 'Another automation: <b>App → ') + ex + L('</b> → doar <b>Este închisă</b> → <b>Rulează imediat</b>', '</b> → only <b>Is Closed</b> → <b>Run Immediately</b>')) +
    st(7, L('Acțiunea <b>Scroll Biblia → Aplicație închisă</b> → <b>', 'Action <b>Scroll Biblia → App closed</b> → <b>') + ex + L('</b> → Gata', '</b> → Done'), L('Așa se socotesc doar minutele cât aplicația e deschisă.', 'This way only the minutes while the app is open are counted.')) +
    L('<p class="hint">Repetă pașii pentru fiecare aplicație. Când minutele libere se termină, la următoarea deschidere ajungi aici, citești versetele și apeși „Deschide”.</p>', '<p class="hint">Repeat for each app. When the free minutes run out, the next time you open it you land here, read the verses and tap “Open”.</p>');
  openSheet(L('Scurtături pentru blocare', 'Shortcuts for blocking'), h, null, true);
}


/* ---------- privacy & safety ---------- */
const PRIVACY_DATE = '18 noiembrie 2026';
const PRIVACY_TEXT = `Politica de confidențialitate – Scroll Biblia
Ultima actualizare: ${PRIVACY_DATE}

1. Pe scurt
Scroll Biblia nu colectează, nu trimite și nu vinde date personale. Nu are cont de utilizator, reclame, analiză (analytics) sau urmărire. Tot ce faci în aplicație rămâne pe telefonul tău.

2. Ce se salvează pe telefon (doar local)
• versetele apreciate și salvate;
• progresul de citire, planurile de citire și statisticile zilnice;
• setările (limbă, mărime text, voce, reguli de blocare).
Aceste date nu părăsesc dispozitivul și pot fi șterse oricând din aplicație: Confidențialitate și siguranță → Șterge toate datele.

3. Internet
Aplicația funcționează fără internet. Internetul este folosit doar când pornești naratorul audio, pentru a încărca înregistrarea capitolului. Nu se trimit date despre tine.

4. Serviciul de accesibilitate (opțional)
Este folosit numai dacă pornești „Blocare aplicații de scrolling”. Serviciul:
• vede ce aplicație este deschisă și, doar în aplicațiile alese de tine (TikTok, Instagram, YouTube, Facebook), elementele de pe ecran necesare pentru a recunoaște Reels, Shorts, feed-ul sau zona de mesaje;
• afișează ecranul de pauză și, doar când apeși tu, poate apăsa „Înapoi” sau iconița de mesaje;
• nu citește conținutul mesajelor, nu salvează ce vezi pe ecran și nu trimite nimic nicăieri.
Poți opri serviciul oricând din Setări → Accesibilitate.

5. Sunet
Când apare ecranul de pauză, aplicația oprește temporar sunetul media și îl repornește când închizi pauza.

6. Widget-uri
Widget-urile afișează versetul zilei și progresul tău, folosind doar datele salvate local.

7. Copii
Aplicația nu colectează date de la nimeni, inclusiv de la copii.

8. Surse
Textul KJV, dicționarul Strong (Hebrew/Greek) și trimiterile OpenBible.info sunt folosite cu mențiunea sursei. Textul românesc: Dumitru Cornilescu.

9. Contact
Dezvoltator: Mircea Olar.`;

const PRIVACY_EN = `Privacy Policy – Scroll Biblia
Last updated: November 18, 2026

1. In short
Scroll Biblia does not collect, send or sell personal data. There is no user account, no ads, no analytics and no tracking. Everything you do in the app stays on your phone.

2. What is stored on the phone (locally only)
• liked and saved verses;
• reading progress, reading plans and daily stats;
• settings (language, text size, voice, blocking rules).
This data never leaves the device and can be deleted anytime in the app: Privacy & safety → Delete all data.

3. Internet
The app works offline. The internet is only used when you start the audio narrator, to load the chapter recording. No data about you is sent.

4. Accessibility service (optional)
It is used only if you turn on “Block scrolling apps”. The service:
• sees which app is open and, only in the apps you choose (TikTok, Instagram, YouTube, Facebook), the on-screen elements needed to recognise Reels, Shorts, the feed or the messages area;
• shows the pause screen and, only when you tap, can press “Back” or the messages icon;
• does not read message content, does not save what is on screen and sends nothing anywhere.
You can turn the service off anytime in Settings → Accessibility.

5. Sound
When the pause screen appears, the app briefly mutes media sound and restores it when you close the pause.

6. Widgets
Widgets show the verse of the day and your progress, using only locally stored data.

7. Children
The app collects no data from anyone, including children.

8. Sources
The KJV text, Strong's Hebrew/Greek dictionary and OpenBible.info cross-references are used with attribution. Romanian text: Dumitru Cornilescu.

9. Contact
Developer: Mircea Olar.`;
function appInfo() { try { return A && A.appInfo ? JSON.parse(A.appInfo()) : {}; } catch (e) { return {}; } }
function requestA11y() {
  if (S.a11yConsent) { A && A.openA11y && A.openA11y(); return; }
  const h = '<div class="discl"><div class="dic">' + I.shield + L('</div><p class="wdef"><b>Scroll Biblia folosește serviciul de accesibilitate</b> doar ca să te ajute să nu mai dai scroll fără sens.</p>', '</div><p class="wdef"><b>Scroll Biblia uses the accessibility service</b> only to help you stop mindless scrolling.</p>') +
    L('<ul class="plist"><li>✓ Vede doar <b>ce aplicație e deschisă</b> și, în TikTok / Instagram / YouTube / Facebook, dacă ești pe Reels, Shorts, feed sau mesaje.</li><li>✓ Afișează <b>ecranul de pauză</b> și apasă „Înapoi” sau „Mesaje” <b>doar când alegi tu</b>.</li><li>✗ <b>Nu citește</b> mesajele, nu salvează ce e pe ecran și <b>nu trimite nimic</b> pe internet.</li><li>↺ Îl poți opri oricând din Setări → Accesibilitate.</li></ul></div>', '<ul class="plist"><li>✓ Sees only <b>which app is open</b> and, in TikTok / Instagram / YouTube / Facebook, whether you\'re on Reels, Shorts, feed or messages.</li><li>✓ Shows <b>the pause screen</b> and taps “Back” or “Messages” <b>only when you choose</b>.</li><li>✗ <b>Doesn\'t read</b> messages, doesn\'t save what\'s on screen and <b>sends nothing</b> over the internet.</li><li>↺ You can turn it off anytime in Settings → Accessibility.</li></ul></div>') +
    L('<button class="btn" id="agree" style="width:100%;justify-content:center">Sunt de acord – deschide Accesibilitate</button><button class="btn ghost" id="nagree" style="width:100%;justify-content:center">Nu acum</button>', '<button class="btn" id="agree" style="width:100%;justify-content:center">I agree – open Accessibility</button><button class="btn ghost" id="nagree" style="width:100%;justify-content:center">Not now</button>');
  openSheet(L('Înainte să pornești blocarea', 'Before you turn on blocking'), h, body => {
    body.querySelector('#agree').onclick = () => { S.a11yConsent = Date.now(); persist(); closeSheet(); A && A.openA11y && A.openA11y(); toast(L('Caută „Scroll Biblia – pauză de la scroll” → Pornit', 'Find “Scroll Biblia – pauză de la scroll” → On')); };
    body.querySelector('#nagree').onclick = () => sheetBack();
  }, sheetOpen());
}

function openInstall() {
  const en = UI_EN;
  const h = '<div class="bhead on"><div class="bh-ic">' + I.book + '</div><div><b>' + (en ? 'Install on iPhone' : 'Instalează pe iPhone') + '</b><small>' + (en ? 'It opens full-screen like an app and works offline.' : 'Se deschide pe tot ecranul, ca o aplicație, și merge și fără internet.') + '</small></div></div><ol class="steps2">' +
    (en ? '<li>Open this page in <b>Safari</b>.</li><li>Tap the <b>Share</b> button (square with an arrow ↑) at the bottom.</li><li>Scroll and tap <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>. Open <b>Scroll Biblia</b> from the home screen.</li>'
        : '<li>Deschide pagina în <b>Safari</b>.</li><li>Apasă butonul <b>Partajează</b> (pătratul cu săgeată ↑) de jos.</li><li>Derulează și apasă <b>Adaugă pe ecranul principal</b>.</li><li>Apasă <b>Adaugă</b>. Deschide <b>Scroll Biblia</b> de pe ecranul principal.</li>') + '</ol>' +
    '<p class="hint">' + (en ? 'Your saved verses and progress stay in this browser on this phone. Blocking apps and widgets are only in the Android version.' : 'Versetele salvate și progresul rămân în acest browser, pe telefon. Blocarea aplicațiilor și widget-urile există doar în versiunea de Android.') + '</p>';
  openSheet(en ? 'Install on iPhone' : 'Instalează pe iPhone', h, null, sheetOpen());
}
function openPrivacy() {
  const ai = appInfo(); const svc = A && A.gateServiceOn ? A.gateServiceOn() : false;
  const fromStore = /vending|samsung/.test(ai.inst || '');
  const row = (ic, bg, t, d) => '<div class="brow">' + tile(ic, bg) + '<span class="bt"><b>' + t + '</b><small>' + d + '</small></span></div>';
  let h = '<div class="bhead on"><div class="bh-ic">' + I.shield + L('</div><div><b>Datele tale rămân pe telefon</b><small>Fără cont, fără reclame, fără urmărire. Nimic nu e trimis nicăieri.</small></div></div>', '</div><div><b>Your data stays on your phone</b><small>No account, no ads, no tracking. Nothing is sent anywhere.</small></div></div>');
  h += L('<div class="sec">Ce folosește aplicația și de ce</div>', '<div class="sec">What the app uses and why</div>');
  h += row(I.book, '#2f4a3a', L('Date salvate local', 'Data stored locally'), L('Versete salvate, progres, planuri, setări – doar pe acest telefon', 'Saved verses, progress, plans, settings – only on this phone'));
  h += row(I.headphones, '#2b4560', L('Internet – doar pentru narator', 'Internet – only for the narrator'), L('Restul aplicației merge offline', 'The rest of the app works offline'));
  if (!NOGATE && !IOSG) h += row(I.access, svc ? '#2f4a3a' : '#4a4458', L('Accesibilitate – opțional', 'Accessibility – optional') + (svc ? L(' · pornit', ' · on') : L(' · oprit', ' · off')), L('Doar pentru blocarea Reels/Shorts/feed. Nu citește mesaje, nu trimite nimic.', 'Only for blocking Reels/Shorts/feed. Doesn\'t read messages, sends nothing.'));
  if (!NOGATE && !IOSG) h += row(I.speaker, '#3a3560', L('Sunet', 'Sound'), L('Oprește temporar sunetul când apare ecranul de pauză', 'Mutes sound briefly while the pause screen shows'));
  if (!NOGATE && !IOSG) {
  h += L('<div class="sec">Pași de instalare sigură</div><ol class="steps2">', '<div class="sec">Safe install steps</div><ol class="steps2">') +
    L('<li><b>„Instalare din surse necunoscute”</b> – Android întreabă dacă aplicația din care deschizi fișierul (ex. Fișierele mele) poate instala. Apasă <i>Setări → Permite</i>. După instalare poți retrage permisiunea.</li>', '<li><b>“Install unknown apps”</b> – Android asks whether the app you open the file from (e.g. My Files) may install. Tap <i>Settings → Allow</i>. After installing you can revoke the permission.</li>') +
    L('<li><b>Play Protect: „Aplicație nescanată”</b> – apare la orice aplicație din afara magazinului. Alege <i>Trimite pentru scanare</i> (ajută ca alerta să nu mai apară) sau <i>Mai multe detalii → Instalează oricum</i>.</li>', '<li><b>Play Protect: “Unscanned app”</b> – shows for any app from outside the store. Choose <i>Send for scanning</i> (helps the alert stop appearing) or <i>More details → Install anyway</i>.</li>') +
    L('<li><b>„Setare restricționată” la Accesibilitate</b> – Setări → Aplicații → Scroll Biblia → ⋮ → <i>Permite setările restricționate</i>.</li>', '<li><b>“Restricted setting” for Accessibility</b> – Settings → Apps → Scroll Biblia → ⋮ → <i>Allow restricted settings</i>.</li>') +
    L('<li><b>Samsung Auto Blocker</b> – dacă blochează instalarea: Setări → Securitate și confidențialitate → Auto Blocker → oprește temporar.</li>', '<li><b>Samsung Auto Blocker</b> – if it blocks the install: Settings → Security and privacy → Auto Blocker → turn off temporarily.</li>') +
    L('<li><b>Actualizări</b> – instalează versiunea nouă peste cea veche. Amprenta de mai jos rămâne aceeași, deci datele tale se păstrează.</li></ol>', '<li><b>Updates</b> – install the new version over the old one. The fingerprint below stays the same, so your data is kept.</li></ol>');
  h += L('<div class="sec">Verifică originalul</div><div class="fp"><small>Versiunea ', '<div class="sec">Verify the original</div><div class="fp"><small>Version ') + esc(ai.v || '?') + ' · Android ' + (ai.sdk || '?') + L(' · instalată ', ' · installed ') + (fromStore ? L('din magazin', 'from a store') : L('din fișier APK', 'from an APK file')) + L('</small><b>Amprentă SHA-256</b><code>', '</small><b>SHA-256 fingerprint</b><code>') + esc(ai.sha || L('indisponibilă în browser', 'not available in browser')) + L('</code><small>Instalează doar fișiere cu această amprentă. Dacă e alta, nu e aplicația ta.</small></div>', '</code><small>Only install files with this fingerprint. If it\'s different, it isn\'t your app.</small></div>');
  }
  h += L('<div class="sec">Politica de confidențialitate</div><pre class="policy">', '<div class="sec">Privacy policy</div><pre class="policy">') + esc(UI_EN ? PRIVACY_EN : PRIVACY_TEXT) + L('</pre><button class="btn" id="cpy">Copiază politica</button>', '</pre><button class="btn" id="cpy">Copy the policy</button>');
  h += L('<div class="sec">Datele mele</div><button class="btn ghost" id="wipe" style="color:#ff8a8a">Șterge toate datele (apasă de 2 ori)</button><p class="hint">Șterge versetele salvate, progresul, statisticile, planurile și setările de blocare. Textele Bibliei rămân.</p>', '<div class="sec">My data</div><button class="btn ghost" id="wipe" style="color:#ff8a8a">Delete all data (tap twice)</button><p class="hint">Deletes saved verses, progress, stats, plans and blocking settings. The Bible texts stay.</p>');
  openSheet(L('Confidențialitate și siguranță', 'Privacy & safety'), h, body => {
    body.querySelector('#cpy').onclick = () => { if (A && A.copyText) A.copyText(UI_EN ? PRIVACY_EN : PRIVACY_TEXT); else try { clipCopy(UI_EN ? PRIVACY_EN : PRIVACY_TEXT); } catch (e) {} toast(L('Politica a fost copiată', 'Policy copied')); };
    body.querySelector('#wipe').onclick = () => { if (!confirmTwice('wipe')) return; try { localStorage.removeItem(KEY); } catch (e) {} try { A && A.wipeNative && A.wipeNative(); } catch (e) {} toast(L('Toate datele au fost șterse', 'All data deleted')); setTimeout(() => location.reload(), 600); };
  }, sheetOpen());
}

/* menu & settings */
function openLibMenu() {
  const nS = Object.keys(S.saved).length, nL = Object.keys(S.liked).length;
  const h = '<button class="mitem" data-m="plans">' + I.cal + L('Planuri de citire<small>', 'Reading plans<small>') + (S.plan ? L('1 activ', '1 active') : '') + '</small></button>' +
    '<button class="mitem" data-m="topics">' + I.tags + L('Versete pe teme<small>', 'Verses by topic<small>') + ((TOPICS.find(t => t[0] === S.topic) || [0, '', L('toate', 'all')])[2]) + '</small></button>' +
    '<button class="mitem" data-m="saved">' + I.save + L('Versete salvate și apreciate', 'Saved & liked verses') + '<small>' + nS + ' · ♥ ' + nL + '</small></button>' +
    '<button class="mitem" data-m="nave">' + I.tags + L('Biblia pe teme', 'Topical Bible') + '<small>Nave</small></button>' +
    '<button class="mitem" data-m="gnames">' + I.book + L('Numele lui Dumnezeu', 'Names of God') + '</button>' +
    '<button class="mitem" data-m="harm">⇄ ' + L('Armonia Evangheliilor', 'Harmony of the Gospels') + '<small>Robertson</small></button>' +
    '<button class="mitem" data-m="votd">' + I.shuffle + L('Versetul zilei</button>', 'Verse of the day</button>') +
    '<button class="mitem" data-m="dict">' + I.book + L('Dicționar biblic', 'Bible dictionary') + '<small>Easton · Hitchcock</small></button>';
  openSheet(L('Citire și studiu', 'Reading & study'), h, body => body.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const m = b.dataset.m;
    if (m === 'plans') { closeSheet(); openPlans(); } else if (m === 'topics') openTopics(); else if (m === 'saved') openSaved('saved'); else if (m === 'nave') openNaveSearch(); else if (m === 'gnames') openGodNames(); else if (m === 'harm') openHarmony(); else if (m === 'votd') { closeSheet(); showVotd(); } else if (m === 'dict') openDictSearch(); }), true);
}
function openMenu() {
  const nS = Object.keys(S.saved).length, nL = Object.keys(S.liked).length;
  const h = '<div class="menu-stats"><div class="stat"><b>' + streak() + L('</b><span>zile la rând</span></div><div class="stat"><b>', '</b><span>day streak</span></div><div class="stat"><b>') + (S.days[today()] || 0) + L('</b><span>versete azi</span></div><div class="stat"><b>', '</b><span>verses today</span></div><div class="stat"><b>') + (S.total || 0) + L('</b><span>versete total</span></div></div>', '</b><span>verses total</span></div></div>') +
    '<button class="mitem" data-m="study">' + I.pen + L('Mod studiu · notițe', 'Study mode · notes') + '<small>' + ((S.notes || []).length || '') + '</small></button>' +
    '<button class="mitem" data-m="chron">' + I.chron + L('Cronologie biblică', 'Biblical chronology') + '<small>' + L('de la Geneza la Apocalipsa', 'Genesis to Revelation') + '</small></button>' +
    '<button class="mitem" data-m="map">' + I.map + L('Hartă biblică', 'Bible map') + '<small>' + L('locuri, oameni, călătorii', 'places, people, journeys') + '</small></button>' +
    '<button class="mitem" data-m="armor">' + ARM_IC + L('Armura lui Dumnezeu', 'The armor of God') + '<small>' + (armDone() ? L('✓ luată azi', '✓ put on today') : L('neluată azi', 'not yet today')) + ' · 🔥 ' + armStreak() + '</small></button>' +
    '<button class="mitem" data-m="saved">' + I.save + L('Salvate și apreciate', 'Saved and liked') + '<small>' + Object.keys(S.saved).length + ' · ♥ ' + Object.keys(S.liked).length + '</small></button>' +
    '<button class="mitem" data-m="lib">' + I.book + L('Citire și studiu', 'Reading & study') + '<small>' + L('planuri, dicționar, teme ›', 'plans, dictionary, topics ›') + '</small></button>' +
    '<button class="mitem" data-m="stats">' + I.chart + L('Statistici și progres</button>', 'Stats & progress</button>') +
    (NOGATE ? '' : '<button class="mitem" data-m="block">' + I.shield + L('Blocare aplicații de scrolling<small>', 'Block scrolling apps<small>') + (hardUntil() > Date.now() ? L('🔒 până ', '🔒 until ') + hhmm(hardUntil()) : S.gate.on ? L('activă', 'on') : L('oprită', 'off')) + '</small></button>') +
    (WEB && !STANDALONE ? '<button class="mitem" data-m="inst">' + I.book + L('Instalează pe iPhone', 'Install on iPhone') + '</button>' : '') +
    '<button class="mitem" data-m="guide">' + I.book + L('Ghid complet', 'Full guide') + '<small>' + L('tururi ghidate și lista funcțiilor', 'guided tours and the feature list') + '</small></button>' +
    '<button class="mitem" data-m="set">' + I.gear + L('Setări</button>', 'Settings</button>') +
    '<button class="mitem" data-m="priv">' + I.shield + L('Confidențialitate și siguranță</button>', 'Privacy & safety</button>');
  openSheet('Scroll Biblia', h, body => (body.querySelector('.menu-stats').onclick = () => openStats(), body).querySelectorAll('[data-m]').forEach(b => b.onclick = () => {
    const m = b.dataset.m;
    if (m === 'guide') { openTourMenu(); return; }
    if (m === 'study') { closeSheet(); openStudy(); return; }
    if (m === 'chron') { closeSheet(); openChron(); return; }
    if (m === 'map') { closeSheet(); openAtlas(); return; }
    if (m === 'armor') { openArmor(true); return; }
    if (m === 'tree') { openTree(); return; }
    if (m === 'lib') { openLibMenu(); return; }
    if (m === 'saved') { openSaved(); return; }
    if (m === 'sleep') { openSleep(true); return; }
    if (m === 'dict') { openDictSearch(); return; } if (m === 'nave') { openNaveSearch(); return; } if (m === 'gnames') { openGodNames(); return; }
    if (m === 'books') { openBooks(); } else if (m === 'search') openSearch(); else if (m === 'saved') openSaved('saved'); else if (m === 'liked') openSaved('liked');
    else if (m === 'votd') { closeSheet(); showVotd(); } else if (m === 'set') openSettings(); else if (m === 'stats') openStats(); else if (m === 'priv') openPrivacy(); else if (m === 'inst') openInstall(); else if (m === 'topics') openTopics(); else if (m === 'plans') { closeSheet(); openPlans(); } else if (m === 'block') openBlock();
  }));
}
let confirmK = '', confirmT = 0;
function confirmTwice(k) { const n = Date.now(); if (confirmK === k && n - confirmT < 3000) { confirmK = ''; return true; } confirmK = k; confirmT = n; toast(L('Apasă încă o dată pentru confirmare', 'Tap once more to confirm')); return false; }
/* ---------- progress sync (Google Drive appDataFolder) + backup file ----------
   Three-way merge against the last synced copy, so deletions on one device are kept on the other. */
const SYNC_FILE = 'scroll-biblia.json', SYNC_BASE = KEY + '.syncBase', GCID_DEF = '';
const SYNC = { tok: null, exp: 0, tc: null, busy: false, t: 0 };
const gcid = () => S.gcid || GCID_DEF;
function syncPayload() { return { v: 1, at: Date.now(), bits: S.bits, days: S.days, total: S.total, liked: S.liked, saved: S.saved, cols: S.cols || [], notes: S.notes || [], plans: S.plans || {}, plan: S.plan || null, readPos: S.readPos, lastCol: S.lastCol || null, recent: S.recent || [] }; }
const sj = x => JSON.stringify(x === undefined ? null : x);
function m3map(l, r, b) { l = l || {}; r = r || {}; b = b || {}; const o = {};
  new Set([...Object.keys(l), ...Object.keys(r)]).forEach(k => { const inL = k in l, inR = k in r, inB = k in b;
    if (inB && !inL) { if (inR && sj(r[k]) !== sj(b[k])) o[k] = r[k]; return; } if (inB && !inR) { if (inL && sj(l[k]) !== sj(b[k])) o[k] = l[k]; return; }
    o[k] = inL && (!inR || sj(l[k]) !== sj(b[k])) ? l[k] : r[k]; }); return o; }
function m3arr(l, r, b, mergeItem) { const ix = a => Object.fromEntries((a || []).filter(x => x && x.id).map(x => [x.id, x]));
  const L0 = ix(l), R0 = ix(r), B0 = ix(b), M = m3map(L0, R0, B0);
  if (mergeItem) Object.keys(M).forEach(k => { if (L0[k] && R0[k]) M[k] = mergeItem(L0[k], R0[k], B0[k]); });
  const order = [...(l || []), ...(r || [])].map(x => x && x.id).filter((k, i, a) => k && M[k] && a.indexOf(k) === i); return order.map(k => M[k]); }
function orB64(a, b) { if (!a) return b; if (!b) return a; try { const x = atob(a), y = atob(b); let o = ''; for (let i = 0; i < Math.max(x.length, y.length); i++) o += String.fromCharCode((x.charCodeAt(i) || 0) | (y.charCodeAt(i) || 0)); return btoa(o); } catch (e) { return a; } }
const addMap = (l, r) => Object.assign({}, r || {}, l || {});
function addArr(l, r, pick) { const M = {}; (r || []).forEach(x => x && x.id && (M[x.id] = x)); (l || []).forEach(x => { if (!x || !x.id) return; M[x.id] = M[x.id] ? pick(x, M[x.id]) : x; });
  const order = [...(l || []), ...(r || [])].map(x => x && x.id).filter((k, i, a) => k && a.indexOf(k) === i); return order.map(k => M[k]); }
function syncMerge(L, R, B) {
  B = B || {}; const days = Object.assign({}, R.days); Object.keys(L.days || {}).forEach(k => days[k] = Math.max(days[k] || 0, L.days[k]));
  const plans = Object.assign({}, R.plans); Object.keys(L.plans || {}).forEach(id => { const a = L.plans[id], c = plans[id]; if (!c) { plans[id] = a; return; }
    plans[id] = Object.assign({}, c, a, { start: a.start < c.start ? a.start : c.start, done: Object.assign({}, c.done, a.done), pos: Math.max(a.pos || 0, c.pos || 0), rb: orB64(a.rb, c.rb) }); });
  const sc = k => sj(L[k]) !== sj(B[k]) ? L[k] : R[k]; /* active plan / last position: the most recently changed device wins */
  return { bits: orB64(L.bits, R.bits), days, total: Math.max(L.total || 0, R.total || 0), liked: addMap(L.liked, R.liked), saved: addMap(L.saved, R.saved),
    cols: addArr(L.cols, R.cols, (a, c) => Object.assign({}, c, a, { items: addMap(a.items, c.items) })),
    notes: addArr(L.notes, R.notes, (a, c) => (a.u || 0) >= (c.u || 0) ? a : c), plans, plan: sc('plan'), readPos: sc('readPos'), lastCol: sc('lastCol'), recent: [...new Set([...(R.recent || []), ...(L.recent || [])])].slice(-600) };
}
function syncApply(M) {
  const reload = M.bits !== S.bits; Object.assign(S, M); try { saveState(); localStorage.setItem(SYNC_BASE, JSON.stringify(syncPayload())); } catch (e) {}
  for (const k in PBITS) delete PBITS[k]; return reload;
}
function gisLoad(cb) { if (window.google && google.accounts && google.accounts.oauth2) return cb(); const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = cb; s.onerror = () => toast(L('Nu mă pot conecta la Google (verifică internetul)', 'Cannot reach Google')); document.head.appendChild(s); }
function gToken(interactive, cb) {
  if (SYNC.tok && Date.now() < SYNC.exp - 60000) return cb(SYNC.tok);
  if (!gcid()) { if (interactive) openSyncSetup(); return; }
  if (!WEB) { if (interactive) toast(L('Sincronizarea Google merge din browser (linkul aplicației). În APK folosește Export / Import.', 'Google sync works in the browser version.')); return; }
  gisLoad(() => { try {
    SYNC.tc = SYNC.tc || google.accounts.oauth2.initTokenClient({ client_id: gcid(), scope: 'https://www.googleapis.com/auth/drive.appdata', callback: () => {} });
    SYNC.tc.callback = r => { if (r && r.access_token) { SYNC.tok = r.access_token; SYNC.exp = Date.now() + (r.expires_in || 3600) * 1000; S.gsync = 1; persist(); cb(SYNC.tok); } else if (interactive) toast(L('Conectarea a fost anulată', 'Sign-in cancelled')); };
    SYNC.tc.error_callback = () => { if (interactive) toast(L('Conectarea a fost anulată', 'Sign-in cancelled')); };
    SYNC.tc.requestAccessToken({ prompt: interactive && !S.gsync ? 'consent' : '' });
  } catch (e) { toast('Google: ' + e.message); } });
}
async function gFetch(url, opt) { const r = await fetch(url, Object.assign({}, opt, { headers: Object.assign({ Authorization: 'Bearer ' + SYNC.tok }, (opt || {}).headers) })); if (r.status === 401) { SYNC.tok = null; throw new Error('auth'); } if (!r.ok) throw new Error('HTTP ' + r.status); return r; }
function syncNow(interactive) {
  if (SYNC.busy) return; gToken(interactive, async () => { SYNC.busy = true; syncUi('…');
    try {
      const q = encodeURIComponent("name='" + SYNC_FILE + "'");
      const list = await (await gFetch('https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&fields=files(id,modifiedTime)&q=' + q)).json();
      const f = (list.files || [])[0]; let R = null; if (f) R = await (await gFetch('https://www.googleapis.com/drive/v3/files/' + f.id + '?alt=media')).json();
      let B = null; try { B = JSON.parse(localStorage.getItem(SYNC_BASE) || 'null'); } catch (e) {}
      const L0 = syncPayload(), M = R ? syncMerge(L0, R, B) : L0; const reload = R ? syncApply(M) : (localStorage.setItem(SYNC_BASE, JSON.stringify(L0)), false);
      const body = JSON.stringify(Object.assign(syncPayload(), { at: Date.now() }));
      if (f) await gFetch('https://www.googleapis.com/upload/drive/v3/files/' + f.id + '?uploadType=media', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body });
      else { const fd = new FormData(); fd.append('metadata', new Blob([JSON.stringify({ name: SYNC_FILE, parents: ['appDataFolder'] })], { type: 'application/json' })); fd.append('file', new Blob([body], { type: 'application/json' })); await gFetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', { method: 'POST', body: fd }); }
      S.syncAt = Date.now(); persist(); syncUi();
      if (interactive) toast('☁ ' + L('Progres sincronizat', 'Progress synced')); if (reload && R) { BITS.set(new Uint8Array([...atob(S.bits || '')].map(c => c.charCodeAt(0))).subarray(0, BITS.length)); readCount = 0; for (let i = 0; i < BITS.length; i++) { let x = BITS[i]; while (x) { readCount += x & 1; x >>= 1; } } updateStats(); refresh(); }
    } catch (e) { syncUi('!'); if (e.message === 'auth') { if (interactive) syncNow(true); } else if (interactive) toast(L('Sincronizarea a eșuat: ', 'Sync failed: ') + e.message); }
    SYNC.busy = false; });
}
function syncUi(st) { const el = document.getElementById('syncSt'); if (el) el.textContent = st === '…' ? L('se sincronizează…', 'syncing…') : st === '!' ? L('eroare – încearcă din nou', 'error – try again') : S.syncAt ? L('ultima sincronizare: ', 'last sync: ') + new Date(S.syncAt).toLocaleString(UI_EN ? 'en-GB' : 'ro-RO', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : L('nesincronizat', 'not synced'); }
function syncAuto() { if (!S.gsync || !gcid() || !WEB) return; clearTimeout(SYNC.t); SYNC.t = setTimeout(() => syncNow(false), 4000); }
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (S.gsync && SYNC.tok && WEB) syncNow(false); } else syncAuto(); });
setInterval(() => { if (S.gsync && SYNC.tok && WEB && !document.hidden) syncNow(false); }, 10 * 60000);
setTimeout(syncAuto, 2500);
window.onSaved = ok => toast(ok ? L('✓ Fișier salvat', '✓ File saved') : L('Nu s-a putut salva', 'Could not save'));
function exportProgress() {
  const blob = new Blob([JSON.stringify(Object.assign(syncPayload(), { app: 'Scroll Biblia' }))], { type: 'application/json' }); const name = 'scroll-biblia-progres-' + today() + '.json';
  try { if (A && A.saveFile) { const rd = new FileReader(); rd.onload = () => A.saveFile(name, rd.result.split(',')[1]); rd.readAsDataURL(blob); return; } } catch (e) {}
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
function importProgress() {
  const i = document.createElement('input'); i.type = 'file'; i.accept = 'application/json,.json';
  i.onchange = () => { const f = i.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { try { const R = JSON.parse(rd.result); if (!R || !('bits' in R)) throw 0;
    syncApply(syncMerge(syncPayload(), R, {})); toast(L('Progres importat și combinat ✓', 'Progress imported ✓')); setTimeout(() => location.reload(), 700); } catch (e) { toast(L('Fișierul nu e o copie Scroll Biblia', 'Not a Scroll Biblia backup')); } }; rd.readAsText(f); };
  i.click();
}
function openSyncSetup() {
  openSheet(L('Sincronizare telefon ↔ PC', 'Sync phone ↔ PC'),
    '<p class="hint">' + L('Progresul (versete citite, planuri, salvate, colecții, notițe) se păstrează într-un dosar ascuns al aplicației din <b>Google Drive-ul tău</b>. Nimeni altcineva nu-l vede. Te conectezi o dată pe fiecare dispozitiv, cu același cont.', 'Progress is kept in a hidden app folder in <b>your Google Drive</b>.') + '</p>' +
    '<div class="row"><span>☁ Google Drive<br><small class="muted" id="syncSt"></small></span><button class="btn" id="gsNow" style="margin:0">' + (S.gsync ? L('Sincronizează', 'Sync now') : L('Conectează', 'Connect')) + '</button></div>' +
    (S.gsync ? '<button class="mitem" id="gsOff">' + L('Deconectează Google Drive pe acest dispozitiv', 'Disconnect on this device') + '</button>' : '') +
    (!WEB ? '<p class="hint">' + L('În aplicația APK Google nu permite conectarea; deschide linkul aplicației în Chrome sau folosește Export / Import mai jos.', 'In the APK use Export / Import below.') + '</p>' : '') +
    '<div class="sec">' + L('Fără cont', 'Without an account') + '</div>' +
    '<button class="mitem" id="pxExp">⬇ ' + L('Exportă progresul (fișier)', 'Export progress (file)') + '</button><button class="mitem" id="pxImp">⬆ ' + L('Importă și combină progresul', 'Import & merge progress') + '</button>' +
    '<details class="hint" style="margin-top:14px"><summary>' + L('Setare tehnică: Google Client ID', 'Technical: Google Client ID') + '</summary><input class="search" id="gcidIn" placeholder="xxxx.apps.googleusercontent.com" value="' + esc(S.gcid || '') + '"><button class="btn ghost" id="gcidSave">' + L('Salvează', 'Save') + '</button></details>',
    body => { syncUi(); body.querySelector('#gsNow').onclick = () => syncNow(true);
      const off = body.querySelector('#gsOff'); if (off) off.onclick = () => { S.gsync = 0; SYNC.tok = null; persist(); try { google.accounts.oauth2.revoke && SYNC.tok && google.accounts.oauth2.revoke(SYNC.tok); } catch (e) {} closeSheet(); toast(L('Deconectat', 'Disconnected')); };
      body.querySelector('#pxExp').onclick = exportProgress; body.querySelector('#pxImp').onclick = importProgress;
      body.querySelector('#gcidSave').onclick = () => { S.gcid = body.querySelector('#gcidIn').value.trim(); SYNC.tc = null; persist(); toast('OK'); };
    }, sheetOpen());
}
/* Settings: each section folds open/closed; the first one starts open */
const SET_OPEN = { 0: 1 };
function setGroups(body) {
  const secs = [...body.querySelectorAll('.sec')]; if (secs.length < 2) return;
  secs.forEach((sec, k) => {
    const g = document.createElement('div'); g.className = 'sgrp'; let n = sec.nextSibling;
    while (n && !(n.classList && n.classList.contains('sec'))) { const nx = n.nextSibling; g.appendChild(n); n = nx; }
    sec.after(g); sec.classList.add('sfold'); sec.setAttribute('role', 'button'); sec.tabIndex = 0;
    const set = o => { g.hidden = !o; sec.classList.toggle('open', !!o); sec.setAttribute('aria-expanded', o ? 'true' : 'false'); };
    set(SET_OPEN[k]); sec.onclick = () => { SET_OPEN[k] = SET_OPEN[k] ? 0 : 1; set(SET_OPEN[k]); };
  });
}
function openSettings() {
  const seg = (k, opts) => '<div class="seg">' + opts.map(([v, t]) => '<button data-k="' + k + '" data-v="' + v + '" class="' + (S[k] === v ? 'on' : '') + '">' + t + '</button>').join('') + '</div>';
  const h = '<div class="sec">' + L('Citire', 'Reading') + '</div>' +
    '<div class="row"><span>' + L('Textul Bibliei', 'Bible text') + '</span>' + seg('lang', [['ro', UI_SW ? 'Kiswahili' : L('Română', 'Romanian')], ['en', 'English'], ['both', L('Ambele', 'Both')]]) + '</div>' +
    '<div class="row bgrow"><span>' + L('Fundal', 'Background') + '</span><div class="bgtiles" role="radiogroup" aria-label="' + L('Fundal', 'Background') + '">' + BGS.map(([k, t], i) => { const pp = PAL[(i * 5 + 3) % PAL.length]; return '<button class="bgtile' + (bgStyle() === k ? ' on' : '') + '" data-bgs="' + k + '" role="radio" aria-checked="' + (bgStyle() === k) + '"><span class="card mini" data-bg="' + k + '" style="--c1:' + pp[0] + ';--c2:' + pp[1] + ';--c3:' + pp[2] + ';--c4:' + pp[3] + '"><span class="blob a"></span><span class="blob b"></span><span class="bgx">' + bgLayers(k, pp, 900 + i) + '</span></span><small>' + t + '</small></button>'; }).join('') + '</div></div>' +
    '<div class="row"><span>' + L('Soarele și luna (Munți, Ocean)', 'Sun and moon (Mountains, Ocean)') + '</span><div class="seg" id="skym">' + [['real', L('Real', 'Real')], ['rand', L('Aleatoriu', 'Random')], ['verse', L('Cronologic', 'In order')]].map(([k, t]) => '<button data-sky="' + k + '" class="' + ((S.skyMode || 'verse') === k ? 'on' : '') + '">' + t + '</button>').join('') + '</div></div>' +
    '<div class="row"><span>' + L('Aspect', 'Appearance') + '</span><div class="seg">' + [['auto', L('Automat', 'Auto')], ['day', L('Zi', 'Day')], ['night', L('Noapte', 'Night')]].map(([v, t]) => '<button data-md="' + v + '" class="' + ((S.mode || 'auto') === v ? 'on' : '') + '">' + t + '</button>').join('') + '</div></div>' +
    '<div class="row"><span>' + L('Mărimea versetului', 'Verse size') + ' <b id="vfsV">' + Math.round((S.vfs || 1) * 100) + '%</b></span><input type="range" id="vfs" min="0.7" max="1.8" step="0.05" value="' + (S.vfs || 1) + '" aria-label="' + L('Mărimea versetului', 'Verse size') + '"></div>' +
    '<div class="row"><span>' + L('Distanța textului de margini', 'Text distance from edges') + ' <b id="vmV">' + vmLabel() + '</b></span><input type="range" id="vm" min="-46" max="40" step="2" value="' + (S.vm || 0) + '" aria-label="' + L('Distanța textului de margini', 'Text distance from edges') + '"></div>' +
    '<div class="row"><span>' + L('Umbră sub verset, pentru citire ușoară', 'Shadow under the verse, for easy reading') + '</span><button class="sw ' + (S.vsh === 0 ? '' : 'on') + '" id="vshsw" role="switch" aria-checked="' + (S.vsh === 0 ? 'false' : 'true') + '"></button></div>' +
    '<div class="row"><span>' + L('Iconițele cărților<small class="muted" style="display:block">În planul de citire, în fundal când asculți și în player</small>', 'Book icons<small class="muted" style="display:block">In the reading plan, as background while listening and in the player</small>') + '</span><button class="sw ' + (S.bookArt === 0 ? '' : 'on') + '" id="bartsw" role="switch" aria-checked="' + (S.bookArt === 0 ? 'false' : 'true') + '"></button></div>' +
    '<div class="row"><span>' + L('Butonul „Despre carte” (infografic)', '“About the book” button (infographic)') + '</span><button class="sw ' + (S.bookInfo === 0 ? '' : 'on') + '" id="binfsw" role="switch" aria-checked="' + (S.bookInfo === 0 ? 'false' : 'true') + '"></button></div>' +
    '<div class="vprev" id="vprev"><p class="verse" style="font-size:' + fontFor(60) + '">' + L('La început Dumnezeu a făcut cerurile și pământul.', 'In the beginning God created the heaven and the earth.') + '</p></div>' +
    '<div class="row"><span>' + L('Mărimea textului din meniuri', 'Menu text size') + '</span><input type="range" id="fs" min="0.8" max="1.4" step="0.05" value="' + S.fs + '" aria-label="' + L('Mărimea textului din meniuri', 'Menu text size') + '"></div>' +
    '<div class="row"><span>' + L('Spațiu între rânduri', 'Line spacing') + '</span><div class="seg">' + [['1.3', L('Strâns', 'Tight')], ['1.46', L('Normal', 'Normal')], ['1.7', L('Larg', 'Relaxed')]].map(([v, t]) => '<button data-lh="' + v + '" class="' + (String(S.lh || 1.46) === v ? 'on' : '') + '">' + t + '</button>').join('') + '</div></div>' +
    '<div class="row"><span>' + L('Contrast ridicat', 'High contrast') + '</span><button class="sw ' + (S.hc ? 'on' : '') + '" id="hcsw" role="switch" aria-checked="' + (S.hc ? 'true' : 'false') + '"></button></div>' +
    '<div class="row"><span>' + L('Mărimea textului mărește și butoanele și meniurile', 'Text size also enlarges buttons and menus') + '</span><button class="sw ' + (S.uiz === 0 ? '' : 'on') + '" id="uizsw" role="switch" aria-checked="' + (S.uiz === 0 ? 'false' : 'true') + '"></button></div>' +
    '<div class="row"><span>' + L('Blochează zoom-ul cu două degete', 'Block two-finger zoom') + '</span><button class="sw ' + (S.zlock ? 'on' : '') + '" id="zlsw" role="switch" aria-checked="' + (S.zlock ? 'true' : 'false') + '"></button></div>' +
    '<button class="mitem" id="toVoice">' + I.speaker + L('Voce pentru citire<small>›</small></button>', 'Read-aloud voice<small>›</small></button>') +
    '<div class="row"><span>' + L('Mod studiu la pornire', 'Study mode on start') + '</span>' + stAutoSeg() + '</div>' +
    L('<div class="row"><span>Vibrație la atingere</span><button class="sw ', '<div class="row"><span>Haptic feedback</span><button class="sw ') + (S.haptics ? 'on' : '') + '" id="hap"></button></div>' +
    '<div class="sec">' + L('Limbi și traduceri', 'Languages and translations') + '</div>' +
    '<div class="row"><span>🌐 English interface<br><small class="muted">' + (UI_EN ? 'Menus and buttons in English' : 'Meniuri și butoane în engleză') + '</small></span><button class="sw ' + (UI_EN ? 'on' : '') + '" id="uien"></button></div>' +
    '<button class="mitem" id="toVer">🌐 ' + L('Traduceri (VDC, BTF, KJV, WEB…)', 'Translations (VDC, BTF, KJV, WEB…)') + '<small>' + verAbbr(PRI) + ' ›</small></button>' +
    '<div class="sec">' + L('Sincronizare și mementouri', 'Sync and reminders') + '</div>' +
    '<button class="mitem" id="toSync">☁ ' + L('Sincronizare telefon ↔ PC', 'Sync phone ↔ PC') + '<small>' + (S.gsync ? 'Google Drive ✓' : '') + ' ›</small></button>' +
    '<button class="mitem" id="toRem">' + I.bell + L('Mementouri de citire', 'Reading reminders') + '<small>' + remSummary() + ' ›</small></button>' +
    (NOGATE ? '' : '<button class="mitem" id="toBlock">' + I.shield + L('Blocare aplicații de scrolling<small>', 'Block scrolling apps<small>') + (S.gate.on ? L('activă', 'on') : L('oprită', 'off')) + ' ›</small></button>') +
    '<div class="sec">' + L('Date', 'Data') + '</div>' +
    L('<div class="row"><span>Statistici zilnice</span><button class="btn ghost" id="reset" style="margin:0">Resetează</button></div>', '<div class="row"><span>Daily stats</span><button class="btn ghost" id="reset" style="margin:0">Reset</button></div>') +
    L('<div class="row"><span>Progresul în Biblie</span><button class="btn ghost" id="resetP" style="margin:0">Resetează</button></div>', '<div class="row"><span>Bible progress</span><button class="btn ghost" id="resetP" style="margin:0">Reset</button></div>') +
    '<div class="sec">' + L('Despre', 'About') + '</div>' + '<button class="mitem" id="toGuide">📘 ' + L('Ghid complet', 'Full guide') + '<small>›</small></button>' + '<button class="mitem" id="toTour">👋 ' + L('Ghid rapid', 'Quick tour') + '<small>›</small></button>' +
    '<button class="mitem" id="toPriv">' + I.shield + L('Confidențialitate și siguranță<small>›</small></button>', 'Privacy & safety<small>›</small></button>') +
    L('<p class="about">Texte: Biblia Dumitru Cornilescu (română) și King James Version cu numere Strong (engleză). Dicționar: Strong’s Hebrew & Greek. Trimiteri: OpenBible.info (Treasury of Scripture Knowledge și voturi).<br>Totul se păstrează doar pe telefon; aplicația funcționează fără internet.</p>', '<p class="about">Texts: Dumitru Cornilescu Bible (Romanian) and King James Version with Strong\'s numbers (English). Dictionary: Strong\'s Hebrew & Greek. Cross-references: OpenBible.info (Treasury of Scripture Knowledge and votes).<br>Everything stays on the phone; the app works without internet.</p>');
  openSheet(L('Setări', 'Settings'), h, body => {
    setGroups(body);
    body.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { S[b.dataset.k] = b.dataset.v; persist(); refresh(); openSettings(); });
    stBindAutoSeg(body);
    body.querySelector('#toVer').onclick = () => openVersions();
    body.querySelector('#toGuide').onclick = () => openGuide();
    body.querySelector('#toTour').onclick = () => { openTourMenu(); };
    body.querySelector('#toRem').onclick = () => openReminders();
    body.querySelectorAll('[data-lh]').forEach(b => b.onclick = () => { S.lh = +b.dataset.lh; persist(); applyA11y(); body.querySelectorAll('[data-lh]').forEach(x => x.classList.toggle('on', x === b)); });
    body.querySelector('#uizsw').onclick = e => { S.uiz = S.uiz === 0 ? 1 : 0; e.target.classList.toggle('on', S.uiz !== 0); e.target.setAttribute('aria-checked', S.uiz !== 0 ? 'true' : 'false'); persist(); applyA11y(); };
    body.querySelector('#zlsw').onclick = e => { S.zlock = S.zlock ? 0 : 1; e.target.classList.toggle('on', !!S.zlock); e.target.setAttribute('aria-checked', S.zlock ? 'true' : 'false'); persist(); applyA11y(); toast(S.zlock ? L('Zoom blocat', 'Zoom blocked') : L('Zoom cu două degete permis', 'Two-finger zoom allowed')); };
    body.querySelector('#hcsw').onclick = e => { S.hc = !S.hc; e.target.classList.toggle('on', S.hc); e.target.setAttribute('aria-checked', S.hc ? 'true' : 'false'); persist(); applyA11y(); };
    body.querySelectorAll('[data-sky]').forEach(b => b.onclick = () => { S.skyMode = b.dataset.sky; persist(); body.querySelectorAll('[data-sky]').forEach(x => x.classList.toggle('on', x === b)); refresh(); if (S.skyMode === 'real') { const [r, st] = sunTimes(new Date()), f = x => new Date(x).toTimeString().slice(0, 5); toast(L('Azi: răsărit ', 'Today: sunrise ') + f(r) + L(', apus ', ', sunset ') + f(st)); } });
    body.querySelectorAll('[data-bgs]').forEach(b => b.onclick = () => { S.bgs = b.dataset.bgs; persist(); body.querySelectorAll('[data-bgs]').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); refresh(); toast(L('Fundal: ', 'Background: ') + b.querySelector('small').textContent); });
    body.querySelector('#fs').oninput = e => { S.fs = +e.target.value; persist(); applyA11y(); };
    const pv = () => { const p = body.querySelector('#vprev .verse'); if (p) p.style.fontSize = fontFor(60); body.querySelector('#vfsV').textContent = Math.round(S.vfs * 100) + '%'; body.querySelector('#vmV').textContent = vmLabel(); };
    [['#bartsw', 'bookArt'], ['#binfsw', 'bookInfo']].forEach(([id, k]) => { const b = body.querySelector(id); if (b) b.onclick = e => { S[k] = S[k] === 0 ? 1 : 0; e.target.classList.toggle('on', S[k] !== 0); e.target.setAttribute('aria-checked', S[k] !== 0 ? 'true' : 'false'); persist(); refresh(); }; });
    body.querySelector('#vshsw').onclick = e => { S.vsh = S.vsh === 0 ? 1 : 0; e.target.classList.toggle('on', S.vsh !== 0); e.target.setAttribute('aria-checked', S.vsh !== 0 ? 'true' : 'false'); persist(); applyA11y(); };
    body.querySelector('#vfs').oninput = e => { S.vfs = +e.target.value; persist(); pv(); refresh(); };
    body.querySelector('#vm').oninput = e => { S.vm = +e.target.value; persist(); applyA11y(); pv(); };
    const tb = body.querySelector('#toBlock'); tb && (tb.onclick = () => openBlock());
    body.querySelector('#toVoice').onclick = () => openVoicePicker();
    body.querySelector('#toPriv').onclick = () => openPrivacy(); body.querySelector('#toSync').onclick = () => openSyncSetup();
    body.querySelectorAll('[data-md]').forEach(b => b.onclick = ev => { S.mode = b.dataset.md; persist(); themeWipe(ev, applyTheme); haptic(); body.querySelectorAll('[data-md]').forEach(x => x.classList.toggle('on', x === b)); });
    body.querySelector('#uien').onclick = e => { if (UI_SW) { setUiLang('ro'); return; } S.uiLang = UI_EN ? 'ro' : 'en'; e.target.classList.toggle('on', S.uiLang === 'en'); try { saveState(); } catch (x) {} try { A && A.setUiLang && A.setUiLang(S.uiLang); } catch (x) {} toast(S.uiLang === 'en' ? 'Switching to English…' : 'Se trece pe română…'); setTimeout(() => location.reload(), 350); };
    body.querySelector('#hap').onclick = e => { S.haptics = !S.haptics; e.target.classList.toggle('on', S.haptics); persist(); };
    body.querySelector('#reset').onclick = () => { if (!confirmTwice('reset')) return; S.days = {}; S.total = 0; S.todaySeen = []; todaySet = new Set(); persist(); updateStats(); toast(L('Statistici resetate', 'Stats reset')); };
    body.querySelector('#resetP').onclick = () => { if (!confirmTwice('resetP')) return; BITS.fill(0); readCount = 0; saveBits(); persist(); updateStats(); toast(L('Progres resetat', 'Progress reset')); };
  }, true);
}
function showVotd() {
  if (mode !== 'foryou') setMode('foryou');
  const it = { g: verseOfDay(), votd: true };
  FY.items.splice(FY.i + 1, 0, it); go(1);
}
$('#btnMenu').innerHTML = I.menu; $('#btnSearch').innerHTML = I.search;
$('#btnUiLang').innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/></svg><small>' + (UI_SW ? 'SW' : UI_EN ? 'EN' : 'RO') + '</small>'; $('#btnUiLang').setAttribute('aria-label', UI_EN ? 'App language: English (switch to Romanian)' : 'Limba aplicației: română (comută pe engleză)');
$('#btnUiLang').onclick = () => openSheet(L('Limba aplicației', 'App language'), [['ro', '🇷🇴 Română'], ['en', '🇬🇧 English'], ['sw', '🇹🇿 Kiswahili']].map(([k, n]) => '<button class="mitem vchk' + ((S.uiLang || 'ro') === k ? ' on' : '') + '" data-ul="' + k + '">' + n + '</button>').join('') + '<p class="hint">' + (UI_SW ? 'Kiswahili: Biblia (Neno: Bibilia Takatifu, © Biblica, Inc., CC BY-SA 4.0), kiolesura na mfuatano wa matukio. Kilichobaki kiko kwa Kiingereza.' : UI_EN ? 'Kiswahili: the Bible (Neno: Bibilia Takatifu, © Biblica, Inc., CC BY-SA 4.0), the interface and the timeline. Everything else is in English.' : 'Kiswahili: Biblia (Neno: Bibilia Takatifu, © Biblica, Inc., CC BY-SA 4.0), interfața și cronologia. Restul este în engleză.') + '</p>', body => body.querySelectorAll('[data-ul]').forEach(b => b.onclick = () => setUiLang(b.dataset.ul)), true);
function setUiLang(to) { S.uiLang = to; S.lang = to === 'en' ? 'en' : 'ro'; S.ver = S.ver || {};
  try { saveState(); } catch (x) {} try { A && A.setUiLang && A.setUiLang(to === 'sw' ? 'en' : to); } catch (x) {}
  toast(to === 'en' ? 'English' : to === 'sw' ? 'Kiswahili' : 'Română'); setTimeout(() => location.reload(), 350); }
$('#btnMenu').onclick = openMenu;
(() => { if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return; const R = document.documentElement; let t = null;
  const hideLater = () => { clearTimeout(t); t = setTimeout(() => { if (!document.querySelector('#top:hover, #chron .cr-top:hover, #chron .cr-bar:hover, #crQ:focus') && !document.querySelector('#crRes:not(.hidden)')) R.classList.add('mhide'); }, 1500); };
  document.addEventListener('mousemove', e => { if (e.clientY < 90) { clearTimeout(t); R.classList.remove('mhide'); } else if (!R.classList.contains('mhide')) hideLater(); }, { passive: true });
  document.addEventListener('mouseleave', hideLater); hideLater();
})();
(() => { let y0 = null; const top = $('#top');
  top.addEventListener('touchstart', e => { y0 = e.touches[0].clientY; }, { passive: true });
  top.addEventListener('touchmove', e => { if (y0 != null && e.touches[0].clientY - y0 > 45) { y0 = null; haptic(); openMenu(); } }, { passive: true });
  top.addEventListener('touchend', () => { y0 = null; });
  const sh = $('#sheet'); let sy = null, sd = 0, fromBody = false;
  sh.addEventListener('touchstart', e => { const t = e.target; fromBody = !t.closest('.grab,.sheet-head'); if (fromBody && $('#sheetBody').scrollTop > 0) { sy = null; return; } if (t.closest('input,.seg,input[type=range]')) { sy = null; return; } sy = e.touches[0].clientY; sd = 0; sh.style.transition = 'none'; }, { passive: true });
  sh.addEventListener('touchmove', e => { if (sy == null) return; sd = e.touches[0].clientY - sy; if (fromBody && (sd < 0 || $('#sheetBody').scrollTop > 0)) { sy = null; sh.style.transform = ''; return; } if (sd > 0) sh.style.transform = 'translateY(' + sd + 'px)'; }, { passive: true });
  sh.addEventListener('touchend', () => { if (sy == null) return; sy = null; sh.style.transition = 'transform .22s'; if (sd > 110) { sh.style.transform = 'translateY(100%)'; setTimeout(() => { closeSheet(); sh.style.transform = ''; sh.style.transition = ''; }, 200); } else { sh.style.transform = ''; } });
})(); $('#btnPlans').innerHTML = I.cal + L('<span>Planuri</span>', '<span>Plans</span>'); $('#btnPlans').onclick = openPlans; $('#btnSleep').onclick = () => openSleep(); sleepBtn(); if (NOGATE) $('#btnBlock').style.display = 'none'; $('#btnBlock').innerHTML = I.shield + L('<span>Blocare</span>', '<span>Blocking</span>'); $('#btnBlock').onclick = openBlock; updateBlockBtn(); setInterval(updateBlockBtn, 30000); $('#bottom').onclick = () => openStats(); $('#btnSearch').onclick = openSearch;

/* ---------- start ---------- */
if (S.votd !== today()) { FY.items.push({ g: verseOfDay(), votd: true }); S.votd = today(); }
const sp = $('#splash'); sp.style.opacity = 0; setTimeout(() => sp.remove(), 500);
if (UI_EN) { document.documentElement.lang = 'en'; const tr = document.querySelector('[data-mode=read]'); tr && (tr.textContent = L('Citește', 'Read')); const tp = document.querySelector('[data-mode=plan]'); tp && (tp.textContent = L('Plan', 'Plan')); if (UI_SW) document.documentElement.lang = 'sw'; }
try { A && A.setUiLang && A.setUiLang(UI_EN ? 'en' : 'ro'); } catch (e) {}
/* ================= STUDY MODE (notes + drag & drop) ================= */
const ST_SUN = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></svg>';
const ST_MOON = '<svg viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>';
const ST_FEED = '<svg viewBox="0 0 24 24"><rect x="6" y="3" width="12" height="18" rx="2.5"/><path d="M9.5 8.5h5M9.5 11.5h5M9.5 14.5h3"/><path d="M3 9v6M21 9v6"/></svg>';
const STUDY = { open: false, pane: 'notes', g: null, sel: [], range: null, saveT: 0 };
const ST_HL = [['#ffd84d', L('Galben', 'Yellow')], ['#7be08a', L('Verde', 'Green')], ['#7cc4ff', L('Albastru', 'Blue')], ['#ff9cc4', L('Roz', 'Pink')], ['#ffb45c', L('Portocaliu', 'Orange')]];
const ST_FG = [['', L('Implicit', 'Default')], ['#e0524f', L('Roșu', 'Red')], ['#3d86e8', L('Albastru', 'Blue')], ['#2f9e5b', L('Verde', 'Green')], ['#c08a12', L('Auriu', 'Gold')], ['#9a5de0', L('Mov', 'Purple')]];
const ST_TPL = [
  ['blank', L('Foaie goală', 'Blank sheet'), '📄', () => '<h1 class="ph">' + L('Titlu', 'Title') + '</h1><p class="ph">' + L('Scrie aici…', 'Write here…') + '</p>'],
  ['sermon', L('Pregătire predică', 'Sermon prep'), '🎤', () => sec([
    ['h1', L('Titlul predicii', 'Sermon title')], ['Text de bază', 'Main text', 'Trage aici versetul principal…', 'Drag the main verse here…'],
    ['Context', 'Context', 'Cine scrie, cui, când și de ce?', 'Who writes, to whom, when and why?'],
    ['Ideea centrală', 'Big idea', 'Mesajul într-o singură propoziție.', 'The message in one sentence.'],
    ['I. Primul punct', 'I. First point', 'Explicație + verset de sprijin.', 'Explanation + supporting verse.'],
    ['II. Al doilea punct', 'II. Second point', 'Explicație + verset de sprijin.', 'Explanation + supporting verse.'],
    ['III. Al treilea punct', 'III. Third point', 'Explicație + verset de sprijin.', 'Explanation + supporting verse.'],
    ['Ilustrații', 'Illustrations', 'Povestiri, exemple din viață.', 'Stories, real-life examples.'],
    ['Aplicație', 'Application', 'Ce trebuie să facem concret?', 'What should we do?'],
    ['Încheiere și rugăciune', 'Conclusion & prayer', '…', '…']])],
  ['oia', L('Studiu inductiv (O·I·A)', 'Inductive study (O·I·A)'), '🔍', () => sec([
    ['h1', L('Pasajul studiat', 'Passage')], ['Textul', 'The text', 'Trage aici versetele pasajului…', 'Drag the passage verses here…'],
    ['Observație', 'Observation', 'Cine? Ce? Unde? Când? Cuvinte care se repetă.', 'Who? What? Where? When? Repeated words.'],
    ['Cuvinte cheie (original)', 'Key words (original)', 'Trage aici explicațiile din ebraică/greacă…', 'Drag Hebrew/Greek explanations here…'],
    ['Interpretare', 'Interpretation', 'Ce a însemnat pentru primii cititori?', 'What did it mean to the first readers?'],
    ['Trimiteri', 'Cross-references', 'Alte versete care explică pasajul.', 'Other verses that explain it.'],
    ['Aplicare', 'Application', 'Ce schimb în viața mea?', 'What do I change in my life?']])],
  ['soap', L('Devoțional S.O.A.P.', 'S.O.A.P. devotional'), '🙏', () => sec([
    ['h1', L('Devoționalul zilei', 'Today’s devotional')], ['S – Scriptura', 'S – Scripture', 'Trage aici versetul zilei…', 'Drag today’s verse here…'],
    ['O – Observație', 'O – Observation', 'Ce îmi atrage atenția?', 'What stands out?'],
    ['A – Aplicație', 'A – Application', 'Cum aplic azi?', 'How do I apply it today?'],
    ['P – Rugăciune', 'P – Prayer', 'Rugăciunea mea…', 'My prayer…']])],
  ['word', L('Studiu de cuvânt', 'Word study'), '🔤', () => sec([
    ['h1', L('Cuvântul studiat', 'Word studied')], ['Originalul', 'Original', 'Trage aici explicația din ebraică/greacă…', 'Drag the Hebrew/Greek explanation here…'],
    ['Unde apare', 'Where it appears', 'Trage aici versetele…', 'Drag verses here…'],
    ['Ce am înțeles', 'What I learned', '…', '…']])]
];
function sec(list) {
  return list.map(x => x[0] === 'h1' ? '<h1 class="ph">' + esc(x[1]) + '</h1>' : '<h2' + (/^(I{1,3}\.|S –|O –|A –|P –)/.test(x[0]) ? ' class="ph"' : '') + '>' + esc(L(x[0], x[1])) + '</h2><p class="ph">' + esc(L(x[2], x[3])) + '</p>').join('');
}
function stNotes() { if (!S.notes) S.notes = []; return S.notes; }
function stCur() {
  const ns = stNotes(); let n = ns.find(x => x.id === S.noteCur);
  if (!n) { n = ns[0]; if (!n) { n = { id: 'n' + Date.now(), h: ST_TPL[0][3](), u: Date.now() }; ns.unshift(n); } S.noteCur = n.id; persist(); }
  return n;
}
function stTitle(n) { const d = document.createElement('div'); d.innerHTML = n.h || ''; const h = d.querySelector('h1,h2,p'); const t = (h ? h.textContent : d.textContent).trim(); return t.slice(0, 60) || L('Notiță fără titlu', 'Untitled note'); }
function stLang() { return S.lang === 'en' ? 'en' : 'ro'; }
function stView() { return STUDY.view || S.stView || (stIsWide() ? 'split' : 'notes'); }
function stCls() { return 'v-' + stView() + (stIsWide() ? ' wide' : ''); }
function stIsWide() { return innerWidth >= 760 || (innerWidth >= 600 && innerWidth > innerHeight); }

function openStudy(g) {
  let el = $('#study');
  if (!el) { el = document.createElement('section'); el.id = 'study'; document.body.appendChild(el); }
  setTimeout(pgUpd, 0); STUDY.open = true; STUDY.g = g != null ? g : (STUDY.g != null ? STUDY.g : (S.studyG != null ? S.studyG : (S.readPos || 0)));
  try { narrStop && NARR.on && narrStop(); } catch (e) {}
  const n = stCur();
  el.className = stCls();
  el.innerHTML =
    '<div class="st-top">' +
      '<button class="st-ib" id="stExit" aria-label="' + L('Închide', 'Close') + '">' + I.back + '</button>' +
      '<button class="st-title" id="stList"><span>' + esc(stTitle(n)) + '</span><i>▾</i></button>' +
      '<div class="st-seg"><button data-pane="bible" title="' + L('Doar Biblia', 'Bible only') + '">' + I.book + '<span>' + L('Biblia', 'Bible') + '</span></button><button data-pane="split" title="' + L('Ecran împărțit', 'Split view') + '"><svg viewBox="0 0 24 24"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M12 4.5v15"/></svg><span>' + L('Ambele', 'Both') + '</span></button><button data-pane="notes" title="' + L('Doar notițele', 'Notes only') + '">' + I.pen + '<span>' + L('Notițe', 'Notes') + '</span></button></div>' +
      '<button class="st-ib st-srch" id="stSearchTop" aria-label="' + L('Caută și cercetează', 'Search and research') + '" title="' + L('Caută: versete, cuvinte originale, dicționar, persoane, locuri, istorie, DEX', 'Search: verses, original words, dictionary, people, places, history') + '">' + I.search + '</button>' +
      '<button class="st-ib" id="stAddBib" title="' + L('Adaugă o Biblie (fereastră)', 'Add a Bible window') + '">' + I.bookplus + '</button>' +
      '<button class="st-ib" id="stTheme" title="' + L('Zi / Noapte', 'Day / Night') + '">' + (isDay() ? I.moon : I.sun) + '</button>' +
      '<button class="st-ib" id="stFeed" title="' + L('Biblia scroll', 'Scroll Bible') + '">' + I.scroll + '</button>' +
      '<button class="st-ib" id="stNew" aria-label="' + L('Foaie nouă', 'New sheet') + '">' + I.plus + '</button>' +
      '<button class="st-ib" id="stMore" aria-label="' + L('Mai mult', 'More') + '">' + I.dots + '</button>' +
    '</div>' +
    '<div class="st-main">' +
      '<div class="st-bible"><div class="st-nav"><button class="st-ib" id="stPrev">‹</button><button class="st-book" id="stBook"></button><button class="st-ib" id="stNext">›</button><button class="st-ib st-play" id="stPlay" title="' + L('Ascultă capitolul', 'Listen to the chapter') + '">' + I.headphones + '</button><button class="st-ib" id="stFind" title="' + L('Caută', 'Search') + '">' + I.search + '</button></div>' +
        '<div class="st-find hidden" id="stFindBox"><div class="st-fbar">' + I.search + '<input id="stQ" placeholder="' + L('Cuvânt, nume, loc, temă, „Ioan 3:16”, „G26”', 'Word, name, place, topic, “John 3:16”, “G26”') + '" autocomplete="off" enterkeyhint="search"><button class="st-ib" id="stQx">' + I.close + '</button></div><div class="st-fres" id="stFres"></div></div>' +
        '<div class="st-verses" id="stVerses"></div>' +
        '<div class="st-selbar hidden" id="stSelBar"><span id="stSelN"></span><button id="stSelClear">' + L('Anulează', 'Clear') + '</button><button class="pri" id="stSelAdd">' + I.plus + L('Adaugă în foaie', 'Add to sheet') + '</button></div>' +
      '</div>' +
      '<div class="st-div" id="stDiv" title="' + L('Trage ca să redimensionezi', 'Drag to resize') + '"><i></i><i></i><i></i></div>' +
      '<div class="st-notes">' +
        '<div class="st-tools" id="stTools">' +
          tb('undo', '↶', L('Anulează', 'Undo')) + tb('redo', '↷', L('Refă', 'Redo')) + '<i class="st-sep"></i>' +
          tb('bold', '<b>B</b>', L('Îngroșat', 'Bold')) + tb('italic', '<i>I</i>', L('Cursiv', 'Italic')) + tb('underline', '<u>U</u>', L('Subliniat', 'Underline')) + '<i class="st-sep"></i>' +
          tb('hl', '<span class="st-hlic">🖍</span>', L('Evidențiază', 'Highlight')) + tb('fg', '<span class="st-fgic">A</span>', L('Culoare text', 'Text color')) + '<i class="st-sep"></i>' +
          tb('smaller', 'A<small>−</small>', L('Mai mic', 'Smaller')) + tb('bigger', 'A<small>+</small>', L('Mai mare', 'Bigger')) + tb('h2', 'H', L('Subtitlu', 'Heading')) + tb('list', '•≡', L('Listă', 'List')) + tb('clear', '⌫', L('Șterge formatarea', 'Clear formatting')) +
        '</div>' +
        '<div class="st-pop hidden" id="stPop"></div>' +
        '<div class="st-paper" id="stPaper"><div class="st-doc" id="stDoc" contenteditable="true" spellcheck="false"></div><div class="st-drop hidden" id="stDrop"></div></div>' +
      '</div>' +
    '</div>' +
    '<div class="st-ghost hidden" id="stGhost"></div>';
  function tb(k, h, t) { return '<button data-tb="' + k + '" title="' + esc(t) + '" aria-label="' + esc(t) + '">' + h + '</button>'; }
  $('#stDoc').innerHTML = n.h || '';
  { const TT = new Set(['Titlul predicii', 'Sermon title', 'Pasajul studiat', 'Passage', 'Devoționalul zilei', 'Today’s devotional', 'Cuvântul studiat', 'Word studied', 'Titlu', 'Title', 'I. Primul punct', 'II. Al doilea punct', 'III. Al treilea punct', 'I. First point', 'II. Second point', 'III. Third point']);
    $('#stDoc').querySelectorAll('h1,h2').forEach(h => { if (TT.has(h.textContent.trim()) && !h.querySelector('span')) h.classList.add('ph'); });
    // older explanation blocks: make Strong numbers clickable
    $('#stDoc').querySelectorAll('.nx').forEach(nx => { const w = document.createTreeWalker(nx, NodeFilter.SHOW_TEXT); const ns = []; while (w.nextNode()) { const n = w.currentNode; if (!n.parentNode.closest('.nr,.sref') && /\b[HG]\d{1,4}\b/.test(n.nodeValue)) ns.push(n); }
      ns.forEach(n => { const sp = document.createElement('span'); sp.innerHTML = sLink(n.nodeValue, true); n.replaceWith(...sp.childNodes); }); }); }
  $('#stDoc').style.fontSize = Math.round(17 * S.fs * (S.noteZoom || 1)) + 'px';
  stBindTop(); stRenderBible(); stBindDoc(); stBindDrag(); stSetPane(stView());
  stBindSwipe(); stBindDivider();
  document.documentElement.classList.add('studying');
  try { A && A.allowRotate && A.allowRotate(true); } catch (e) {}
}
function closeStudy() { setTimeout(pgUpd, 0); stFollowStop();
  stSave(true); STUDY.open = false; const el = $('#study'); if (el) el.remove();
  document.documentElement.classList.remove('studying');
  try { A && A.allowRotate && A.allowRotate(false); } catch (e) {}
}
function stSetPane(p, temp) {
  STUDY.pane = p; STUDY.view = p; if (!temp) { S.stView = p; persist(); } const el = $('#study'); if (!el) return;
  el.className = stCls(); stApplySplit();
  el.querySelectorAll('[data-pane]').forEach(b => b.classList.toggle('on', b.dataset.pane === p));
}
function stBindTop() {
  $('#stExit').onclick = () => { hap(0); closeStudy(); };
  $('#stFeed').onclick = () => { hap(0); closeStudy(); };
  $('#stTheme').onclick = ev => { S.mode = isDay() ? 'night' : 'day'; persist(); themeWipe(ev, applyTheme); hap(0); $('#stTheme').innerHTML = isDay() ? I.moon : I.sun; };
  $('#stAddBib').onclick = () => stAddFloat();
  $('#stList').onclick = stOpenList;
  $('#stNew').onclick = () => stNewSheet();
  $('#stMore').onclick = stMore;
  $('#study').querySelectorAll('[data-pane]').forEach(b => b.onclick = () => { hap(0); stSetPane(b.dataset.pane); });
  $('#stPrev').onclick = () => stChapter(-1);
  $('#stNext').onclick = () => stChapter(1);
  $('#stBook').onclick = () => stPickBook();
  $('#stFind').onclick = () => stToggleFind(); $('#stSearchTop').onclick = () => stToggleFind(true);
  $('#stPlay').onclick = () => stPlayToggle(); stPlayUi();
  $('#stQx').onclick = () => stToggleFind(false);
  { let t = 0; const q = $('#stQ'); q.oninput = () => { clearTimeout(t); t = setTimeout(stRunFind, 250); }; q.onkeydown = e => { if (e.key === 'Enter') { clearTimeout(t); stRunFind(); q.blur(); } }; }
  $('#stFres').onclick = e => {
    if (STUDY.dragJustEnded) return;
    const dp = e.target.closest('.sdp'); if (dp) { stDeepClick(dp); return; }
    const sr = e.target.closest('.sref'); if (sr) { stStrongPv(sr.dataset.s); return; }
    const x = e.target.closest('.sxr'); if (x) { stPreview(+x.dataset.g, +x.dataset.sp || 0, true); return; }
    const bk = e.target.closest('[data-fb]'); if (bk) { STUDY.g = G(+bk.dataset.fb, 0, 0); STUDY.sel = []; stToggleFind(false); stRenderBible(); }
  };
  $('#stSelClear').onclick = () => { STUDY.sel = []; stMarkSel(); };
  $('#stSelAdd').onclick = () => { stInsert({ type: 'v', gs: STUDY.sel.slice() }); STUDY.sel = []; stMarkSel(); };
}

/* ---------- Bible pane ---------- */

/* ===== Context istoric + surse academice (offline; vezi context.js, places.js) ===== */
const CTX_CAT = { A: ['Confirmat de dovezi istorice', 'Confirmed by historical evidence'], B: ['Ce spune textul biblic', 'What the biblical text says'], C: ['Interpretări academice', 'Scholarly interpretations'], D: ['Ipoteze și reconstituiri', 'Hypotheses and reconstructions'], E: ['Disputat sau necunoscut', 'Disputed or unknown'] };
function ctxFor(b, c) { const k = b + '.' + (c + 1); return (window.CTX || []).filter(n => n.ch.includes(k)); }
function ctxRef(r) { const [b, c, v] = r.split('.').map(Number); const bb = b - 1, cc = c - 1, vv = v - 1; if (bb < 0 || bb >= NB || cc < 0 || cc >= VC[bb].length || vv < 0 || vv >= VC[bb][cc]) return null; return G(bb, cc, vv); }
function openUrl(u) { try { A && A.openUrl ? A.openUrl(u) : window.open(u, '_blank'); } catch (e) {} }
function srcCard(id) {
  const s = (window.CTX_SRC || {})[id]; if (!s) return '';
  return '<div class="cs-card"><b>' + esc(s[0]) + '</b>' + (s[1] ? '<span>' + esc(s[1]) + '</span>' : '') + '<small>' + esc([s[2], s[3]].filter(Boolean).join(' · ')) + '</small>' +
    '<a href="' + esc(s[4]) + '" data-url>' + L('Deschide sursa (online)', 'Open source (online)') + ' ↗</a></div>';
}
function ctxSearchLinks(b, c) {
  const q0 = '"' + BK.en[b] + ' ' + (c + 1) + '"', e = encodeURIComponent;
  const arch = ' (source:"Near Eastern Archaeology" OR source:"Bulletin of the American Schools of Oriental Research" OR source:"Tel Aviv" OR source:"Israel Exploration Journal")';
  const L2 = [
    ['Bible Odyssey', 'Society of Biblical Literature', 'https://www.google.com/search?q=' + e('site:bibleodyssey.org ' + q0)],
    ['Oxford Bibliographies', L('bibliografii academice (parțial cu abonament)', 'scholarly bibliographies (partly paywalled)'), 'https://www.google.com/search?q=' + e('site:oxfordbibliographies.com ' + q0)],
    ['Journal of Biblical Literature (SBL)', L('articole de specialitate', 'peer-reviewed articles'), 'https://scholar.google.com/scholar?q=' + e(q0 + ' source:"Journal of Biblical Literature"')],
    [L('Reviste de arheologie', 'Archaeology journals'), 'NEA · BASOR · Tel Aviv · IEJ', 'https://scholar.google.com/scholar?q=' + e(q0 + arch)],
    [L('Publicații universitare', 'University publications'), L('acces liber (CORE)', 'open access (CORE)'), 'https://core.ac.uk/search?q=' + e(q0)],
    ['JSTOR', L('reviste academice', 'academic journals'), 'https://www.jstor.org/action/doBasicSearch?Query=' + e(q0)]
  ];
  return '<div class="cs-links">' + L2.map(x => '<a href="' + esc(x[2]) + '" data-url><b>' + esc(x[0]) + '</b><small>' + esc(x[1]) + '</small></a>').join('') + '</div>' +
    '<p class="cs-note">' + L('Linkurile caută automat pasajul și se deschid online. Rezultatele nu sunt verificate de aplicație: verifică autorul, data și dacă sursa e academică.', 'These links search for the passage online. Results are not checked by the app: check author, date and whether the source is scholarly.') + '</p>';
}
function ctxOverlay(title, html, bind) {
  let ov = document.getElementById('ctxOv'); if (ov) ov.remove();
  ov = document.createElement('div'); ov.id = 'ctxOv'; ov.className = 'ctx-ov';
  ov.innerHTML = '<div class="ctx-card"><div class="ctx-hd"><b>' + esc(title) + '</b><button class="ctx-x" aria-label="' + L('Închide', 'Close') + '">' + I.close + '</button></div><div class="ctx-bd">' + html + '</div></div>';
  document.body.appendChild(ov); hap(0);
  ov.addEventListener('click', e => {
    if (e.target === ov || e.target.closest('.ctx-x')) { ov.remove(); return; }
    const a = e.target.closest('a[data-url]'); if (a) { e.preventDefault(); openUrl(a.href); }
  });
  bind && bind(ov); return ov;
}
function openCtx(id) {
  const n0 = (window.CTX || []).find(x => x.id === id); if (!n0) return; const tr = window.CTX_TR && CTX_TR[UI_SW ? 'sw' : UI_EN ? 'en' : ''] && CTX_TR[UI_SW ? 'sw' : 'en'][id];
  const n = tr ? Object.assign({}, n0, { t: tr.t }, ...['A', 'B', 'C', 'D', 'E'].filter(k => n0[k]).map(k => ({ [k]: n0[k].map((x, i) => [(tr[k] || [])[i] || x[0], x[1], x[2]]) }))) : n0;
  const l = S.lang === 'en' ? 'en' : 'ro'; const used = [];
  const sup = ids => ids.length ? '<sup class="cs" data-cs="' + ids.join(',') + '">*' + ids.map(i => { let k = used.indexOf(i); if (k < 0) { used.push(i); k = used.length - 1; } return k + 1; }).join(',') + '</sup>' : '';
  const refs = rs => (rs || []).map(ctxRef).filter(g => g != null).map(g => '<button class="cs-v" data-g="' + g + '">' + esc(slabel(g, l)) + '</button>').join('');
  let h = '';
  ['A', 'B', 'C', 'D', 'E'].forEach(k => {
    if (!n[k] || !n[k].length) return;
    h += '<div class="cs-sec cs-' + k + '"><div class="cs-cat"><i>' + k + '</i>' + L(CTX_CAT[k][0], CTX_CAT[k][1]) + '</div>' +
      n[k].map(([t, ids, rs]) => '<p>' + esc(t) + sup(ids || []) + (rs && rs.length ? '<span class="cs-vs">' + refs(rs) + '</span>' : '') + '</p>').join('') + '</div>';
  });
  h += '<div class="xbar"><button class="xb" data-cx="src">* ' + L('Surse', 'Sources') + ' <small>' + used.length + '</small></button><button class="xb" data-cx="more">' + L('Caută mai mult', 'Search more') + '</button></div>';
  h += '<p class="cs-note">' + L('Notă scrisă pentru aplicație pe baza surselor indicate; nu reproduce textul lor. Citește sursa originală înainte de a cita.', 'Note written for the app from the listed sources; it does not reproduce them.') + '</p>';
  ctxOverlay(n.t, h, ov => {
    ov.querySelector('.ctx-bd').addEventListener('click', e => {
      const c = e.target.closest('.cs'); if (c) { e.stopPropagation(); fnPop(c, '<div class="fn-h">' + L('Sursa', 'Source') + '</div>' + c.dataset.cs.split(',').map(srcCard).join(''), p => p.querySelectorAll('[data-url]').forEach(a => a.onclick = ev => { ev.preventDefault(); openUrl(a.href); })); return; }
      const v = e.target.closest('.cs-v'); if (v) { e.stopPropagation(); const g = +v.dataset.g; ov.remove(); if (document.getElementById('study')) stPreview(g, 0); else openVerse(g, true); return; }
      const x = e.target.closest('[data-cx]'); if (!x) return; e.stopPropagation();
      if (x.dataset.cx === 'src') fnPop(x, '<div class="fn-h">' + L('Surse', 'Sources') + '</div>' + used.map((id, i) => '<div class="cs-n">' + (i + 1) + '</div>' + srcCard(id)).join(''), p => p.querySelectorAll('[data-url]').forEach(a => a.onclick = ev => { ev.preventDefault(); openUrl(a.href); }));
      else { const r = ref(STUDY.g != null ? STUDY.g : 0); fnPop(x, '<div class="fn-h">' + L('Caută în surse academice', 'Search scholarly sources') + '</div>' + ctxSearchLinks(r.b, r.c), p => p.querySelectorAll('[data-url]').forEach(a => a.onclick = ev => { ev.preventDefault(); openUrl(a.href); })); }
    });
  });
}
function openCtxSearch(b, c) {
  const l = S.lang === 'en' ? 'en' : 'ro';
  ctxOverlay(L('Surse academice · ', 'Scholarly sources · ') + BK[l][b] + ' ' + (c + 1), ctxSearchLinks(b, c));
}
/* ---- family tree (tree.js): the line Adam → Jesus drawn as a tree; siblings on side branches ---- */
const TREE_AT = { '0:4': 'adam', '0:3': 'adam', '0:9': 'sem', '0:10': 'sem', '0:24': 'isaac', '0:37': 'peret', '7:3': 'peret', '12:0': 'adam', '12:1': 'iuda', '12:2': 'david', '39:0': 'avraam', '41:2': 'isus' };
const TREE_PN = { enoh: 'Enoh', lameh: 'Lameh (tatăl lui Noe)', eber: 'Eber', nahor: 'Nahor (bunicul lui Avraam)', iacov: 'Israel (Iacov)', hetron: 'Hețron', ram: 'Ram', aminadab: 'Aminadab', obed: 'Obed', abia: 'Abia (al lui Iuda)', ioram: 'Ioram (al lui Iuda)', manase: 'Manase (împăratul)', amon: 'Amon (al lui Iuda)', iehonia: 'Ioiachin', sadoc: 'Țadoc (din genealogia din Matei)', eliachim: 'Eliachim (din genealogia din Matei)', eleazar: 'Eleazar (din genealogia lui Isus)', matan: 'Matan (din genealogia din Matei)', iacov2: 'Iacov (tatăl lui Iosif)', iosif: 'Iosif (soțul Mariei)', ahim: '' };
/* ---- family-tree chart (gchart.js): boxes coloured by role, a years-of-the-world axis, pictograms; day and night palettes ---- */
function gcIdOf(pn) { const G = window.GCH; if (!G) return ''; const n = G.nodes.find(x => x[6] === pn); if (n) return n[0]; for (const k in G.sonDb) if (G.sonDb[k] === pn) return k; return ''; }
function gcPal() { const d = document.documentElement.classList.contains('day');
  return d ? { bg: '#f6f0e2', line: '#7d6a48', mar: '#b0567a', ax: '#b9a57c', axd: '#b0874a', axb: '#fff8ea', axs: '#c9b78f', axt: '#5b4520', axn: '#7a5a20', ic: '#6b4a1a', icb: '#fff8ea', icr: '#b0874a',
    k: { p: ['#8fb36b', '#2f4a17'], f: ['#e8a0b4', '#5a1f33'], s: ['#e9c46a', '#4a3608'], o: ['#ddd6c6', '#3d3628'], n: ['transparent', '#6b5b3e'] }, sel: '#d9822b' }
   : { bg: '#23170f', line: '#b8945c', mar: '#d79aa8', ax: '#6b5236', axd: '#e0b84f', axb: '#2f2015', axs: '#6b5236', axt: '#d9c49c', axn: '#e0b84f', ic: '#5a3b12', icb: '#f6ecd6', icr: '#e0b84f',
    k: { p: ['#b9c08e', '#26300f', '#e0b84f'], f: ['#ddb0ad', '#45191f', '#e0b84f'], s: ['#e6c76f', '#3a2a08', '#f0cf68'], o: ['#bfae96', '#2f2619', '#8d7a5f'], n: ['transparent', '#c4a77a'] }, sel: '#f0cf68' }; }
const GC = { sc: .7, tx: 0, ty: 0, sel: '' };
function gcSvg() {
  const G = window.GCH, P = gcPal(), li = trLi(), N = {}; let h = '';
  const nm = n => n[4][li];
  const box = (id, x, y, t, k, w) => { const big = !!G.ic[id]; w = w || (k === 'n' ? 58 : Math.max(64, t.length * 8.4 + 22) + (big ? 30 : 0)); const hh = k === 'n' ? 20 : k === 'o' ? (big ? 38 : 24) : (big ? 42 : 30); N[id] = { x, y, w, h: hh };
    const c = P.k[k], on = GC.sel === id; let g = '<g class="gc-n" data-gc="' + id + '"><rect x="' + (x - w / 2) + '" y="' + (y - hh / 2) + '" width="' + w + '" height="' + hh + '" rx="' + (k === 'n' ? 3 : 7) + '" style="fill:' + c[0] + ';stroke:' + (on ? P.sel : k === 'n' ? 'transparent' : (c[2] || 'rgba(127,127,127,.35)')) + ';stroke-width:' + (on ? 2.6 : c[2] ? 1.2 : .6) + '"/>';
    let tx = x; if (big) { const r = hh * .4, cx = x - w / 2 + hh * .5 + 2; g += gcPicto(id, cx, y, r, P); tx = x + hh * .4; }
    g += '<text x="' + tx + '" y="' + (y + (k === 'n' ? 3.5 : 4.5)) + '" text-anchor="middle" style="fill:' + c[1] + ';font-size:' + (k === 'n' ? 10 : k === 'o' ? 11.5 : 13) + 'px;font-weight:' + (k === 'p' ? 600 : 400) + '">' + esc(t) + '</text></g>'; h += g; };
  const LN = d => h += '<path d="' + d + '" style="stroke:' + P.line + ';stroke-width:1.3;fill:none"/>';
  const A = d => h += '<path d="' + d + '" style="stroke:' + P.line + ';stroke-width:1.3;fill:none" marker-end="url(#gcAr)"/>';
  const down = (a, my, bs) => { const X = N[a]; LN('M' + X.x + ' ' + (X.y + X.h / 2) + 'V' + my); const xs = bs.map(b => N[b].x); LN('M' + Math.min(...xs, X.x) + ' ' + my + 'H' + Math.max(...xs, X.x)); bs.forEach(b => LN('M' + N[b].x + ' ' + my + 'V' + (N[b].y - N[b].h / 2))); };
  const chain = ids => { for (let i = 0; i < ids.length - 1; i++) { const a = N[ids[i]], b = N[ids[i + 1]], hz = Math.abs(a.y - b.y) < 2; A(hz ? 'M' + (a.x + (b.x > a.x ? a.w / 2 : -a.w / 2)) + ' ' + a.y + 'H' + (b.x + (b.x > a.x ? -b.w / 2 : b.w / 2)) : 'M' + a.x + ' ' + (a.y + a.h / 2) + 'V' + (b.y - b.h / 2)); } };
  const mar = (a, b) => { const X = N[a], Y = N[b], l = X.x < Y.x ? [X, Y] : [Y, X]; h += '<path d="M' + (l[0].x + l[0].w / 2) + ' ' + X.y + 'H' + (l[1].x - l[1].w / 2) + '" style="stroke:' + P.mar + ';stroke-width:1.6;stroke-dasharray:3 2;fill:none"/>'; };
  h += '<defs><marker id="gcAr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M1 1L9 5L1 9" style="fill:none;stroke:' + P.line + ';stroke-width:1.6"/></marker></defs>';
  h += '<line x1="62" y1="40" x2="62" y2="1090" style="stroke:' + P.ax + ';stroke-width:1.2"/>';
  G.axis.forEach(([y, a, t]) => h += '<circle cx="62" cy="' + y + '" r="4" style="fill:' + P.axd + '"/><rect x="8" y="' + (y - 21) + '" width="108" height="14" rx="7" style="fill:' + P.axb + ';stroke:' + P.axs + ';stroke-width:.5"/><text x="62" y="' + (y - 11) + '" text-anchor="middle" style="fill:' + P.axt + ';font-size:9.5px">' + esc(t[li]) + '</text><text x="72" y="' + (y + 4) + '" style="fill:' + P.axn + ';font-size:10.5px;font-weight:600">' + L('a. ', 'AM ') + a + '</text>');
  h += '<text x="10" y="22" style="fill:' + P.axn + ';font-size:10.5px">' + esc(L('Anii lumii (text masoretic)', 'Years of the world (Masoretic text)')) + '</text>';
  G.nodes.forEach(n => box(n[0], n[1], n[2], nm(n), n[3]));
  const lines = []; mar('adam', 'eva');
  LN('M495 71V100'); LN('M290 100H525'); ['cain', 'abel', 'set'].forEach(b => LN('M' + N[b].x + ' 100V' + (N[b].y - N[b].h / 2)));
  chain(['set', 'enos', 'cainan', 'mah', 'iared', 'enoh', 'met', 'lameh']); A('M450 207V307');
  down('noe', 385, ['sem', 'ham', 'iafet']); down('sem', 458, ['s0', 's1', 's2', 's3']); down('ham', 458, ['h0', 'h1', 'h2']); down('iafet', 458, ['j0', 'j1', 'j2']);
  A('M300 485V521'); chain(['selah', 'eber', 'peleg', 'reu', 'serug', 'nahor0', 'terah']);
  mar('avraam', 'sara'); mar('agar', 'avraam'); LN('M820 717V751'); down('terah', 662, ['avraam', 'nahor', 'haran']);
  LN('M335 705V775H290V796'); LN('M500 726V804'); mar('isaac', 'rebeca'); down('isaac', 885, ['esau', 'iacov']); mar('iacov', 'rahela');
  let xx = 140; G.sons.forEach(([id, , t]) => { const w = G.ic[id] ? 92 : 56; box(id, xx + w / 2, 1080, t[li], 's', w); xx += w + 4; });
  LN('M560 946V1035'); LN('M168 1035H' + (xx - 32)); G.sons.forEach(([id]) => LN('M' + N[id].x + ' 1035V' + (N[id].y - N[id].h / 2)));
  GC.N = N;
  return '<svg class="gc-svg" viewBox="0 0 ' + G.w + ' ' + G.h + '" width="' + G.w + '" height="' + G.h + '">' + h + '</svg>';
}
function gcPicto(id, cx, cy, r, P) { const s = (r * 1.25) / 24; return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" style="fill:' + P.icb + ';stroke:' + P.icr + ';stroke-width:1.4"/><g transform="translate(' + (cx - 12 * s) + ' ' + (cy - 12 * s) + ') scale(' + s + ')">' + GCH.ic[id][0].map(d => '<path d="' + d + '" style="fill:none;stroke:' + P.ic + ';stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round"/>').join('') + '</g>'; }
function openGChart(id) {
  if (!window.GCH) return; GC.sel = id || '';
  gcClose(); const P = gcPal(), lg = [['p', L('Patriarhi', 'Patriarchs')], ['f', L('Femei', 'Women')], ['s', L('Cei 12 fii', 'The 12 sons')], ['o', L('Alte ramuri', 'Other branches')]];
  const page = document.createElement('div'); page.id = 'gcPage';
  page.innerHTML = '<div class="gc-top"><button class="cr-ib" id="gcX" aria-label="' + L('Înapoi', 'Back') + '">‹</button><b>' + L('Arbore genealogic', 'Family tree') + '</b><button data-gz="1.25" aria-label="+">+</button><button data-gz="0.8" aria-label="−">−</button><button data-gz="0">' + L('Tot', 'All') + '</button></div>' + gcTabs('c') + '<div class="gc-bar"><div class="gc-lg">' + lg.map(([k, t]) => '<span><i style="background:' + P.k[k][0] + '"></i>' + t + '</span>').join('') + '</div></div><div class="gc-vp" id="gcVp"><div class="gc-in" id="gcIn"></div></div><div class="gc-card" id="gcCard"></div><p class="hint">' + L('Anii lumii sunt calculați din vârstele din Geneza 5 și 11 (textul masoretic). De la Adam la cei 12 fii ai lui Iacov; restul, la „Toate genealogiile”.', 'Years of the world are computed from the ages in Genesis 5 and 11 (Masoretic text). From Adam to the 12 sons of Jacob; the rest under “All genealogies”.') + '</p>';
  document.body.appendChild(page); page.querySelector('#gcX').onclick = gcClose; gcTabsWire(page);
  { const body = page;
    const vp = body.querySelector('#gcVp'), inn = body.querySelector('#gcIn'); vp.style.background = P.bg;
    const draw = () => { inn.innerHTML = gcSvg(); inn.querySelectorAll('[data-gc]').forEach(g => g.onclick = e => { e.stopPropagation(); if (GC.moved || (e.type === 'click' && Date.now() - (+vp.dataset.tapped || 0) < 400)) return; GC.sel = g.dataset.gc; draw(); gcCard(body); gcPerson(GC.sel); }); };
    const ap = () => inn.style.transform = 'translate(' + GC.tx + 'px,' + GC.ty + 'px) scale(' + GC.sc + ')';
    const fit = () => { const r = vp.getBoundingClientRect(); GC.sc = Math.min(r.width / GCH.w, r.height / GCH.h); GC.tx = (r.width - GCH.w * GC.sc) / 2; GC.ty = 0; ap(); };
    const focus = id => { const n = GC.N[id], r = vp.getBoundingClientRect(); GC.sc = Math.max(.75, Math.min(1.1, r.width / 520)); GC.tx = r.width / 2 - n.x * GC.sc; GC.ty = r.height * .42 - n.y * GC.sc; ap(); };
    draw(); requestAnimationFrame(() => { if (GC.sel && GC.N[GC.sel]) focus(GC.sel); else fit(); gcCard(body); });
    const zoom = (f, cx, cy) => { const r = vp.getBoundingClientRect(); cx = cx == null ? r.width / 2 : cx; cy = cy == null ? r.height / 2 : cy; const ns = Math.max(.2, Math.min(3, GC.sc * f)); f = ns / GC.sc; GC.tx = cx - (cx - GC.tx) * f; GC.ty = cy - (cy - GC.ty) * f; GC.sc = ns; ap(); };
    body.querySelectorAll('[data-gz]').forEach(b => b.onclick = () => { const f = +b.dataset.gz; if (f) zoom(f); else fit(); });
    const pts = new Map(); let st = null;
    vp.onpointerdown = e => { vp.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); GC.moved = false; st = { tx: GC.tx, ty: GC.ty, sc: GC.sc, p: [...pts.values()].map(v => v.slice()) }; };
    vp.onpointermove = e => { if (!pts.has(e.pointerId) || !st) return; pts.set(e.pointerId, [e.clientX, e.clientY]); const p = [...pts.values()];
      if (p.length === 1 && st.p.length === 1) { const dx = p[0][0] - st.p[0][0], dy = p[0][1] - st.p[0][1]; if (Math.abs(dx) + Math.abs(dy) > 6) GC.moved = true; GC.tx = st.tx + dx; GC.ty = st.ty + dy; ap(); }
      else if (p.length >= 2 && st.p.length >= 2) { GC.moved = true; const d0 = Math.hypot(st.p[0][0] - st.p[1][0], st.p[0][1] - st.p[1][1]), d1 = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]), r = vp.getBoundingClientRect(), cx = (p[0][0] + p[1][0]) / 2 - r.left, cy = (p[0][1] + p[1][1]) / 2 - r.top;
        const ns = Math.max(.2, Math.min(3, st.sc * d1 / d0)), f = ns / st.sc; GC.sc = ns; GC.tx = cx - (cx - st.tx) * f; GC.ty = cy - (cy - st.ty) * f; ap(); } };
    vp.onpointerup = vp.onpointercancel = e => { const tap = e.type === 'pointerup' && pts.size === 1 && !GC.moved; pts.delete(e.pointerId); st = pts.size ? { tx: GC.tx, ty: GC.ty, sc: GC.sc, p: [...pts.values()].map(v => v.slice()) } : null; setTimeout(() => GC.moved = false, 30);
      if (tap) { try { vp.releasePointerCapture(e.pointerId); } catch (x) {} const el = document.elementFromPoint(e.clientX, e.clientY), g = el && el.closest && el.closest('[data-gc]'); if (g && g.onclick) { g.onclick({ stopPropagation() {} }); vp.dataset.tapped = Date.now(); } } };
    vp.onwheel = e => { e.preventDefault(); const r = vp.getBoundingClientRect(); zoom(e.deltaY < 0 ? 1.12 : .89, e.clientX - r.left, e.clientY - r.top); };
  }
}
function gcClose() { const p = document.getElementById('gcPage'); if (p) p.remove(); }
function ftNz(x) { return (x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
/* ---- full family tree (all genealogies from the people db): root = the oldest known ancestor, compact Reingold–Tilford layout ---- */
const FT = { up: null };
function ftName(i) { const p = PEOPLE[i]; return pShort(UI_EN ? (p.e || p.n) : p.n); }
function ftRoot(i) {
  if (!FT.up) FT.up = {};
  const go = (x, seen) => { if (FT.up[x]) return FT.up[x]; seen.add(x); let best = [x, 0];
    (PEOPLE[x].fa || []).forEach(f => { if (seen.has(f) || !PEOPLE[f]) return; const r = go(f, seen); if (r[1] + 1 > best[1]) best = [r[0], r[1] + 1]; });
    seen.delete(x); return FT.up[x] = best; };
  return go(i, new Set())[0];
}
function ftKind(p, line) {
  const r = p.r || '';
  if (/Femeie|Împărăteas|Soție|Proorociț|Sora |Mama /.test(r)) return 'f';
  if (line) return 'p';
  if (/Împărat|Faraon|Tetrarh|Judecător/.test(r)) return 's';
  if (/Preot|preot|Levit|Cântăreț/.test(r)) return 'v';
  return 'o';
}
function ftYr(y) { y = Math.round(y); return y < 0 ? (-y) + (UI_SW ? ' KK' : L(' î.Hr.', ' BC')) : y + (UI_SW ? ' BK' : L(' d.Hr.', ' AD')); }
/* years: from the timeline (Genesis 5 and 11 converted through Abraham; Finegan for patriarchs and judges; Thiele for kings); everyone else estimated between them by generations */
function ftYears(T) {
  const A = {}, C = window.CHRON; if (!C) return A;
  const ab = C.it.find(x => x[1] === 'Abraham'), ag = C.gi.find(x => x[1] === 'Abraham'), off = ab && ag ? ab[2] - ag[2] : -4114;
  const put = (it, y, k) => { if (it[4] === 'e' || it[4] === 's' || !it[1]) return; const i = crPersonIdx(it); if (i >= 0 && A[i] == null) A[i] = { y, k, t: it }; };
  C.gi.forEach(it => put(it, it[2] + off, 'g')); C.it.forEach(it => put(it, it[2], it[4]));
  /* Zerubbabel led the first return (Ezra 2:2; 3:8) */
  const ret = C.it.find(x => x[0].indexOf('întoarcerea') >= 0);
  if (ret) PEOPLE.forEach((p, i) => { if (/^Zorobabel/.test(p.n) && A[i] == null) A[i] = { y: ret[2] - 25, k: 'z', t: ret }; });
  return A;
}
function ftBuild(root) {
  if (FT.cache && FT.cache.root === root && FT.cache.li === trLi()) return FT.cache;
  const kids = {}, par = {}, dep = {}, order = [root]; dep[root] = 0; par[root] = -1;
  for (let q = 0; q < order.length; q++) { const v = order[q]; kids[v] = [];
    (PEOPLE[v].ch || []).forEach(c => { if (PEOPLE[c] && dep[c] == null) { dep[c] = dep[v] + 1; par[c] = v; kids[v].push(c); order.push(c); } }); }
  const line = new Set(); const jx = PEOPLE.findIndex(p => p.n === 'Isus');
  if (dep[jx] != null) { for (let x = jx; x >= 0; x = par[x]) line.add(x); (PEOPLE[jx].fa || []).forEach(f => { if (dep[f] != null) for (let x = f; x >= 0 && !line.has(x); x = par[x]) line.add(x); }); }
  const W = {}, H = {}, IC = {}, SP = {}, EX = {}, used = new Set(), bw = v => Math.max(52, ftName(v).length * 6.7 + 20);
  order.forEach(v => { const id = window.GCH ? gcIdOf(PEOPLE[v].n) : ''; IC[v] = id && GCH.ic[id] ? id : ''; W[v] = bw(v) + (IC[v] ? 30 : 0); H[v] = IC[v] ? 36 : 26; });
  order.forEach(v => { SP[v] = (PEOPLE[v].sp || []).filter(s => PEOPLE[s] && dep[s] == null && !used.has(s)).slice(0, 4); SP[v].forEach(s => { used.add(s); W[s] = bw(s); H[s] = 26; }); EX[v] = W[v] / 2 + SP[v].reduce((a, s) => a + 22 + W[s], 0); });
  /* 1. years */
  const AN = ftYears(), YR = {}, GEN = 30, has = Object.keys(AN).some(i => dep[i] != null);
  const down = {}; for (let q = order.length - 1; q >= 0; q--) { const v = order[q]; down[v] = AN[v] ? [AN[v].y, 0] : null; kids[v].forEach(c => { const d = down[c]; if (d && (!down[v] || d[1] + 1 < down[v][1])) down[v] = [d[0], d[1] + 1]; }); }
  order.forEach(v => { if (AN[v]) { YR[v] = { y: AN[v].y, a: AN[v] }; return; }
    let up = null; for (let x = par[v], d = 1; x >= 0; x = par[x], d++) if (AN[x]) { up = [AN[x].y, d]; break; }
    const dn = down[v]; let y;
    if (up && dn && dn[0] > up[0]) y = up[0] + (dn[0] - up[0]) * up[1] / (up[1] + dn[1]);
    else if (up) y = up[0] + GEN * up[1]; else if (dn) y = dn[0] - GEN * dn[1]; else y = dep[v] * GEN;
    YR[v] = { y }; });
  order.forEach(v => { if (!AN[v] && par[v] >= 0 && YR[v].y < YR[par[v]].y + 12) YR[v].y = YR[par[v]].y + 15; });
  /* 2. vertical scale: even spacing along the line of Jesus (or by generation), years interpolated between */
  const RQ = (FT.opt && FT.opt.rq) || 20, ref = [...new Set((RQ ? order : line.size ? [...line] : order).map(v => RQ ? Math.round(YR[v].y / RQ) * RQ : Math.round(YR[v].y)))].sort((a, b) => a - b), GS = (FT.opt && FT.opt.gs) || 56;
  const yOf = yr => { if (ref.length < 2) return 40 + (yr - (ref[0] || 0)) * 2;
    let i = 0; while (i < ref.length - 2 && ref[i + 1] < yr) i++;
    return 40 + (i + (yr - ref[i]) / Math.max(1, ref[i + 1] - ref[i])) * GS; };
  const Y = {}; order.forEach(v => { Y[v] = yOf(YR[v].y); if (par[v] >= 0 && Y[v] < Y[par[v]] + 46) Y[v] = Y[par[v]] + 46; });
  /* 3. horizontal: tidy tree whose contours are kept per 18-px band of height, so contemporaries sit side by side */
  const BS = 18, GAP = 14, off = {};
  const bands = v => { const a = Math.floor((Y[v] - H[v] / 2 - 6) / BS), b = Math.floor((Y[v] + H[v] / 2 + 6) / BS), r = []; for (let k = a; k <= b; k++) r.push(k); return r; };
  const CT = {}, GR = {};
  for (let q = order.length - 1; q >= 0; q--) { const v = order[q], m = new Map();
    /* childless brothers/sisters with no dated anchor are grouped in a small grid under the parent */
    const lv = kids[v].filter(c => !kids[c].length && !AN[c] && !SP[c].length), grid = lv.length >= 3 && !(FT.opt && FT.opt.ng);
    const ks = grid ? kids[v].filter(c => lv.indexOf(c) < 0) : kids[v];
    if (grid) { const cols = lv.length <= 4 ? 2 : 3, cw = [], rows = []; lv.forEach((c, j) => { const r = Math.floor(j / cols), k = j % cols; (rows[r] = rows[r] || []).push(c); cw[k] = Math.max(cw[k] || 0, W[c]); });
      const y0 = Math.max(Y[v] + 50, Math.min(...lv.map(c => Y[c]))), gm = new Map(), rel = {};
      rows.forEach((r, ri) => { let x = 16; r.forEach((c, k) => { rel[c] = x + cw[k] / 2; Y[c] = y0 + ri * 36; x += cw[k] + 10; }); });
      const gw = 16 + cw.reduce((a, b) => a + b + 10, 0) - 10;
      for (let k = Math.floor((y0 - 30) / BS); k <= Math.floor((y0 + (rows.length - 1) * 36 + 20) / BS); k++) gm.set(k, [0, gw]);
      CT['g' + v] = gm; GR[v] = { rows, rel, gw }; }
    let pos = []; const kk = grid ? ks.concat(['g' + v]) : ks;
    if (kk.length) { const acc = new Map();
      kk.forEach((c, j) => { const cm = CT[c]; let s = 0;
        if (j) { s = -Infinity; cm.forEach(([l], k) => { const a = acc.get(k); if (a) s = Math.max(s, a[1] - l + GAP); }); if (s === -Infinity) s = pos[j - 1]; }
        pos.push(s); cm.forEach(([l, r], k) => { const a = acc.get(k); acc.set(k, a ? [Math.min(a[0], l + s), Math.max(a[1], r + s)] : [l + s, r + s]); }); });
      const cx = c => typeof c === 'string' ? 16 : 0, mid = kk.length === 1 && grid ? pos[0] + 16 : (pos[0] + cx(kk[0]) + pos[pos.length - 1] + cx(kk[kk.length - 1])) / 2;
      kk.forEach((c, j) => { if (typeof c === 'string') GR[v].x = pos[j] - mid; else off[c] = pos[j] - mid; });
      if (grid) lv.forEach(c => off[c] = GR[v].x + GR[v].rel[c]);
      acc.forEach(([l, r], k) => m.set(k, [l - mid, r - mid])); kk.forEach(c => delete CT[c]); }
    bands(v).forEach(k => { const a = m.get(k), l = -W[v] / 2, r = EX[v]; m.set(k, a ? [Math.min(a[0], l), Math.max(a[1], r)] : [l, r]); });
    const add = (k, l, r) => { const a = m.get(k); m.set(k, a ? [Math.min(a[0], l), Math.max(a[1], r)] : [l, r]); };
    if (!(FT.opt && FT.opt.ns) && par[v] >= 0) for (let k = Math.floor((Y[par[v]] + 8) / BS); k <= Math.floor(Y[v] / BS); k++) add(k, -4, 4);
    if (!(FT.opt && FT.opt.ns) && ks.length) for (let k = Math.floor(Y[v] / BS); k <= Math.floor(Math.min(...ks.map(c => Y[c])) / BS); k++) add(k, -4, 4);
    /* keep the vertical stem from parent to its children clear */
    CT[v] = m; }
  let minL = Infinity; CT[root].forEach(([l]) => minL = Math.min(minL, l));
  const AX = has ? 140 : 24, X = {}; order.forEach(v => X[v] = v === root ? AX - minL : X[par[v]] + off[v]);
  const N = {}, spl = [], sps = []; let w = 0, h = 0;
  order.forEach(v => { N[v] = { x: X[v], y: Y[v], w: W[v], h: H[v] }; let r = X[v] + W[v] / 2;
    SP[v].forEach(s => { N[s] = { x: r + 22 + W[s] / 2, y: Y[v], w: W[s], h: 26, sp: v }; spl.push([r, Y[v], r + 22]); r += 22 + W[s]; sps.push(s); dep[s] = dep[v]; YR[s] = { y: YR[v].y, sp: 1 }; });
    w = Math.max(w, r + 24); h = Math.max(h, Y[v] + 50); });
  /* axis ticks */
  const ax = []; if (has) { let last = -1e9; const y0 = Math.min(...order.map(v => YR[v].y)), y1 = Math.max(...order.map(v => YR[v].y));
    for (let yr = Math.ceil(y0 / 100) * 100; yr <= y1; yr += 50) { const py = yOf(yr); if (py - last >= 34 && (yr % 100 === 0 || py - last >= 80)) { ax.push([py, yr]); last = py; } }
    const ev = []; const C = window.CHRON, ag = C && C.gi.find(x => x[1] === 'Abraham'), ab = C && C.it.find(x => x[1] === 'Abraham'), o = ag && ab ? ab[2] - ag[2] : -4114;
    if (C) { const f = (a, n) => { const it = a.find(x => x[0] === n); return it ? it[2] : null; };
      [[f(C.gi, 'Potopul') != null ? f(C.gi, 'Potopul') + o : null, L('Potopul', 'The Flood')], [f(C.it, 'Exodul din Egipt'), L('Exodul', 'The Exodus')], [f(C.it, 'Distrugerea Ierusalimului și a Templului'), L('Exilul în Babilon', 'Exile to Babylon')]].forEach(e => { if (e[0] != null && e[0] >= y0 && e[0] <= y1) ev.push([yOf(e[0]), e[0], e[1]]); }); }
    ax.ev = ev; }
  FT.cache = { root, li: trLi(), kids, par, dep, order, all: order.concat(sps), line, N, spl, IC, YR, ax, has, GR, w, h };
  return FT.cache;
}
function ftSvg(T) {
  const P = gcPal(), N = T.N; let h = '';
  const col = k => k === 'v' ? (P.bg === '#f6f0e2' ? ['#b7cde3', '#1d3550'] : ['#9fb3c8', '#16222f', '#7f97b0']) : P.k[k];
  if (!T.lk) { T.lk = {}; const top = c => N[c].y - N[c].h / 2;
    T.order.forEach(v => { const ks = T.kids[v]; if (!ks.length) return; const a = N[v], pb = a.y + a.h / 2, g = T.GR[v], my = Math.max(pb + 8, Math.min(...ks.map(top)) - 12);
      ks.forEach(c => { if (g && g.rel[c] != null) { const sx = a.x + g.x + 6, ry = top(c) - 6; T.lk[c] = 'M' + a.x + ' ' + pb + 'V' + my + 'H' + sx + 'V' + ry + 'H' + N[c].x + 'V' + top(c); }
        else T.lk[c] = 'M' + a.x + ' ' + pb + 'V' + my + 'H' + N[c].x + 'V' + top(c); }); }); }
  const ks = Object.keys(T.lk);
  h += '<path d="' + ks.map(c => T.lk[c]).join('') + '" style="stroke:' + P.line + ';stroke-width:1.2;fill:none"/>';
  h += '<path d="' + T.spl.map(([x, y, x2]) => 'M' + x + ' ' + y + 'H' + x2).join('') + '" style="stroke:' + P.mar + ';stroke-width:1.6;stroke-dasharray:3 2;fill:none"/>';
  h += '<g id="ftHi"></g><g class="ft-hits">' + ks.map(c => '<path data-lk="' + c + '" d="' + T.lk[c] + '"/>').join('') + '</g>';
  T.all.forEach(v => { const n = N[v], p = PEOPLE[v], k = ftKind(p, T.line.has(v)), c = col(k), ic = T.IC[v];
    let g = '<g class="gc-n" data-ft="' + v + '"><rect x="' + (n.x - n.w / 2) + '" y="' + (n.y - n.h / 2) + '" width="' + n.w + '" height="' + n.h + '" rx="7" style="fill:' + c[0] + ';stroke:' + (c[2] || 'rgba(127,127,127,.35)') + ';stroke-width:' + (c[2] ? 1.1 : .6) + '"/>';
    let tx = n.x; if (ic) { g += gcPicto(ic, n.x - n.w / 2 + n.h * .5 + 2, n.y, n.h * .4, P); tx = n.x + n.h * .4; }
    h += g + '<text x="' + tx + '" y="' + (n.y + 4) + '" text-anchor="middle" style="fill:' + c[1] + ';font-size:' + (ic ? 12.5 : 11.5) + 'px;font-weight:' + (k === 'p' || ic ? 600 : 400) + '">' + esc(ftName(v)) + '</text></g>'; });
  return '<svg class="gc-svg ft-svg" viewBox="0 0 ' + T.w + ' ' + T.h + '" style="width:' + T.w + 'px!important;height:' + T.h + 'px!important">' + h + '<rect id="ftSel" x="0" y="0" width="0" height="0" rx="9" style="fill:none;stroke:' + P.sel + ';stroke-width:3;pointer-events:none"/></svg>';
}
function ftAxSvg(T) {
  const P = gcPal(); let h = '';
  if (T.has) { const ax = T.ax;
    h += '<line x1="62" y1="20" x2="62" y2="' + (T.h - 20) + '" style="stroke:' + P.ax + ';stroke-width:1.2"/>';
    ax.forEach(([y, yr]) => h += '<line x1="56" y1="' + y + '" x2="68" y2="' + y + '" style="stroke:' + P.ax + ';stroke-width:1"/><text x="54" y="' + (y + 3.5) + '" text-anchor="end" style="fill:' + P.axn + ';font-size:10px;font-weight:600">' + esc(ftYr(yr).replace(' î.Hr.', '').replace(' BC', '').replace(' KK', '')) + '</text>');
    ax.ev.forEach(([y, yr, t]) => h += '<circle cx="62" cy="' + y + '" r="4" style="fill:' + P.axd + '"/><rect x="' + (68 - (t.length * 5.4 + 12) / 2) + '" y="' + (y - 22) + '" width="' + (t.length * 5.4 + 12) + '" height="14" rx="7" style="fill:' + P.axb + ';stroke:' + P.axs + ';stroke-width:.5"/><text x="68" y="' + (y - 12) + '" text-anchor="middle" style="fill:' + P.axt + ';font-size:9.5px">' + esc(t) + '</text>');
    h += '<text x="8" y="14" style="fill:' + P.axn + ';font-size:10px">' + esc(L('î.Hr. (aprox.)', 'BC (approx.)')) + '</text>'; }
  return '<svg class="ft-axs" viewBox="0 0 130 ' + T.h + '" style="width:130px!important;height:' + T.h + 'px!important"><rect x="0" y="0" width="128" height="' + T.h + '" style="fill:' + P.bg + ';opacity:.88"/>' + h + '</svg>';
}
function ftYrTxt(T, v) {
  const r = T.YR[v]; if (!r || !T.has || r.sp) return '';
  const a = r.a; if (!a) return '≈ ' + ftYr(r.y) + ' · ' + L('estimat după generații', 'estimated from generations');
  const it = a.t, src = (it[8] || [])[0], sn = src === 'thiele' ? 'Thiele' : src === 'finegan' ? 'Finegan' : '';
  if (a.k === 'g') return L('născut ', 'born ') + ftYr(r.y) + ' · ' + L('din anii din Geneza 5 și 11', 'from the years in Genesis 5 and 11');
  if (a.k === 'k' || a.k === 'j') return (a.k === 'k' ? L('domnie ', 'reign ') : L('judecător ', 'judge ')) + ftYr(it[2]) + '–' + ftYr(it[3]) + (sn ? ' · ' + sn : '');
  if (a.k === 'z') return L('conduce întoarcerea din exil, ', 'leads the return from exile, ') + ftYr(it[2]) + ' (Ezra 2:2)';
  return (a.k === 'p' ? L('născut ', 'born ') : '') + ftYr(it[2]) + (sn ? ' · ' + sn : '');
}
function ftSpW(T, v) { let w = 0; T.all.forEach(s => { const n = T.N[s]; if (n && n.sp === v) w += 22 + n.w; }); return w; }
function ftHi(body, T, links, boxes) {
  const g = body.querySelector('#ftHi'), P = gcPal(); if (!g) return;
  g.innerHTML = links.map(c => '<path d="' + T.lk[c] + '" style="stroke:' + P.sel + ';stroke-width:3.2;fill:none;stroke-linecap:round;stroke-linejoin:round"/>').join('') + (boxes || []).map(v => { const n = T.N[v]; return '<rect x="' + (n.x - n.w / 2 - 3) + '" y="' + (n.y - n.h / 2 - 3) + '" width="' + (n.w + 6) + '" height="' + (n.h + 6) + '" rx="9" style="fill:' + P.sel + ';opacity:.35"/>'; }).join('');
}
function ftLink(body, T, c) {
  const pa = T.par[c], c0 = body.querySelector('#gcCard'), sel = body.querySelector('#ftSel'); if (pa == null || pa < 0 || !c0) return;
  if (sel) sel.setAttribute('width', 0); ftHi(body, T, [c], [pa, c]);
  const ch = PEOPLE[c], fem = ftKind(ch) === 'f', l = S.lang === 'en' ? 'en' : 'ro';
  c0.innerHTML = '<div class="gc-tx"><b>' + esc(ftName(pa)) + ' → ' + esc(ftName(c)) + '</b><i> · ' + esc(L('generațiile ', 'generations ') + (T.dep[pa] + 1) + '–' + (T.dep[c] + 1)) + '</i><p>' + esc(fem ? L(ftName(c) + ' este fiica lui ' + ftName(pa) + '.', ftName(c) + ' is the daughter of ' + ftName(pa) + '.') : L(ftName(c) + ' este fiul lui ' + ftName(pa) + '.', ftName(c) + ' is the son of ' + ftName(pa) + '.')) + '</p><button class="tr-ref gc-pp" data-fl="' + pa + '">↑ ' + esc(ftName(pa)) + '</button> <button class="tr-ref gc-pp" data-fl="' + c + '">↓ ' + esc(ftName(c)) + '</button> ' + pRefBtn(ch.f, l) + '</div>';
  c0.querySelectorAll('[data-fl]').forEach(b => b.onclick = () => ftCard(body, T, +b.dataset.fl));
  const rb = c0.querySelector('.cs-v'); if (rb) rb.onclick = () => { document.documentElement.classList.add('sheet-over'); openChapter(+rb.dataset.g); };
}
function ftCard(body, T, v) {
  const c = body.querySelector('#gcCard'); if (!c) return; const sel = body.querySelector('#ftSel');
  if (v == null || !T.N[v]) { if (sel) sel.setAttribute('width', 0); ftHi(body, T, []); c.innerHTML = '<div class="gc-tx"><b>' + esc(L(T.all.length + ' de persoane', T.all.length + ' people')) + '</b><p>' + L('Atinge o cutie sau o linie. Caută un nume mai sus. Verde = linia lui Isus (Matei 1; Luca 3).', 'Tap a box or a line. Search a name above. Green = the line of Jesus (Matthew 1; Luke 3).') + '</p></div>'; return; }
  ftHi(body, T, [v, ...(T.kids[v] || [])].filter(x => T.lk[x])); const n = T.N[v], p = PEOPLE[v]; if (sel) { sel.setAttribute('x', n.x - n.w / 2 - 3); sel.setAttribute('y', n.y - n.h / 2 - 3); sel.setAttribute('width', n.w + 6); sel.setAttribute('height', n.h + 6); }
  const l = S.lang === 'en' ? 'en' : 'ro', pa = T.par[v], ks = T.kids[v] || [], ic = T.IC[v], note = ic && GCH.nt[ic] ? GCH.nt[ic][trLi()] : '';
  const rel = n.sp != null ? L('Soție/soț: ', 'Spouse: ') + ftName(n.sp) : (pa >= 0 ? L('Părinte: ', 'Parent: ') + ftName(pa) : '') + (ks.length ? (pa >= 0 ? ' · ' : '') + L('Copii: ', 'Children: ') + ks.slice(0, 4).map(ftName).join(', ') + (ks.length > 4 ? ' +' + (ks.length - 4) : '') : '');
  c.innerHTML = (ic ? '<svg class="gc-big" viewBox="0 0 60 60">' + gcPicto(ic, 30, 30, 27, gcPal()) + '</svg>' : '') + '<div class="gc-tx"><b>' + esc(ftName(v)) + '</b><i> · ' + esc(ic ? GCH.ic[ic][1][trLi()] : L('generația ', 'generation ') + (T.dep[v] + 1)) + (p.r && p.r !== 'Bărbat' && !UI_EN ? ' · ' + esc(p.r) : '') + '</i>' + (ftYrTxt(T, v) ? '<p class="ft-yr">🕰 ' + esc(ftYrTxt(T, v)) + '</p>' : '') + '<p>' + esc(note ? note + ' ' + rel : rel) + '</p><button class="tr-ref gc-pp" data-fp="' + v + '">👤 ' + L('Fișa persoanei', 'Person card') + '</button> ' + pRefBtn(p.f, l) + '</div>';
  c.querySelector('[data-fp]').onclick = () => { document.documentElement.classList.add('sheet-over'); openPerson(v); };
  const rb = c.querySelector('.cs-v'); if (rb) rb.onclick = () => { document.documentElement.classList.add('sheet-over'); openChapter(+rb.dataset.g); };
}
function gcPanZoom(vp, inn, dims, byW, onTap, onAp) {
  const ap = () => { inn.style.transform = 'translate(' + GC.tx + 'px,' + GC.ty + 'px) scale(' + GC.sc + ')'; if (onAp) onAp(); };
  const fit = () => { const r = vp.getBoundingClientRect(), d = dims(); GC.sc = Math.max(.08, byW ? r.width / d.w : Math.min(r.width / d.w, r.height / d.h)); GC.tx = (r.width - d.w * GC.sc) / 2; GC.ty = 0; ap(); };
  const focus = n => { const r = vp.getBoundingClientRect(); GC.sc = Math.max(.75, Math.min(1.1, r.width / 520)); GC.tx = r.width / 2 - n.x * GC.sc; GC.ty = r.height * .42 - n.y * GC.sc; ap(); };
  const zoom = (f, cx, cy) => { const r = vp.getBoundingClientRect(); cx = cx == null ? r.width / 2 : cx; cy = cy == null ? r.height / 2 : cy; const ns = Math.max(.08, Math.min(3, GC.sc * f)); f = ns / GC.sc; GC.tx = cx - (cx - GC.tx) * f; GC.ty = cy - (cy - GC.ty) * f; GC.sc = ns; ap(); };
  const pts = new Map(); let st = null;
  vp.onpointerdown = e => { vp.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); GC.moved = false; st = { tx: GC.tx, ty: GC.ty, sc: GC.sc, p: [...pts.values()].map(v => v.slice()) }; };
  vp.onpointermove = e => { if (!pts.has(e.pointerId) || !st) return; pts.set(e.pointerId, [e.clientX, e.clientY]); const p = [...pts.values()];
    if (p.length === 1 && st.p.length === 1) { const dx = p[0][0] - st.p[0][0], dy = p[0][1] - st.p[0][1]; if (Math.abs(dx) + Math.abs(dy) > 6) GC.moved = true; GC.tx = st.tx + dx; GC.ty = st.ty + dy; ap(); }
    else if (p.length >= 2 && st.p.length >= 2) { GC.moved = true; const d0 = Math.hypot(st.p[0][0] - st.p[1][0], st.p[0][1] - st.p[1][1]), d1 = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]), r = vp.getBoundingClientRect(), cx = (p[0][0] + p[1][0]) / 2 - r.left, cy = (p[0][1] + p[1][1]) / 2 - r.top;
      const ns = Math.max(.08, Math.min(3, st.sc * d1 / d0)), f = ns / st.sc; GC.sc = ns; GC.tx = cx - (cx - st.tx) * f; GC.ty = cy - (cy - st.ty) * f; ap(); } };
  vp.onpointerup = vp.onpointercancel = e => { const tap = e.type === 'pointerup' && pts.size === 1 && !GC.moved; pts.delete(e.pointerId); st = pts.size ? { tx: GC.tx, ty: GC.ty, sc: GC.sc, p: [...pts.values()].map(v => v.slice()) } : null; setTimeout(() => GC.moved = false, 30);
    if (tap && onTap) { try { vp.releasePointerCapture(e.pointerId); } catch (x) {} onTap(document.elementFromPoint(e.clientX, e.clientY)); } };
  vp.onwheel = e => { e.preventDefault(); const r = vp.getBoundingClientRect(); zoom(e.deltaY < 0 ? 1.12 : .89, e.clientX - r.left, e.clientY - r.top); };
  return { ap, fit, focus, zoom };
}
function openFTree(pi) {
  if (!window.PEOPLE) { loadPeople(() => window.PEOPLE && openFTree(pi)); return; }
  if (!window.CHRON && typeof loadChron === 'function' && !FT.cw) { FT.cw = 1; loadChron(() => openFTree(pi)); return; } FT.cw = 0;
  gcClose(); const root = ftRoot(pi), T = ftBuild(root), P = gcPal();
  const lg = [['p', L('Linia lui Isus', 'Line of Jesus')], ['s', L('Regi, judecători', 'Kings, judges')], ['v', L('Preoți, leviți', 'Priests, Levites')], ['f', L('Femei', 'Women')], ['o', L('Alții', 'Others')]];
  const pc = k => k === 'v' ? (P.bg === '#f6f0e2' ? '#b7cde3' : '#9fb3c8') : P.k[k][0];
  const page = document.createElement('div'); page.id = 'gcPage';
  page.innerHTML = '<div class="gc-top"><button class="cr-ib" id="gcX" aria-label="' + L('Înapoi', 'Back') + '">‹</button><b>' + L('Arbore genealogic', 'Family tree') + '</b><button data-gz="1.25" aria-label="+">+</button><button data-gz="0.8" aria-label="−">−</button><button data-gz="0">' + L('Tot', 'All') + '</button></div>' + gcTabs(GCH && gcIdOf(PEOPLE[pi].n) ? 'f' : 'f', pi) + '<div class="gc-bar"><input id="ftQ" class="ft-q" type="search" placeholder="' + esc(L('Caută în arbore…', 'Search the tree…')) + '"><div class="ft-res" id="ftRes"></div><div class="gc-lg">' + lg.map(([k, t]) => '<span><i style="background:' + pc(k) + '"></i>' + t + '</span>').join('') + '</div></div><div class="gc-vp" id="gcVp"><div class="gc-in" id="gcIn"></div></div><div class="gc-card" id="gcCard"></div><p class="hint">' + L('Anii: Geneza 5 și 11 (text masoretic), Finegan (patriarhi, judecători), Thiele (regi); ceilalți sunt estimați după generații. Familia: STEPBible TIPNR, pornind de la cel mai vechi strămoș cunoscut' + (root === pi ? '' : ' (' + ftName(root) + ')') + '. Fiecare persoană apare o dată, sub primul părinte găsit.', 'Years: Genesis 5 and 11 (Masoretic), Finegan (patriarchs, judges), Thiele (kings); the rest estimated by generations. Family: STEPBible TIPNR, from the oldest known ancestor' + (root === pi ? '' : ' (' + ftName(root) + ')') + '. Each person appears once, under the first parent found.') + '</p>';
  document.body.appendChild(page); page.querySelector('#gcX').onclick = gcClose; gcTabsWire(page, pi);
  const vp = page.querySelector('#gcVp'), inn = page.querySelector('#gcIn'); vp.style.background = P.bg;
  inn.innerHTML = ftSvg(T); let axl = null; if (T.has) { axl = document.createElement('div'); axl.className = 'ft-ax'; axl.innerHTML = ftAxSvg(T); vp.appendChild(axl); }
  const pz = gcPanZoom(vp, inn, () => T, 1, el => { if (!el || !el.closest) return; const g = el.closest('[data-ft]'); if (g) { ftCard(page, T, +g.dataset.ft); return; } const k = el.closest('[data-lk]'); if (k) ftLink(page, T, +k.dataset.lk); }, () => { if (axl) axl.style.transform = 'translate(0,' + GC.ty + 'px) scale(' + Math.max(.55, Math.min(1.2, GC.sc)) + ',' + GC.sc + ')'; });
  page.querySelectorAll('[data-gz]').forEach(b => b.onclick = () => { const f = +b.dataset.gz; if (f) pz.zoom(f); else pz.fit(); });
  const go = v => { pz.focus(T.N[v]); ftCard(page, T, v); };
  const q = page.querySelector('#ftQ'), res = page.querySelector('#ftRes');
  q.oninput = () => { const s = ftNz(q.value.trim()); if (s.length < 2) { res.innerHTML = ''; return; }
    const hits = T.all.filter(v => ftNz(PEOPLE[v].n).includes(s) || ftNz(PEOPLE[v].e || '').includes(s)).slice(0, 8);
    res.innerHTML = hits.length ? hits.map(v => '<button data-fq="' + v + '">' + esc(ftName(v)) + ' <small>' + (T.dep[v] + 1) + '</small></button>').join('') : '<small>' + L('Nu e în acest arbore', 'Not in this tree') + '</small>'; };
  res.onclick = e => { const b = e.target.closest('[data-fq]'); if (!b) return; res.innerHTML = ''; q.value = ''; q.blur(); go(+b.dataset.fq); };
  requestAnimationFrame(() => { if (T.N[pi]) go(pi); else { pz.fit(); ftCard(page, T, null); } });
}
function gcTabs(on, pi) {
  return '<div class="gc-tabs"><button data-gt="c"' + (on === 'c' ? ' class="on"' : '') + '>' + L('Planșa ilustrată', 'Illustrated chart') + '</button><button data-gt="f"' + (on === 'f' ? ' class="on"' : '') + '>' + L('Toate genealogiile', 'All genealogies') + '</button></div>';
}
function gcTabsWire(page, pi) {
  page.querySelectorAll('[data-gt]').forEach(b => b.onclick = () => { if (b.classList.contains('on')) return;
    if (b.dataset.gt === 'f') { loadPeople(() => { const n = GCH && GCH.nodes.find(x => x[0] === GC.sel); let i = pi; if (i == null || i < 0) { const dbn = n ? n[6] : GCH && GCH.sonDb && GCH.sonDb[GC.sel]; i = PEOPLE.findIndex(p => p.n === (dbn || 'Avraam')); } openFTree(i); }); }
    else openGChart(pi != null && pi >= 0 ? gcIdOf(PEOPLE[pi].n) || 'avraam' : 'avraam'); });
}
function gcCard(body) {
  const c = body.querySelector('#gcCard'), G = GCH, li = trLi(), id = GC.sel; if (!c) return;
  if (!id) { c.innerHTML = '<div class="gc-tx"><b>' + L('Atinge o cutie', 'Tap a box') + '</b><p>' + L('Trage ca să te miști pe planșă; ciupește sau folosește + și − pentru zoom.', 'Drag to move around; pinch or use + and − to zoom.') + '</p></div>'; return; }
  const n = G.nodes.find(x => x[0] === id), son = G.sons.find(x => x[0] === id), name = n ? n[4][li] : son[2][li], P = gcPal();
  let note = (G.nt[id] || [])[li] || ''; if (!note && son) { const mo = G.nodes.find(x => x[0] === son[1]); note = UI_SW ? 'Mwana wa Yakobo na ' + mo[4][2] + '.' : L('Fiul lui Iacov și al ' + ({ lea: 'Leei', rahela: 'Rahelei', bilha: 'Bilhei', zilpa: 'Zilpei' })[son[1]] + '.', 'Son of Jacob and ' + mo[4][1] + '.'); }
  if (!note && n && n[3] === 'n') note = UI_SW ? 'Taifa katika Jedwali la Mataifa (Mwanzo 10).' : L('Popor din Tabla popoarelor (Geneza 10).', 'A people in the Table of Nations (Genesis 10).');
  const r = n ? n[5] : [1, 35, 23], g = G0(r), ic = G.ic[id];
  c.innerHTML = (ic ? '<svg class="gc-big" viewBox="0 0 60 60">' + gcPicto(id, 30, 30, 27, P) + '</svg>' : '') + '<div class="gc-tx"><b>' + esc(name) + '</b>' + (ic ? '<i> · ' + esc(ic[1][li]) + '</i>' : '') + '<p>' + esc(note) + '</p><button class="tr-ref gc-pp" data-gp="' + id + '">👤 ' + L('Fișa persoanei', 'Person card') + '</button> <button class="tr-ref" data-g="' + g + '">' + I.book + esc(label(g, S.lang === 'en' ? 'en' : 'ro')) + '</button></div>';
  c.querySelector('.tr-ref:not(.gc-pp)').onclick = () => { document.documentElement.classList.add('sheet-over'); openChapter(g); };
  c.querySelector('.gc-pp').onclick = () => gcPerson(id);
}
/* tap on a box in the chart → the full person card (life, family, verses) */
function gcPerson(id) { const G = window.GCH; if (!G) return; const n = G.nodes.find(x => x[0] === id), dbn = n ? n[6] : G.sonDb[id]; if (!dbn) return;
  loadPeople(() => { if (!window.PEOPLE) return; const i = PEOPLE.findIndex(p => p.n === dbn); if (i >= 0) openPerson(i); }); }
function G0(r) { return G(r[0] - 1, r[1] - 1, r[2] - 1); }
function treeIdOf(pn) { if (!window.TREE) return ''; for (const id in TREE.p) { const want = id in TREE_PN ? TREE_PN[id] : TREE.p[id][0]; if (want && want === pn) return id; } return ''; }
function treeFor(b, c) { return window.TREE ? TREE_AT[b + ':' + c] || '' : ''; }
const TRS = { e: 0, i: 0 };
function trName(id) { const p = TREE.p[id]; return p ? p[UI_SW ? 2 : UI_EN ? 1 : 0] : id; }
function trLi() { return UI_SW ? 2 : UI_EN ? 1 : 0; }
function openTree(id) {
  if (!window.TREE) return; document.documentElement.classList.toggle('sheet-over', !!document.getElementById('chron'));
  if (id) TREE.ep.forEach((e, ei) => { const k = e[1].indexOf(id); if (k >= 0) { TRS.e = ei; TRS.i = k; } });
  openSheet('🌳 ' + L('Arbore genealogic', 'Family tree'), '<div class="tr-ep" id="trEp">' + TREE.ep.map((e, i) => '<button data-te="' + i + '">' + esc(e[0][trLi()]) + '</button>').join('') + '</div><div class="tr-wrap" id="trWrap"></div><div class="tr-card" id="trCard"></div><div class="tr-nav"><button id="trDn">↓ ' + L('Tatăl', 'Father') + '</button><button id="trUp">' + L('Fiul', 'Son') + ' ↑</button></div><p class="hint">' + L('Vârstele și anii la nașterea fiului sunt numerele din textul masoretic (Geneza 5; 11). De la David la Isus: linia din Matei 1; Luca 3 o urmează prin Natan.', 'Ages and the father’s age at the son’s birth are the numbers of the Masoretic text (Genesis 5; 11). David to Jesus: the line of Matthew 1; Luke 3 follows it through Nathan.') + '</p>', body => {
    body.querySelector('#trEp').onclick = e => { const b = e.target.closest('[data-te]'); if (!b) return; TRS.e = +b.dataset.te; TRS.i = 0; trDraw(body, true); };
    body.querySelector('#trUp').onclick = () => { const n = TREE.ep[TRS.e][1].length; if (TRS.i < n - 1) TRS.i++; else if (TRS.e < TREE.ep.length - 1) { TRS.e++; TRS.i = 0; } trDraw(body, true); hap(1); };
    body.querySelector('#trDn').onclick = () => { if (TRS.i > 0) TRS.i--; else if (TRS.e > 0) { TRS.e--; TRS.i = TREE.ep[TRS.e][1].length - 1; } trDraw(body, true); hap(1); };
    trDraw(body, true);
  });
}
function trDraw(body, scroll) {
  const ids = TREE.ep[TRS.e][1], n = ids.length, li = trLi(), W = 360, step = 72, top = 210, H = top + (n - 1) * step + 90, bot = H - 70;
  body.querySelectorAll('#trEp button').forEach((b, i) => b.classList.toggle('on', i === TRS.e));
  const TX = y => 180 + Math.sin(y / 55) * 7, leaf = (x, y, a, s, c) => '<path d="M0 0C' + 4 * s + ' ' + -5 * s + ' ' + 12 * s + ' ' + -5 * s + ' ' + 16 * s + ' 0C' + 12 * s + ' ' + 5 * s + ' ' + 4 * s + ' ' + 5 * s + ' 0 0Z" fill="' + c + '" transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + a + ')"/>';
  let h = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" class="tr-svg"><defs><linearGradient id="trBark" x1="0" x2="1"><stop offset="0" stop-color="#3b2716"/><stop offset="1" stop-color="#7a5634"/></linearGradient></defs>';
  const cr = [[180, 90, 76], [116, 118, 52], [244, 118, 54], [150, 58, 48], [214, 60, 46], [86, 160, 38], [274, 160, 40], [180, 140, 58]];
  cr.forEach(([x, y, r]) => h += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#1d3b25"/>'); cr.forEach(([x, y, r]) => h += '<circle cx="' + (x - r * .2) + '" cy="' + (y - r * .25) + '" r="' + r * .7 + '" fill="#27502f"/>');
  for (let i = 0; i < 80; i++) { const a = i * 2.4, rr = 20 + (i * 37 % 86); h += leaf(180 + Math.cos(a) * rr * 1.3, 110 + Math.sin(a) * rr * .62, (i * 53) % 360, .9, i % 3 ? '#3B6D11' : '#639922'); }
  h += '<path d="M150 ' + (H - 10) + 'C155 ' + (H - 50) + ' 165 ' + (H - 90) + ' 168 ' + (H - 140) + 'C172 ' + (H * .55) + ' 160 ' + (H * .4) + ' 170 ' + 200 + 'C176 160 172 130 176 100L186 100C190 130 196 160 192 200C200 ' + (H * .4) + ' 190 ' + (H * .55) + ' 194 ' + (H - 140) + 'C196 ' + (H - 90) + ' 206 ' + (H - 50) + ' 214 ' + (H - 10) + 'Z" fill="url(#trBark)"/>';
  for (let y = 140; y < H - 40; y += 40) h += '<path d="M' + (174 + (y / 40 | 0) % 3 * 3) + ' ' + y + 'q4 12 0 24" style="stroke:#2a1a0e;stroke-width:1.2" fill="none" opacity=".7"/>';
  [[150, 110], [160, 128], [205, 250], [212, 232], [182, 182]].forEach(([a, b]) => h += '<path d="M' + a + ' ' + (H - 10) + 'Q' + (a + b) / 2 + ' ' + (H - 6) + ' ' + b + ' ' + (H - 2) + '" style="stroke:#4a3220;stroke-width:4" fill="none" stroke-linecap="round"/>');
  h += '<rect x="0" y="' + (H - 10) + '" width="' + W + '" height="10" fill="#1a2416"/>';
  ids.forEach((id, i) => { const p = TREE.p[id], y = bot - i * step, x = TX(y), sib = p[6] || [], on = i === TRS.i;
    sib.slice(0, 4).forEach((sb, j) => { const Lf = j % 2 === 0, ex = Lf ? x - 112 - (j >> 1) * 6 : x + 112 + (j >> 1) * 6, ey = y - 18 - (j >> 1) * 36;
      h += '<path d="M' + x + ' ' + y + 'C' + (x + (Lf ? -40 : 40)) + ' ' + (y - 4) + ' ' + (ex + (Lf ? 40 : -40)) + ' ' + (ey + 6) + ' ' + ex + ' ' + ey + '" style="stroke:#5a3d24;stroke-width:4" fill="none" stroke-linecap="round"/>';
      for (let k = 0; k < 5; k++) h += leaf(ex + (Lf ? -1 : 1) * (k * 7 - 14), ey - 6 + (k % 2) * 10, (Lf ? 200 : -20) + k * 25, .8, k % 2 ? '#3B6D11' : '#639922');
      h += '<g class="tr-sib" data-ts="' + i + ':' + j + '"><path d="M' + (ex - 34) + ' ' + (ey - 8) + 'C' + (ex - 12) + ' ' + (ey - 25) + ' ' + (ex + 14) + ' ' + (ey - 23) + ' ' + (ex + 36) + ' ' + (ey - 6) + 'C' + (ex + 14) + ' ' + (ey + 10) + ' ' + (ex - 14) + ' ' + (ey + 8) + ' ' + (ex - 34) + ' ' + (ey - 8) + 'Z" fill="#2f6b34" style="stroke:#97C459;stroke-width:.8"/><text x="' + (ex + 1) + '" y="' + (ey - 3) + '" text-anchor="middle" fill="#EAF3DE" font-size="10.5">' + esc(sb[li]) + '</text></g>'; });
    h += '<g class="tr-p" data-tp="' + i + '"><circle cx="' + x + '" cy="' + y + '" r="' + (on ? 19 : 15) + '" fill="' + (on ? '#EF9F27' : '#3a2c17') + '" style="stroke:#FAC775;stroke-width:1.5"/><text x="' + x + '" y="' + (y + 4) + '" text-anchor="middle" fill="' + (on ? '#412402' : '#FAC775') + '" font-size="11" font-weight="600">' + esc(trName(id).slice(0, 2)) + '</text>' +
      '<text x="' + x + '" y="' + (y + 33) + '" text-anchor="middle" fill="' + (on ? '#FAEEDA' : '#d9d1bf') + '" font-size="12">' + esc(trName(id)) + '</text></g>'; });
  h += '</svg>';
  const wrap = body.querySelector('#trWrap'); wrap.innerHTML = h;
  wrap.querySelectorAll('[data-tp]').forEach(g => g.onclick = () => { TRS.i = +g.dataset.tp; trDraw(body); });
  wrap.querySelectorAll('[data-ts]').forEach(g => g.onclick = () => { const [i, j] = g.dataset.ts.split(':').map(Number); trCard(body, ids[i], j); });
  trCard(body, ids[TRS.i]);
  if (scroll) { const sel = wrap.querySelector('[data-tp="' + TRS.i + '"]'), sc = body.closest('#sheetBody') || body; if (sel) setTimeout(() => { const r = sel.getBoundingClientRect(), rb = sc.getBoundingClientRect(); sc.scrollTop += r.top - rb.top - rb.height * .35; }, 30); }
}
function trCard(body, id, sib) {
  const p = TREE.p[id], li = trLi(), ids = TREE.ep[TRS.e][1], k = ids.indexOf(id), next = TREE.p[ids[k + 1]] || (TREE.ep[TRS.e + 1] && k === ids.length - 1 ? TREE.p[TREE.ep[TRS.e + 1][1][0]] : null);
  let nm, t = '';
  if (sib != null) { nm = p[6][sib][li]; t = L('Frate al lui ', 'Brother of ', ) + trName(id) + '.'; if (UI_SW) t = 'Ndugu wa ' + trName(id) + '.'; }
  else {
    nm = trName(id); const note = p[7] && TREE.n[p[7]]; if (note) t = note[li];
    const ex = []; if (p[3]) ex.push(UI_SW ? 'Aliishi miaka ' + p[3] + '.' : L('A trăit ' + p[3] + ' de ani.', 'Lived ' + p[3] + ' years.'));
    if (next && next[4]) ex.push(UI_SW ? 'Alimzaa ' + next[2] + ' akiwa na miaka ' + next[4] + '.' : L('Tatăl lui ' + next[0] + ' la ' + next[4] + ' ani.', 'Father of ' + next[1] + ' at ' + next[4] + '.'));
    if (ex.length) t += (t ? '<br>' : '') + ex.join(' ');
  }
  const r = p[5], g = G(r[0] - 1, r[1] - 1, r[2] - 1), lbl = label(g, S.lang === 'en' ? 'en' : 'ro');
  const c = body.querySelector('#trCard');
  c.innerHTML = '<div class="tr-md">' + esc(nm.slice(0, 2)) + '</div><div class="tr-tx"><b>' + esc(nm) + '</b><p>' + (sib != null ? esc(t) : t) + '</p>' + (sib == null ? '<button class="tr-ref" data-g="' + g + '">' + I.book + esc(lbl) + '</button>' : '') + '</div>';
  const rb = c.querySelector('.tr-ref'); if (rb) rb.onclick = () => openChapter(+rb.dataset.g, true);
}
/* ---- confetti when a plan day is finished: canvas burst from the bottom corners, ~2.5 s, no library ---- */
function confetti() {
  if (S.noConfetti) return; try { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch (e) {}
  const old = document.getElementById('confetti'); if (old) old.remove();
  const cv = document.createElement('canvas'); cv.id = 'confetti'; const dpr = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight;
  cv.width = W * dpr; cv.height = H * dpr; document.body.appendChild(cv); const x = cv.getContext('2d'); x.scale(dpr, dpr);
  const col = ['#EF9F27', '#FAC775', '#e8a0b4', '#8fb36b', '#7fb0c9', '#e9c46a', '#d94f3d', '#ffffff'], P = [];
  for (let i = 0; i < 140; i++) { const left = i % 2 === 0, a = (left ? -60 : -120) * Math.PI / 180 + (Math.random() - .5) * .9, v = 13 + Math.random() * 10;
    P.push({ x: left ? W * .08 : W * .92, y: H * .95, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * Math.PI, vr: (Math.random() - .5) * .35, w: 6 + Math.random() * 6, h: 3 + Math.random() * 5, c: col[i % col.length], s: Math.random() < .25 }); }
  const t0 = performance.now(); let last = t0;
  const step = now => { const dt = Math.min(2, (now - last) / 16.7); last = now; x.clearRect(0, 0, W, H); const age = now - t0, fade = age > 1800 ? Math.max(0, 1 - (age - 1800) / 700) : 1; x.globalAlpha = fade;
    P.forEach(p => { p.vy += .28 * dt; p.vx *= .985; p.vy *= .985; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c;
      if (p.s) { x.beginPath(); x.arc(0, 0, p.h * .7, 0, 7); x.fill(); } else { x.scale(1, Math.cos(p.r * 2)); x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); } x.restore(); });
    if (age < 2500) requestAnimationFrame(step); else cv.remove(); };
  requestAnimationFrame(step);
}
window.sbConfetti = () => confetti();
function ctxRow(b, c) {
  const ns = ctxFor(b, c);
  return '<div class="st-ctx">' + ns.map(n => '<button class="ctx-chip" data-ctx="' + n.id + '"><i>i</i>' + esc(((window.CTX_TR || {})[UI_SW ? 'sw' : UI_EN ? 'en' : ''] || {})[n.id] ? CTX_TR[UI_SW ? 'sw' : 'en'][n.id].t : n.t) + '</button>').join('') +
    '<button class="ctx-chip ghost" data-ctxs="1">' + I.search + L('Surse academice', 'Scholarly sources') + '</button></div>';
}
function placeCard(code) {
  const p = (window.PLACES || {})[code]; if (!p) return '';
  const [ro, ti, la, lo, ty, pid, km] = p;
  const refs = [['Ierusalim', 31.777, 35.235], ['Damasc', 33.51, 36.29], ['Babilon', 32.54, 44.42], ['Ninive', 36.36, 43.15], ['Memfis', 29.85, 31.25], ['Antiohia', 36.2, 36.16], ['Efes', 37.94, 27.34], ['Atena', 37.97, 23.72], ['Roma', 41.89, 12.49], ['Tir', 33.27, 35.2], ['Gaza', 31.5, 34.46], ['Corint', 37.91, 22.88]];
  const pts = refs.filter(r => r[0] !== ro);
  const near = pts.map(r => [r, Math.hypot(r[1] - la, (r[2] - lo) * Math.cos(la * Math.PI / 180))]).sort((a, b) => a[1] - b[1]).slice(0, 4).map(x => x[0]);
  const all = near.concat([[ro, la, lo, 1]]);
  let x0 = Math.min(...all.map(r => r[2])), x1 = Math.max(...all.map(r => r[2])), y0 = Math.min(...all.map(r => r[1])), y1 = Math.max(...all.map(r => r[1]));
  const pad = Math.max(.4, (x1 - x0) * .15, (y1 - y0) * .15); x0 -= pad; x1 += pad; y0 -= pad; y1 += pad;
  const W = 300, H = 130, sx = W / (x1 - x0), sy = H / (y1 - y0), s = Math.min(sx, sy), ox = (W - (x1 - x0) * s) / 2, oy = (H - (y1 - y0) * s) / 2;
  const P = r => [ox + (r[2] - x0) * s, oy + (y1 - r[1]) * s];
  const svg = '<svg class="pl-map" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(ro) + '">' +
    near.filter(r => { const [x, y] = P(r), [mx, my] = P([ro, la, lo]); return Math.hypot(x - mx, y - my) > 14; }).map(r => { const [x, y] = P(r), mx = P([ro, la, lo])[0], lf = x < mx; return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3" class="pl-ref"/><text x="' + (lf ? x - 6 : x + 6).toFixed(1) + '" y="' + (y + 4).toFixed(1) + '"' + (lf ? ' text-anchor="end"' : '') + '>' + r[0] + '</text>'; }).join('') +
    (() => { const [x, y] = P([ro, la, lo]); return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="6" class="pl-me"/><text class="pl-mt" x="' + (x + 9).toFixed(1) + '" y="' + (y + 4).toFixed(1) + '">' + esc(ro) + '</text>'; })() + '</svg>';
  const tyRo = { settlement: 'așezare', urban: 'oraș', 'archaeological-site': 'sit arheologic', river: 'râu', port: 'port', 'cultural-landscape': 'peisaj cultural', 'settlement-modern': 'localitate actuală', 'city-center': 'centru de oraș', basilica: 'bazilică' };
  return '<div class="pl-card"><div class="pl-h"><b>' + L('Loc antic', 'Ancient place') + ' · ' + esc(ro) + '</b><small>' + esc(ty.split(',').map(t => UI_EN ? t : (tyRo[t] || t)).join(', ')) + '</small></div>' + svg +
    '<div class="pl-m">' + la.toFixed(3) + '° N, ' + lo.toFixed(3) + '° E' + (km ? ' · ' + L('cca. ', 'c. ') + km + L(' km de Ierusalim (în linie dreaptă)', ' km from Jerusalem (straight line)') : '') + '</div>' +
    '<div class="pl-m"><small>' + L('Identificare după Pleiades: ', 'Identification per Pleiades: ') + esc(ti) + L('. Pentru sensul principal al cuvântului; harta e schematică (fără relief/coastă).', '. For the main sense; schematic map.') + '</small></div>' +
    '<div class="pl-l"><a href="https://pleiades.stoa.org/places/' + pid + '" data-url>Pleiades ↗</a><a href="https://www.openstreetmap.org/?mlat=' + la + '&mlon=' + lo + '#map=11/' + la + '/' + lo + '" data-url>' + L('Hartă online', 'Online map') + ' ↗</a></div></div>';
}
function bindUrls(box) { box.querySelectorAll('a[data-url]').forEach(a => a.onclick = ev => { ev.preventDefault(); ev.stopPropagation(); openUrl(a.href); }); }

/* ===== Carduri de personaj (offline; people.js din STEPBible TIPNR, CC BY 4.0) ===== */
let pplCbs = null;
function loadPeople(cb) {
  if (window.PEOPLE) { cb && cb(); return; }
  if (pplCbs) { cb && pplCbs.push(cb); return; }
  pplCbs = cb ? [cb] : []; const sc = document.createElement('script'); sc.src = 'people.js';
  sc.onload = () => { const c = pplCbs; pplCbs = null; c.forEach(f => f()); };
  sc.onerror = () => { pplCbs = null; };
  document.head.appendChild(sc);
}
function pRefs(p) {
  if (p._v) return p._v; const o = []; let prev = 0;
  (p.v || '').split(',').forEach(x => { if (!x) return; prev += parseInt(x, 36); o.push(prev); });
  return (p._v = o);
}
function pEncG(g) { const r = ref(g); return (r.b + 1) * 1000000 + (r.c + 1) * 1000 + (r.v + 1); }
function pDecG(n) { const b = Math.floor(n / 1000000) - 1, c = Math.floor(n / 1000) % 1000 - 1, v = n % 1000 - 1; if (b < 0 || b >= NB || c < 0 || c >= VC[b].length || v < 0 || v >= VC[b][c]) return null; return G(b, c, v); }
function personFor(code, g) {
  if (!window.PEOPLE_CODE) return -1; const ids = PEOPLE_CODE[code]; if (!ids || !ids.length) return -1;
  if (g != null && ids.length > 1) { const e = pEncG(g); const hit = ids.find(i => pRefs(PEOPLE[i]).indexOf(e) >= 0); if (hit != null) return hit; }
  return ids.slice().sort((a, b) => PEOPLE[b].c - PEOPLE[a].c)[0];
}
const pShort = n => String(n || '').replace(/\s*\(.*\)\s*$/, '');
function pChips(ids) { return (ids || []).map(i => '<button class="pp-chip" data-p="' + i + '">' + esc(pShort(PEOPLE[i].n)) + '</button>').join(''); }
function pRefBtn(n, l) { const g = pDecG(n); return g == null ? '' : '<button class="cs-v" data-g="' + g + '">' + esc(slabel(g, l)) + '</button>'; }
function pTemplate(p) {
  const rel = (ids, m, f) => ids && ids.length ? (p.s === 2 ? f : m) + ' ' + ids.slice(0, 3).map(i => pShort(PEOPLE[i].n)).join(', ') : '';
  const bits = [];
  const fa = (p.fa || []).filter(i => PEOPLE[i].s !== 2), mo = (p.fa || []).filter(i => PEOPLE[i].s === 2);
  if (fa.length) bits.push((p.s === 2 ? 'Fiica lui ' : 'Fiul lui ') + fa.map(i => pShort(PEOPLE[i].n)).join(' sau '));
  if (mo.length) bits.push('mama: ' + mo.map(i => pShort(PEOPLE[i].n)).join(', '));
  if (p.sp && p.sp.length) bits.push((p.s === 2 ? 'soția lui ' : 'soțul ') + p.sp.slice(0, 2).map(i => pShort(PEOPLE[i].n)).join(', '));
  const k = rel(p.ch, 'tatăl lui', 'mama lui'); if (k) bits.push(k + (p.ch.length > 3 ? ' ș.a.' : ''));
  return bits.length ? bits.join('; ') + '.' : '';
}
function personMini(code, g) {
  if (!window.PEOPLE) return '<div class="pp-mini" data-pcode="' + code + '" data-pg="' + (g == null ? '' : g) + '"></div>';
  const i = personFor(code, g); if (i < 0) return '';
  const p = PEOPLE[i];
  return '<button class="pp-mini on" data-p="' + i + '"><span class="pp-av">' + esc(pShort(p.n).slice(0, 1)) + '</span><span class="pp-mt"><b>' + esc(pShort(p.n)) + '</b><small>' + esc([p.r, p.p].filter(Boolean).join(' · ')) + ' · ' + p.c + L(' mențiuni', ' mentions') + '</small></span><span class="pp-go">' + L('Card', 'Card') + ' ›</span></button>';
}
function fillPersonMini(box) {
  const m = box.querySelector('.pp-mini[data-pcode]'); if (!m) return;
  loadPeople(() => { const h = personMini(m.dataset.pcode, m.dataset.pg === '' ? null : +m.dataset.pg); if (m.isConnected) m.outerHTML = h || ''; });
}
function pMiniI(i, pre) {
  const p = PEOPLE[i];
  return '<button class="pp-mini on" data-p="' + i + '"><span class="pp-av">' + esc(pShort(p.n).slice(0, 1)) + '</span><span class="pp-mt"><b>' + esc(pShort(p.n)) + '</b><small>' + (pre ? esc(pre) + ' · ' : '') + esc([p.r, p.p].filter(Boolean).join(' · ')) + ' · ' + p.c + L(' mențiuni', ' mentions') + '</small></span><span class="pp-go">' + L('Card', 'Card') + ' ›</span></button>';
}
let PIDX = null;
function pIdx() {
  if (PIDX || !window.PEOPLE) return PIDX; PIDX = {};
  PEOPLE.forEach((p, i) => { if (!p.c) return; pRefs(p).forEach(e => { (PIDX[e] || (PIDX[e] = [])).push(i); }); });
  return PIDX;
}
const pSort = ids => ids.slice().sort((a, b) => PEOPLE[b].c - PEOPLE[a].c);
function peopleInVerse(g) { const x = pIdx(); return x ? pSort(x[pEncG(g)] || []) : []; }
function peopleInChapter(b, c) {
  const x = pIdx(); if (!x) return []; const cnt = {}; const n = VC[b][c];
  for (let v = 0; v < n; v++) (x[(b + 1) * 1000000 + (c + 1) * 1000 + v + 1] || []).forEach(i => cnt[i] = (cnt[i] || 0) + 1);
  return Object.keys(cnt).map(Number).sort((a, b2) => cnt[b2] - cnt[a] || PEOPLE[b2].c - PEOPLE[a].c).map(i => [i, cnt[i]]);
}
/* ===== Hărți și locuri (offline; OpenBible.info Geocoding CC BY 4.0 + Natural Earth) ===== */
let geoCbs = null, GIDX = null;
function loadGeo(cb) {
  if (window.GEO) { cb && cb(); return; }
  if (geoCbs) { cb && geoCbs.push(cb); return; }
  geoCbs = cb ? [cb] : []; const sc = document.createElement('script'); sc.src = 'geo.js';
  sc.onload = () => { const c = geoCbs; geoCbs = null; c.forEach(f => f()); };
  sc.onerror = () => { geoCbs = null; };
  document.head.appendChild(sc);
}
function gIdx() {
  if (GIDX || !window.GEO) return GIDX; GIDX = { v: {}, c: {} };
  GEO.forEach((p, i) => { let prev = 0; (p[8] || '').split(',').forEach(x => { if (!x) return; prev += parseInt(x, 36); (GIDX.v[prev] || (GIDX.v[prev] = [])).push(i); const ck = Math.floor(prev / 1000); const m = GIDX.c[ck] || (GIDX.c[ck] = {}); (m[i] || (m[i] = [])).push(prev); }); });
  return GIDX;
}
function placesInChapter(b, c) { const x = gIdx(); if (!x) return []; const m = x.c[(b + 1) * 1000 + c + 1] || {}; return Object.keys(m).map(Number).map(i => [i, m[i]]).sort((a, b2) => b2[1].length - a[1].length || a[1][0] - b2[1][0]); }
function placesInVerse(g) { const x = gIdx(); return x ? (x.v[pEncG(g)] || []).map(i => [i, [pEncG(g)]]) : []; }
const gXY = (lo, la) => [(lo - 8) * 100 * GEOBASE.k, (46 - la) * 100];
function gConf(n) { return n >= 900 ? [L('sigur', 'certain'), 'c4'] : n >= 500 ? [L('probabil', 'likely'), 'c3'] : n >= 200 ? [L('posibil', 'possible'), 'c2'] : [L('incert', 'uncertain'), 'c1']; }
function geoView(list, mode, extra) {
  const B = GEOBASE, pts = list.map(([i]) => { const p = GEO[i]; return gXY(p[2], p[3]); }).concat(extra || []);
  let x0 = 0, y0 = 0, x1 = B.w, y1 = B.h;
  if (mode !== 'w' && pts.length) {
    x0 = Math.min(...pts.map(p => p[0])); x1 = Math.max(...pts.map(p => p[0])); y0 = Math.min(...pts.map(p => p[1])); y1 = Math.max(...pts.map(p => p[1]));
    const minS = mode === 'r' ? 900 : 110, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; let w = Math.max(x1 - x0, minS) * (mode === 'r' ? 1.6 : 1.3), h = Math.max(y1 - y0, minS * .75) * (mode === 'r' ? 1.6 : 1.3);
    if (w / h < 1.25) w = h * 1.25; else h = w / 1.25;
    x0 = cx - w / 2; x1 = cx + w / 2; y0 = cy - h / 2; y1 = cy + h / 2;
  }
  return [x0, y0, x1 - x0, y1 - y0];
}
const GM_MODE = { w: ['🚶', 'pe jos', 'on foot'], s: ['⛵', 'cu corabia', 'by ship'], c: ['🐫', 'caravană cu animale', 'caravan with animals'], d: ['🫏', 'cu măgarul', 'by donkey'], v: ['🛞', 'cu carul / carele', 'by cart / wagons'], h: ['🐎', 'călare', 'on horseback'] };
const GM_TERR = { d: ['Deșert', 'Desert'], m: ['Munți', 'Mountains'], p: ['Podiș', 'Plateau'], f: ['Câmpie / deltă fertilă', 'Fertile plain / delta'] };
const GM_SPEED = { w: [20, 30], c: [10, 20], d: [25, 30], v: [15, 25], s: [90, 200], h: [30, 50] };
const GM_SRC = { orbis: ['„Orbis: The Stanford Geospatial Network Model of the Roman World”, Princeton/Stanford Working Papers in Classics', 'Walter Scheidel (model: W. Scheidel, E. Meeks)', '2015', 'academic · model al vitezelor de călătorie în antichitate', 'https://papers.ssrn.com/abstract=2609654'], casson: ['„Speed under Sail of Ancient Ships”, Transactions of the American Philological Association 82, pp. 136–148', 'Lionel Casson', '1951', 'academic · articol de referință', 'https://penelope.uchicago.edu/Thayer/E/Journals/TAPA/82/Speed_under_Sail_of_Ancient_Ships*.html'] };
function gKm(a, b) { const R0 = 6371, t = Math.PI / 180, dLa = (b[2] - a[2]) * t, dLo = (b[1] - a[1]) * t; const h = Math.sin(dLa / 2) ** 2 + Math.cos(a[2] * t) * Math.cos(b[2] * t) * Math.sin(dLo / 2) ** 2; return 2 * R0 * Math.asin(Math.sqrt(h)); }
function routeInfoHtml(id, part) {
  const R = GROUTES.find(r => r[0] === id); if (!R) return ''; Object.assign(window.CTX_SRC = window.CTX_SRC || {}, GM_SRC);
  const by = {}; let tot = 0;
  R[6].forEach((s2, k) => { if (!k || (part && part.indexOf(k) < 0)) return; const d = gKm(R[6][k - 1], s2); tot += d; by[s2[3]] = (by[s2[3]] || 0) + d; });
  let dmin = 0, dmax = 0; Object.keys(by).forEach(m => { dmin += by[m] / GM_SPEED[m][1]; dmax += by[m] / GM_SPEED[m][0]; });
  const km = x => x >= 100 ? (Math.round(x / 10) * 10).toLocaleString('ro-RO') : Math.round(x);
  const days = (a, b) => { a = Math.max(1, Math.round(a)); b = Math.max(a, Math.round(b)); return a === b ? a + L(' zile', ' days') : a + '–' + b + L(' zile', ' days'); };
  return '<div class="fn-h">📏 ' + esc(R[1]) + (part ? L(' · porțiunea de aici', ' · this part') : '') + '</div><div class="gm-ri"><div class="gm-ri-big"><b>≈ ' + km(tot) + ' km</b><span>' + L('în linie dreaptă între etape', 'straight line between stages') + '</span></div><div class="gm-ri-big"><b>' + days(dmin, dmax) + '</b><span>' + L('timp de mers estimat, fără opriri', 'estimated travel time, no stops') + '</span></div></div>' +
    Object.keys(by).map(m => '<div class="gm-ri-row"><span>' + GM_MODE[m][0] + ' ' + L(GM_MODE[m][1], GM_MODE[m][2]) + '</span><b>≈ ' + km(by[m]) + ' km</b><small>' + GM_SPEED[m][0] + '–' + GM_SPEED[m][1] + L(' km/zi → ', ' km/day → ') + days(by[m] / GM_SPEED[m][1], by[m] / GM_SPEED[m][0]) + '</small></div>').join('') +
    (R[8] && R[8].length ? '<div class="fn-h">' + L('Ce spune textul', 'What the text says') + '</div>' + R[8].map(([t, e]) => '<button class="fn-r" data-g="' + pDecG(e) + '"><b>📖 ' + esc(slabel(pDecG(e), stLang())) + '</b><span>' + esc(t) + '</span></button>').join('') : '') +
    '<p class="cs-note">' + L('Distanțele sunt în linie dreaptă, deci drumul real a fost mai lung. Timpul e o estimare (categoria D): pentru mers pe jos și animale după vitezele medii din modelul ORBIS, iar pentru corăbii după Casson (vânt favorabil sau potrivnic). Turmele și familiile mergeau mai încet. Opririle (popasuri, iernat, așteptarea vântului) nu sunt incluse.', 'Straight-line distances; real roads were longer. Times are estimates (category D) based on ORBIS speeds and Casson for ships; stops are not included.') + ' <sup class="cs" data-cs="orbis,casson">*</sup></p>';
}
// traseele apar singure doar unde capitolul (sau versetul) descrie o etapă; se desenează doar porțiunea respectivă
function routesFor(b, c, enc) {
  const ck = (b + 1) * 1000 + c + 1, part = {};
  (window.GROUTES || []).forEach(R => { const ks = []; R[6].forEach((s2, k) => { if (k && [s2[4]].concat(s2[6] || []).some(r => r && (enc ? r === enc : Math.floor(r / 1000) === ck))) ks.push(k); }); if (ks.length) part[R[0]] = ks; });
  return part;
}
const rKs = (R, opt) => (opt.part && opt.part[R[0]]) || R[6].map((_, k) => k).slice(1);
const rInv = ks => { const o = new Set(); ks.forEach(k => { o.add(k - 1); o.add(k); }); return o; };
function geoSvg(list, v, opt) {
  opt = opt || {};
  const B = GEOBASE, pts = list.map(([i]) => { const p = GEO[i]; return gXY(p[2], p[3]); });
  const [x0, y0] = v, x1 = v[0] + v[2], y1 = v[1] + v[3];
  const W = x1 - x0, fs = W / 30, inV = ([x, y]) => x > x0 && x < x1 && y > y0 && y < y1, nv = pts.filter(inV).length, many = nv > 30, r = W / (many ? 130 : 62), sw = (fs * .2).toFixed(2);
  const refs = [['Ierusalim', 35.23, 31.78], ['Damasc', 36.29, 33.51], ['Babilon', 44.42, 32.54], ['Ninive', 43.15, 36.36], ['Memfis', 31.25, 29.85], ['Susa', 48.26, 32.19], ['Antiohia', 36.16, 36.2], ['Efes', 27.34, 37.94], ['Atena', 23.72, 37.97], ['Roma', 12.49, 41.89], ['Tir', 35.2, 33.27], ['Gaza', 34.46, 31.5], ['Corint', 22.88, 37.91], ['Ur', 46.1, 30.96], ['Haran', 39.03, 36.86]];
  const used = [];
  const free = (x, y) => !used.some(u => Math.abs(u[0] - x) < fs * 4 && Math.abs(u[1] - y) < fs * 1.1);
  let lab = '', mk = '';
  list.forEach(([i], k) => { const [x, y] = pts[k]; mk += '<g class="gm-m" data-gi="' + i + '"><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r.toFixed(2) + '"/><text class="gm-n" x="' + x.toFixed(1) + '" y="' + (y + r * .42).toFixed(1) + '" font-size="' + (r * 1.15).toFixed(2) + '">' + (k + 1) + '</text></g>'; });
  let nl = 0;
  list.forEach(([i], k) => { const [x, y] = pts[k]; if (inV(pts[k]) && nl < 25 && free(x + r * 1.4, y)) { nl++; used.push([x + r * 1.4 + fs * 2, y]); lab += '<text class="gm-l" stroke-width="' + sw + '" x="' + (x + r * 1.4).toFixed(1) + '" y="' + (y + fs * .35).toFixed(1) + '" font-size="' + fs.toFixed(2) + '">' + esc(pShort(GEO[i][0])) + '</text>'; } });
  const names = list.map(([i]) => pShort(GEO[i][0]));
  const rl = refs.map(q => [q, gXY(q[1], q[2])]).filter(([q, [x, y]]) => x > x0 && x < x1 && y > y0 && y < y1 && names.indexOf(q[0]) < 0 && free(x, y)).map(([q, [x, y]]) => { used.push([x, y]); return '<circle class="gm-rd" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (r * .45).toFixed(2) + '"/><text class="gm-rl" x="' + (x + r * .8).toFixed(1) + '" y="' + (y + fs * .3).toFixed(1) + '" font-size="' + (fs * .8).toFixed(2) + '">' + q[0] + '</text>'; }).join('');
  // teren
  let ter = '', tl = '';
  if (opt.terr && window.GTERR) {
    const ps = W / 70;
    ter = '<defs><pattern id="gpD" patternUnits="userSpaceOnUse" width="' + ps + '" height="' + ps + '"><circle cx="' + ps / 2 + '" cy="' + ps / 2 + '" r="' + ps / 7 + '" class="gpd"/></pattern><pattern id="gpM" patternUnits="userSpaceOnUse" width="' + ps * 1.6 + '" height="' + ps * 1.3 + '"><path d="M0 ' + ps + 'l' + ps * .5 + ' -' + ps * .7 + 'l' + ps * .5 + ' ' + ps * .7 + '" class="gpm" stroke-width="' + ps / 9 + '"/></pattern><pattern id="gpP" patternUnits="userSpaceOnUse" width="' + ps + '" height="' + ps + '"><path d="M0 ' + ps + 'L' + ps + ' 0" class="gpp" stroke-width="' + ps / 10 + '"/></pattern></defs>';
    GTERR.forEach(([c, n, d, lx, ly]) => { ter += '<path class="gt gt-' + c + '" d="' + d + '"' + (c === 'd' ? ' fill="url(#gpD)"' : c === 'm' ? ' fill="url(#gpM)"' : c === 'p' ? ' fill="url(#gpP)"' : '') + '/>'; if (lx > x0 && lx < x1 && ly > y0 && ly < y1 && free(lx, ly)) { used.push([lx, ly]); tl += '<text class="gm-tl" stroke-width="' + sw + '" x="' + lx + '" y="' + ly + '" font-size="' + (fs * .72).toFixed(2) + '">' + esc(n) + '</text>'; } });
  }
  // trasee
  let rt = '';
  (opt.routes || []).forEach(id => { const R = (window.GROUTES || []).find(r => r[0] === id); if (!R) return;
    const P = R[6].map(s2 => gXY(s2[1], s2[2])), ks = rKs(R, opt), inv = rInv(ks);
    const dd = ks.map((k, j) => (j && ks[j - 1] === k - 1 ? '' : 'M' + P[k - 1][0].toFixed(1) + ' ' + P[k - 1][1].toFixed(1)) + 'L' + P[k][0].toFixed(1) + ' ' + P[k][1].toFixed(1)).join('');
    rt += '<path class="gm-rh" data-rinfo="' + id + '" d="' + dd + '" stroke-width="' + (W / 40).toFixed(2) + '"/>';
    rt += '<path class="gm-rt" d="' + dd + '" stroke="' + R[2] + '" stroke-dasharray="' + (W / 90).toFixed(2) + ' ' + (W / 130).toFixed(2) + '" stroke-width="' + (W / 380).toFixed(2) + '"/>';
    R[6].forEach((s2, k) => { if (!inv.has(k)) return; const [x, y] = P[k]; rt += '<circle class="gm-rs" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (W / 240).toFixed(2) + '" fill="' + R[2] + '"/>';
      if (inV(P[k]) && free(x + fs * .3, y)) { used.push([x + fs * .3 + fs * 2, y]); lab += '<text class="gm-l gm-rl2" stroke-width="' + sw + '" x="' + (x + fs * .35).toFixed(1) + '" y="' + (y - fs * .25).toFixed(1) + '" font-size="' + (fs * .75).toFixed(2) + '">' + esc(pShort(s2[0])) + '</text>'; }
      if (k && s2[3] && ks.indexOf(k) >= 0) { const [ax, ay] = P[k - 1]; const mx = (ax + x) / 2, my = (ay + y) / 2; if (inV([mx, my]) && Math.hypot(x - ax, y - ay) > fs * 1.2) rt += '<text class="gm-mo' + (s2[5] ? '' : ' pr') + '" x="' + mx.toFixed(1) + '" y="' + (my + fs * .3).toFixed(1) + '" font-size="' + (fs * .9).toFixed(2) + '">' + GM_MODE[s2[3]][0] + '</text>'; } });
  });
  return '<svg class="gm" viewBox="' + [x0, y0, W, y1 - y0].map(v => v.toFixed(1)).join(' ') + '" preserveAspectRatio="xMidYMid slice"><rect x="-9999" y="-9999" width="29999" height="29999" class="gm-sea"/><path class="gm-land" d="' + B.land + '"/>' + ter + '<path class="gm-lake" d="' + B.lake + '"/><path class="gm-riv" d="' + B.riv + '"/>' + tl + rt + rl + mk + lab + '</svg>';
}
/* place types and modern identifications (OpenBible) in Romanian */
const GTYPE_RO = { room: 'încăpere', special: 'loc deosebit', mine: 'mine', 'district in settlement': 'cartier', 'mountain pass': 'trecătoare', 'natural area': 'zonă naturală', 'stone heap': 'movilă de pietre', 'mountain ridge': 'creastă de munte', cliff: 'stâncă abruptă', hall: 'sală', promontory: 'promontoriu' };
const GTYPE_EN = { 'așezare': 'settlement', 'ținut': 'region', 'râu': 'river', 'apă': 'body of water', 'lanț muntos': 'mountain range', deal: 'hill', munte: 'mountain', altar: 'altar', 'insulă': 'island', vale: 'valley', neam: 'people group', 'fortăreață': 'fortress', 'poartă': 'gate', popas: 'campsite', 'construcție': 'structure', izvor: 'spring', iaz: 'pool', drum: 'road', 'câmp': 'field', 'fântână': 'well', 'grădină': 'garden', copac: 'tree', 'vale (uadi)': 'wadi', canal: 'canal', vad: 'ford', 'stâncă': 'rock', 'pădure': 'forest' };
function gType(t) { return (t || '').split(',').map(x => UI_EN ? (GTYPE_EN[x] || x) : (GTYPE_RO[x] || x)).join(', '); }
let GNM = null;
function gNameRo(n) { if (!GNM) { GNM = {}; (window.GEO || []).forEach(p => { const k = p[1].replace(/\s+\d+$/, ''); if (!GNM[k]) GNM[k] = pShort(p[0]); if (!GNM[p[1]]) GNM[p[1]] = pShort(p[0]); }); }
  n = n.trim(); return GNM[n] || GNM[n.replace(/\s+\d+$/, '')] || n.replace(/\s+\d+$/, ''); }
function gToday(p) {
  let t = p[6]; if (!t || t === p[1] || /^another name/.test(t)) return ''; if (UI_EN) return t.replace(/\s+\d+$/, '');
  t = t.replace(/\s+\d+(?=$|\s|,)/g, '');
  const N = gNameRo, D = { south: 'sud', north: 'nord', east: 'est', west: 'vest' }, sub = x => gToday([0, '', 0, 0, 0, 0, x]) || x, R = [
    [/^within ([\d.,]+) (km|m) of (.+)$/, (m, a, u, x) => 'pe o rază de ' + a + ' ' + u + ' de ' + N(x)],
    [/^region around (.+)$/, (m, x) => 'zona din jurul localității ' + N(x)],
    [/^along (Wadi .+)$/, (m, x) => 'de-a lungul văii ' + x],
    [/^road between (.+) and (.+)$/, (m, a, b) => 'drumul dintre ' + sub(a) + ' și ' + sub(b)],
    [/^between (.+) and (.+)$/, (m, a, b) => 'între ' + N(a) + ' și ' + N(b)],
    [/^in the region (south|north|east|west) of (.+)$/, (m, d, x) => 'în zona de la ' + D[d] + ' de ' + N(x)],
    [/^in the region between (.+) and (.+)$/, (m, a, b) => 'în zona dintre ' + N(a) + ' și ' + N(b)],
    [/^(south|north|east|west) of (?:the )?(.+)$/, (m, d, x) => 'la ' + D[d] + ' de ' + N(x)],
    [/^in the hills of (.+)$/, (m, x) => 'în dealurile ' + N(x)],
    [/^in the (Valley|Wilderness) of (.+)$/, (m, k, x) => 'în ' + (k === 'Valley' ? 'valea ' : 'pustiul ') + N(x)],
    [/^in the (.+) Valley$/, (m, x) => 'în valea ' + x],
    [/^in the Holy Place$/, () => 'în Locul Sfânt'],
    [/^on (Mount .+)$/, (m, x) => 'pe ' + sub(x)],
    [/^in (?:the )?(.+)$/, (m, x) => 'în ' + N(x)],
    [/^Mount of Olives$/, () => 'Muntele Măslinilor'], [/^Mount (.+)$/, (m, x) => 'Muntele ' + N(x)],
    [/^Sea of Galilee$/, () => 'Marea Galileii'], [/^Dead Sea$/, () => 'Marea Moartă'], [/^Mediterranean Sea$/, () => 'Marea Mediterană'], [/^Red Sea$/, () => 'Marea Roșie'],
    [/^Gulf of (.+)$/, (m, x) => 'Golful ' + x], [/^(.+) River$/, (m, x) => 'râul ' + N(x)], [/^(.+) Valley$/, (m, x) => 'valea ' + N(x)],
    [/^Valley of (.+)$/, (m, x) => 'valea ' + N(x)], [/^Wilderness of (.+)$/, (m, x) => 'pustiul ' + N(x)], [/^(.+) Desert$/, (m, x) => 'pustiul ' + N(x)],
    [/^Pool of (.+)$/, (m, x) => 'scăldătoarea ' + N(x)], [/^(.+) Spring$/, (m, x) => 'izvorul ' + N(x)], [/^(.+) Plain$/, (m, x) => 'câmpia ' + N(x)],
    [/^City of David$/, () => 'Cetatea lui David'], [/^Cave of the Patriarchs$/, () => 'Peștera Patriarhilor (Macpela)'], [/^Church of the Holy Sepulchre$/, () => 'Biserica Sfântului Mormânt'],
    [/^Upper Egypt$/, () => 'Egiptul de Sus'], [/^Lower Egypt$/, () => 'Egiptul de Jos'], [/^Beyond the River$/, () => 'dincolo de râu (Eufrat)'],
    [/^(.+) archaeological site in (.+)$/, (m, a, b) => 'situl arheologic ' + a + ' din ' + N(b)],
    [/^intersection of (.+) and (.+)$/, (m, a, b) => 'întâlnirea dintre ' + sub(a) + ' și ' + sub(b)],
    [/^Pelusiac branch of the Nile$/, () => 'brațul pelusiac al Nilului'],
    [/^(.+) on the (.+)$/, (m, a, b) => N(a) + ' de pe ' + b], [/^(.+) in (.+)$/, (m, a, b) => N(a) + ' din ' + N(b)]];
  let hit = false; for (const [re, f] of R) { const m = t.match(re); if (m) { t = f(...m); hit = true; break; } } if (!hit) t = N(t);
  return /\b(South|North|East|West|the|of|and|near|around|within|road|region|Valley|River|Mount|Sea|Lake|Gulf|Pool|Spring|Wilderness|Desert|Plain|Upper|Lower|branch|site|Church|Cave|City|Gate|Tower|Hill|Island|Brook)\b/.test(t) ? '' : t;
}
function openMap(list, title, chap) {
  const l = stLang();
  const row = ([i, vs], k) => { const p = GEO[i]; const [cf, cc] = gConf(p[5]);
    return '<div class="gm-it" data-gi="' + i + '"><div class="gm-ih"><span class="gm-no">' + (k + 1) + '</span><b>' + esc(UI_EN ? p[1] : p[0]) + '</b>' + (UI_EN && p[0] !== p[1] ? '<small> · ' + esc(p[0]) + '</small>' : '') + '<span class="gm-cf ' + cc + '">' + cf + '</span></div>' +
      '<div class="gm-md">' + esc(gType(p[4])) + (gToday(p) ? ' · ' + L('azi: ', 'today: ') + esc(gToday(p)) : '') + (p[7] ? ' · ' + L('există și alte identificări', 'other identifications exist') : '') + '</div>' +
      '<div class="cs-vs">' + vs.slice(0, 12).map(n => pRefBtn(n, l)).join('') + (p[9] ? '<a href="https://www.openbible.info/geo/ancient/' + p[9] + '" data-url>OpenBible ↗</a>' : '') + '</div></div>'; };
  const auto = chap ? routesFor(chap[0], chap[1], chap[2]) : {};
  const opt = { terr: !!S.mapTerr, routes: Object.keys(auto), part: Object.assign({}, auto) };
  const rPts = () => opt.routes.flatMap(id => { const R = GROUTES.find(r => r[0] === id); if (!R) return []; const inv = rInv(rKs(R, opt)); return R[6].filter((_, k) => inv.has(k)).map(s2 => gXY(s2[1], s2[2])); });
  let view = geoView(list, 'c', rPts());
  const legend = () => (opt.terr ? '<div class="gm-lg">' + Object.keys(GM_TERR).map(k => '<span><i class="gt-' + k + '"></i>' + L(GM_TERR[k][0], GM_TERR[k][1]) + '</span>').join('') + '</div>' : '') +
    (opt.routes.length ? '<div class="gm-lg">' + Object.keys(GM_MODE).map(k => '<span>' + GM_MODE[k][0] + ' ' + L(GM_MODE[k][1], GM_MODE[k][2]) + '</span>').join('') + '<span class="pr">' + L('estompat = presupus, nu scris în text', 'faded = presumed, not stated') + '</span></div>' : '');
  const rCards = () => opt.routes.map(id => { const R = GROUTES.find(r => r[0] === id); if (!R) return ''; const [cf] = [R[3]];
    return '<div class="gm-rc" style="border-color:' + R[2] + '"><div class="gm-ih"><b>' + esc(R[1]) + '</b><span class="cr-cat c' + R[3] + '"><i>' + R[3] + '</i>' + ({ B: L('etape din textul biblic', 'stages from the text'), D: L('drum presupus', 'presumed route'), E: L('traseu disputat', 'disputed route') }[R[3]] || '') + '</span></div><p class="cs-note">' + esc(R[4]) + (R[7].length ? ' <sup class="cs" data-cs="' + R[7].join(',') + '">*</sup>' : '') + '</p><div class="gm-steps">' +
      (opt.part[R[0]] ? '<p class="gm-part">' + L('Pe hartă e doar porțiunea din acest ' + (chap && chap[2] ? 'verset' : 'capitol') + '.', 'Only the part from this ' + (chap && chap[2] ? 'verse' : 'chapter') + ' is drawn.') + '</p>' : '') +
      R[6].map((s2, k) => (k ? '<span class="gm-st-m' + (s2[5] ? '' : ' pr') + '" title="' + esc(L(GM_MODE[s2[3]][1], GM_MODE[s2[3]][2]) + (s2[5] ? L(' (scris în text)', ' (stated)') : L(' (presupus)', ' (presumed)'))) + '">' + GM_MODE[s2[3]][0] + '</span>' : '') + (s2[4] ? '<button class="cs-v gm-st' + (opt.part[R[0]] && rInv(opt.part[R[0]]).has(k) ? ' cur' : '') + '" data-g="' + pDecG(s2[4]) + '">' + esc(pShort(s2[0])) + '</button>' : '<span class="gm-st">' + esc(pShort(s2[0])) + '</span>')).join('') + '</div><button class="gm-rinfo" data-rinfo="' + R[0] + '">📏 ' + L('Distanță și timp', 'Distance & time') + '</button>' + (auto[R[0]] ? '<button class="gm-rinfo gm-rfull" data-rfull="' + R[0] + '">' + (opt.part[R[0]] ? '〰 ' + L('Arată tot traseul', 'Show the whole route') : '〰 ' + L('Doar porțiunea de aici', 'Only this part')) + '</button>' : '') + '</div>'; }).join('');
  const html = '<div class="gm-z"><button data-gz="c" class="on">' + L('Aproape', 'Close') + '</button><button data-gz="r">' + L('Regiune', 'Region') + '</button><button data-gz="w">' + L('Toată harta', 'Whole map') + '</button></div>' +
    '<div class="gm-z gm-z2"><button data-gt="1" class="' + (opt.terr ? 'on' : '') + '">⛰ ' + L('Teren', 'Terrain') + '</button><button data-grs="1" class="' + (opt.routes.length ? 'on' : '') + '">〰 ' + L('Trasee', 'Routes') + (opt.routes.length ? ' · ' + opt.routes.length : '') + '</button></div>' +
    '<div class="gm-wrap"><div class="gm-box">' + geoSvg(list, view, opt) + '</div><div class="gm-zb"><button data-gzi="1" aria-label="Zoom +">+</button><button data-gzi="-1" aria-label="Zoom −">−</button></div></div><div class="gm-leg">' + legend() + '</div><div class="gm-rcs">' + rCards() + '</div>' +
    '<div class="gm-list">' + list.map(row).join('') + '</div>' +
    '<p class="cs-note">* ' + L('Coordonate: OpenBible.info, Bible Geocoding Data (CC BY 4.0), cu gradul de încredere al identificării; hartă de bază: Natural Earth (domeniu public; coastele și râurile de azi). Localizarea multor locuri antice e o identificare academică, nu o certitudine. Numele românești sunt potrivite automat după Cornilescu.', 'Coordinates: OpenBible.info Bible Geocoding Data (CC BY 4.0) with identification confidence; base map: Natural Earth (public domain; modern coasts and rivers). Many ancient sites are scholarly identifications, not certainties.') + '</p>';
  ctxOverlay(title, html, ov => {
    const box = ov.querySelector('.gm-box');
    const redraw = () => { const on = ov.querySelector('.gm-m.on'); box.innerHTML = geoSvg(list, view, opt); if (on) hl(on.dataset.gi); };
    const refreshUI = () => { ov.querySelector('.gm-leg').innerHTML = legend(); ov.querySelector('.gm-rcs').innerHTML = rCards(); const tb = ov.querySelector('[data-gt]'), rb = ov.querySelector('[data-grs]'); tb.classList.toggle('on', opt.terr); rb.classList.toggle('on', !!opt.routes.length); rb.innerHTML = '〰 ' + L('Trasee', 'Routes') + (opt.routes.length ? ' · ' + opt.routes.length : ''); };
    const B = GEOBASE;
    const zoom = (f, fx, fy) => { const nw = Math.max(25, Math.min(B.w * 1.2, view[2] * f)), nf = nw / view[2]; const cx = view[0] + view[2] * fx, cy = view[1] + view[3] * fy; view = [cx - (cx - view[0]) * nf, cy - (cy - view[1]) * nf, view[2] * nf, view[3] * nf]; ov.querySelectorAll('[data-gz]').forEach(b => b.classList.remove('on')); };
    const setVB = () => { const sv = box.querySelector('svg'); if (sv) sv.setAttribute('viewBox', view.map(v => v.toFixed(1)).join(' ')); };
    let pts = new Map(), g0 = null, moved = false, rt = 0;
    const later = () => { clearTimeout(rt); rt = setTimeout(redraw, 180); };
    box.style.touchAction = 'none';
    box.addEventListener('pointerdown', e => { pts.set(e.pointerId, [e.clientX, e.clientY]); g0 = null; moved = false; });
    box.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return; const prev = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
      const r = box.getBoundingClientRect(), k = view[2] / r.width;
      if (pts.size === 1) { const dx = e.clientX - prev[0], dy = e.clientY - prev[1]; if (Math.abs(dx) + Math.abs(dy) > 0) { if (Math.abs(dx) + Math.abs(dy) > 2) moved = true; view = [view[0] - dx * k, view[1] - dy * k, view[2], view[3]]; setVB(); later(); } }
      else if (pts.size === 2) { const [a, b] = [...pts.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; if (g0) { zoom(g0 / d, (mx - r.left) / r.width, (my - r.top) / r.height); setVB(); later(); } g0 = d; moved = true; }
    });
    const up = e => { pts.delete(e.pointerId); g0 = null; };
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
    box.addEventListener('wheel', e => { e.preventDefault(); const r = box.getBoundingClientRect(); zoom(e.deltaY < 0 ? 1 / 1.2 : 1.2, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); setVB(); later(); }, { passive: false });
    const hl = gi => { ov.querySelectorAll('.gm-it.on,.gm-m.on').forEach(x => x.classList.remove('on')); ov.querySelectorAll('[data-gi="' + gi + '"]').forEach(x => x.classList.add('on')); };
    ov.querySelector('.ctx-bd').addEventListener('click', e => {
      const z = e.target.closest('[data-gz]'); if (z) { ov.querySelectorAll('[data-gz]').forEach(b => b.classList.toggle('on', b === z)); view = geoView(list, z.dataset.gz, rPts()); redraw(); hap(0); return; }
      if (e.target.closest('[data-gt]')) { opt.terr = !opt.terr; S.mapTerr = opt.terr; persist(); redraw(); refreshUI(); hap(0); return; }
      const rsb = e.target.closest('[data-grs]'); if (rsb) {
        const here = Object.keys(auto), item = R => '<button class="fn-r gm-rch' + (opt.routes.indexOf(R[0]) >= 0 ? ' on' : '') + '" data-rid="' + R[0] + '"><b><i style="background:' + R[2] + '"></i>' + esc(R[1]) + '</b><span>' + (opt.routes.indexOf(R[0]) >= 0 ? '✓ ' + L('afișat', 'shown') : L('atinge ca să afișezi', 'tap to show')) + '</span></button>';
        const others = GROUTES.filter(R => here.indexOf(R[0]) < 0);
        const html = '<div class="fn-h">' + L('Trasee în acest pasaj', 'Routes in this passage') + '</div>' + (here.length ? GROUTES.filter(R => here.indexOf(R[0]) >= 0).map(item).join('') : '<p class="cs-note">' + L('Niciun traseu nu trece prin acest pasaj.', 'No route passes through this passage.') + '</p>') +
          '<button class="fn-r gm-more" data-gmore="1"><b>▸ ' + L('Toate traseele din Biblie', 'All biblical routes') + ' (' + others.length + ')</b></button><div class="gm-others hidden">' + others.map(item).join('') + '</div>';
        fnPop(rsb, html, pop => { pop.querySelector('[data-gmore]').onclick = () => { pop.querySelector('.gm-others').classList.toggle('hidden'); pop.querySelector('[data-gmore] b').textContent = (pop.querySelector('.gm-others').classList.contains('hidden') ? '▸ ' : '▾ ') + L('Toate traseele din Biblie', 'All biblical routes') + ' (' + others.length + ')'; }; pop.querySelectorAll('[data-rid]').forEach(b => b.onclick = () => { const id = b.dataset.rid, k = opt.routes.indexOf(id); if (k >= 0) { opt.routes.splice(k, 1); delete opt.part[id]; } else { opt.routes.push(id); delete opt.part[id]; view = geoView(list, 'c', rPts()); } pop.remove(); redraw(); refreshUI(); hap(0); }); }); return; }
      const csx = e.target.closest('.cs'); if (csx && csx.closest('.gm-rc')) { e.stopPropagation(); loadChron(() => fnPop(csx, '<div class="fn-h">' + L('Surse', 'Sources') + '</div>' + csx.dataset.cs.split(',').map(srcCard).join(''), bindUrls)); return; }
      const zi = e.target.closest('[data-gzi]'); if (zi) { zoom(+zi.dataset.gzi > 0 ? 1 / 1.6 : 1.6, .5, .5); redraw(); hap(0); return; }
      if (moved && box.contains(e.target)) { moved = false; return; } moved = false;
      const rf = e.target.closest('[data-rfull]'); if (rf) { const id = rf.dataset.rfull; if (opt.part[id]) delete opt.part[id]; else opt.part[id] = auto[id]; view = geoView(list, 'c', rPts()); redraw(); refreshUI(); hap(0); return; }
      const ri = e.target.closest('[data-rinfo]'); if (ri) { e.stopPropagation(); fnPop(ri, routeInfoHtml(ri.dataset.rinfo, opt.part[ri.dataset.rinfo]), pop => { bindUrls(pop); pop.addEventListener('click', ev => { const c = ev.target.closest('.cs'); if (c) { ev.stopPropagation(); fnPop(c, '<div class="fn-h">' + L('Surse', 'Sources') + '</div>' + c.dataset.cs.split(',').map(srcCard).join(''), bindUrls); return; } const r2 = ev.target.closest('.fn-r[data-g]'); if (r2) { pop.remove(); ov.remove(); crVerse(+r2.dataset.g); } }); }); return; }
      const v = e.target.closest('.cs-v'); if (v) { e.stopPropagation(); const g = +v.dataset.g; ov.remove(); if (document.getElementById('study')) stPreview(g, 0); else openVerse(g, true); return; }
      const m = e.target.closest('.gm-m'); if (m) { const gi = m.dataset.gi; hl(gi); const it = ov.querySelector('.gm-it[data-gi="' + gi + '"]'); if (it) it.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
      const it = e.target.closest('.gm-it'); if (it && !e.target.closest('a')) { hl(it.dataset.gi); box.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    });
  });
}
/* ===== Hartă biblică — pagină întreagă (Leaflet; relief/satelit online, hartă simplă offline) ===== */
let lfCbs = null;
function loadLeaflet(cb) {
  if (window.LEAFLET) { cb(); return; } if (lfCbs) { lfCbs.push(cb); return; } lfCbs = [cb];
  const ln = document.createElement('link'); ln.rel = 'stylesheet'; ln.href = 'leaflet.css'; document.head.appendChild(ln);
  const sc = document.createElement('script'); sc.src = 'leaflet.js';
  sc.onload = () => { window.LEAFLET = window.L.noConflict ? window.L.noConflict() : window.L; const c = lfCbs; lfCbs = null; c.forEach(f => f()); };
  sc.onerror = () => { lfCbs = null; toast(L('Harta nu s-a putut încărca', 'The map could not load')); };
  document.head.appendChild(sc);
}
const AT = { cat: 'all', sel: null, map: null };
const atR = n => 2.6 + Math.min(4, Math.log2(n + 1) * .7);
const AT_CAT = { all: ['Toate', 'All'], o: ['Orașe', 'Towns'], t: ['Ținuturi', 'Regions'], a: ['Ape', 'Waters'], m: ['Munți', 'Mountains'], x: ['Altele', 'Other'] };
const AT_COL = { o: '#ffd166', t: '#c9a7ff', a: '#6ec6ff', m: '#c8a27a', x: '#9fd8a8' };
function atCat(t) { t = t || ''; const f = t.split(',')[0];
  if (/^(ținut|neam)/.test(f)) return 't'; if (/^(râu|apă|iaz|izvor|fântână|canal|vad)/.test(f)) return 'a';
  if (/^(munte|deal|lanț|mountain|stâncă|cliff|promontory)/.test(f)) return 'm'; if (/așezare|fortăreață|district/.test(t)) return 'o'; return 'x'; }
function atName(i) { const p = GEO[i]; return pShort(UI_EN ? p[1] : p[0]); }
function atVs(i) { if (!AT.vs) AT.vs = {}; if (AT.vs[i]) return AT.vs[i]; const r = []; let prev = 0; (GEO[i][8] || '').split(',').forEach(x => { if (!x) return; prev += parseInt(x, 36); r.push(prev); }); return AT.vs[i] = r; }
function atClose() { const p = document.getElementById('atlas'); if (!p) return; if (AT.map) { AT.map.remove(); AT.map = null; } p.remove(); }
const atLL = (x, y) => [46 - y / 100, x / (100 * GEOBASE.k) + 8];
function atRings(d) { const rings = [], t = d.match(/[Mlz]|-?\d+(?:\.\d+)?/g) || []; let cur = null, x = 0, y = 0;
  for (let i = 0; i < t.length;) { const c = t[i];
    if (c === 'M') { x = +t[i + 1]; y = +t[i + 2]; i += 3; cur = [atLL(x, y)]; rings.push(cur); }
    else if (c === 'l') { i++; while (i < t.length && !/[Mlz]/.test(t[i])) { x += +t[i]; y += +t[i + 1]; i += 2; cur.push(atLL(x, y)); } }
    else i++; }
  return rings; }
function atBaseLayers(LF, map) {
  map.createPane('atBase').style.zIndex = 250;
  const day = document.documentElement.classList.contains('day'), rend = LF.canvas({ padding: .3, pane: 'atBase' });
  const simple = LF.layerGroup([
    LF.polygon(atRings(GEOBASE.land), { renderer: rend, stroke: true, color: day ? '#c9bfa5' : '#4a4639', weight: .8, fillColor: day ? '#f1ebdc' : '#2c2a24', fillOpacity: 1, interactive: false }),
    LF.layerGroup((window.GTERR || []).map(([c, n, d]) => LF.polygon(atRings(d), { renderer: rend, stroke: false, fillColor: { d: '#d9b26f', m: '#8d7a62', p: '#a89a72', f: '#7fae6a' }[c] || '#888', fillOpacity: day ? .35 : .22, interactive: false }))),
    LF.polygon(atRings(GEOBASE.lake), { renderer: rend, color: day ? '#9fbcd4' : '#3a5570', weight: .8, fillColor: day ? '#cfe0ee' : '#1d2b3a', fillOpacity: 1, interactive: false }),
    LF.polyline(atRings(GEOBASE.riv), { renderer: rend, color: day ? '#7fa6c8' : '#3f6a90', weight: 1.4, interactive: false })]);
  /* NASA Blue Marble Next Generation (iunie 2004, relief și batimetrie), proiectată Web Mercator, inclusă offline */
  const sat = (z0, z1, b) => LF.tileLayer('sat/{z}/{x}/{y}.jpg', { minZoom: z0, maxNativeZoom: z1, maxZoom: 15, bounds: b, keepBuffer: 4, attribution: 'Imagine: NASA Earth Observatory, Blue Marble Next Generation (R. Stöckli)' });
  const realist = LF.layerGroup([sat(4, 6, [[13, 2], [49, 66]]), sat(7, 7, [[20, 20], [43, 54]]), sat(8, 8, [[28, 30], [36, 40]])]);
  return {
    realist,
    teren: LF.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', { subdomains: 'abc', maxZoom: 15, attribution: 'Hartă: © OpenStreetMap, SRTM · stil © OpenTopoMap (CC BY-SA)' }),
    satelit: LF.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 17, attribution: 'Imagini: Esri, Maxar, Earthstar Geographics' }),
    simplu: simple };
}
function atPeople(i) {
  const name = pShort(GEO[i][0]), cnt = {}, x = pIdx() || {};
  atVs(i).forEach(code => (x[code] || []).forEach(p => cnt[p] = (cnt[p] || 0) + 1));
  PEOPLE.forEach((p, k) => { if (p.pl && p.pl.some(n => pShort(n) === name)) cnt[k] = (cnt[k] || 0) + 3; });
  return Object.keys(cnt).map(Number).filter(k => cnt[k] >= 2 || Object.keys(cnt).length < 25).sort((a, b) => cnt[b] - cnt[a] || PEOPLE[b].c - PEOPLE[a].c).slice(0, 40).map(k => [k, cnt[k]]);
}
function atRoutes(i) { const p = GEO[i], nm = pShort(p[0]);
  return (window.GROUTES || []).filter(R => R[6].some(s2 => pShort(s2[0]) === nm || Math.hypot(s2[1] - p[2], (s2[2] - p[3])) < .12)); }
function openAtlas(focus) {
  loadGeo(() => loadLeaflet(() => loadPeople(() => {
    atClose(); gcClose(); crClose(); const LF = window.LEAFLET;
    const el = document.createElement('div'); el.id = 'atlas';
    el.innerHTML = '<div class="cr-top"><button class="cr-ib" id="atX" aria-label="' + L('Înapoi', 'Back') + '">‹</button><b>' + L('Hartă biblică', 'Bible map') + '</b>' +
      '<div class="cr-q"><input id="atQ" type="search" placeholder="' + esc(L('Caută un loc…', 'Search a place…')) + '" autocomplete="off" enterkeyhint="search"><div class="cr-res hidden" id="atRes"></div></div></div>' +
      '<div class="at-bar"><div class="at-cats">' + Object.keys(AT_CAT).map(k => '<button data-ac="' + k + '"' + (k === AT.cat ? ' class="on"' : '') + '>' + (k !== 'all' ? '<i style="background:' + AT_COL[k] + '"></i>' : '') + L(AT_CAT[k][0], AT_CAT[k][1]) + '</button>').join('') + '</div>' +
      '<div class="at-base">' + [['realist', '🌍 ' + L('Realistă', 'Realistic')], ['teren', '⛰ ' + L('Relief', 'Relief')], ['satelit', '🛰 ' + L('Satelit', 'Satellite')], ['simplu', '🗺 ' + L('Simplă (offline)', 'Simple (offline)')]].map(([k, t]) => '<button data-ab="' + k + '">' + t + '</button>').join('') + '</div></div>' +
      '<div class="at-map" id="atMap"></div><div class="at-pan" id="atPan"></div>';
    document.body.appendChild(el); el.querySelector('#atX').onclick = atClose;
    const map = AT.map = LF.map(el.querySelector('#atMap'), { zoomControl: true, attributionControl: true, preferCanvas: true, worldCopyJump: false, minZoom: 4, maxZoom: 15, maxBoundsViscosity: .8 }).setView([31.8, 35.3], 6);
    map.attributionControl.setPrefix(false); map.setMaxBounds([[13, 2], [49, 66]]);
    const bases = atBaseLayers(LF, map); let base = S.atBase2 || 'realist';
    const setBase = k => { Object.values(bases).forEach(l => map.hasLayer(l) && map.removeLayer(l)); bases[k].addTo(map); base = k; S.atBase2 = k; persist();
      el.classList.toggle('at-simple', k === 'simplu'); el.querySelectorAll('[data-ab]').forEach(b => b.classList.toggle('on', b.dataset.ab === k)); };
    setBase(base);
    let errs = 0; [bases.teren, bases.satelit].forEach(t => t.on('tileerror', () => { if (++errs === 6 && (base === 'teren' || base === 'satelit')) { toast(L('Fără internet: am trecut pe harta realistă offline', 'No internet: switched to the offline realistic map')); setBase('realist'); } }));
    /* markers */
    const rend = LF.canvas({ padding: .3 }), mk = {}, grp = LF.layerGroup().addTo(map), all = GEO.map((p, i) => i).sort((a, b) => atVs(b).length - atVs(a).length);
    all.forEach(i => { const p = GEO[i], n = atVs(i).length, c = atCat(p[4]);
      mk[i] = LF.circleMarker([p[3], p[2]], { renderer: rend, radius: atR(n), color: 'rgba(255,255,255,.85)', weight: 1, fillColor: AT_COL[c], fillOpacity: .9 }).on('click', () => sel(i)); });
    const shown = () => all.filter(i => AT.cat === 'all' || atCat(GEO[i][4]) === AT.cat);
    /* fewer points from far away, all of them up close */
    const minV = () => { const z = map.getZoom(); return z <= 4 ? 25 : z === 5 ? 10 : z === 6 ? 4 : z === 7 ? 2 : 0; };
    let lastMin = -1;
    const fill = () => { lastMin = minV(); grp.clearLayers(); shown().filter(i => atVs(i).length >= lastMin || i === AT.sel).reverse().forEach(i => grp.addLayer(mk[i])); if (AT.sel != null && grp.hasLayer(mk[AT.sel])) mk[AT.sel].bringToFront(); labels(); };
    map.on('zoomend', () => { if (minV() !== lastMin) fill(); });
    /* labels: more names appear as you zoom in, the most-mentioned first, without overlapping */
    const lab = LF.layerGroup().addTo(map);
    const labels = () => { lab.clearLayers(); const z = map.getZoom(), b = map.getBounds().pad(.05), lim = z <= 4 ? 10 : z === 5 ? 22 : z === 6 ? 45 : z === 7 ? 90 : z === 8 ? 170 : 400, boxes = [];
      const mv = minV(); for (const i of shown()) { if (boxes.length >= lim) break; const p = GEO[i]; if ((atVs(i).length < mv && i !== AT.sel) || !b.contains([p[3], p[2]])) continue;
        const pt = map.latLngToContainerPoint([p[3], p[2]]), nm = atName(i), w = nm.length * 6.6 + 8, bx = [pt.x + 7, pt.y - 8, pt.x + 7 + w, pt.y + 8];
        if (boxes.some(o => bx[0] < o[2] && bx[2] > o[0] && bx[1] < o[3] && bx[3] > o[1])) continue; boxes.push(bx);
        lab.addLayer(LF.marker([p[3], p[2]], { interactive: false, keyboard: false, icon: LF.divIcon({ className: 'at-lb' + (i === AT.sel ? ' on' : ''), html: esc(nm), iconSize: null, iconAnchor: [-7, 8] }) })); } };
    map.on('zoomend moveend', labels);
    /* routes drawn for the selected place */
    const rl = LF.layerGroup().addTo(map);
    const drawRoute = R => { rl.clearLayers(); const ll = R[6].map(s2 => [s2[2], s2[1]]);
      rl.addLayer(LF.polyline(ll, { color: R[2], weight: 4, opacity: .9, dashArray: '8 6' }));
      R[6].forEach(s2 => rl.addLayer(LF.circleMarker([s2[2], s2[1]], { radius: 4, color: '#1a1720', weight: 1, fillColor: R[2], fillOpacity: 1 }).bindTooltip(esc(pShort(s2[0])), { direction: 'top' })));
      map.fitBounds(LF.latLngBounds(ll).pad(.2)); };
    /* side panel: verses, people, journeys */
    const pan = el.querySelector('#atPan'), l = stLang();
    const idle = () => { pan.innerHTML = '<div class="at-hint">' + L('Atinge un punct de pe hartă sau caută un loc. Apropie harta ca să apară mai multe nume.', 'Tap a point on the map or search a place. Zoom in to see more names.') + '</div>'; };
    let tab = 'v';
    const sel = (i, fly) => {
      if (AT.sel != null && mk[AT.sel]) mk[AT.sel].setStyle({ fillColor: AT_COL[atCat(GEO[AT.sel][4])], radius: atR(atVs(AT.sel).length), weight: 1 });
      AT.sel = i; const p = GEO[i]; mk[i].setStyle({ fillColor: '#ff8a5b', radius: 9, weight: 2 }); mk[i].bringToFront(); rl.clearLayers();
      if (fly) map.flyTo([p[3], p[2]], Math.max(map.getZoom(), 9), { duration: .8 }); else labels();
      const vs = atVs(i), ppl = atPeople(i), rts = atRoutes(i), [cf, cc] = gConf(p[5]);
      const body = () => tab === 'v' ? '<div class="cs-vs at-vs">' + vs.slice(0, 80).map(n => pRefBtn(n, l)).join('') + (vs.length > 80 ? '<small> +' + (vs.length - 80) + '</small>' : '') + '</div>'
        : tab === 'p' ? (ppl.length ? '<div class="at-pp">' + ppl.map(([k, n]) => '<button class="pp-chip" data-ap="' + k + '">' + esc(pShort(UI_EN ? (PEOPLE[k].e || PEOPLE[k].n) : PEOPLE[k].n)) + ' <small>' + n + '</small></button>').join('') + '</div><p class="cs-note">' + L('Persoane pomenite în aceleași versete cu locul (numărul = de câte ori) și cele legate de loc în baza de persoane.', 'People named in the same verses as the place (number = how often) and those linked to it in the people database.') + '</p>' : '<p class="cs-note">' + L('Nicio persoană legată de acest loc.', 'No people linked to this place.') + '</p>')
        : (rts.length ? rts.map(R => '<button class="at-rt" data-ar="' + R[0] + '" style="border-color:' + R[2] + '"><b><i style="background:' + R[2] + '"></i>' + esc(R[1]) + '</b><small>' + esc(R[6].map(s2 => pShort(s2[0])).join(' → ')) + '</small></button>').join('') : '<p class="cs-note">' + L('Nicio călătorie din Biblie nu trece pe aici.', 'No biblical journey passes here.') + '</p>');
      const draw = () => { pan.innerHTML = '<div class="at-h"><b>' + esc(atName(i)) + '</b>' + (UI_EN && p[0] !== p[1] ? '<small> · ' + esc(p[0]) + '</small>' : '') + '<span class="gm-cf ' + cc + '">' + cf + '</span><button class="at-x" aria-label="×">×</button></div>' +
        '<div class="gm-md">' + esc(gType(p[4])) + (gToday(p) ? ' · ' + L('azi: ', 'today: ') + esc(gToday(p)) : '') + (p[7] ? ' · ' + L('există și alte identificări', 'other identifications exist') : '') + (p[9] ? ' · <a href="https://www.openbible.info/geo/ancient/' + p[9] + '" data-url>OpenBible ↗</a>' : '') + '</div>' +
        '<div class="at-tabs"><button data-at="v"' + (tab === 'v' ? ' class="on"' : '') + '>📖 ' + L('Versete', 'Verses') + ' · ' + vs.length + '</button><button data-at="p"' + (tab === 'p' ? ' class="on"' : '') + '>👥 ' + L('Oameni', 'People') + ' · ' + ppl.length + '</button><button data-at="r"' + (tab === 'r' ? ' class="on"' : '') + '>🧭 ' + L('Călătorii', 'Journeys') + ' · ' + rts.length + '</button></div><div class="at-body">' + body() + '</div>';
        bindUrls(pan); pan.querySelector('.at-x').onclick = () => { mk[i].setStyle({ fillColor: AT_COL[atCat(p[4])], radius: atR(vs.length), weight: 1 }); AT.sel = null; rl.clearLayers(); labels(); idle(); };
        pan.querySelectorAll('[data-at]').forEach(b => b.onclick = () => { tab = b.dataset.at; draw(); }); };
      draw();
    };
    pan.addEventListener('click', e => {
      const v = e.target.closest('.cs-v'); if (v) { e.stopPropagation(); document.documentElement.classList.add('sheet-over'); openChapter(+v.dataset.g); return; }
      const pp = e.target.closest('[data-ap]'); if (pp) { openPerson(+pp.dataset.ap); return; }
      const r = e.target.closest('[data-ar]'); if (r) { const R = GROUTES.find(x => x[0] === r.dataset.ar); if (R) drawRoute(R); }
    });
    el.querySelectorAll('[data-ac]').forEach(b => b.onclick = () => { AT.cat = b.dataset.ac; el.querySelectorAll('[data-ac]').forEach(x => x.classList.toggle('on', x === b)); fill(); });
    el.querySelectorAll('[data-ab]').forEach(b => b.onclick = () => setBase(b.dataset.ab));
    /* search */
    const q = el.querySelector('#atQ'), res = el.querySelector('#atRes'), nz = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    q.oninput = () => { const s = nz(q.value.trim()); if (s.length < 2) { res.classList.add('hidden'); return; }
      const hits = all.filter(i => [GEO[i][0], GEO[i][1], GEO[i][6]].some(n => nz(n).indexOf(s) >= 0)).slice(0, 12);
      res.innerHTML = hits.length ? hits.map(i => '<button data-aq="' + i + '"><b>' + esc(atName(i)) + '</b><small>' + esc(GEO[i][4]) + ' · ' + atVs(i).length + ' ' + L('versete', 'verses') + '</small></button>').join('') : '<div class="cr-rh">' + L('Nimic găsit', 'Nothing found') + '</div>';
      res.classList.remove('hidden'); };
    res.onclick = e => { const b = e.target.closest('[data-aq]'); if (!b) return; res.classList.add('hidden'); q.value = ''; q.blur(); sel(+b.dataset.aq, true); };
    fill(); idle(); setTimeout(() => map.invalidateSize(), 60);
    if (window.ResizeObserver) new ResizeObserver(() => AT.map === map && map.invalidateSize({ pan: false })).observe(el.querySelector('#atMap'));
    if (focus != null && GEO[focus]) sel(focus, true);
  })));
}
/* ===== e-Sword-style study tools: compare translations, verse lists, harmony of the Gospels, commentaries ===== */
function openCompare(g, push) {
  const r = ref(g), l = S.lang === 'en' ? 'en' : 'ro', ks = Object.keys(VVAR).filter(k => k !== 'swn');
  let left = ks.length; const go = () => {
    const row = (ab, name, t) => t ? '<div class="cmp-r"><div class="cmp-h"><b>' + esc(ab) + '</b><small>' + esc(name) + '</small><button class="cmp-c" data-cp="' + esc(ab) + '" aria-label="' + L('Copiază', 'Copy') + '">' + I.book + '</button></div><p>' + esc(t) + '</p></div>' : '';
    const get = k => { const w = window[VVAR[k]]; return w && w[r.b] && w[r.b][r.c] && w[r.b][r.c][r.v]; };
    const grp = lg => VERS[lg].map(([k, n, a]) => row(a, n, k === 'vdc' ? (BIB.ro[r.b][r.c][r.v]) : k === 'kjv' ? txt(g, 'en') : get(k))).join('');
    const on = l === 'en' ? ['en', 'ro'] : ['ro', 'en'];
    const links = ONV.ro.concat(ONV.en).map(o => '<button class="chip ghost" data-onv="' + o[0] + '">' + esc(o[1]) + ' ↗</button>').join('');
    const h = on.map(lg => '<div class="sec">' + (lg === 'ro' ? L('Română', 'Romanian') : L('Engleză', 'English')) + '</div>' + grp(lg)).join('') +
      '<div class="sec">' + L('Online (se deschid în browser)', 'Online (open in the browser)') + '</div><div class="chips">' + links + '</div>';
    openSheet(L('Compară traducerile', 'Compare translations') + ' · ' + label(g, l), h, body => {
      body.querySelectorAll('[data-cp]').forEach(b => b.onclick = () => { const p = b.closest('.cmp-r').querySelector('p').textContent; try { clipCopy(label(g, l) + ' (' + b.dataset.cp + ') — ' + p); toast(L('Copiat', 'Copied')); } catch (e) {} });
      body.querySelectorAll('[data-onv]').forEach(b => b.onclick = () => { const u = onvUrl(b.dataset.onv, g); if (u) openUrl(u); });
    }, push);
  };
  ks.forEach(k => loadVer(k, () => { if (--left === 0) go(); }));
  if (!ks.length) go();
}
/* verse lists = the user's collections, opened in study mode */
function stLists() {
  const l = stLang(), all = [{ id: '_s', name: L('Toate salvate', 'All saved'), items: S.saved }].concat(S.cols);
  const h = '<button class="btn" id="slNew">' + I.plus + ' ' + L('Listă nouă', 'New list') + '</button>' + all.map(c => { const n = Object.keys(c.items || {}).length; return '<button class="mitem" data-sl="' + c.id + '">📋 ' + esc(c.name) + '<small>' + n + ' ' + L('versete', 'verses') + ' ›</small></button>'; }).join('') +
    '<p class="hint">' + L('Adaugi versete din modul studiu: atingi un verset → „📋 În listă”. Listele sunt aceleași cu colecțiile din „Salvate”.', 'Add verses in study mode: tap a verse → “📋 To list”. Lists are the same as the collections in “Saved”.') + '</p>';
  openSheet(L('Liste de versete', 'Verse lists'), h, body => {
    body.querySelector('#slNew').onclick = () => { const v = (prompt(L('Numele listei:', 'List name:')) || '').trim(); if (!v) return; S.cols.push({ id: 'c' + Date.now(), name: v, items: {} }); persist(); stLists(); };
    body.querySelectorAll('[data-sl]').forEach(b => b.onclick = () => stList(b.dataset.sl));
  });
}
function stList(id) {
  const l = stLang(), c = id === '_s' ? { id, name: L('Toate salvate', 'All saved'), items: S.saved } : colById(id); if (!c) return;
  const gs = Object.keys(c.items).map(Number).sort((a, b) => a - b);
  const h = (gs.length ? '<button class="btn" id="slSheet">' + I.plus + ' ' + L('Pune toată lista în foaie', 'Put the whole list in the sheet') + '</button>' : '') +
    (gs.length ? gs.map(g => '<div class="sl-r" data-g="' + g + '"><div><b>' + esc(label(g, l)) + '</b><p>' + esc(txt(g, l)) + '</p></div>' + (id !== '_s' ? '<button class="sl-x" data-rm="' + g + '" aria-label="' + L('Scoate', 'Remove') + '">×</button>' : '') + '</div>').join('') : '<div class="empty">' + L('Lista e goală.', 'The list is empty.') + '</div>') +
    (id !== '_s' ? '<div class="row" style="margin-top:12px"><button class="btn ghost" id="slRen">' + L('Redenumește', 'Rename') + '</button><button class="btn ghost" id="slDel">' + L('Șterge lista', 'Delete list') + '</button></div>' : '');
  openSheet('📋 ' + c.name, h, body => {
    const sh = body.querySelector('#slSheet'); if (sh) sh.onclick = () => { closeSheet(); stInsert({ type: 'v', gs }); toast(L('Adăugat în foaie', 'Added to the sheet')); };
    body.querySelectorAll('.sl-r').forEach(r => r.onclick = e => { if (e.target.closest('[data-rm]')) return; closeSheet(); if (STUDY.open) stNavTo(+r.dataset.g); });
    body.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { delete c.items[b.dataset.rm]; persist(); collapse(b.closest('.sl-r')); });
    const rn = body.querySelector('#slRen'); if (rn) rn.onclick = () => { const v = (prompt(L('Numele listei:', 'List name:'), c.name) || '').trim(); if (v) { c.name = v; persist(); stList(id); } };
    const dl = body.querySelector('#slDel'); if (dl) dl.onclick = () => { if (!confirmTwice('dl' + id)) return; S.cols = S.cols.filter(x => x.id !== id); persist(); stLists(); };
  }, true);
}
/* harmony of the Gospels (A. T. Robertson, 1922, public domain) */
let harmCbs = null;
function loadHarm(cb) { if (window.HARM) { cb(); return; } if (harmCbs) { harmCbs.push(cb); return; } harmCbs = [cb]; const s = document.createElement('script'); s.src = 'harmony.js'; s.onload = () => { const c = harmCbs; harmCbs = null; c.forEach(f => f()); }; document.head.appendChild(s); }
const HB = { 39: ['Matei', 'Matthew'], 40: ['Marcu', 'Mark'], 41: ['Luca', 'Luke'], 42: ['Ioan', 'John'], 43: ['Faptele', 'Acts'], 45: ['1 Corinteni', '1 Corinthians'] };
function hRefTxt(rs) { const l = stLang(); return rs.map(([b, c, v, c2, v2]) => BK[l][b] + ' ' + c + (v2 === 999 ? (c2 !== c ? '–' + c2 : '') : ':' + v + (c2 !== c ? '–' + c2 + ':' + v2 : v2 !== v ? '–' + v2 : ''))).join('; '); }
function hVerses(rs) { const out = []; rs.forEach(([b, c, v, c2, v2]) => { for (let cc = c; cc <= c2; cc++) { const n = (BIB.ro[b][cc - 1] || []).length; for (let vv = cc === c ? v : 1; vv <= (cc === c2 ? Math.min(v2, n) : n); vv++) out.push(G(b, cc - 1, vv - 1)); } }); return out; }
function harmFor(g) { if (!window.HARM) return []; const r = ref(g); return HARM.secs.filter(s => s[4].some(rs => rs.some(([b, c, v, c2, v2]) => b === r.b && (r.c + 1 > c || (r.c + 1 === c && r.v + 1 >= v)) && (r.c + 1 < c2 || (r.c + 1 === c2 && r.v + 1 <= v2))))); }
function openHarmony(sec) {
  loadHarm(() => {
    if (sec != null) { openHarmSec(sec); return; }
    let h = '<p class="hint">' + L('Evenimentele din viața lui Isus în ordine, cu pasajele paralele din cele patru Evanghelii. Titlurile sunt deocamdată în engleză.', 'The events of the life of Jesus in order, with the parallel passages of the four Gospels.') + '</p>';
    HARM.parts.forEach((p, pi) => { h += '<div class="sec">' + (pi + 1) + '. ' + esc(p) + '</div>' + HARM.secs.filter(s => s[2] === pi).map(s => '<button class="mitem hm-s" data-hs="' + esc(s[0]) + '"><b>§' + esc(s[0]) + '</b> ' + esc(s[1]) + '<small>' + esc(s[4].map(rs => HB[rs[0][0]] ? L(HB[rs[0][0]][0], HB[rs[0][0]][1]) : '').join(' · ')) + '</small></button>').join(''); });
    h += '<p class="cs-note">' + L('Sursa: ', 'Source: ') + esc(HARM.src) + '</p>';
    openSheet(L('Armonia Evangheliilor', 'Harmony of the Gospels'), h, body => body.querySelectorAll('[data-hs]').forEach(b => b.onclick = () => openHarmSec(b.dataset.hs)));
  });
}
function openHarmSec(n) {
  const s = HARM.secs.find(x => x[0] === String(n)); if (!s) return; const l = stLang();
  const cols = s[4].map(rs => { const b = rs[0][0], gs = hVerses(rs); return '<div class="hm-c"><div class="hm-ch"><b>' + esc(L(HB[b][0], HB[b][1])) + '</b><small>' + esc(hRefTxt(rs)) + '</small>' + (STUDY.open ? '<button class="cmp-c" data-hput="' + gs.join(',') + '" aria-label="' + L('În foaie', 'To sheet') + '">' + I.plus + '</button>' : '') + '</div>' + gs.map(g => '<p data-g="' + g + '"><sup>' + (ref(g).v + 1) + '</sup>' + esc(txt(g, l)) + '</p>').join('') + '</div>'; }).join('');
  const i = HARM.secs.indexOf(s), pv = HARM.secs[i - 1], nx = HARM.secs[i + 1];
  const h = '<div class="hm-t"><b>§' + esc(s[0]) + ' · ' + esc(s[1]) + '</b><small>' + esc(HARM.parts[s[2]]) + '</small></div><div class="hm-g n' + s[4].length + '">' + cols + '</div>' +
    '<div class="row" style="margin-top:12px">' + (pv ? '<button class="btn ghost" data-hn="' + esc(pv[0]) + '">‹ §' + esc(pv[0]) + '</button>' : '') + (nx ? '<button class="btn ghost" data-hn="' + esc(nx[0]) + '">§' + esc(nx[0]) + ' ›</button>' : '') + '</div>';
  openSheet(L('Armonie', 'Harmony') + ' · §' + s[0], h, body => {
    body.querySelectorAll('[data-hn]').forEach(b => b.onclick = () => openHarmSec(b.dataset.hn));
    body.querySelectorAll('[data-hput]').forEach(b => b.onclick = () => { closeSheet(); stInsert({ type: 'v', gs: b.dataset.hput.split(',').map(Number) }); });
    body.querySelectorAll('.hm-c p[data-g]').forEach(p => p.onclick = () => { if (STUDY.open) { closeSheet(); stNavTo(+p.dataset.g); } });
  }, true);
}
/* commentaries (public domain; Romanian translations in cm/{id}_{b}_ro.js where available) */
const CMTS = [['scofield', 'Scofield Reference Notes (1917)', 'Scofield'], ['fbmeyer', 'F. B. Meyer — Through the Bible Day by Day', 'Meyer'], ['gaebelein', 'Gaebelein — The Annotated Bible', 'Gaebelein']];
const cmtLoad = {};
function loadCmt(id, b, cb) { const k = id + ':' + b; if (window.CMT && CMT[k]) { cb(); return; } if (cmtLoad[k]) { cmtLoad[k].push(cb); return; } cmtLoad[k] = [cb]; let n = 2; const done = () => { if (--n) return; const c = cmtLoad[k]; delete cmtLoad[k]; c.forEach(f => f()); };
  ['', '_ro'].forEach(x => { const s = document.createElement('script'); s.src = 'cm/' + id + '_' + b + x + '.js'; s.onload = done; s.onerror = done; document.head.appendChild(s); }); }
/* Romanian translation of a commentary row, keyed by row index; null when not translated yet */
function cmtRo(id, b, x) { const T = window.CMT_RO && CMT_RO[id + ':' + b], rows = window.CMT && CMT[id + ':' + b]; if (!T || !rows) return null; const t = T[rows.indexOf(x)]; return t == null ? null : t; }
function cmtTx(id, b, x) { const ro = UI_EN ? null : cmtRo(id, b, x); return ro != null && !S.cmEn ? ro : x[2]; }
function cmtFor(id, g) { const r = ref(g), rows = (window.CMT && CMT[id + ':' + r.b]) || []; const ch = rows.filter(x => x[0] === r.c + 1);
  const exact = ch.filter(x => x[1] === r.v + 1); if (exact.length) return { rows: exact, kind: 'v' };
  const prev = ch.filter(x => x[1] > 0 && x[1] <= r.v + 1); if (prev.length && id !== 'scofield') return { rows: [prev[prev.length - 1]], kind: 'p' };
  const intro = ch.filter(x => x[1] === 0); if (intro.length) return { rows: intro, kind: 'c' };
  if (id === 'scofield') { const notes = ch.filter(x => x[1] > 0); if (notes.length) return { rows: notes, kind: 's' }; const bi = rows.filter(x => x[1] === 0); if (bi.length) return { rows: bi, kind: 'b' }; }
  return { rows: [], kind: 'c' }; }
function cmtHtml(t) { return t.split(/\n{2,}/).map(p => '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>').join(''); }
function openComment(g, which, push) {
  const r = ref(g), l = stLang(); let left = CMTS.length;
  CMTS.forEach(([id]) => loadCmt(id, r.b, () => { if (--left) return;
    const have = CMTS.filter(([id]) => cmtFor(id, g).rows.length); const exact = have.filter(([id]) => cmtFor(id, g).kind === 'v'); let cur = which && have.some(x => x[0] === which) ? which : (exact[0] || have[0] || CMTS[0])[0];
    const draw = body => { const c = cmtFor(cur, g), nm = CMTS.find(x => x[0] === cur);
      body.querySelector('#cmTabs').innerHTML = CMTS.map(([id, , ab]) => { const n = cmtFor(id, g).rows.length; return '<button data-cm="' + id + '"' + (id === cur ? ' class="on"' : '') + (n ? '' : ' disabled') + '>' + ab + '</button>'; }).join('');
      body.querySelector('#cmBody').innerHTML = (c.rows.length ? (c.kind === 'p' ? '<p class="hint">' + L('Comentariul pasajului care cuprinde versetul:', 'Comment on the passage that includes the verse:') + '</p>' : c.kind === 'c' ? '<p class="hint">' + L('Introducerea capitolului:', 'Chapter introduction:') + '</p>' : c.kind === 's' ? '<p class="hint">' + L('Versetul nu are notă Scofield; iată notele din acest capitol:', 'No Scofield note on this verse; here are the notes in this chapter:') + '</p>' : c.kind === 'b' ? '<p class="hint">' + L('Introducerea cărții (capitolul nu are note Scofield):', 'Book introduction (no Scofield notes in this chapter):') + '</p>' : '') + c.rows.map(x => '<div class="cm-e">' + (x[1] ? '<b class="cm-v">' + esc(BK[l][r.b] + ' ' + x[0] + ':' + x[1]) + '</b>' : '') + cmtHtml(cmtTx(cur, r.b, x)) + '</div>').join('') : '<div class="empty">' + L('Niciun comentariu pentru acest verset.', 'No comment on this verse.') + '</div>') +
        (() => { const tr = !UI_EN && c.rows.length && c.rows.every(x => cmtRo(cur, r.b, x) != null); return '<p class="cs-note">' + esc(nm[1]) + ' · ' + (UI_EN ? 'public domain' : tr ? (S.cmEn ? 'domeniu public · text original în engleză' : 'domeniu public · tradus în română') : 'domeniu public · text original în engleză, traducerea în română urmează') + '</p>' + (tr ? '<button class="btn ghost" id="cmLang">' + (S.cmEn ? 'Arată traducerea în română' : 'Arată originalul în engleză') + '</button> ' : ''); })() + (STUDY.open && c.rows.length ? '<button class="btn ghost" id="cmPut">' + I.plus + ' ' + L('Pune comentariul în foaie', 'Put the comment in the sheet') + '</button>' : '');
      body.querySelectorAll('[data-cm]').forEach(b => b.onclick = () => { cur = b.dataset.cm; draw(body); });
      const lg = body.querySelector('#cmLang'); if (lg) lg.onclick = () => { S.cmEn = !S.cmEn; persist(); draw(body); };
      const p = body.querySelector('#cmPut'); if (p) p.onclick = () => { closeSheet(); stInsert({ type: 't', h: '<p><b>' + esc(nm[2] + ' · ' + label(g, l)) + '</b></p>' + c.rows.map(x => cmtHtml(cmtTx(cur, r.b, x))).join('') }); };
    };
    openSheet(L('Comentarii', 'Commentaries') + ' · ' + label(g, l), '<div class="cm-tabs" id="cmTabs"></div><div id="cmBody"></div>', body => draw(body), push);
  }));
}
/* ===== Cronologie biblică (grafic cu zoom și căutare) ===== */
let chronCbs = null;
function loadChron(cb) {
  if (window.CHRON) { cb && cb(); return; }
  if (chronCbs) { cb && chronCbs.push(cb); return; }
  chronCbs = cb ? [cb] : []; const sc = document.createElement('script'); sc.src = 'chron.js';
  const fin = () => { Object.assign(window.CTX_SRC = window.CTX_SRC || {}, CHRON.src); crLang(); const c = chronCbs; chronCbs = null; c.forEach(f => f()); };
  sc.onload = () => { const e = document.createElement('script'); e.src = 'chron_en.js'; e.onload = fin; e.onerror = fin; document.head.appendChild(e); };
  sc.onerror = () => { chronCbs = null; };
  document.head.appendChild(sc);
}
const CR = { mode: 'm', late: false, sc: 1.2, sel: null };
/* Chronology language: the data is Romanian; CHRON_EN maps "RO name|start year" -> [English name, English note]. */
function crLang() {
  if (!window.CHRON) return; const E = (UI_SW && window.CHRON_SW) || window.CHRON_EN || {}, en = UI_EN && (window.CHRON_EN || window.CHRON_SW);
  ['it', 'gi'].forEach(k => CHRON[k].forEach(it => { if (it._ro == null) it._ro = [it[0], it[9]]; const t = en && E.it[it._ro[0] + '|' + it[2]]; it[0] = t ? t[0] : it._ro[0]; it[9] = t ? (t[1] || '') : it._ro[1]; }));
  ['eras', 'geras'].forEach(k => CHRON[k].forEach(e => { if (e._ro == null) e._ro = e[0]; e[0] = en && E.eras[e._ro] ? E.eras[e._ro] : e._ro; }));
}
const BOOKY = [-2000, -1446, -1445, -1430, -1406, -1400, -1200, -1100, -1050, -1000, -950, -800, -1000, -850, -458, -445, -479, -1900, -1000, -950, -950, -950, -720, -600, -586, -590, -560, -750, -800, -760, -586, -780, -720, -650, -605, -630, -520, -520, -430, 28, 28, 28, 28, 45, 57, 55, 56, 49, 61, 61, 61, 51, 51, 63, 66, 63, 61, 66, 48, 64, 66, 90, 90, 90, 70, 95];
function crAdj(y) { if (!CR.late || CR.mode !== 'm') return y; if (y < -1446) return y + 186; if (y < -1050) return -1260 + (y + 1446) * (210 / 396); return y; }
function crA(it, y) { return it[5] === 'W' ? y : crAdj(y); }
function crYear(y) { if (CR.mode === 'g') return L('anul ', 'year ') + Math.round(y) + L(' al lumii', ' AM'); y = Math.round(y); return y < 0 ? -y + L(' î.Hr.', ' BC') : y + L(' d.Hr.', ' AD'); }
function crItems() { return CR.mode === 'g' ? CHRON.gi : CHRON.it; }
const CR_F = { all: [L('Toate', 'All'), null], ev: [L('Evenimente', 'Events'), 'E'], ppl: [L('Oameni', 'People'), 'PN'], kg: [L('Regi', 'Kings'), 'UJI'], pr: [L('Prooroci', 'Prophets'), 'R'], wd: [L('Lume', 'World'), 'WX'] };
const CR_G = { '*': ['Cronologie biblică · Geneza – Apocalipsa', 'Biblical timeline · Genesis – Revelation'], E: ['Evenimente biblice', 'Biblical events'], W: ['Istoria lumii · în același timp', 'World history · at the same time'], P: ['Patriarhi, conducători, judecători', 'Patriarchs, leaders, judges'], U: ['Regatul unit', 'United kingdom'], J: ['Împărații lui Iuda', 'Kings of Judah'], I: ['Împărații lui Israel', 'Kings of Israel'], R: ['Prooroci', 'Prophets'], X: ['Imperii și conducători străini', 'Empires and foreign rulers'], N: ['Noul Testament', 'New Testament'] };
const CR_CAT = { A: ['confirmat de surse externe', 'confirmed by outside sources'], B: ['calculat din textul biblic', 'calculated from the biblical text'], C: ['reconstrucție academică', 'scholarly reconstruction'], D: ['aproximare / ipoteză', 'approximation / hypothesis'], E: ['disputat / necunoscut', 'disputed / unknown'] };
function crRange() { return CR.mode === 'g' ? [-60, 2230] : [-2250, 120]; }
function crX(y) { return 120 + (y - crRange()[0]) * CR.sc; }
function crRender() {
  const box = $('#crIn'), ax = $('#crAxIn'); if (!box) return;
  const [Y0, Y1] = crRange(), W = crX(Y1) + Math.max(40, (($('#crSc') || {}).clientWidth || 400) / 2), l = stLang();
  // axis
  const st = CR.sc > 6 ? 10 : CR.sc > 2.5 ? 25 : CR.sc > 1 ? 50 : CR.sc > .45 ? 100 : 200;
  let a = '';
  const eras = CR.mode === 'g' ? CHRON.geras : CHRON.eras;
  eras.forEach(([n, p, s, e], k) => { const x0 = crX(crAdj(s)), x1 = crX(crAdj(e)); a += '<button class="cr-era e' + (k % 4) + '" data-era="' + k + '" style="left:' + x0.toFixed(1) + 'px;width:' + Math.max(2, x1 - x0).toFixed(1) + 'px"><span>' + esc(n) + '</span></button>'; });
  for (let y = Math.ceil(Y0 / st) * st; y <= Y1; y += st) a += '<i class="cr-t" style="left:' + crX(y).toFixed(1) + 'px"><b>' + (CR.mode === 'g' ? y : y < 0 ? -y : y === 0 ? '0' : y) + '</b></i>';
  if (CR.mode === 'm') a += '<i class="cr-bcad" style="left:' + crX(0).toFixed(1) + 'px">' + L('î.Hr. | d.Hr.', 'BC | AD') + '</i>';
  ax.style.width = W + 'px'; ax.innerHTML = a;
  const mm = $('#crMm'); if (mm) { mm.dataset.w = W; mm.innerHTML = eras.map(([n, p, s0, e0], k) => { const x0 = crX(crAdj(s0)), x1 = crX(crAdj(e0)); return '<i class="e' + (k % 4) + '" style="left:' + (x0 / W * 100).toFixed(2) + '%;width:' + (Math.max(2, x1 - x0) / W * 100).toFixed(2) + '%"></i>'; }).join('') + '<b class="v"></b>'; }
  // groups
  const its = crItems(), order = ['*'];
  let h = '';
  order.forEach(gk => {
    const lanes = [], els = [];
    its.map((it, i) => i).sort((a, b) => crA(its[a], its[a][2]) - crA(its[b], its[b][2])).forEach(i => { const it = its[i];
      const s = crA(it, it[2]), e = crA(it, it[3]), x0 = crX(s), x1 = Math.max(crX(e), x0 + (it[4] === 'e' ? 0 : 5));
      const lw = Math.min(176, it[0].length * 6.6 + 14), ev = it[4] === 'e';
      const inside = !ev && x1 - x0 > lw;
      const end = (inside ? x1 : x1 + lw) + 6;
      let ln = lanes.findIndex(v => v < x0 - 2); if (ln < 0) { ln = lanes.length; lanes.push(0); } lanes[ln] = end;
      els.push([i, x0, x1, ln, inside, ev]);
    });
    if (!els.length) return;
    h += '<div class="cr-g" style="height:' + (lanes.length * 26 + 26) + 'px;width:' + W + 'px"><div class="cr-gh">' + L(CR_G[gk][0], CR_G[gk][1]) + '</div>' +
      els.map(([i, x0, x1, ln, inside, ev]) => { const it = its[i];
        const cls = 'cr-i t' + it[4] + ' c' + it[6] + (it[5] === 'J' ? ' kJ' : it[5] === 'I' ? ' kI' : it[5] === 'W' ? ' kW' : '') + (it[10] ? ' ca' : '') + (CR.sel === i ? ' on' : '') + (CR.filt && CR_F[CR.filt] && CR_F[CR.filt][1] && CR_F[CR.filt][1].indexOf(it[5]) < 0 ? ' dim' : '');
        return '<button class="' + cls + '" data-ci="' + i + '" style="top:' + (22 + ln * 26) + 'px;left:' + (ev ? x0 - 6 : x0).toFixed(1) + 'px;' + (ev ? '' : 'width:' + (x1 - x0).toFixed(1) + 'px') + '">' + (ev ? '<i class="cr-dot"></i>' : '') + '<span class="' + (inside ? 'in' : 'out') + '" title="' + esc(it[0]) + '">' + esc(it[0]) + '</span></button>'; }).join('') + '</div>';
  });
  let gl = '';
  for (let y = Math.ceil(Y0 / st) * st; y <= Y1; y += st) gl += '<i class="' + (CR.mode === 'm' && y === 0 ? 'z' : (y / st) % 2 ? 'm' : '') + '" style="left:' + crX(y).toFixed(1) + 'px"></i>';
  box.style.width = W + 'px'; box.innerHTML = '<div class="cr-grid">' + gl + '</div>' + h;
  const legend = $('#crLeg'); if (legend) legend.innerHTML = Object.keys(CR_CAT).map(k => '<span class="cr-lg c' + k + '"><i></i>' + k + ' ' + L(CR_CAT[k][0], CR_CAT[k][1]) + '</span>').join('');
}
function crZoomTo(ns, cx) {
  const sc = $('#crSc'); if (!sc) return;
  ns = Math.max(.15, Math.min(14, ns)); cx = cx == null ? sc.clientWidth / 2 : cx;
  const yr = (sc.scrollLeft + cx - 120) / CR.sc + crRange()[0];
  CR.sc = ns; crRender(); sc.scrollLeft = crX(yr) - cx; crSync();
}
function crSync() {
  const sc = $('#crSc'), ax = $('#crAxIn'); if (!sc || !ax) return;
  const L0 = sc.scrollLeft; ax.style.transform = 'translateX(' + (-L0) + 'px)';
  const mmv = document.querySelector('#crMm .v'), mw = +($('#crMm') || {}).dataset.w; if (mmv && mw) { mmv.style.left = (L0 / mw * 100) + '%'; mmv.style.width = Math.min(100, sc.clientWidth / mw * 100) + '%'; }
  ax.querySelectorAll('.cr-era').forEach(e => { const sp = e.firstChild; if (!sp) return; const x = e.offsetLeft, w = e.offsetWidth, sw = sp.offsetWidth + 12; const d = Math.max(0, Math.min(L0 - x, w - sw)); sp.style.transform = d ? 'translateX(' + d + 'px)' : ''; });
}
function crGoYear(y, flash) { const sc = $('#crSc'); if (!sc) return; sc.scrollTo({ left: crX(crAdj(y)) - sc.clientWidth / 2, behavior: 'smooth' }); }
function crGoItem(i) {
  CR.sel = i; const it = crItems()[i]; const span = Math.abs(crA(it, it[3]) - crA(it, it[2]));
  if (span * CR.sc > $('#crSc').clientWidth * .8) CR.sc = Math.max(.15, $('#crSc').clientWidth * .6 / Math.max(span, 1));
  crRender(); const sc = $('#crSc'); const el = sc.querySelector('[data-ci="' + i + '"]');
  sc.scrollLeft = crX((crA(it, it[2]) + crA(it, it[3])) / 2) - sc.clientWidth / 2; crSync();
  if (el) { sc.scrollTop = Math.max(0, el.offsetTop + el.parentNode.offsetTop - sc.clientHeight / 2); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1600); }
}
function crPersonIdx(it) {
  if (!it[1] || !window.PEOPLE) return -1;
  if (it._p != null) return it._p;
  let best = -1, bs = 0;
  PEOPLE.forEach((p, i) => { if (p.e !== it[1]) return; const pr = pRefs(p); let sc = 0;
    it[7].forEach(r => { if (pr.indexOf(r) >= 0) sc = Math.max(sc, 3); else if (pr.some(x => Math.floor(x / 1000) === Math.floor(r / 1000))) sc = Math.max(sc, 2); else if (pr.some(x => Math.floor(x / 1e6) === Math.floor(r / 1e6) && Math.abs((x % 1e6) - (r % 1e6)) < 3000)) sc = Math.max(sc, 1); });
    if (sc > bs || (sc === bs && sc > 0 && p.c > PEOPLE[best].c)) { bs = sc; best = i; } });
  return (it._p = best);
}
function crClose() { const c = $('#chron'); if (c) c.remove(); }
function crVerse(g) { crClose(); if (document.getElementById('study')) stPreview(g, 0); else openVerse(g, true); }
function crCard(i) {
  const it = crItems()[i], l = stLang(), s = crA(it, it[2]), e = crA(it, it[3]);
  const span = it[4] === 'e' ? crYear(s) : crYear(s) + ' – ' + crYear(e);
  const len = it[4] !== 'e' && e > s ? ' · ' + Math.round(e - s) + L(' ani', ' years') : '';
  const pi = crPersonIdx(it);
  let h = '<div class="cr-cd"><div class="cr-when">' + (it[10] ? 'c. ' : '') + span + len + '</div>' +
    '<div class="cr-cat c' + it[6] + '"><i>' + it[6] + '</i>' + L(CR_CAT[it[6]][0], CR_CAT[it[6]][1]) + '</div>' +
    (it[9] ? '<p>' + esc(it[9]) + (it[8].length ? '<sup class="cs" data-cs="' + it[8].join(',') + '">*</sup>' : '') + '</p>' : it[8].length ? '<p><sup class="cs" data-cs="' + it[8].join(',') + '">* ' + L('surse', 'sources') + '</sup></p>' : '') +
    (CR.late && CR.mode === 'm' && it[2] < -1050 && it[5] !== 'W' ? '<p class="cs-note">' + L('Afișat în varianta „Exod târziu” (c. 1260 î.Hr.): datele de dinainte de Saul sunt deplasate/comprimate proporțional — orientativ.', 'Shown with the late Exodus (c. 1260 BC): dates before Saul are shifted proportionally — indicative only.') + '</p>' : '') +
    (it[5] === 'W' ? '<p class="cs-note">' + L('Eveniment din istoria lumii, pus aici ca reper: ce se întâmpla în altă parte în aceeași perioadă. Nu e pomenit în Biblie.', 'World-history reference point; not mentioned in the Bible.') + '</p>' : '') + '<div class="cs-vs">' + it[7].map(n => pRefBtn(n, l)).join('') + '</div>' +
    (pi >= 0 ? '<button class="pp-mini on" data-p="' + pi + '"><span class="pp-av">' + esc(pShort(PEOPLE[pi].n).slice(0, 1)) + '</span><span class="pp-mt"><b>' + esc(pShort(PEOPLE[pi].n)) + '</b><small>' + L('Cardul persoanei', 'Person card') + '</small></span><span class="pp-go">›</span></button>' : '') + '</div>';
  ctxOverlay(it[0], h, ov => ov.querySelector('.ctx-bd').addEventListener('click', ev => {
    const c = ev.target.closest('.cs'); if (c) { ev.stopPropagation(); fnPop(c, '<div class="fn-h">' + L('Surse', 'Sources') + '</div>' + c.dataset.cs.split(',').map(srcCard).join(''), bindUrls); return; }
    const v = ev.target.closest('.cs-v'); if (v) { ev.stopPropagation(); ov.remove(); crVerse(+v.dataset.g); return; }
    const p = ev.target.closest('[data-p]'); if (p) { ev.stopPropagation(); ov.remove(); openPerson(+p.dataset.p); }
  }));
}
function crEra(k) {
  const eras = CR.mode === 'g' ? CHRON.geras : CHRON.eras, [n, per, s, e] = eras[k];
  loadPeople(() => {
    const ps = per ? PEOPLE.map((p, i) => [p, i]).filter(([p]) => p.p === per && p.c).sort((a, b) => b[0].c - a[0].c) : [];
    const h = '<div class="cr-when">' + (CR.mode === 'g' ? crYear(s) + ' – ' + crYear(e) : 'c. ' + crYear(crAdj(s)) + ' – ' + crYear(crAdj(e))) + '</div>' +
      (ps.length ? '<p class="cs-note">' + L('Toate persoanele din această epocă (după STEPBible TIPNR), ordonate după numărul de mențiuni. Cei fără dată proprie apar aici, nu pe axă. Perioada TIPNR poate acoperi mai multe benzi.', 'All people of this era (STEPBible TIPNR), by number of mentions. Those without their own date are listed here, not on the axis.') + ' · ' + ps.length + '</p>' + ps.slice(0, 400).map(([p, i]) => pMiniI(i)).join('') + (ps.length > 400 ? '<p class="cs-note">' + L('… și încă ', '… and ') + (ps.length - 400) + L(' (folosește căutarea).', ' more (use search).') + '</p>' : '') : '<p class="cs-note">' + L('Perioadă fără personaje biblice proprii (între Testamente).', 'Intertestamental period.') + '</p>');
    ctxOverlay(n, h, ov => ov.querySelector('.ctx-bd').addEventListener('click', ev => { const p = ev.target.closest('[data-p]'); if (p) { ev.stopPropagation(); ov.remove(); openPerson(+p.dataset.p); } }));
  });
}
function crSearch(q) {
  const out = $('#crRes'); q = q.trim().toLowerCase(); if (!q) { out.innerHTML = ''; out.classList.add('hidden'); return; }
  const nq = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const qq = nq(q), res = [];
  ['m', 'g'].forEach(md => (md === 'g' ? CHRON.gi : CHRON.it).forEach((it, i) => { if (nq(it[0]).includes(qq) || nq(it[1]).includes(qq)) res.push(['c', md, i, it]); }));
  let ps = [];
  if (window.PEOPLE) ps = PEOPLE.map((p, i) => [p, i]).filter(([p]) => p.c && (nq(p.n).includes(qq) || nq(p.e).includes(qq))).sort((a, b) => b[0].c - a[0].c).slice(0, 30);
  out.innerHTML = (res.length ? '<div class="cr-rh">' + L('Pe axa timpului', 'On the timeline') + '</div>' + res.slice(0, 30).map(([, md, i, it]) => '<button data-rc="' + md + ':' + i + '"><b>' + esc(it[0]) + '</b><small>' + (md === 'g' ? L('Geneza 1–11 · ', 'Gen 1–11 · ') : '') + (it[10] ? 'c. ' : '') + (md === 'g' ? it[2] + ' AM' : (it[2] < 0 ? -it[2] + L(' î.Hr.', ' BC') : it[2] + L(' d.Hr.', ' AD'))) + '</small></button>').join('') : '') +
    (ps.length ? '<div class="cr-rh">' + L('Persoane (după epocă)', 'People (by era)') + '</div>' + ps.map(([p, i]) => '<button data-rp="' + i + '"><b>' + esc(pShort(p.n)) + '</b><small>' + esc([p.p, p.r].filter(Boolean).join(' · ')) + '</small></button>').join('') : '') +
    (!res.length && !ps.length ? '<div class="cr-rh">' + L('Nimic găsit', 'Nothing found') + '</div>' : '');
  out.classList.remove('hidden');
}
function openChron(atYear) { gcClose();
  crClose();
  loadChron(() => loadPeople(() => {
    crLang();
    const el = document.createElement('div'); el.id = 'chron';
    el.innerHTML = '<div class="cr-top"><button class="cr-ib" id="crX" aria-label="' + L('Închide', 'Close') + '">‹</button><b>' + L('Cronologie biblică', 'Biblical chronology') + '</b>' +
      '<div class="cr-q"><input id="crQ" placeholder="' + L('Caută om sau eveniment…', 'Search person or event…') + '" autocomplete="off" enterkeyhint="search"><div class="cr-res hidden" id="crRes"></div></div></div>' +
      '<div class="cr-bar"><div class="seg" id="crMode"><button data-m="m">' + L('Avraam → Apocalipsa', 'Abraham → Revelation') + '</button><button data-m="g">' + L('Geneza 1–11', 'Genesis 1–11') + '</button></div>' +
      '<div class="seg" id="crEx" title="' + L('Data Exodului', 'Exodus date') + '"><button data-x="0">' + L('Exod 1446', 'Exodus 1446') + '</button><button data-x="1">' + L('Exod c.1260', 'Exodus c.1260') + '</button></div>' +
      '</div>' +
      '<div class="cr-flt" id="crFl" role="group" aria-label="' + L('Filtre', 'Filters') + '">' + Object.keys(CR_F).map(k => '<button data-f="' + k + '">' + CR_F[k][0] + '</button>').join('') + '</div>' +
      '<div class="cr-mm" id="crMm" aria-label="' + L('Prezentare generală', 'Overview') + '"></div>' +
      '<div class="cr-ax"><div class="cr-axin" id="crAxIn"></div></div>' +
      '<div class="cr-sc" id="crSc"><div class="cr-in" id="crIn"></div></div><div class="cr-zm"><button id="crZi" aria-label="Zoom +">+</button><button id="crZo" aria-label="Zoom −">−</button></div>' +
      '<div class="cr-ft"><div class="cr-leg" id="crLeg"></div><span>' + L('Ciupește sau +/− pentru zoom · atinge un nume pentru detalii · atinge o epocă pentru toți oamenii ei', 'Pinch or +/− to zoom · tap a name for details · tap an era for all its people') + ' · <button class="cs" id="crSrc">* ' + L('surse și metodă', 'sources & method') + '</button></span></div>';
    document.body.appendChild(el);
    const sc = $('#crSc');
    const segs = () => { el.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', b.dataset.m === CR.mode)); el.querySelectorAll('[data-x]').forEach(b => b.classList.toggle('on', (b.dataset.x === '1') === CR.late)); $('#crEx').style.display = CR.mode === 'm' ? '' : 'none'; };
    if (atYear != null && atYear !== 'g') CR.mode = 'm'; if (atYear === 'g') CR.mode = 'g';
    segs(); CR.sel = null; crRender();
    sc.scrollLeft = crX(crAdj(atYear != null && atYear !== 'g' ? atYear : CR.mode === 'g' ? 1000 : -1000)) - sc.clientWidth / 2; crSync();
    sc.addEventListener('scroll', crSync, { passive: true });
    const fsync = () => el.querySelectorAll('[data-f]').forEach(b => b.classList.toggle('on', b.dataset.f === (CR.filt || 'all')));
    fsync(); el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { CR.filt = b.dataset.f; fsync(); crRender(); crSync(); hap(0); });
    const mmEl = $('#crMm'), mmGo = e => { const r = mmEl.getBoundingClientRect(), f = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); sc.scrollLeft = f * (+mmEl.dataset.w) - sc.clientWidth / 2; crSync(); };
    mmEl.addEventListener('pointerdown', e => { mmGo(e); mmEl.setPointerCapture(e.pointerId); mmEl._d = 1; }); mmEl.addEventListener('pointermove', e => { if (mmEl._d) mmGo(e); }); mmEl.addEventListener('pointerup', () => { mmEl._d = 0; });
    $('#crX').onclick = e => { e.stopPropagation(); crClose(); };
    $('#crZi').onclick = () => crZoomTo(CR.sc * 1.6); $('#crZo').onclick = () => crZoomTo(CR.sc / 1.6);
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { CR.mode = b.dataset.m; CR.sel = null; segs(); crRender(); sc.scrollLeft = crX(CR.mode === 'g' ? 1000 : -1000) - sc.clientWidth / 2; crSync(); hap(0); });
    el.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { const mid = (sc.scrollLeft + sc.clientWidth / 2 - 120) / CR.sc + crRange()[0]; CR.late = b.dataset.x === '1'; segs(); crRender(); sc.scrollLeft = crX(mid) - sc.clientWidth / 2; crSync(); hap(0); });
    $('#crSrc').onclick = e => fnPop(e.currentTarget, '<div class="fn-h">' + L('Metodă', 'Method') + '</div><p class="cs-note">' + L('Datele vin din trei feluri de surse, marcate pe fiecare element: A — confirmate de documente externe (cronici asiriene și babiloniene, inscripții); B — calculate din cifrele textului biblic (vârste, ani de domnie); C — reconstrucții academice (de ex. cronologia împăraților după Thiele); D — aproximări; E — disputate. Înainte de Avraam axa e în „anii lumii”, nu în ani î.Hr. Cronologia judecătorilor și data Exodului sunt nesigure; poți compara cele două variante ale Exodului.', 'A outside evidence; B biblical numbers; C scholarly reconstruction; D approximation; E disputed.') + '</p>' + ['thiele', 'finegan', 'wood', 'hoff', 'bar_ex', 'brit_paul', 'shaw', 'brit_ham', 'brit_rom'].map(srcCard).join('') + '<div class="cs-card"><b>STEPBible — TIPNR</b><span>Tyndale House, Cambridge</span><small>CC BY 4.0 · ' + L('persoanele pe epoci', 'people by era') + '</small><a href="https://github.com/STEPBible/STEPBible-Data" data-url>' + L('Deschide sursa (online)', 'Open source (online)') + ' ↗</a></div>', bindUrls);
    el.addEventListener('click', e => {
      const ci = e.target.closest('[data-ci]'); if (ci) { CR.sel = +ci.dataset.ci; el.querySelectorAll('.cr-i.on').forEach(x => x.classList.remove('on')); ci.classList.add('on'); crCard(+ci.dataset.ci); return; }
      const er = e.target.closest('[data-era]'); if (er) { crEra(+er.dataset.era); return; }
      const rc = e.target.closest('[data-rc]'); if (rc) { const [md, i] = rc.dataset.rc.split(':'); if (CR.mode !== md) { CR.mode = md; segs(); } $('#crRes').classList.add('hidden'); $('#crQ').blur(); crGoItem(+i); return; }
      const rp = e.target.closest('[data-rp]'); if (rp) { const i = +rp.dataset.rp, p = PEOPLE[i]; $('#crRes').classList.add('hidden'); $('#crQ').blur();
        const its = CHRON.it, k = its.findIndex(it => it[1] === p.e && crPersonIdx(it) === i), kg = CHRON.gi.findIndex(it => it[1] === p.e && crPersonIdx(it) === i);
        if (kg >= 0) { CR.mode = 'g'; segs(); crGoItem(kg); } else if (k >= 0) { CR.mode = 'm'; segs(); crGoItem(k); }
        else { const er2 = CHRON.eras.findIndex(x => x[1] === p.p); if (p.p === 'Înainte de potop') { CR.mode = 'g'; segs(); crRender(); } else if (er2 >= 0) { CR.mode = 'm'; segs(); crRender(); crGoYear((CHRON.eras[er2][2] + CHRON.eras[er2][3]) / 2); } openPerson(i); }
        return; }
      if (!e.target.closest('.cr-q')) $('#crRes').classList.add('hidden');
    });
    const q = $('#crQ'); q.addEventListener('input', () => crSearch(q.value)); q.addEventListener('focus', () => q.value && crSearch(q.value));
    // pinch & ctrl+wheel zoom
    let pz = null;
    sc.addEventListener('touchstart', e => { if (e.touches.length === 2) { const [a, b] = e.touches; const r = sc.getBoundingClientRect(); pz = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), s: CR.sc, cx: (a.clientX + b.clientX) / 2 - r.left }; } }, { passive: true });
    sc.addEventListener('touchmove', e => { if (pz && e.touches.length === 2) { e.preventDefault(); const [a, b] = e.touches; const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); const ns = pz.s * d / pz.d; if (Math.abs(ns - CR.sc) / CR.sc > .04) crZoomTo(ns, pz.cx); } }, { passive: false });
    sc.addEventListener('touchend', e => { if (e.touches.length < 2) pz = null; });
    sc.addEventListener('wheel', e => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); const r = sc.getBoundingClientRect(); crZoomTo(CR.sc * (e.deltaY < 0 ? 1.15 : 1 / 1.15), e.clientX - r.left); } }, { passive: false });
    hap(0);
  }));
}
function openPerson(i) {
  if (!window.PEOPLE) { loadPeople(() => openPerson(i)); return; }
  const p = PEOPLE[i]; if (!p) return; const l = S.lang === 'en' ? 'en' : 'ro';
  const x = p.x || {}; const used = [];
  const sup = ids => '<sup class="cs" data-cs="' + ids.join(',') + '">*' + ids.map(id => { let k = used.indexOf(id); if (k < 0) { used.push(id); k = used.length - 1; } return k + 1; }).join(',') + '</sup>';
  let h = '<div class="pp-sub">' + esc([p.r, p.p, p.t].filter(Boolean).join(' · ')) + (p.e && pShort(p.n) !== p.e ? '<small> · ' + esc(p.e) + '</small>' : '') + '</div>';
  h += '<div class="pp-stats">' +
    '<div><b>' + p.c + '</b><small>' + L('mențiuni', 'mentions') + '</small></div>' +
    '<div><b>' + p.b + '</b><small>' + L(p.b === 1 ? 'carte' : 'cărți', p.b === 1 ? 'book' : 'books') + '</small></div>' +
    '<div><b>' + (x.age ? esc(x.age.split(/[:(]/)[0].replace(/^cca\. /, '~').trim()) : '—') + '</b><small>' + L('vârstă / domnie', 'age / reign') + '</small></div>' +
    '<div>' + pRefBtn(p.f, l) + '<small>' + L('prima mențiune', 'first mention') + '</small></div></div>';
  const bio = p.d || pTemplate(p);
  if (bio) h += '<div class="cs-sec cs-B"><div class="cs-cat"><i>B</i>' + L('Pe scurt, după textul biblic', 'In brief, from the biblical text') + '</div><p>' + esc(bio) + '</p></div>';
  if (x.age || x.loc) h += '<div class="pp-facts">' + (x.age ? '<div><span>' + L('Vârstă / domnie', 'Age / reign') + '</span>' + esc(x.age) + '</div>' : '') + (x.loc ? '<div><span>' + L('Unde', 'Where') + '</span>' + esc(x.loc) + '</div>' : '') + '</div>';
  else if (p.pl && p.pl.length) h += '<div class="pp-facts"><div><span>' + L('Locuri', 'Places') + '</span>' + esc(p.pl.join(', ')) + '<small> — ' + L('pomenite des împreună cu el/ea', 'often mentioned together') + '</small></div></div>';
  if (x.r && x.r.length) h += '<div class="pp-sec"><div class="cs-cat">' + L('Repere', 'Milestones') + '</div>' + x.r.map(([t, rs]) => '<div class="pp-ev"><span>' + esc(t) + '</span><span class="cs-vs">' + rs.split(';').map(ctxRef).filter(g => g != null).map(g => '<button class="cs-v" data-g="' + g + '">' + esc(slabel(g, l)) + '</button>').join('') + '</span></div>').join('') + '</div>';
  const fam = [[L('Părinți', 'Parents'), p.fa], [L('Frați / surori', 'Siblings'), p.si], [L('Soț / soție', 'Spouse'), p.sp], [L('Copii', 'Children'), p.ch]].filter(f => f[1] && f[1].length);
  if (fam.length) h += '<div class="pp-sec"><div class="cs-cat">' + L('Familie', 'Family') + '</div>' + fam.map(f => '<div class="pp-fam"><span>' + f[0] + '</span><div>' + pChips(f[1]) + '</div></div>').join('') + '</div>';
  if (p.a && p.a.length) h += '<div class="cs-sec cs-A"><div class="cs-cat"><i>A</i>' + L('Atestat în afara Bibliei', 'Attested outside the Bible') + '</div>' + p.a.map(([t, ids]) => '<p>' + esc(t) + sup(ids) + '</p>').join('') + '</div>';
  h += '<div class="xbar"><button class="xb" data-cx="all">' + L('Toate mențiunile', 'All mentions') + ' <small>' + p.c + '</small></button>' + (used.length ? '<button class="xb" data-cx="src">* ' + L('Surse', 'Sources') + '</button>' : '') + '</div>';
  h += '<p class="cs-note"><sup class="cs" data-cs="__tipnr">*</sup> ' + L('Date despre familie și mențiuni: STEPBible TIPNR (CC BY 4.0). Textul în română e scris pentru aplicație și rezumă relatarea biblică.', 'Family and mention data: STEPBible TIPNR (CC BY 4.0).') + '</p>';
  const tid = gcIdOf(p.n);
  if (tid || (p.fa && p.fa.length) || (p.ch && p.ch.length)) h += '<button class="tr-open" data-tree="' + (tid || '#' + i) + '"><span class="tr-oi">' + I.tree + '</span><span><b>' + L('Arbore genealogic', 'Family tree') + '</b><small>' + (tid ? L('Locul lui în familia patriarhilor', 'Their place among the patriarchs’ family') : L('Strămoși și urmași, toate genealogiile', 'Ancestors and descendants, all genealogies')) + '</small></span>›</button>';
  ctxOverlay(pShort(p.n), h, ov => {
    ov.querySelector('.ctx-card').classList.add('pp-card');
    const tb = ov.querySelector('[data-tree]'); if (tb) tb.addEventListener('click', ev => { ev.stopPropagation(); ov.remove(); const t = tb.dataset.tree; if (t[0] === '#') openFTree(+t.slice(1)); else openGChart(t); });
    loadChron(() => { let md = 'm', k = CHRON.it.findIndex(it => it[1] === p.e && crPersonIdx(it) === i); if (k < 0) { md = 'g'; k = CHRON.gi.findIndex(it => it[1] === p.e && crPersonIdx(it) === i); }
      if (k < 0 || !ov.isConnected) return; const b = document.createElement('button'); b.className = 'cr-go'; b.innerHTML = I.chron + L('Vezi în cronologie', 'Show on timeline'); b.onclick = ev => { ev.stopPropagation(); ov.remove(); CR.mode = md; openChron(md === 'g' ? 'g' : CHRON.it[k][2]); setTimeout(() => crGoItem(k), 60); }; const bd = ov.querySelector('.ctx-bd'); bd.insertBefore(b, bd.firstChild); });
    ov.querySelector('.ctx-bd').addEventListener('click', e => {
      const pc = e.target.closest('[data-p]'); if (pc) { e.stopPropagation(); openPerson(+pc.dataset.p); return; }
      const c = e.target.closest('.cs');
      if (c) { e.stopPropagation(); const html = c.dataset.cs === '__tipnr' ? '<div class="fn-h">' + L('Sursa datelor', 'Data source') + '</div><div class="cs-card"><b>STEPBible — TIPNR (Translators Individualised Proper Names with all References)</b><span>STEPBible.org / Tyndale House, Cambridge</span><small>CC BY 4.0 · ' + L('date structurate', 'structured data') + '</small><a href="https://github.com/STEPBible/STEPBible-Data" data-url>' + L('Deschide sursa (online)', 'Open source (online)') + ' ↗</a></div>' : '<div class="fn-h">' + L('Sursa', 'Source') + '</div>' + c.dataset.cs.split(',').map(srcCard).join(''); fnPop(c, html, bindUrls); return; }
      const v = e.target.closest('.cs-v'); if (v) { e.stopPropagation(); const g = +v.dataset.g; ov.remove(); crVerse(g); return; }
      const xb = e.target.closest('[data-cx]'); if (!xb) return; e.stopPropagation();
      if (xb.dataset.cx === 'src') fnPop(xb, '<div class="fn-h">' + L('Surse', 'Sources') + '</div>' + used.map((id, k) => '<div class="cs-n">' + (k + 1) + '</div>' + srcCard(id)).join(''), bindUrls);
      else { const gs = pRefs(p).map(pDecG).filter(g => g != null); fnPop(xb, '<div class="fn-h">' + L('Mențiuni', 'Mentions') + ' · ' + gs.length + '</div>' + gs.slice(0, 120).map(g => '<button class="fn-r" data-g="' + g + '"><b>' + esc(slabel(g, l)) + '</b><span>' + esc(txt(g, l).slice(0, 80)) + '…</span></button>').join(''), pop => pop.querySelectorAll('.fn-r').forEach(b => b.onclick = () => { const g = +b.dataset.g; ov.remove(); pop.remove(); crVerse(g); })); }
    });
  });
}
/* narrator / read-aloud inside the study Bible: starts at the first verse of the chapter shown (or the tapped one),
   highlights the verse being read, keeps it in view and turns the page when the reader moves on to the next chapter */
const STP = { t: 0, g: -1 };
function stAudioOn() { return NARR.on || TTS.on; }
function stAudioG() { return NARR.on ? (NARR.idx >= 0 && NARR.base != null ? NARR.base + NARR.idx : -1) : TTS.on ? TTS.g : -1; }
function stPlayUi() { const b = document.getElementById('stPlay'); if (!b) return; const on = stAudioOn(); b.classList.toggle('on', on); b.innerHTML = on ? I.stop : I.headphones; b.title = on ? L('Oprește', 'Stop') : L('Ascultă capitolul', 'Listen to the chapter'); }
function stPlayToggle(from) {
  if (stAudioOn()) { if (NARR.on) narrStop(); if (TTS.on) ttsStop(); stFollowStop(); stPlayUi(); return; }
  const r = ref(STUDY.g), g = from != null ? from : G(r.b, r.c, 0);
  if (S.lang === 'both') { S.lang = PRI; persist(); }
  if (NR && NR.narrStart && !(UI_SW && S.lang !== 'en')) narrStart(g); else { setMode('read', g); ttsStart(); }
  stFollow(); hap(1);
}
function stFollowStop() { clearInterval(STP.t); STP.t = 0; STP.g = -1; document.querySelectorAll('#stVerses .sv.reading').forEach(x => x.classList.remove('reading')); }
function stFollow() {
  clearInterval(STP.t);
  STP.t = setInterval(() => {
    if (!STUDY.open) { stFollowStop(); return; }
    if (!stAudioOn()) { stFollowStop(); stPlayUi(); return; }
    stPlayUi(); const g = stAudioG(); if (g < 0 || g === STP.g) return; STP.g = g;
    const box = $('#stVerses'); if (!box) return; let el = box.querySelector('[data-g="' + g + '"]');
    if (!el) { const r = ref(g), cur = ref(STUDY.g); if (r.b !== cur.b || r.c !== cur.c) { STUDY.g = G(r.b, r.c, 0); stRenderBible(); el = $('#stVerses').querySelector('[data-g="' + g + '"]'); } }
    document.querySelectorAll('#stVerses .sv.reading').forEach(x => x.classList.remove('reading'));
    if (el) { el.classList.add('reading'); const bx = $('#stVerses'), top = el.offsetTop - bx.clientHeight * 0.3; if (el.offsetTop < bx.scrollTop + 40 || el.offsetTop + el.offsetHeight > bx.scrollTop + bx.clientHeight - 40) bx.scrollTo({ top, behavior: 'smooth' }); }
  }, 350);
}
function stRenderBible() {
  const r = ref(STUDY.g), l = BIB[stLang()] ? stLang() : 'ro', vs = BIB[l][r.b][r.c];
  $('#stBook').textContent = BK[l][r.b] + ' ' + (r.c + 1);
  $('#stVerses').innerHTML = ctxRow(r.b, r.c) + vs.map((t, i) => {
    const g = G(r.b, r.c, i);
    return '<div class="sv" data-g="' + g + '"><sup>' + (i + 1) + '</sup><span class="t">' + esc(txt(g, l)) + (S.lang === 'both' ? '<em>' + esc(txt(g, 'en')) + '</em>' : '') + '</span></div>';
  }).join('') + '<p class="st-hint">' + L('Atinge un verset pentru opțiuni · ține apăsat și trage în foaie', 'Tap a verse for options · long-press and drag onto the sheet') + '</p>';
  if (STUDY.hist && STUDY.hist.length) { const bg = STUDY.hist[STUDY.hist.length - 1]; $('#stVerses').insertAdjacentHTML('afterbegin', '<button class="st-backbar" data-back="1">' + I.back + '<span>' + L('Înapoi la ', 'Back to ') + esc(label(bg, l)) + '</span></button>'); }
  const box = $('#stVerses'); box.scrollTop = 0;
  const g0 = STUDY.g; loadPeople(() => { if (STUDY.g !== g0) return; const row = box.querySelector('.st-ctx'); const ps = peopleInChapter(r.b, r.c); if (row && ps.length && !row.querySelector('[data-ppl]')) row.insertAdjacentHTML('beforeend', '<button class="ctx-chip ghost" data-ppl="1">👤 ' + L('Persoane', 'People') + ' <small>' + ps.length + '</small></button>'); });
  loadChron(() => { if (STUDY.g !== g0) return; const row = box.querySelector('.st-ctx'); if (row && !row.querySelector('[data-chron]')) row.insertAdjacentHTML('beforeend', '<button class="ctx-chip ghost" data-chron="1">' + I.chron + L('Cronologie', 'Timeline') + '</button>'); });
  loadGeo(() => { if (STUDY.g !== g0) return; const row = box.querySelector('.st-ctx'); const ps = placesInChapter(r.b, r.c); if (row && ps.length && !row.querySelector('[data-pmap]')) row.insertAdjacentHTML('beforeend', '<button class="ctx-chip ghost" data-pmap="1">📍 ' + L('Locuri și hartă', 'Places & map') + ' <small>' + ps.length + '</small></button>'); });
  if (r.v > 0) { const t = box.querySelector('[data-g="' + STUDY.g + '"]'); if (t) setTimeout(() => { box.scrollTop = t.offsetTop - (STUDY.hist && STUDY.hist.length ? 120 : 60); t.classList.add('flash'); }, 30); }
  box.onclick = e => {
    if (STUDY.dragJustEnded) return;
    if (e.target.closest('[data-back]')) { stGoBack(); return; }
    const cx = e.target.closest('[data-ctx]'); if (cx) { openCtx(cx.dataset.ctx); return; }
    if (e.target.closest('[data-ctxs]')) { const rr = ref(STUDY.g); openCtxSearch(rr.b, rr.c); return; }
    const tc = e.target.closest('[data-tree]'); if (tc) { openTree(tc.dataset.tree); return; }
    const pc = e.target.closest('[data-ppl]'); if (pc) { const rr = ref(STUDY.g); const ps = peopleInChapter(rr.b, rr.c); fnPop(pc, '<div class="fn-h">' + L('Persoane în ', 'People in ') + esc(BK[l][rr.b] + ' ' + (rr.c + 1)) + ' · ' + ps.length + '</div>' + ps.map(([i, n]) => pMiniI(i, n + L(' aici', ' here'))).join(''), pop => pop.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { pop.remove(); openPerson(+b.dataset.p); })); return; }
    if (e.target.closest('[data-chron]')) { const rr = ref(STUDY.g); openChron(rr.b === 0 && rr.c < 11 ? 'g' : BOOKY[rr.b]); return; }
    if (e.target.closest('[data-pmap]')) { const rr = ref(STUDY.g); openMap(placesInChapter(rr.b, rr.c), L('Locuri · ', 'Places · ') + BK[l][rr.b] + ' ' + (rr.c + 1), [rr.b, rr.c]); return; }
    const pm = e.target.closest('.pp-mini[data-p]'); if (pm) { e.stopPropagation(); openPerson(+pm.dataset.p); return; }
    const ac = e.target.closest('[data-va]'); if (ac) {
      e.stopPropagation(); const g = +ac.dataset.g, k = ac.dataset.va, bar = ac.closest('.sva'); hap(0);
      if (k === 'd') { const old = bar.querySelector('.dexw'); if (old) { old.remove(); return; } const ws = [...new Set((txt(g, 'ro').match(/[\p{L}\-]{3,}/gu) || []).map(dexWord))]; const d = document.createElement('div'); d.className = 'dexw'; d.innerHTML = '<div class="hint">' + L('Alege cuvântul:', 'Pick the word:') + '</div>' + ws.map(w => '<button class="chip" data-dexw="' + esc(w) + '">' + esc(w) + '</button>').join(''); d.querySelectorAll('[data-dexw]').forEach(b => b.onclick = ev => { ev.stopPropagation(); openDex(b.dataset.dexw); }); bar.appendChild(d); return; }
      if (k === 'o') { stOrig(g); return; }
      if (k === 'c') { openCompare(g); return; } if (k === 'k') { openComment(g); return; } if (k === 'l') { openSaveTo(g); return; }
      if (k === 'h') { const hs = harmFor(g); if (hs.length === 1) openHarmSec(hs[0][0]); else openSheet(L('Paralele', 'Parallels'), hs.map(x => '<button class="mitem" data-hs="' + esc(x[0]) + '"><b>§' + esc(x[0]) + '</b> ' + esc(x[1]) + '</button>').join(''), b2 => b2.querySelectorAll('[data-hs]').forEach(b => b.onclick = () => openHarmSec(b.dataset.hs))); return; }
      if (k === 'w') stWords(g, bar); else if (k === 'x') stXrefs(g, bar); else if (k === 'p') stPeople(g, bar); else if (k === 'm') { const rv = ref(g); openMap(placesInVerse(g), L('Locuri · ', 'Places · ') + label(g, l), [rv.b, rv.c, pEncG(g)]); }
      else { stInsert({ type: 'v', gs: STUDY.sel.includes(g) && STUDY.sel.length > 1 ? STUDY.sel.slice() : [g] }); STUDY.sel = []; stMarkSel(); stShowBar(null); }
      return;
    }
    const xi = e.target.closest('.sxr'); if (xi) { stPreview(+xi.dataset.g, +xi.dataset.sp); return; }
    const sr = e.target.closest('.sref'); if (sr) { e.stopPropagation(); stStrongPv(sr.dataset.s); return; }
    const wr = e.target.closest('.swr'); if (wr) { stStrongPv(wr.dataset.s, +wr.dataset.g); return; }
    const v = e.target.closest('.sv'); if (v) { const g = +v.dataset.g; const i = STUDY.sel.indexOf(g); if (i >= 0) STUDY.sel.splice(i, 1); else STUDY.sel.push(g); STUDY.sel.sort((a, b) => a - b); hap(0); stMarkSel(); stShowBar(i >= 0 ? null : v); }
  };
  S.studyG = STUDY.g; persist(); stMarkSel();
}
/* study: the verse in the original language, word by word, with the Romanian (Cornilescu) meaning under each word */
function stOrig(g) {
  const l = stLang(), heb = !isNT(g);
  const h = '<p class="vt" style="margin:0 0 10px">' + esc(txt(g, l)) + '</p>' +
    '<div class="sec">' + (heb ? L('Ebraică', 'Hebrew') : L('Greacă', 'Greek')) + L(' · cuvânt cu cuvânt', ' · word by word') + '</div>' +
    '<div class="il" data-ilg="' + g + '"' + (heb ? ' dir="rtl"' : '') + '><div class="il-ld">' + L('Se încarcă textul original…', 'Loading the original text…') + '</div></div>' +
    '<p class="cs-note">' + L('Rândul 1: textul original · rândul 2: pronunția · rândul 3: sensul în română. Atinge un cuvânt pentru explicația completă (Strong, lexicon, unde mai apare).', 'Row 1: original text · row 2: pronunciation · row 3: meaning. Tap a word for the full entry.') + '</p>' +
    '<button class="btn ghost" id="soWords">🔤 ' + L('Lista cuvintelor cu definiții', 'Word list with definitions') + '</button>';
  openSheet(label(g, l) + ' · ' + L('original', 'original'), h, body => {
    ilFill(body.querySelector('.il'), g);
    body.querySelector('.il').addEventListener('click', e => { const w = e.target.closest('[data-ils]'); if (w && w.dataset.ils) openWord(w.dataset.ils, true, g); });
    body.querySelector('#soWords').onclick = () => openExplore(g);
  });
}
function stShowBar(row) {
  const box = $('#stVerses'); box.querySelectorAll('.sva,.sws,.sxs').forEach(x => x.remove());
  if (!row) return; const g = +row.dataset.g, nx = xrefs(g).length;
  const bar = document.createElement('div'); bar.className = 'sva';
  bar.innerHTML = '<button data-va="o" data-g="' + g + '"><b>' + (isNT(g) ? 'Αα' : 'אב') + '</b>' + L('Text original + traducere', 'Original + translation') + '</button>' + '<button data-va="w" data-g="' + g + '"><b>🔤</b>' + L('Cuvinte', 'Words') + '</button>' +
    (nx ? '<button data-va="x" data-g="' + g + '">' + I.link + L('Trimiteri', 'Cross-refs') + ' <small>' + nx + '</small></button>' : '') +
    (window.GEO && placesInVerse(g).length ? '<button data-va="m" data-g="' + g + '"><b>📍</b>' + L('Hartă', 'Map') + ' <small>' + placesInVerse(g).length + '</small></button>' : '') +
    (window.PEOPLE && peopleInVerse(g).length ? '<button data-va="p" data-g="' + g + '"><b>👤</b>' + L('Persoane', 'People') + ' <small>' + peopleInVerse(g).length + '</small></button>' : '') +
    '<button data-va="c" data-g="' + g + '"><b>🔀</b>' + L('Compară', 'Compare') + '</button>' +
    '<button data-va="k" data-g="' + g + '"><b>💬</b>' + L('Comentarii', 'Commentaries') + '</button>' +
    (window.HARM && harmFor(g).length ? '<button data-va="h" data-g="' + g + '"><b>⇄</b>' + L('Paralele', 'Parallels') + '</button>' : '') +
    '<button data-va="l" data-g="' + g + '"><b>📋</b>' + L('În listă', 'To list') + '</button>' +
    (stLang() === 'ro' ? '<button data-va="d" data-g="' + g + '"><b>📖</b>DEX</button>' : '') +
    '<button data-va="a" data-g="' + g + '" class="pri">' + I.plus + L('În foaie', 'To sheet') + '</button>';
  row.after(bar);
  if (!window.HARM && isNT(g) && ref(g).b <= 42) loadHarm(() => { if (bar.isConnected) stShowBar(row); });
  if (!window.PEOPLE) loadPeople(() => { if (bar.isConnected) stShowBar(row); });
  else if (!window.GEO) loadGeo(() => { if (bar.isConnected) stShowBar(row); });
}
function stNavTo(g, from) {
  STUDY.hist = STUDY.hist || []; STUDY.hist.push(from != null ? from : STUDY.g);
  STUDY.g = g; STUDY.sel = []; hap(1); stRenderBible(); stMarkSel();
}
function stGoBack() {
  if (!STUDY.hist || !STUDY.hist.length) return false;
  const g = STUDY.hist.pop(); STUDY.g = g; STUDY.sel = []; hap(0); stRenderBible(); return true;
}
function sLink(t, ce) { return esc(t).replace(/\b([HG])0*(\d{1,4})[A-Z]?\b/g, '<span class="sref" data-s="$1$2"' + (ce ? ' contenteditable="false"' : '') + '>$1$2</span>'); }
function stPreview(g0, sp, fromFind, gsIn) {
  stClosePv(); const l = stLang(); const gs = gsIn || []; if (!gsIn) for (let k = 0; k <= (sp || 0); k++) gs.push(g0 + k);
  const pv = document.createElement('div'); pv.id = 'stPv'; pv.className = 'st-pv';
  pv.innerHTML = '<div class="st-pvc"><div class="st-pvh"><b>' + esc(stRangeLabel(gs, l)) + '</b><button class="st-ib" data-pv="x">' + I.close + '</button></div><div class="st-pvt">' +
    gs.map(g => (gs.length > 1 ? '<sup>' + (ref(g).v + 1) + '</sup>' : '') + esc(txt(g, l)) + (S.lang === 'both' ? '<em>' + esc(txt(g, 'en')) + '</em>' : '')).join(' ') +
    '</div><div class="st-pvw hidden"></div><div class="st-pvb"><button data-pv="copy">' + I.copy + L('Copiază', 'Copy') + '</button><button data-pv="orig"><b>Αα</b>' + L('Original', 'Original') + '</button><button data-pv="open">' + I.book + L('Deschide', 'Open') + '</button>' + (gsIn ? '' : '<button data-pv="add" class="pri">' + I.plus + L('În foaie', 'To sheet') + '</button>') + '</div></div>';
  $('#study').appendChild(pv); hap(0);
  const from = (document.querySelector('#stVerses .sv.sel:last-of-type') || {}).dataset;
  pv.onclick = e => {
    const sr = e.target.closest('.sref'); if (sr) { stStrongPv(sr.dataset.s, +sr.dataset.g); return; }
    const b = e.target.closest('[data-pv]');
    if (!b) { if (!e.target.closest('.st-pvc')) stClosePv(); return; }
    const k = b.dataset.pv;
    if (k === 'orig') {
      if (!window.LEX_H) { loadLex(() => b.click()); return; }
      const box = pv.querySelector('.st-pvw'); const seen = {};
      box.innerHTML = gs.map(g => origWords(g).filter(w => !seen[w.s] && (seen[w.s] = 1)).map(w => { const en = lexEntry(w.s) || ['', '']; return '<span class="sref wchip" data-s="' + w.s + '" data-g="' + g + '"><b class="' + (w.s[0] === 'H' ? 'heb' : 'grk') + '">' + esc(en[0]) + '</b> ' + esc(w.en) + '</span>'; }).join('')).join('') || '<p class="st-hint">' + L('Fără cuvinte originale pentru acest verset.', 'No original words for this verse.') + '</p>';
      box.classList.toggle('hidden'); hap(0); return;
    }
    stClosePv();
    if (k === 'add') stInsert({ type: 'v', gs });
    else if (k === 'copy') stCopy('„' + gs.map(g => txt(g, l)).join(' ') + '”\n— ' + stRangeLabel(gs, l));
    else if (k === 'open') { if (fromFind) stToggleFind(false); if (stView() === 'notes') stSetPane('bible', true); stNavTo(gs[0], gsIn ? STUDY.g : STUDY.xFrom); }
  };
}
function clipCopy(t) { // clipboard with a fallback when the browser refuses (permissions, http, old WebView)
  const legacy = () => { try { const ta = document.createElement('textarea'); ta.value = t; ta.style.cssText = 'position:fixed;opacity:0;top:0'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); } catch (e) {} };
  try { const pr = navigator.clipboard && navigator.clipboard.writeText(t); if (pr && pr.catch) pr.catch(legacy); else if (!pr) legacy(); } catch (e) { legacy(); }
  return { catch() {}, then(f) { f && f(); return this; } };
}
function stCopy(t) { try { if (A && A.copyText) A.copyText(t); else clipCopy(t); } catch (e) {} hap(0); toast(L('Copiat', 'Copied')); }
function stStrongPv(code, g) {
  if (!window.LEX_H) { loadLex(() => stStrongPv(code, g)); return; }
  const e = lexEntry(code); if (!e) return; stClosePv();
  const heb = code[0] === 'H', def = (meaning(code, e) || '').trim();
  const pv = document.createElement('div'); pv.id = 'stPv'; pv.className = 'st-pv';
  pv.innerHTML = '<div class="st-pvc"><div class="st-pvh"><b>' + (heb ? L('Ebraică', 'Hebrew') : L('Greacă', 'Greek')) + ' · ' + code + '</b><button class="st-ib" data-pv="x">' + I.close + '</button></div>' +
    '<div class="st-lex"><span class="' + (heb ? 'heb' : 'grk') + '">' + esc(e[0]) + '</span><i>' + esc(e[1]) + (e[2] ? ' · ' + esc(e[2]) : '') + '</i></div>' +
    '<div class="st-pvd">' + sLink(def || '—') + (e[4] ? '<div class="st-kjv"><small>KJV</small> ' + sLink(e[4]) + '</div>' : '') + '</div>' +
    placeCard(code) + personMini(code, g) + '<div class="st-ext hidden"></div><div class="st-pvb"><button data-pv="copy">' + I.copy + L('Copiază', 'Copy') + '</button><button data-pv="ext">' + I.book + L('Pe larg', 'In depth') + '</button><button data-pv="more">' + I.search + L('Apariții', 'Occurrences') + '</button><button data-pv="add" class="pri">' + I.plus + L('În foaie', 'To sheet') + '</button></div></div>';
  $('#study').appendChild(pv); hap(0); fillPersonMini(pv);
  pv.onclick = ev => {
    const pm = ev.target.closest('.pp-mini[data-p]'); if (pm) { openPerson(+pm.dataset.p); return; }
    const au = ev.target.closest('a[data-url]'); if (au) { ev.preventDefault(); openUrl(au.href); return; }
    const sr = ev.target.closest('.sref'); if (sr) { stStrongPv(sr.dataset.s); return; }
    const vr = ev.target.closest('.vref'); if (vr) { stPreview(+vr.dataset.g, 0); return; }
    const b = ev.target.closest('[data-pv]');
    if (b && b.dataset.pv === 'ext') {
      const box = pv.querySelector('.st-ext');
      if (!box.classList.contains('hidden')) { box.classList.add('hidden'); b.classList.remove('on'); return; }
      box.innerHTML = '<p class="st-hint">' + L('Se încarcă…', 'Loading…') + '</p>'; box.classList.remove('hidden'); b.classList.add('on'); hap(0);
      loadExt(() => { const oc = occurrences(code); box.innerHTML = '<div class="xocc">' + L('Apare în ', 'Appears in ') + oc.gs.length + L(' versete (KJV)', ' verses (KJV)') + '</div><div class="xbody"></div>'; const xb = box.querySelector('.xbody'); xb.innerHTML = extHtml(code); bindExt(xb, code, 'study'); box.scrollIntoView({ block: 'nearest' }); });
      return;
    }
    if (!b) { if (!ev.target.closest('.st-pvc')) stClosePv(); return; }
    const k = b.dataset.pv; stClosePv();
    if (k === 'add') stInsert({ type: 'w', code, g });
    else if (k === 'more') openWord(code, false, g);
    else if (k === 'copy') stCopy(e[0] + ' (' + e[1] + ', ' + code + ') — ' + def + (e[4] && UI_EN ? '\nKJV: ' + e[4] : ''));
  };
}
function stAddFloat(g0) {
  const st = $('#study'); const n = st.querySelectorAll('.st-float').length;
  const W = { g: g0 != null ? g0 : STUDY.g, lang: stLang() === 'ro' ? 'en' : 'ro' };
  const f = document.createElement('div'); f.className = 'st-float';
  const sw = st.clientWidth, sh = st.clientHeight, w = Math.min(420, sw - 24), h = Math.min(480, sh * .6);
  f.style.width = w + 'px'; f.style.height = h + 'px';
  f.style.left = Math.max(8, Math.min(sw - w - 8, sw / 2 - w / 2 + n * 26)) + 'px'; f.style.top = Math.max(60, Math.min(sh - h - 8, 90 + n * 26)) + 'px';
  f.innerHTML = '<div class="stf-h"><span class="stf-grip">⠿</span><button class="stf-b" data-f="prev">‹</button><button class="stf-t" data-f="book"></button><button class="stf-b" data-f="next">›</button><button class="stf-l" data-f="lang"></button><button class="stf-b" data-f="x">' + I.close + '</button></div><div class="stf-v"></div><div class="stf-rz"></div>';
  st.appendChild(f); hap(1);
  const render = () => {
    const r = ref(W.g), vs = BIB[W.lang][r.b][r.c];
    f.querySelector('.stf-t').textContent = BK[W.lang][r.b] + ' ' + (r.c + 1);
    f.querySelector('.stf-l').textContent = W.lang === 'ro' ? 'RO' : 'EN';
    const box = f.querySelector('.stf-v');
    box.innerHTML = vs.map((t, i) => { const g = G(r.b, r.c, i); return '<div class="sv" data-g="' + g + '"><sup>' + (i + 1) + '</sup><span class="t">' + esc(txt(g, W.lang)) + '</span></div>'; }).join('');
    box.scrollTop = 0; if (r.v > 0) { const t = box.querySelector('[data-g="' + W.g + '"]'); if (t) setTimeout(() => { box.scrollTop = t.offsetTop - 40; t.classList.add('flash'); }, 30); }
  };
  const front = () => { st.querySelectorAll('.st-float').forEach(x => x.style.zIndex = 8); f.style.zIndex = 9; };
  f.addEventListener('mousedown', front); f.addEventListener('touchstart', front, { passive: true });
  f.onclick = e => {
    if (STUDY.dragJustEnded) return;
    const b = e.target.closest('[data-f]');
    if (b) {
      const k = b.dataset.f, r = ref(W.g);
      if (k === 'x') { f.remove(); hap(0); return; }
      if (k === 'lang') { W.lang = W.lang === 'ro' ? 'en' : 'ro'; render(); return; }
      if (k === 'book') { stPickBook(g => { W.g = g; render(); }, W.g); return; }
      let bb = r.b, c = r.c + (k === 'next' ? 1 : -1);
      if (c < 0) { if (!bb) return; bb--; c = VC[bb].length - 1; } else if (c >= VC[bb].length) { if (bb === NB - 1) return; bb++; c = 0; }
      W.g = G(bb, c, 0); hap(0); render(); return;
    }
    const v = e.target.closest('.sv'); if (v) stPreview(+v.dataset.g, 0);
  };
  // move window by its header, resize from the corner (touch + mouse)
  const drag = (el, onMove) => {
    let sx, sy, ox, oy, on = false;
    const start = (x, y) => { on = true; sx = x; sy = y; ox = f.offsetLeft; oy = f.offsetTop; ow = f.offsetWidth; oh = f.offsetHeight; front(); };
    let ow, oh;
    const mv = (x, y) => { if (!on) return; onMove(x - sx, y - sy, ox, oy, ow, oh); };
    el.addEventListener('touchstart', e => { if (e.target.closest('button')) return; const t = e.touches[0]; start(t.clientX, t.clientY); }, { passive: true });
    el.addEventListener('touchmove', e => { if (!on) return; e.preventDefault(); const t = e.touches[0]; mv(t.clientX, t.clientY); }, { passive: false });
    el.addEventListener('touchend', () => on = false);
    el.addEventListener('mousedown', e => { if (e.target.closest('button')) return; e.preventDefault(); start(e.clientX, e.clientY); const mm = ev => mv(ev.clientX, ev.clientY), mu = () => { on = false; document.removeEventListener('mousemove', mm); document.removeEventListener('mouseup', mu); }; document.addEventListener('mousemove', mm); document.addEventListener('mouseup', mu); });
  };
  drag(f.querySelector('.stf-h'), (dx, dy, ox, oy) => { f.style.left = Math.max(-f.offsetWidth + 80, Math.min(st.clientWidth - 80, ox + dx)) + 'px'; f.style.top = Math.max(0, Math.min(st.clientHeight - 44, oy + dy)) + 'px'; });
  drag(f.querySelector('.stf-rz'), (dx, dy, ox, oy, ow, oh) => { f.style.width = Math.max(240, ow + dx) + 'px'; f.style.height = Math.max(180, oh + dy) + 'px'; });
  render();
}
function stToggleFind(on) {
  const box = $('#stFindBox'); if (!box) return; const show = on == null ? box.classList.contains('hidden') : on;
  box.classList.toggle('hidden', !show); $('#stVerses').classList.toggle('hidden', show);
  if (show) { if (stView() === 'notes') stSetPane('bible', true); setTimeout(() => $('#stQ').focus(), 50); } else $('#stQ').blur();
}
/* deep search in study mode: original words, Bible dictionary, topics, people, places, historical context, timeline, DEX */
function stDeep(s, nq) {
  const sec = (t, n, h) => '<div class="sec">' + t + (n ? ' · ' + n : '') + '</div><div class="sdeep">' + h + '</div>', W = [], need = [];
  if (nq.length < 3) return '';
  if (window.LEX_H) { const hit = []; const scan = (arr, p) => { for (const n of Object.keys(arr)) { if (hit.length >= 14) break; const e = arr[n]; if (!e) continue; const code = p + n, d = norm(roDef(code) || shortDef(e, code) || ''); if (new RegExp('(^|[^a-z])' + nq.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z]|ul|ului|ii|ile|e|a|ă|$)').test(d.split(/[;.]/).slice(0, 2).join(';'))) hit.push(code); } }; scan(LEX_G, 'G'); scan(LEX_H, 'H'); if (hit.length < 6) { const tr = (arr, p) => { for (const n of Object.keys(arr)) { if (hit.length >= 14) break; const e = arr[n]; if (e && norm(e[1] || '').startsWith(nq) && hit.indexOf(p + n) < 0) hit.push(p + n); } }; tr(LEX_H, 'H'); tr(LEX_G, 'G'); }
    if (hit.length) W.push(sec(L('Cuvinte originale', 'Original words'), hit.length, hit.map(c => { const e = lexEntry(c) || []; return '<button class="sdp" data-dk="w" data-v="' + c + '"><b class="' + (c[0] === 'H' ? 'heb' : 'grk') + '">' + esc(e[0] || '') + '</b> <i>' + esc(e[1] || '') + '</i> <small>' + c + ' · ' + esc((shortDef(e, c) || '').slice(0, 60)) + '</small></button>'; }).join(''))); } else need.push(loadLex);
  if (window.DICT_E) { const keys = Object.keys(DICT_E).concat(Object.keys(DICT_H).filter(k => !DICT_E[k])), hit = keys.filter(k => dNorm(dTitle(k)).startsWith(nq) || dNorm(k).startsWith(nq)).concat(keys.filter(k => !dNorm(dTitle(k)).startsWith(nq) && dNorm(dTitle(k)).includes(nq))).slice(0, 10);
    if (hit.length) W.push(sec(L('Dicționar biblic', 'Bible dictionary'), '', hit.map(k => '<button class="sdp" data-dk="d" data-v="' + esc(k) + '"><b>' + esc(dTitle(k)) + '</b> <small>' + esc((dMean(k) || '').slice(0, 50)) + '</small></button>').join(''))); } else need.push(loadDict);
  if (window.NAVE) { const hit = Object.keys(NAVE).filter(k => dNorm(nvName(k)).includes(nq)).slice(0, 8);
    if (hit.length) W.push(sec(L('Teme biblice (Nave)', 'Topics (Nave)'), '', hit.map(k => '<button class="sdp" data-dk="n" data-v="' + esc(k) + '"><b>' + esc(nvName(k)) + '</b> <small>' + NAVE[k].length + L(' trimiteri', ' refs') + '</small></button>').join(''))); } else need.push(loadNave);
  if (window.PEOPLE) { const hit = PEOPLE.map((p, i) => [p, i]).filter(([p]) => norm(pShort(UI_EN ? (p.e || p.n) : p.n)).startsWith(nq)).sort((a, b) => b[0].c - a[0].c).slice(0, 8);
    if (hit.length) W.push(sec(L('Persoane', 'People'), '', hit.map(([p, i]) => '<button class="sdp" data-dk="p" data-v="' + i + '"><b>👤 ' + esc(UI_EN ? (p.e || p.n) : p.n) + '</b> <small>' + (p.c || 0) + L(' mențiuni', ' mentions') + '</small></button>').join(''))); } else need.push(loadPeople);
  if (window.GEO) { const hit = GEO.map((p, i) => [p, i]).filter(([p]) => norm(UI_EN ? p[1] : p[0]).startsWith(nq)).slice(0, 8);
    if (hit.length) W.push(sec(L('Locuri', 'Places'), '', hit.map(([p, i]) => '<button class="sdp" data-dk="g" data-v="' + i + '"><b>📍 ' + esc(UI_EN ? p[1] : p[0]) + '</b> <small>' + esc(gType(p[4])) + '</small></button>').join(''))); } else need.push(loadGeo);
  { const cx = (window.CTX || []).filter(x => norm(x.t || '').includes(nq)).slice(0, 6), ch = window.CHRON ? CHRON.it.filter(x => norm(x[UI_EN ? 1 : 0] || x[0]).includes(nq)).slice(0, 8) : [];
    if (!window.CHRON) need.push(loadChron);
    if (cx.length || ch.length) W.push(sec(L('Istorie și context', 'History and context'), '', cx.map(x => '<button class="sdp" data-dk="c" data-v="' + esc(x.id) + '"><b>🏛 ' + esc(x.t) + '</b></button>').join('') + ch.map(x => '<button class="sdp" data-dk="t" data-v="' + x[2] + '"><b>🕰 ' + esc(UI_EN ? (x[1] || x[0]) : x[0]) + '</b> <small>' + esc(ftYr(x[2])) + '</small></button>').join(''))); }
  if (!UI_EN && /^[\p{L}\-]{3,}$/u.test(s)) W.push(sec('DEX', '', '<button class="sdp" data-dk="x" data-v="' + esc(s.toLowerCase()) + '"><b>📖 ' + L('Caută „', 'Look up “') + esc(s) + L('” în DEX (dexonline.ro)', '” in DEX') + '</b> <small>' + L('necesită internet', 'needs internet') + '</small></button>'));
  if (need.length) { let k = need.length; need.forEach(f => f(() => { if (--k === 0 && $('#stQ') && norm($('#stQ').value.trim()) === nq) stRunFind(); })); }
  return W.join('');
}
function stRunFind() {
  const s = $('#stQ').value.trim(), res = $('#stFres'), l = stLang();
  if (s.length < 2) { res.innerHTML = ''; return; }
  let out = '';
  const sm = s.match(/^([HhGg])\s*0*(\d{1,4})$/);
  if (sm) { const code = sm[1].toUpperCase() + (+sm[2]); if (!window.LEX_H) { loadLex(stRunFind); return; } const e = lexEntry(code); if (e) out += '<div class="sec">Strong</div><div class="sxl"><span class="sref big" data-s="' + code + '">' + code + ' · ' + esc(e[0]) + ' · ' + esc(e[1]) + '</span></div>'; }
  const nq = norm(s); const bm = []; for (let b = 0; b < NB; b++) if (norm(BK.ro[b]).startsWith(nq) || norm(BK.en[b]).startsWith(nq)) bm.push(b);
  if (bm.length) out += '<div class="sec">' + L('Cărți', 'Books') + '</div><div class="sxl">' + bm.slice(0, 12).map(b => '<button class="sxr" data-fb="' + b + '">' + (false ? '<i class="bk-ic" style="--bc:' + ((window.BOOK_SECT_COLOR || {})[BOOK_INFO[b][1]] || '#888') + '">' + bIcon(b, 16) + '</i> ' : '') + esc(BK[l][b]) + '</button>').join('') + '</div>';
  const rg = parseRef(s); if (rg != null) out += '<div class="sec">' + L('Referință', 'Reference') + '</div>' + stFRow(rg, l, '');
  if (!sm) out += stDeep(s, nq);
  const arr = normAll(l), hits = []; if (nq.length >= 2) for (let i = 0; i < TOTAL && hits.length < 150; i++) if (arr[i].includes(nq)) hits.push(i);
  if (!sm) out += '<div class="sec">' + (hits.length >= 150 ? '150+' : hits.length) + L(' rezultate', ' results') + '</div>' + (hits.length ? hits.map(g => stFRow(g, l, nq)).join('') : '<p class="st-hint">' + L('Niciun rezultat.', 'No results.') + '</p>');
  out += '<p class="st-hint">' + L('Atinge = vezi versetul · ține apăsat = mergi la el · trage = în foaie', 'Tap = preview · hold = go there · drag = to sheet') + '</p>';
  res.innerHTML = out; res.scrollTop = 0;
}
function stDeepClick(b) { const k = b.dataset.dk, v = b.dataset.v;
  if (k === 'w') stStrongPv(v); else if (k === 'd') { DICT_E[v] ? openDict(v) : openDict(v); } else if (k === 'n') openNave(v); else if (k === 'p') openPerson(+v);
  else if (k === 'g') openAtlas(+v); else if (k === 'c') openCtx(v); else if (k === 't') openChron(+v); else if (k === 'x') openDex(v); }
function stFRow(g, l, nq) {
  const raw = txt(g, l); let t = esc(raw.length > 160 ? raw.slice(0, 160) + '…' : raw);
  if (nq && nq.length >= 2) { const n = norm(raw), p = n.indexOf(nq); if (p >= 0 && p < 160) t = esc(raw.slice(0, p)) + '<mark>' + esc(raw.slice(p, p + nq.length)) + '</mark>' + esc(raw.slice(p + nq.length, 160)) + (raw.length > 160 ? '…' : ''); }
  return '<div class="sxr srow" data-g="' + g + '" data-sp="0"><b>' + esc(slabel(g, l)) + '</b><p>' + t + '</p></div>';
}
function stClosePv() { const p = $('#stPv'); if (p) { p.remove(); return true; } return false; }
function stMarkSel() {
  const box = $('#stVerses'); if (!box) return;
  box.querySelectorAll('.sv').forEach(v => v.classList.toggle('sel', STUDY.sel.includes(+v.dataset.g)));
  const n = STUDY.sel.length; $('#stSelBar').classList.toggle('hidden', n < 2);
  $('#stSelN').textContent = n === 1 ? L('1 verset', '1 verse') : n + L(' versete', ' verses');
}
function stChapter(d) {
  const r = ref(STUDY.g); let b = r.b, c = r.c + d;
  if (c < 0) { if (b === 0) return; b--; c = VC[b].length - 1; } else if (c >= VC[b].length) { if (b === NB - 1) return; b++; c = 0; }
  STUDY.g = G(b, c, 0); STUDY.sel = []; hap(0); stRenderBible();
}
function stPickBook(onPick, cur) {
  const l = stLang(), cb = ref(cur != null ? cur : STUDY.g).b; let h = '<div class="sec">' + L('Vechiul Testament', 'Old Testament') + '</div><div class="grid">';
  for (let b = 0; b < NB; b++) { if (b === 39) h += '</div><div class="sec">' + L('Noul Testament', 'New Testament') + '</div><div class="grid">'; h += '<button data-b="' + b + '" class="' + (b === cb ? 'cur' : '') + '">' + esc(BK[l][b]) + '</button>'; }
  h += '</div>';
  openSheet(L('Alege cartea', 'Choose book'), h, body => body.querySelectorAll('[data-b]').forEach(x => x.onclick = () => {
    const b = +x.dataset.b; let hh = '<div class="grid ch">'; for (let c = 0; c < VC[b].length; c++) hh += '<button data-c="' + c + '">' + (c + 1) + '</button>'; hh += '</div>';
    openSheet(BK[l][b], hh, bd => bd.querySelectorAll('[data-c]').forEach(y => y.onclick = () => { closeSheet(); if (typeof onPick === 'function') { onPick(G(b, +y.dataset.c, 0)); return; } STUDY.g = G(b, +y.dataset.c, 0); STUDY.sel = []; stRenderBible(); }), true);
  }));
}
function stXrefs(g, row) {
  const open = row.nextElementSibling && row.nextElementSibling.classList.contains('sxs');
  $('#stVerses').querySelectorAll('.sws,.sxs').forEach(x => x.remove());
  if (open) return;
  const l = stLang(), xs = xrefs(g).slice(0, 40);
  const box = document.createElement('div'); box.className = 'sws sxs';
  STUDY.xFrom = g;
  box.innerHTML = '<div class="sws-h">' + L('Atinge = vezi versetul · ține apăsat = mergi la el · trage = în foaie', 'Tap = preview · hold = go there · drag = to sheet') + '</div><div class="sxl">' + xs.map(x => '<button class="sxr" data-g="' + x.g + '" data-sp="' + (x.span || 0) + '">' + esc(xlabel(x, l)) + '</button>').join('') + '</div>';
  row.after(box);
}
function stPeople(g, row) {
  const open = row.nextElementSibling && row.nextElementSibling.classList.contains('spp');
  $('#stVerses').querySelectorAll('.sws,.sxs').forEach(x => x.remove());
  if (open) return;
  const box = document.createElement('div'); box.className = 'sws spp';
  box.innerHTML = '<div class="sws-h">' + L('Persoane numite în acest verset · atinge pentru card', 'People named in this verse · tap for the card') + '</div>' + peopleInVerse(g).map(i => pMiniI(i)).join('');
  row.after(box);
}
function stWords(g, row) {
  if (!window.LEX_H) { loadLex(() => stWords(g, row)); return; }
  const open = row.nextElementSibling && row.nextElementSibling.classList.contains('sws');
  $('#stVerses').querySelectorAll('.sws,.sxs').forEach(x => x.remove());
  if (open) return;
  if (!UI_EN && !window.RO_AL) { loadAlign(() => stWords(g, row)); return; }
  const seen = {}; const ws = origWords(g).filter(w => !seen[w.s] && (seen[w.s] = 1)), rn = UI_EN ? {} : roNames(g);
  const box = document.createElement('div'); box.className = 'sws';
  box.innerHTML = '<div class="sws-h">' + L('Atinge = explicația completă · trage = în foaie', 'Tap = full entry · drag = to sheet') + '</div>' + ws.map(w => {
    const e = lexEntry(w.s) || ['', '', '', '', '']; const def = (meaning(w.s, e) || '').replace(/\s+/g, ' ');
    return '<div class="swr" data-s="' + w.s + '" data-g="' + g + '"><b class="' + (w.s[0] === 'H' ? 'heb' : 'grk') + '">' + esc(e[0]) + '</b> <i>' + esc(e[1]) + '</i> <span class="swe">' + esc(UI_EN ? w.en : (rn[w.s] || '')) + '</span><p>' + sLink(def.slice(0, 150)) + (def.length > 150 ? '…' : '') + '</p></div>';
  }).join('');
  row.after(box);
}

/* ---------- blocks ---------- */
function stRangeLabel(gs, l) {
  const a = ref(gs[0]), z = ref(gs[gs.length - 1]);
  let s = BK[l][a.b] + ' ' + (a.c + 1) + ':' + (a.v + 1);
  if (gs.length > 1) { const cont = gs.every((g, i) => i === 0 || g === gs[i - 1] + 1); s += cont ? (z.b === a.b && z.c === a.c ? '-' + (z.v + 1) : '–' + (z.c + 1) + ':' + (z.v + 1)) : gs.slice(1).map(g => { const r = ref(g); return r.c === a.c ? ',' + (r.v + 1) : '; ' + (r.c + 1) + ':' + (r.v + 1); }).join(''); }
  return s;
}
function stBlockHtml(p) {
  const l = stLang();
  if (p.type === 'v') {
    const many = p.gs.length > 1;
    const body = p.gs.map(g => (many ? '<sup>' + (ref(g).v + 1) + '</sup>' : '') + esc(txt(g, l))).join(' ');
    return '<blockquote class="nv" data-g="' + p.gs.join(',') + '"><span class="h" contenteditable="false">⠿</span><span class="nr" contenteditable="false">' + esc(stRangeLabel(p.gs, l)) + '</span> ' + body + '</blockquote>';
  }
  if (p.type === 'w') {
    const e = lexEntry(p.code) || ['', p.code, '', '', '']; const def = (meaning(p.code, e) || '').replace(/\s+/g, ' ');
    return '<div class="nx" data-s="' + p.code + '"><span class="h" contenteditable="false">⠿</span><span class="nr" contenteditable="false">' + (p.code[0] === 'H' ? L('Ebraică', 'Hebrew') : L('Greacă', 'Greek')) + ' · ' + p.code + (p.g != null ? ' · ' + esc(label(p.g, l)) : '') + '</span><b class="' + (p.code[0] === 'H' ? 'heb' : 'grk') + '">' + esc(e[0]) + '</b> <i>' + esc(e[1]) + (e[2] ? ' (' + esc(e[2]) + ')' : '') + '</i> — ' + sLink(def, true) + '</div>';
  }
  if (p.type === 't') return '<div class="nt"><span class="h" contenteditable="false">⠿</span>' + p.h + '</div>';
  return '';
}
function stTopBlock(node) {
  const doc = $('#stDoc'); if (!node) return null;
  while (node && node.parentNode !== doc) node = node.parentNode;
  return node && node.parentNode === doc ? node : null;
}
function stInsert(p, beforeEl) {
  const doc = $('#stDoc'); if (!doc) return;
  if (p.type === 'w' && !window.LEX_H) { loadLex(() => stInsert(p, beforeEl)); return; }
  const tmp = document.createElement('div'); tmp.innerHTML = stBlockHtml(p); const blk = tmp.firstChild;
  if (beforeEl !== undefined) {
    if (beforeEl) doc.insertBefore(blk, beforeEl); else doc.appendChild(blk);
  } else {
    // replace a template placeholder right after the caret / first empty placeholder, else insert after caret block, else at end
    let at = STUDY.range && doc.contains(STUDY.range.startContainer) ? stTopBlock(STUDY.range.startContainer) : null;
    if (at && at.classList && at.classList.contains('ph')) { doc.replaceChild(blk, at); }
    else if (at) { at.after(blk); }
    else { const ph = doc.querySelector('p.ph'); if (ph && !STUDY.range) doc.replaceChild(blk, ph); else doc.appendChild(blk); }
  }
  if (!blk.nextElementSibling) { const pp = document.createElement('p'); pp.innerHTML = '<br>'; blk.after(pp); }
  blk.classList.add('flash'); setTimeout(() => blk.classList.remove('flash'), 900);
  hap(1); stSave();
  if (stView() === 'bible') toast(L('Adăugat în foaie ✓', 'Added to sheet ✓'));
  else { const pr = $('#stPaper'); const y = blk.offsetTop - 80; if (y < pr.scrollTop || y > pr.scrollTop + pr.clientHeight - 120) pr.scrollTo({ top: y, behavior: 'smooth' }); }
  const sel = getSelection(); try { const rg = document.createRange(); rg.selectNodeContents(blk.nextElementSibling); rg.collapse(true); STUDY.range = rg; } catch (e) {}
}

/* ---------- document / toolbar ---------- */
function stBindDoc() {
  const doc = $('#stDoc');
  try { document.execCommand('styleWithCSS', false, true); } catch (e) {}
  doc.addEventListener('input', () => stSave());
  document.addEventListener('selectionchange', stTrackSel);
  doc.addEventListener('focusin', e => {
    const ph = e.target.closest && e.target.closest('.ph');
    if (ph) stClearPh(ph);
  });
  doc.addEventListener('click', e => {
    const sr = e.target.closest('.sref'); if (sr) { e.preventDefault(); stStrongPv(sr.dataset.s); return; }
    const nr = e.target.closest('.nr, .nx > b'); if (nr) {
      const blk = nr.parentNode;
      if (blk.classList.contains('nx')) { stStrongPv(blk.dataset.s); return; }
      if (blk.classList.contains('nv')) { const gs = blk.dataset.g.split(',').map(Number); stPreview(gs[0], 0, false, gs); return; }
    }
    const ph = e.target.closest('.ph'); if (ph) stClearPh(ph);
  });
  const tools = $('#stTools');
  tools.addEventListener('mousedown', e => e.preventDefault());
  tools.addEventListener('touchstart', e => { if (e.target.closest('[data-tb]')) e.preventDefault(); }, { passive: false });
  tools.querySelectorAll('[data-tb]').forEach(b => {
    const run = () => stTool(b.dataset.tb, b);
    b.addEventListener('touchend', e => { e.preventDefault(); run(); });
    b.addEventListener('click', e => { if (!('ontouchstart' in window)) run(); });
  });
}
function stClearPh(ph) {
  ph.classList.remove('ph'); ph.innerHTML = '<br>';
  try { const r = document.createRange(); r.setStart(ph, 0); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } catch (e) {}
}
function stTrackSel() {
  const doc = $('#stDoc'); if (!doc) return; const s = getSelection();
  if (s.rangeCount && doc.contains(s.getRangeAt(0).startContainer)) STUDY.range = s.getRangeAt(0).cloneRange();
}
function stRestoreSel() {
  const doc = $('#stDoc'); if (!STUDY.range || !doc.contains(STUDY.range.startContainer)) return false;
  const s = getSelection(); s.removeAllRanges(); s.addRange(STUDY.range); return true;
}
function stTool(k, btn) {
  const pop = $('#stPop');
  if (k === 'hl' || k === 'fg') {
    if (!pop.classList.contains('hidden') && pop.dataset.k === k) { pop.classList.add('hidden'); return; }
    const list = k === 'hl' ? [['', L('Fără', 'None')]].concat(ST_HL) : ST_FG;
    pop.dataset.k = k;
    pop.innerHTML = list.map(([c, n]) => '<button data-c="' + c + '" title="' + esc(n) + '" class="' + (c ? '' : 'none') + '" style="' + (c ? (k === 'hl' ? 'background:' + c + '99' : 'color:' + c) : '') + '">' + (k === 'fg' ? 'A' : c ? '' : '∅') + '</button>').join('') +
      (k === 'hl' ? '<button data-ul="1" class="ulb" title="' + L('Subliniere colorată', 'Colored underline') + '"><u>U</u></button>' : '');
    const r = btn.getBoundingClientRect(), pr = $('#study').getBoundingClientRect();
    pop.style.left = Math.max(8, Math.min(r.left - pr.left - 10, pr.width - 290)) + 'px'; pop.style.top = (r.bottom - pr.top + 6) + 'px';
    pop.classList.remove('hidden');
    pop.onmousedown = e => e.preventDefault();
    pop.ontouchstart = e => e.preventDefault();
    pop.querySelectorAll('button').forEach(b => {
      const go = () => {
        stRestoreSel();
        if (b.dataset.ul) { stWrapUnderline(); }
        else if (k === 'hl') document.execCommand('hiliteColor', false, b.dataset.c ? b.dataset.c + '88' : 'transparent');
        else document.execCommand('foreColor', false, b.dataset.c || getComputedStyle($('#stDoc')).color);
        pop.classList.add('hidden'); hap(0); stSave();
      };
      b.ontouchend = e => { e.preventDefault(); go(); }; b.onclick = () => { if (!('ontouchstart' in window)) go(); };
    });
    return;
  }
  pop.classList.add('hidden');
  stRestoreSel(); hap(0);
  if (k === 'undo' || k === 'redo' || k === 'bold' || k === 'italic' || k === 'underline') document.execCommand(k);
  else if (k === 'smaller' || k === 'bigger') { const cur = +document.queryCommandValue('fontSize') || 3; document.execCommand('fontSize', false, Math.max(1, Math.min(7, cur + (k === 'bigger' ? 1 : -1)))); }
  else if (k === 'h2') { const b = (document.queryCommandValue('formatBlock') || '').toLowerCase(); document.execCommand('formatBlock', false, b === 'h2' ? 'p' : 'h2'); }
  else if (k === 'list') document.execCommand('insertUnorderedList');
  else if (k === 'clear') { document.execCommand('removeFormat'); document.execCommand('hiliteColor', false, 'transparent'); }
  stSave();
}
function stWrapUnderline() {
  const s = getSelection(); if (!s.rangeCount || s.isCollapsed) return;
  const r = s.getRangeAt(0); const span = document.createElement('span'); span.className = 'nul';
  try { span.appendChild(r.extractContents()); r.insertNode(span); } catch (e) {}
}
function stSave(now) {
  clearTimeout(STUDY.saveT);
  const f = () => { const doc = $('#stDoc'); if (!doc) return; const n = stCur(); n.h = doc.innerHTML; n.u = Date.now(); persist(); const t = $('#stList span'); if (t) t.textContent = stTitle(n); };
  if (now) f(); else STUDY.saveT = setTimeout(f, 400);
}

/* ---------- notes list / templates / more ---------- */
/* notes -> Word (.doc = HTML that Word/Google Docs/LibreOffice open directly) */
function saveBlob(name, blob) {
  try { if (A && A.saveFile) { const rd = new FileReader(); rd.onload = () => A.saveFile(name, rd.result.split(',')[1]); rd.readAsDataURL(blob); return; } } catch (e) {}
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
function noteDocHtml(n) { const d = document.createElement('div'); d.innerHTML = n.h || ''; d.querySelectorAll('button,script,[contenteditable=false] button').forEach(x => x.remove()); return d.innerHTML; }
function exportNotesDoc(list) {
  const css = 'body{font-family:Calibri,Arial,sans-serif;font-size:12pt;line-height:1.45}h1{font-size:20pt;color:#7a4b00}h2{font-size:15pt;color:#7a4b00}h3{font-size:13pt}.nv{border-left:3pt solid #c58a1d;padding:4pt 10pt;margin:8pt 0;background:#fbf4e6}.nv b,.nv .r{color:#7a4b00}blockquote{border-left:3pt solid #ccc;margin:6pt 0;padding-left:10pt;color:#444}.pg{page-break-after:always}small{color:#777}';
  const body = list.map((n, i) => (i ? '<br clear=all style="mso-special-character:line-break;page-break-before:always">' : '') + '<div>' + noteDocHtml(n) + '<p><small>' + L('Scroll Biblia · notiță din ', 'Scroll Biblia · note from ') + new Date(n.u).toLocaleDateString(UI_SW ? 'sw' : UI_EN ? 'en-GB' : 'ro-RO') + '</small></p></div>').join('');
  const html = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>Scroll Biblia</title><style>' + css + '</style></head><body>' + body + '</body></html>';
  const nm = (list.length === 1 ? stTitle(list[0]).replace(/[\\/:*?"<>|]+/g, '').slice(0, 50).trim() || 'notita' : L('notite-scroll-biblia-', 'scroll-biblia-notes-') + today()) + '.doc';
  saveBlob(nm, new Blob(['\ufeff', html], { type: 'application/msword' })); toast(L('Se descarcă ', 'Downloading ') + nm);
}
function stOpenList() {
  stSave(true);
  const ns = stNotes().slice().sort((a, b) => b.u - a.u);
  const h = '<button class="btn" id="stNew2">' + I.plus + ' ' + L('Foaie nouă', 'New sheet') + '</button>' + (ns.length ? '<button class="btn ghost" id="stDocAll">⬇ ' + L('Descarcă toate foile (.doc)', 'Download all sheets (.doc)') + '</button>' : '') +
    ns.map(n => '<div class="st-li ' + (n.id === S.noteCur ? 'cur' : '') + '" data-id="' + n.id + '"><div><b>' + esc(stTitle(n)) + '</b><small>' + new Date(n.u).toLocaleDateString(UI_SW ? 'sw' : UI_EN ? 'en-GB' : 'ro-RO', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + ' · ' + ((n.h.match(/class="nv"/g) || []).length) + L(' versete', ' verses') + '</small></div><button class="st-del st-dl" data-dx="' + n.id + '" aria-label="Word">⬇</button><button class="st-del" data-del="' + n.id + '">' + I.trash + '</button></div>').join('');
  openSheet(L('Foile mele', 'My sheets'), h, body => {
    body.querySelector('#stNew2').onclick = () => stNewSheet();
    const da = body.querySelector('#stDocAll'); if (da) da.onclick = () => exportNotesDoc(ns);
    body.querySelectorAll('[data-dx]').forEach(b => b.onclick = () => exportNotesDoc(ns.filter(n => n.id === b.dataset.dx)));
    body.querySelectorAll('.st-li').forEach(x => x.onclick = e => {
      if (e.target.closest('[data-del],[data-dx]')) return;
      S.noteCur = x.dataset.id; persist(); closeSheet(); openStudy();
    });
    body.querySelectorAll('[data-del]').forEach(b => b.onclick = () => {
      if (!confirmTwice('del' + b.dataset.del)) return;
      S.notes = stNotes().filter(n => n.id !== b.dataset.del); if (S.noteCur === b.dataset.del) S.noteCur = null; persist(); closeSheet(); openStudy(); stOpenList();
    });
  });
}
function stNewSheet() {
  const h = '<p class="hint" style="margin:0 0 12px">' + L('Alege un model. Secțiunile gri se înlocuiesc când scrii sau tragi un verset în ele.', 'Pick a template. Grey sections are replaced when you type or drop a verse into them.') + '</p><div class="st-tpls">' +
    ST_TPL.map(t => '<button data-t="' + t[0] + '"><span>' + t[2] + '</span><b>' + esc(t[1]) + '</b></button>').join('') + '</div>';
  openSheet(L('Foaie nouă', 'New sheet'), h, body => body.querySelectorAll('[data-t]').forEach(b => b.onclick = () => {
    stSave(true);
    const t = ST_TPL.find(x => x[0] === b.dataset.t); const n = { id: 'n' + Date.now(), h: t[3](), u: Date.now() };
    stNotes().unshift(n); S.noteCur = n.id; persist(); closeSheet(); STUDY.range = null; if (stView() === 'bible') STUDY.view = 'notes'; openStudy(); hap(1);
  }), sheetOpen());
}
function stMore() {
  const z = S.noteZoom || 1;
  const h = '<div class="row"><span>' + L('Mărimea foii', 'Sheet text size') + '</span><div class="seg">' + [[0.85, 'S'], [1, 'M'], [1.2, 'L'], [1.45, 'XL']].map(([v, t]) => '<button data-z="' + v + '" class="' + (Math.abs(z - v) < .01 ? 'on' : '') + '">' + t + '</button>').join('') + '</div></div>' +
    '<button class="mitem" id="stLists">📋 ' + L('Liste de versete', 'Verse lists') + '<small>›</small></button>' +
    '<button class="mitem" id="stHarm">⇄ ' + L('Armonia Evangheliilor', 'Harmony of the Gospels') + '<small>›</small></button>' +
    '<button class="mitem" id="stCmt">💬 ' + L('Comentarii la versetul curent', 'Commentaries on the current verse') + '<small>›</small></button>' +
    '<button class="mitem" id="stChron">' + I.chron + L('Cronologie biblică', 'Biblical chronology') + '<small>›</small></button>' +
    '<button class="mitem" id="stTpl">' + I.plus + L('Foaie nouă din model', 'New sheet from template') + '<small>›</small></button>' +
    '<button class="mitem" id="stShare">' + I.share + L('Distribuie foaia', 'Share sheet') + '</button>' +
    '<button class="mitem" id="stCopy">' + I.book + L('Copiază textul foii', 'Copy sheet text') + '</button>' +
    '<button class="mitem" id="stDup">' + I.save + L('Duplică foaia', 'Duplicate sheet') + '</button>' +
    '<div class="row"><span>' + L('Deschide Modul studiu la pornire', 'Open Study mode on start') + '</span>' + stAutoSeg() + '</div>';
  openSheet(L('Foaia de studiu', 'Study sheet'), h, body => {
    body.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { S.noteZoom = +b.dataset.z; persist(); $('#stDoc').style.fontSize = Math.round(17 * S.fs * S.noteZoom) + 'px'; body.querySelectorAll('[data-z]').forEach(x => x.classList.toggle('on', x === b)); });
    body.querySelector('#stTpl').onclick = () => stNewSheet();
    body.querySelector('#stLists').onclick = () => stLists(); body.querySelector('#stHarm').onclick = () => openHarmony(); body.querySelector('#stCmt').onclick = () => openComment(STUDY.sel.length ? STUDY.sel[0] : STUDY.g);
    body.querySelector('#stChron').onclick = () => { closeSheet(); const rr = ref(STUDY.g); openChron(rr.b === 0 && rr.c < 11 ? 'g' : BOOKY[rr.b]); };
    const text = () => { stSave(true); const d = $('#stDoc'); return d.innerText.replace(/⠿/g, '').replace(/\n{3,}/g, '\n\n').trim(); };
    body.querySelector('#stShare').onclick = () => { const t = text(); if (A && A.share) A.share(t); else if (navigator.share) navigator.share({ text: t }).catch(() => {}); else { try { clipCopy(t); toast(L('Copiat', 'Copied')); } catch (e) {} } };
    body.querySelector('#stCopy').onclick = () => { const t = text(); try { A && A.copyText ? A.copyText(t) : clipCopy(t); } catch (e) {} toast(L('Copiat', 'Copied')); };
    body.querySelector('#stDup').onclick = () => { stSave(true); const c = stCur(); const n = { id: 'n' + Date.now(), h: c.h, u: Date.now() }; stNotes().unshift(n); S.noteCur = n.id; persist(); closeSheet(); openStudy(); toast(L('Foaie duplicată', 'Sheet duplicated')); };
    stBindAutoSeg(body);
  });
}
function stAutoSeg() { const v = S.studyAuto || 'tab'; return '<div class="seg">' + [['tab', L('Pe tabletă', 'Tablet')], ['always', L('Mereu', 'Always')], ['off', L('Nu', 'Off')]].map(([k, t]) => '<button data-sa="' + k + '" class="' + (v === k ? 'on' : '') + '">' + t + '</button>').join('') + '</div>'; }
function stBindAutoSeg(body) { body.querySelectorAll('[data-sa]').forEach(b => b.onclick = () => { S.studyAuto = b.dataset.sa; persist(); hap(0); body.querySelectorAll('[data-sa]').forEach(x => x.classList.toggle('on', x === b)); }); }
function stAddFromSheet(p) {
  if (!STUDY.open) { stCur(); const n = stCur(); const d = document.createElement('div'); d.innerHTML = n.h; d.insertAdjacentHTML('beforeend', stBlockHtml(p) + '<p><br></p>'); n.h = d.innerHTML; n.u = Date.now(); persist(); toast(L('Adăugat în foaia „', 'Added to “') + stTitle(n) + L('”', '”')); hap(1); return; }
  stInsert(p);
}

/* ---------- drag & drop (touch + mouse) ---------- */
function stBindDrag() {
  const study = $('#study'); let D = null, lpT = 0;
  const srcOf = t => t.closest('[data-va],[data-back],.st-pv,.sref,[data-fb],.stf-h,.stf-rz') ? null : (t.closest('.st-doc .h') || t.closest('.swr') || t.closest('.sxr') || t.closest('.sv'));
  const payloadOf = el => {
    if (el.classList.contains('h')) return { type: 'move', el: el.parentNode, label: (el.parentNode.querySelector('.nr') || el.parentNode).textContent };
    if (el.classList.contains('sxr')) { const g0 = +el.dataset.g, sp = +el.dataset.sp; const gs = []; for (let k = 0; k <= sp; k++) gs.push(g0 + k); return { type: 'v', gs, label: stRangeLabel(gs, stLang()) }; }
    if (el.classList.contains('swr')) return { type: 'w', code: el.dataset.s, g: +el.dataset.g, label: el.querySelector('b').textContent + ' · ' + el.dataset.s };
    const g = +el.dataset.g; const gs = STUDY.sel.includes(g) && STUDY.sel.length > 1 ? STUDY.sel.slice() : [g];
    return { type: 'v', gs, label: stRangeLabel(gs, stLang()) };
  };
  const start = (el, x, y) => {
    D = { p: payloadOf(el), src: el, x0: x, y0: y, moved: false, nav: el.classList.contains('sxr') }; hap(1);
    const gh = $('#stGhost'); gh.textContent = (D.p.type === 'move' ? '⠿ ' : '＋ ') + D.p.label; if (!D.nav) gh.classList.remove('hidden');
    el.classList.add('dragging');
    if (D.p.type === 'move') { let tr = $('#stTrash'); if (!tr) { tr = document.createElement('div'); tr.id = 'stTrash'; tr.innerHTML = I.trash + '<span>' + L('Trage aici ca să ștergi', 'Drop here to delete') + '</span>'; study.appendChild(tr); } tr.classList.remove('hot'); tr.classList.add('show'); }
    move(x, y);
  };
  const dropTarget = (x, y) => {
    const doc = $('#stDoc'), paper = $('#stPaper'); const pr = paper.getBoundingClientRect();
    if (x < pr.left || x > pr.right || y < pr.top - 20 || y > pr.bottom + 20) return null;
    const kids = [...doc.children].filter(k => !(D.p.type === 'move' && k === D.p.el));
    for (const k of kids) { const r = k.getBoundingClientRect(); if (y < r.top + r.height / 2) return { before: k, y: r.top }; }
    const last = kids[kids.length - 1]; return { before: null, y: last ? last.getBoundingClientRect().bottom + 4 : pr.top + 20 };
  };
  const move = (x, y) => {
    if (!D) return;
    if (!D.moved && (Math.abs(x - D.x0) > 16 || Math.abs(y - D.y0) > 16)) { D.moved = true; if (stView() === 'bible' && D.p.type !== 'move') stSetPane('notes', true); }
    if (D.nav && !D.moved) return;
    const gh = $('#stGhost'); gh.style.transform = 'translate(' + (x - 20) + 'px,' + (y - 34) + 'px)';
    let t = dropTarget(x, y); const ind = $('#stDrop'), paper = $('#stPaper');
    const tr = D.p.type === 'move' && $('#stTrash');
    if (tr) { const r = tr.getBoundingClientRect(); const hot = x > r.left - 20 && x < r.right + 20 && y > r.top - 20 && y < r.bottom + 20; if (hot !== !!D.trash) { D.trash = hot; tr.classList.toggle('hot', hot); if (hot) hap(1); } if (hot) t = null; }
    D.t = t;
    if (t) { const pr = paper.getBoundingClientRect(); ind.style.top = (t.y - pr.top + paper.scrollTop - 3) + 'px'; ind.classList.remove('hidden'); } else ind.classList.add('hidden');
    // auto-scroll near edges
    clearInterval(D.as); const pr = paper.getBoundingClientRect();
    if (t && (y < pr.top + 50 || y > pr.bottom - 50)) { const d = y < pr.top + 50 ? -12 : 12; D.as = setInterval(() => { paper.scrollTop += d; }, 16); }
  };
  const end = () => {
    if (!D) return; clearInterval(D.as);
    $('#stGhost').classList.add('hidden'); $('#stDrop').classList.add('hidden'); D.src.classList.remove('dragging');
    { const tr = $('#stTrash'); if (tr) tr.classList.remove('show', 'hot'); }
    if (D.trash) { const el = D.p.el; el.style.transition = 'transform .25s, opacity .25s'; el.style.transform = 'scale(.6)'; el.style.opacity = '0'; setTimeout(() => { el.remove(); stSave(); }, 230); hap(1); toast(L('Șters din foaie', 'Removed from sheet')); STUDY.dragJustEnded = true; setTimeout(() => STUDY.dragJustEnded = false, 350); D = null; return; }
    if (D.nav && !D.moved) { const g = +D.src.dataset.g; D = null; STUDY.dragJustEnded = true; setTimeout(() => STUDY.dragJustEnded = false, 350); stNavTo(g, STUDY.xFrom); return; }
    const t = D.t;
    if (t) {
      if (D.p.type === 'move') { const doc = $('#stDoc'); if (t.before) doc.insertBefore(D.p.el, t.before); else doc.appendChild(D.p.el); D.p.el.classList.add('flash'); setTimeout(() => D.p.el.classList.remove('flash'), 800); hap(1); stSave(); }
      else { if (t.before && t.before.classList.contains('ph')) { const nx = t.before.nextElementSibling; t.before.remove(); stInsert(D.p, nx); } else stInsert(D.p, t.before); if (D.p.type === 'v') { STUDY.sel = []; stMarkSel(); } }
    }
    STUDY.dragJustEnded = true; setTimeout(() => STUDY.dragJustEnded = false, 350);
    D = null;
  };
  // touch: long-press to pick up, then drag
  let sx = 0, sy = 0, pending = null;
  study.addEventListener('touchstart', e => {
    const el = srcOf(e.target); if (!el || e.touches.length > 1) return;
    const t = e.touches[0]; sx = t.clientX; sy = t.clientY; pending = el;
    clearTimeout(lpT); lpT = setTimeout(() => { if (pending) start(pending, sx, sy); pending = null; }, el.classList.contains('h') ? 120 : 380);
  }, { passive: true });
  study.addEventListener('touchmove', e => {
    const t = e.touches[0];
    if (D) { e.preventDefault(); move(t.clientX, t.clientY); return; }
    if (pending && (Math.abs(t.clientX - sx) > 10 || Math.abs(t.clientY - sy) > 10)) { pending = null; clearTimeout(lpT); }
  }, { passive: false });
  study.addEventListener('touchend', e => { clearTimeout(lpT); pending = null; if (D) { e.preventDefault(); end(); } }, { passive: false });
  study.addEventListener('touchcancel', () => { clearTimeout(lpT); pending = null; if (D) { D.t = null; end(); } });
  // mouse
  let md = null;
  study.addEventListener('mousedown', e => { if ('ontouchstart' in window) return; const el = srcOf(e.target); if (!el || e.button) return; md = { el, x: e.clientX, y: e.clientY }; if (el.classList.contains('h')) e.preventDefault();
    if (el.classList.contains('sxr')) { const m0 = md; md.lt = setTimeout(() => { if (md === m0 && !D) { md = null; STUDY.dragJustEnded = true; setTimeout(() => STUDY.dragJustEnded = false, 400); stNavTo(+el.dataset.g, STUDY.xFrom); } }, 500); } });
  document.addEventListener('mousemove', e => {
    if (md && !D && (Math.abs(e.clientX - md.x) > 6 || Math.abs(e.clientY - md.y) > 6)) { start(md.el, e.clientX, e.clientY); getSelection().removeAllRanges(); }
    if (D) { e.preventDefault(); move(e.clientX, e.clientY); }
    if (md && md.lt && (Math.abs(e.clientX - md.x) > 6 || Math.abs(e.clientY - md.y) > 6)) { clearTimeout(md.lt); md.lt = 0; }
  });
  document.addEventListener('mouseup', () => { if (md && md.lt) clearTimeout(md.lt); md = null; if (D) end(); });
}
function stApplySplit() {
  const el = $('#study'); if (!el) return; const b = el.querySelector('.st-bible');
  if (stView() !== 'split') { b.style.width = b.style.height = b.style.maxWidth = ''; return; }
  if (stIsWide()) { b.style.height = ''; b.style.width = (S.stSplitW || 40) + '%'; b.style.maxWidth = 'none'; }
  else { b.style.width = ''; b.style.maxWidth = ''; b.style.height = (S.stSplitH || 44) + '%'; }
}
function stBindDivider() {
  const dv = $('#stDiv'), m = $('#study .st-main'); let on = false;
  const set = (x, y) => {
    const r = m.getBoundingClientRect();
    if (stIsWide()) S.stSplitW = Math.max(22, Math.min(75, (x - r.left) / r.width * 100));
    else S.stSplitH = Math.max(18, Math.min(78, (y - r.top) / r.height * 100));
    stApplySplit();
  };
  const start = e => { on = true; dv.classList.add('on'); document.documentElement.classList.add('st-resizing'); hap(0); e.preventDefault(); };
  const stop = () => { if (!on) return; on = false; dv.classList.remove('on'); document.documentElement.classList.remove('st-resizing'); persist(); };
  dv.addEventListener('touchstart', start, { passive: false });
  dv.addEventListener('touchmove', e => { if (!on) return; e.preventDefault(); const t = e.touches[0]; set(t.clientX, t.clientY); }, { passive: false });
  dv.addEventListener('touchend', stop); dv.addEventListener('touchcancel', stop);
  dv.addEventListener('mousedown', start);
  document.addEventListener('mousemove', e => { if (on) set(e.clientX, e.clientY); });
  document.addEventListener('mouseup', stop);
  dv.addEventListener('dblclick', () => { S.stSplitW = 40; S.stSplitH = 44; stApplySplit(); persist(); });
  stApplySplit();
}
function stBindSwipe() {
  const m = $('#study .st-main'); let x0 = 0, y0 = 0, t0 = 0, ok = false;
  m.addEventListener('touchstart', e => { if (e.touches.length > 1 || stView() === 'split') { ok = false; return; } const t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; t0 = Date.now(); ok = !e.target.closest('.st-tools,.st-pop,.st-selbar'); }, { passive: true });
  m.addEventListener('touchmove', e => {
    if (!ok || $('#stGhost').classList.contains('hidden') === false) return;
    const t = e.touches[0], dx = t.clientX - x0, dy = t.clientY - y0;
    if (Math.abs(dy) > 30 && Math.abs(dy) > Math.abs(dx)) { ok = false; return; }
    const pane = STUDY.pane === 'bible' ? m.querySelector('.st-bible') : m.querySelector('.st-notes');
    if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.5) pane.style.transform = 'translateX(' + dx * .35 + 'px)';
  }, { passive: true });
  m.addEventListener('touchend', e => {
    m.querySelectorAll('.st-bible,.st-notes').forEach(x => x.style.transform = '');
    if (!ok) return; ok = false;
    const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0, v = Math.abs(dx) / Math.max(1, Date.now() - t0);
    const sel = getSelection(); if (sel && !sel.isCollapsed) return;
    if (Math.abs(dx) < Math.abs(dy) * 1.6 || (Math.abs(dx) < 80 && v < .5)) return;
    const to = dx < 0 ? 'notes' : 'bible'; if (to === stView()) return;
    hap(0); stSetPane(to);
    const pn = m.querySelector(to === 'bible' ? '.st-bible' : '.st-notes'); pn.classList.remove('slide-l', 'slide-r'); void pn.offsetWidth; pn.classList.add(dx < 0 ? 'slide-l' : 'slide-r');
  }, { passive: true });
}
function stAutoStart() {
  const v = S.studyAuto || 'tab';
  if (v === 'always' || (v === 'tab' && Math.min(innerWidth, innerHeight) >= 600)) openStudy();
}
/* desktop: mouse + wide window -> larger study text, centered dialogs, themed scrollbars */
function deskCls() { let d = false; try { d = matchMedia('(hover:hover) and (pointer:fine)').matches && innerWidth >= 1000; } catch (e) {} document.documentElement.classList.toggle('desk', d); }
deskCls(); window.addEventListener('resize', deskCls);
window.addEventListener('resize', () => { if (STUDY.open) { $('#study').className = stCls(); stApplySplit(); } });

updateTopicTab(); setMode('read'); window.__ready = true; try { stAutoStart(); } catch (e) {}
if (WEB && 'serviceWorker' in navigator && location.protocol === 'https:') { try { navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {} }
if (WEB && IOS && !STANDALONE && !S.instHint) { S.instHint = 1; persist(); setTimeout(() => toastL('Sfat: ☰ → Instalează pe iPhone', 'Tip: ☰ → Install on iPhone'), 2500); }
try { const tt = $('#toast'); tt && tt.setAttribute('role', 'status'); tt && tt.setAttribute('aria-live', 'polite'); const sh = $('#sheet'); sh && (sh.setAttribute('role', 'dialog'), sh.setAttribute('aria-modal', 'true')); const bs = $('#btnSearch'); bs && bs.setAttribute('aria-label', L('Caută', 'Search')); const bu = $('#btnUiLang'); bu && bu.setAttribute('aria-label', L('Schimbă limba aplicației', 'Switch app language')); document.querySelectorAll('#sheet .x, #scrim').forEach(x => x.setAttribute('aria-hidden', 'true')); } catch (e) {}
try { if (!S.tour && !S.total && !(S.days && Object.keys(S.days).length > 1)) setTimeout(() => openWelcome(), 1200); else { if (!S.tour) { S.tour = 1; persist(); } setTimeout(wordHint, 3500); } } catch (e) {}
try { const wm = document.createElement('div'); wm.id = 'verWm'; wm.textContent = 'V' + APP_VER; document.body.appendChild(wm); } catch (e) {}
/* the version mark is shown only over the feed, never over full pages where it could cover text */
function pgUpd() { try { document.documentElement.classList.toggle('pgfull', !!document.querySelector('#chron,#atlas,#gcPage,#ctxOv') || (STUDY.open && !!$('#study')) || !$('#sheet').classList.contains('hidden') || !$('#drawer').classList.contains('hidden')); } catch (e) {} }
try { const upd = pgUpd; new MutationObserver(upd).observe(document.body, { childList: true, subtree: false, attributes: true, attributeFilter: ['class'] }); new MutationObserver(upd).observe($('#sheet'), { attributes: true, attributeFilter: ['class'] }); new MutationObserver(upd).observe($('#drawer'), { attributes: true, attributeFilter: ['class'] }); } catch (e) {}
if (S.onv) { delete S.onv; persist(); }
['ro', 'en'].forEach(l => { const v = (S.ver || {})[l]; if (v && VVAR[v]) loadVer(v, () => refresh()); });
setInterval(() => { if (S.skyMode === 'real' && /^(mount|ocean)$/.test(bgStyle())) refresh(); }, 6e5);
/* first use of a feature → its short tour (only until the full tour is done) */
{ const needEN = f => function () { const a = arguments, t = this; if (window.BIBLE_EN) return f.apply(t, a); loadData('en', () => f.apply(t, a)); };
  wordTap = needEN(wordTap); openWord = needEN(openWord); origFind = needEN(origFind); openExplore = needEN(openExplore); openVerse = needEN(openVerse); openVerseMore = needEN(openVerseMore); openSearchMore = needEN(openSearchMore); ilFill = needEN(ilFill); }
/* background: cross-references, then the KJV, then the search index, in small idle chunks so scrolling never stutters */
setTimeout(() => loadData('xref', () => loadData('en', () => normWarm('ro'))), 700);
function normWarm(l) {
  if (NORMC[l] || !BIB[l]) return; const a = new Array(TOTAL); const flat = []; for (const b of BIB[l]) for (const c of b) for (const v of c) flat.push(v);
  let i = 0; const step = dl => { const end = Math.min(TOTAL, i + 2500); for (; i < end; i++) a[i] = norm(l === 'en' ? flat[i].replace(/\{([^|}]*)\|[\d.]+\}/g, '$1') : flat[i]); if (i < TOTAL) idle(step); else if (!NORMC[l]) NORMC[l] = a; };
  const idle = f => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 500 }) : setTimeout(f, 30)); idle(step);
}
/* web/PWA: once the app is up, fetch every data file so the service worker can serve the whole Bible offline */
if (WEB && 'serviceWorker' in navigator && location.protocol === 'https:' && !(navigator.connection && navigator.connection.saveData)) setTimeout(() => {
  const files = ['en_kjv.js', 'xref.js', 'strongs.js', 'strongs_ro.js', 'people.js', 'geo.js', 'chron.js', 'chron_en.js', 'nave.js', 'align.js', 'dict.js', 'dict_ro.js', 'lex_ext.js', 'lex_ext_ro.js', 'v_btf.js', 'v_lsb.js', 'v_web.js', 'v_bsb.js'].concat(Array.from({ length: 66 }, (_, i) => 'il' + i + '.js'));
  let k = 0; const next = () => { if (k >= files.length) return; const f = files[k++]; caches.match(f, { ignoreSearch: true }).then(hit => hit ? next() : fetch(f).then(() => setTimeout(next, 400), () => setTimeout(next, 3000))).catch(() => setTimeout(next, 3000)); };
  if (navigator.serviceWorker.controller) next(); else navigator.serviceWorker.ready.then(() => setTimeout(next, 3000));
}, 8000);
{ const wrap = (f, ch) => function () { const r = f.apply(this, arguments); try { subTour(ch); } catch (e) {} return r; };
  wordTap = wrap(wordTap, 'orig'); openWord = wrap(openWord, 'orig'); openPerson = wrap(openPerson, 'ppl'); openMap = wrap(openMap, 'ppl');
  openSearch = wrap(openSearch, 'search'); openStudy = wrap(openStudy, 'study'); openChron = wrap(openChron, 'more'); openPlans = wrap(openPlans, 'more'); }
window.__t = { roNames, bgLayers, PAL, coachStart, coachGo, coachStop, COACH, openSearch, openVerseMore, openSettings, openGuide, rc: () => readCount, ttsStart, openVersions, curVer, alignRo, loadAlign, openNave, openGodNames, loadNave, openDict, openDictSearch, dMatch, dVerse, loadDict, openChron, crZoomTo, openPerson, openMap, loadGeo, placesInChapter, loadPeople, openCtx, placeCard, stNavGo: g => { STUDY.g = g; STUDY.sel = []; stRenderBible(); }, G, stStrongPv, openWord, openStudy, closeStudy, stInsert, closeSheet, closePlans, openPlanDetail, openVerse, openWord, requestA11y }; window.__dbg = () => ({ mode, fy: FY.i, n: FY.items.length, pl: PL.i, wl: wheelLock - Date.now() }); syncGate(); try { A && A.ready && A.ready(); } catch (e) {}
setTimeout(() => loadLex(), 2500);
})();

/* ---------- immersive: fade chrome while reading ---------- */
(function () {
  let t = 0;
  const wake = () => { document.documentElement.classList.remove('calm'); clearTimeout(t); t = setTimeout(() => { if (!document.documentElement.classList.contains('sheeted') && document.querySelector('#drawer').classList.contains('hidden')) document.documentElement.classList.add('calm'); }, 4000); };
  ['touchstart', 'mousemove', 'wheel', 'keydown'].forEach(ev => document.addEventListener(ev, wake, { passive: true, capture: true }));
  wake();
})();
