/* 页面的全部交互。内容请改 content.js，这个文件一般不用动。 */
(function () {
  'use strict';

  const S = window.SITE || {};
  const doc = document;
  const root = doc.documentElement;
  const $ = (s, r) => (r || doc).querySelector(s);
  const $$ = (s, r) => Array.from((r || doc).querySelectorAll(s));

  const store = {
    get(k) { try { return localStorage.getItem('hp:' + k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem('hp:' + k, v); } catch (e) { /* 存不了就算了 */ } }
  };

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || '');
  // 页面上可能出现的各节；某一节没有内容时会自动隐藏，同时从这里去掉
  let SECTIONS = ['research', 'about', 'papers', 'experience', 'education', 'news'];

  const state = {
    filter: 'all',
    selectedOnly: false,
    open: null,
    newsAll: false
  };

  /* ---------- 文案 ---------- */
  const UI = {
    en: {
      skip: 'Skip to content', toc: 'Contents', home: 'Back to top',
      research: 'Research', about: 'About', papers: 'Papers', experience: 'Experience', education: 'Education', news: 'News',
      search: 'Search',
      all: 'All', selectedOnly: 'Selected only', nPapers: n => n + (n === 1 ? ' paper' : ' papers'),
      empty: 'No papers match this filter.', code: 'Code', project: 'Project page', copyBib: 'Copy BibTeX',
      themeToggle: 'Switch light / dark',
      copyEmail: 'Copy email address', copyBio: 'Copy bio', copyBioShort: 'Copy',
      emailCopied: 'Email address copied', bibCopied: 'BibTeX copied', bioCopied: 'Bio copied',
      newsMore: n => 'Show ' + n + ' earlier', newsLess: 'Show less', updated: 'Last updated',
      palPh: 'Search papers, or type a command…',
      g_nav: 'Go to', g_papers: 'Papers', g_actions: 'Actions', g_links: 'Links',
      noResult: 'Nothing matches',
      k_select: 'select', k_run: 'open', k_close: 'close', k_search: 'Search', k_theme: 'Theme',
      keyPaper: 'Paper', keySel: 'Selected', keyOrder: (a, b) => 'Order of publication, ' + a + ' → ' + b,
      keyHint: 'Click a dot to open'
    }
  };
  const u = k => UI.en[k];
  // 内容直接写字符串即可；也兼容 { en: "..." } 这种写法
  const t = v => (v == null ? '' : (typeof v === 'string' || Array.isArray(v) ? v : (v.en != null ? v.en : '')));

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // 支持 [文字](网址)、**加粗**、*斜体*，以及 {方向id|文字}：把这几个字染成那个研究方向的颜色
  const fmt = s => esc(s)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, a, b) => '<a class="link" href="' + b + '"' + (/^https?:/.test(b) ? ' target="_blank" rel="noopener"' : '') + '>' + a + '</a>')
    .replace(/\{([\w-]+)\|([^}]+)\}/g, (m, id, txt) => (S.themes || []).some(th => th.id === id)
      ? '<button class="kw" type="button" data-theme="' + id + '" style="--c:' + themeVar(id) + '">' + txt + '</button>'
      : txt)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
  const plain = s => String(s)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '$1')
    .replace(/\{[\w-]+\|([^}]+)\}/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1');

  const svg = (d, cls) => '<svg class="i' + (cls ? ' ' + cls : '') + '" viewBox="0 0 16 16" aria-hidden="true">' + d + '</svg>';
  const ICON = {
    arrow: svg('<path d="M5 11 11 5M6 5h5v5"/>'),
    down: svg('<path d="M8 3v8.5M4.5 8 8 11.5 11.5 8M3.5 13.5h9"/>'),
    right: svg('<path d="M3 8h9.5M9 4.5 12.5 8 9 11.5"/>'),
    copy: svg('<rect x="5.5" y="5.5" width="8" height="8" rx="1.5"/><path d="M10.5 5.5V4A1.5 1.5 0 0 0 9 2.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5"/>'),
    copyCp: svg('<rect x="5.5" y="5.5" width="8" height="8" rx="1.5"/><path d="M10.5 5.5V4A1.5 1.5 0 0 0 9 2.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5"/>', 'cp'),
    check: svg('<path d="m3 8.5 3.2 3.2L13 4.8"/>', 'ok'),
    plus: svg('<path d="M8 3.5v9M3.5 8h9"/>', 'tog'),
    hash: svg('<path d="M6.5 2.5 5 13.5M11 2.5 9.5 13.5M3 6h10.5M2.5 10H13"/>'),
    globe: svg('<circle cx="8" cy="8" r="5.5"/><path d="M2.5 8h11M8 2.5c2 2 2 9 0 11M8 2.5c-2 2-2 9 0 11"/>'),
    mail: svg('<rect x="2.5" y="3.5" width="11" height="9" rx="1.5"/><path d="m3 5 5 4 5-4"/>'),
    sun: svg('<circle cx="8" cy="8" r="2.8"/><path d="M8 1.6v1.6M8 12.8v1.6M1.6 8h1.6M12.8 8h1.6M3.5 3.5l1.1 1.1M11.4 11.4l1.1 1.1M3.5 12.5l1.1-1.1M11.4 4.6l1.1-1.1"/>'),
    moon: svg('<path d="M13.4 9.6A5.6 5.6 0 0 1 6.4 2.6a5.6 5.6 0 1 0 7 7Z"/>')
  };

  const themeIndex = id => Math.max(0, (S.themes || []).findIndex(th => th.id === id));
  const themeVar = id => 'var(--t' + (themeIndex(id) % 5 + 1) + ')';

  function fmtDate(ym) {
    const m = /^(\d{4})-(\d{1,2})/.exec(ym || '');
    if (!m) return ym || '';
    return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+m[2] - 1] + ' ' + m[1];
  }

  /* ---------- 小工具 ---------- */
  let toastTimer = 0;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 1800);
  }

  function copy(text, msg) {
    const done = () => toast(msg);
    const fallback = () => {
      const ta = doc.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      doc.body.appendChild(ta);
      ta.select();
      try { doc.execCommand('copy'); } catch (e) { /* 忽略 */ }
      ta.remove();
      done();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
  }

  // 筛选论文时：先同步更新列表，再让留下的条目滑到新位置、新出现的条目淡入
  function flipPapers(update) {
    if (reduceMotion || !doc.body.animate) { update(); return; }
    const before = {};
    $$('.paper').forEach(el => { before[el.dataset.id] = el.getBoundingClientRect().top; });
    update();
    const ease = 'cubic-bezier(.2,.7,.2,1)';
    $$('.paper').forEach(el => {
      const top = el.getBoundingClientRect().top;
      if (before[el.dataset.id] != null) {
        const dy = before[el.dataset.id] - top;
        if (Math.abs(dy) > 1) el.animate([{ transform: 'translateY(' + dy + 'px)' }, { transform: 'none' }], { duration: 420, easing: ease });
      } else {
        el.animate([{ opacity: .2, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: ease });
      }
    });
  }

  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {
    return function () {
      seed = (seed + 0x6D2B79F5) | 0;
      let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- 主题与语言 ---------- */
  function applyTheme() {
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = getComputedStyle(root).getPropertyValue('--bg').trim();
    drawField();
  }
  let themeTimer = 0;
  function toggleTheme() {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    store.set('theme', next);
    root.classList.add('theming');           // 切换的一瞬间让颜色渐变过去
    root.dataset.theme = next;
    applyTheme();
    clearTimeout(themeTimer);
    themeTimer = setTimeout(() => root.classList.remove('theming'), 380);
  }
  /* ---------- 开头 ---------- */
  function renderHero() {
    const status = t(S.status), detail = t(S.statusDetail);
    $('#eyebrow').innerHTML = status
      ? '<span class="status"><i></i><span class="st"><b>' + esc(status) + '</b>' + (detail ? '<span>' + esc(detail) + '</span>' : '') + '</span></span>'
      : '';

    const alt = t(S.altName);
    $('#name').innerHTML = '<span>' + esc(t(S.name)) + '</span>' +
      (alt ? '<span class="alt">' + esc(alt) + '</span>' : '');
    $('#role').innerHTML = [t(S.role), t(S.affiliation)].filter(Boolean).map(x => '<span>' + esc(x) + '</span>').join('');

    // 照片位：content.js 里填了 photo 就显示；文件还没放进来时，先显示一个占位框
    const photo = $('#heroPhoto');
    $('#heroSide').classList.toggle('has-photo', !!S.photo);
    photo.hidden = !S.photo;
    photo.innerHTML = '';
    // 找不到 photo 这个文件时，先换成 photoPlaceholder 那张占位图；占位图也加载不出来（比如断网），就画色块剪影
    if (S.photo) {
      const img = new Image();
      let usedPlaceholder = false;
      img.alt = 'Portrait of ' + t(S.name);
      img.onerror = () => {
        if (!usedPlaceholder && S.photoPlaceholder) {
          usedPlaceholder = true;
          img.alt = '';                      // 占位图只是装饰
          img.src = S.photoPlaceholder;
          return;
        }
        photo.innerHTML = '<div class="ph">' + portraitMosaic() + '</div>';
      };
      img.src = S.photo;
      photo.appendChild(img);
    }
    $('#statement').innerHTML = fmt(t(S.statement));

    // 邮箱是一颗按钮，点一下复制；其余是文字链接，放不下时整组一起换到下一行
    $('#links').innerHTML =
      (S.email ? '<button class="mailbtn" type="button" id="copyEmail" aria-label="' + esc(u('copyEmail')) + '" title="' + esc(u('copyEmail')) + '">' + ICON.mail + '<span>' + esc(S.email) + '</span>' + ICON.copyCp + ICON.check + '</button>' : '') +
      '<span class="links-ext">' +
      (S.links || []).map(l => '<a class="link" href="' + esc(l.href) + '" target="_blank" rel="noopener">' + esc(t(l.label)) + (l.file ? ICON.down : ICON.arrow) + '</a>').join('') +
      '</span>';
  }

  /* ---------- 简介 ---------- */
  // bio 可以是一段字符串，也可以是几段组成的数组
  function bioParas() {
    let b = S.bio;
    if (b && typeof b === 'object' && !Array.isArray(b)) b = b.medium || b.full || b.short || b.en || '';
    return Array.isArray(b) ? b : [b || ''];
  }
  function renderBio() {
    $('#bio').innerHTML = bioParas().map(p => '<p>' + fmt(p) + '</p>').join('');
  }

  /* ---------- 研究方向图例 ---------- */
  function renderLegend() {
    $('#legend').innerHTML = (S.themes || []).map((th, k) => {
      const n = S.papers.filter(p => p.themes.indexOf(th.id) >= 0).length;
      return '<button class="theme" type="button" data-theme="' + esc(th.id) + '" style="--c:var(--t' + (k % 5 + 1) + ')">' +
        '<span class="nm">' + esc(t(th.name)) + '</span>' +
        '<span class="ds">' + fmt(t(th.desc)) + '</span>' +
        '<span class="go">' + esc(u('nPapers')(n)) + ICON.right + '</span></button>';
    }).join('');
    const ys = S.papers.map(p => p.year);
    // 图版下沿的图例：空心点、实心点、连线各是什么意思
    $('#figKey').innerHTML =
      '<span><i class="k"></i>' + esc(u('keyPaper')) + '</span>' +
      '<span><i class="k sel"></i>' + esc(u('keySel')) + '</span>' +
      '<span><svg viewBox="0 0 22 10"><path d="M1 8.5Q11 -3.5 21 8.5"/></svg>' + esc(u('keyOrder')(Math.min.apply(null, ys), Math.max.apply(null, ys))) + '</span>' +
      '<span class="hint">' + esc(u('keyHint')) + '</span>';
  }

  /* ---------- 论文 ---------- */
  function visiblePapers() {
    return S.papers.filter(p => (state.filter === 'all' || p.themes.indexOf(state.filter) >= 0) && (!state.selectedOnly || p.selected));
  }

  // 每篇论文一个小热力图，由 id 决定图案，像一张缩小的注意力图
  function glyph(id, cols, rows) {
    cols = cols || 5; rows = rows || 5;
    const r = rng(hash(id));
    const c = 7, g = 2;
    let cells = '';
    for (let i = 0; i < cols * rows; i++) {
      const x = i % cols, y = (i / cols) | 0;
      const onDiag = Math.abs(x / (cols - 1) - y / (rows - 1)) < 0.12;
      const v = Math.min(1, r() * 0.72 + (onDiag ? 0.38 : 0));
      const o = (0.1 + v * 0.8).toFixed(2);
      const o2 = (0.1 + r() * 0.8).toFixed(2);
      const d = (-r() * 1.8).toFixed(2);
      cells += '<rect x="' + x * (c + g) + '" y="' + y * (c + g) + '" width="' + c + '" height="' + c + '" rx="1.5" style="--o:' + o + ';--o2:' + o2 + ';--d:' + d + 's"/>';
    }
    return '<svg class="glyph" viewBox="0 0 ' + (cols * (c + g) - g) + ' ' + (rows * (c + g) - g) + '" aria-hidden="true">' + cells + '</svg>';
  }

  const cleanAuthor = a => String(a).replace(/[*†‡]/g, '').trim();
  // 标题里带连字符的词（比如 Coding-Agent）不在连字符处折行
  const noBreak = s => esc(s).replace(/[^\s-]+(?:-[^\s-]+)+/g, m => '<span class="nb">' + m + '</span>');

  function bibtex(p) {
    if (p.bibtex) return p.bibtex;
    const first = cleanAuthor(p.authors[0] || 'author');
    const last = first.split(/\s+/).pop().toLowerCase().replace(/[^a-z]/g, '') || 'author';
    const word = (p.title.toLowerCase().match(/[a-z]{4,}/) || ['paper'])[0];
    const authors = p.authors.map(cleanAuthor).join(' and ');
    const pre = /arxiv|preprint/i.test(p.venue);
    return [
      '@' + (pre ? 'article' : 'inproceedings') + '{' + last + p.year + word + ',',
      '  title     = {' + p.title + '},',
      '  author    = {' + authors + '},',
      (pre ? '  journal   = {arXiv preprint' + (p.arxiv ? ' arXiv:' + p.arxiv : '') + '},' : '  booktitle = {' + (p.venueFull || p.venue) + '},'),
      '  year      = {' + p.year + '}',
      '}'
    ].join('\n');
  }

  function paperHTML(p) {
    const open = state.open === p.id;
    const authors = p.authors.map(a => cleanAuthor(a) === S.authorName ? '<span class="me">' + esc(a) + '</span>' : esc(a)).join(', ');
    const note = t(p.note);
    const venue = esc(p.venue) + ' ' + p.year;
    const L = p.links || {};
    const btn = (href, label) => href ? '<a class="pbtn" href="' + esc(href) + '" target="_blank" rel="noopener">' + esc(label) + ICON.arrow + '</a>' : '';
    return '<article class="paper' + (open ? ' open' : '') + (p.selected ? ' sel' : '') + '" id="p-' + esc(p.id) + '" data-id="' + esc(p.id) + '" style="--c:' + themeVar(p.themes[0]) + '">' +
      '<button class="paper-head" type="button" aria-expanded="' + open + '" aria-controls="pb-' + esc(p.id) + '">' +
        glyph(p.id) +
        '<span class="main"><span class="title" lang="en">' + noBreak(p.title) + '</span><span class="authors">' + authors + '</span>' +
          '<span class="venue-inline"><b>' + venue + '</b>' + (note ? ' · <span class="note">' + esc(note) + '</span>' : '') + '</span></span>' +
        '<span class="venue"><b>' + venue + '</b>' + (note ? '<span class="note">' + esc(note) + '</span>' : '') + '</span>' +
        ICON.plus +
      '</button>' +
      '<div class="paper-body" id="pb-' + esc(p.id) + '"' + (open ? '' : ' inert') + '><div><div class="paper-inner">' +
        (t(p.tldr) ? '<p class="tldr">' + fmt(t(p.tldr)) + '</p>' : '') +        '<div class="plinks">' + btn(L.pdf, 'PDF') + btn(p.arxiv ? 'https://arxiv.org/abs/' + p.arxiv : '', 'arXiv') + btn(p.doi ? 'https://doi.org/' + p.doi : '', 'DOI') + btn(L.code, u('code')) + btn(L.project, u('project')) +
          '<button class="pbtn" type="button" data-bib="' + esc(p.id) + '">' + ICON.copy + esc(u('copyBib')) + '</button></div>' +
      '</div></div></div></article>';
  }

  function renderPapers() {
    const act = doc.activeElement;
    const refocus = act && act.dataset && act.dataset.filter ? '.chip[data-filter="' + act.dataset.filter + '"]' : (act && act.id === 'selSwitch' ? '#selSwitch' : null);

    const base = S.papers.filter(p => !state.selectedOnly || p.selected);
    const chip = (id, label, n, c) =>
      '<button class="chip" type="button" data-filter="' + esc(id) + '" aria-pressed="' + (state.filter === id) + '"' + (c ? ' style="--c:' + c + '"' : '') + '>' +
      (c ? '<i></i>' : '') + esc(label) + '<span class="n">' + n + '</span></button>';
    $('#toolbar').innerHTML =
      '<div class="chips">' + chip('all', u('all'), base.length) +
      (S.themes || []).map((th, k) => chip(th.id, t(th.name), base.filter(p => p.themes.indexOf(th.id) >= 0).length, 'var(--t' + (k % 5 + 1) + ')')).join('') + '</div>' +
      '<button class="switch" type="button" role="switch" id="selSwitch" aria-checked="' + state.selectedOnly + '"><span class="track"></span>' + esc(u('selectedOnly')) + '</button>';

    const vis = visiblePapers();
    const ys = S.papers.map(p => p.year);
    $('#papersAside').textContent = u('nPapers')(vis.length) + (ys.length ? ' · ' + Math.min.apply(null, ys) + '–' + Math.max.apply(null, ys) : '');

    const list = $('#paperList');
    if (!vis.length) {
      list.innerHTML = '<p class="empty">' + esc(u('empty')) + '</p>';
    } else {
      const groups = new Map();
      vis.forEach(p => { if (!groups.has(p.year)) groups.set(p.year, []); groups.get(p.year).push(p); });
      list.innerHTML = Array.from(groups.keys()).sort((a, b) => b - a).map(y =>
        '<div class="yg"><div class="y"><span>' + y + '</span><span class="n">' + groups.get(y).length + '</span></div><div>' + groups.get(y).map(paperHTML).join('') + '</div></div>').join('');
    }
    if (refocus) { const el = $(refocus); if (el) el.focus({ preventScroll: true }); }
    syncFigure();
  }

  function setOpen(id) {
    state.open = id;
    $$('.paper').forEach(el => {
      const on = el.dataset.id === id;
      el.classList.toggle('open', on);
      $('.paper-head', el).setAttribute('aria-expanded', String(on));
      $('.paper-body', el).toggleAttribute('inert', !on);
    });
  }

  function openPaper(id) {
    const p = S.papers.find(x => x.id === id);
    if (!p) return;
    if (visiblePapers().indexOf(p) < 0) {
      state.filter = 'all';
      state.selectedOnly = false;
      state.open = id;
      renderPapers();
    } else {
      setOpen(id);
    }
    const el = doc.getElementById('p-' + id);
    if (!el) return;
    el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    $('.paper-head', el).focus({ preventScroll: true });
  }

  function setFilter(id, scroll) {
    state.filter = id;
    flipPapers(renderPapers);
    if (scroll) go('papers');
  }

  /* ---------- 经历、动态、页脚 ---------- */
  const rowsHTML = list => (list || []).map(x =>
    '<div class="row"><div class="what"><b>' + esc(t(x.role)) + '</b>' +
    (t(x.org) ? '<span class="org">' + esc(t(x.org)) + '</span>' : '') +
    (t(x.detail) ? '<p>' + fmt(t(x.detail)) + '</p>' : '') + '</div>' +
    '<div class="when">' + esc(t(x.when)) + '</div></div>').join('');

  function renderXp() {
    $('#xpList').innerHTML = rowsHTML(S.experience);
    $('#eduList').innerHTML = rowsHTML(S.education);
  }

  // 没有内容的节整节隐藏，目录里对应的条目也一起隐藏
  function syncSections() {
    const has = {
      research: (S.themes || []).length > 0 && (S.papers || []).length > 0,
      about: !!S.bio,
      papers: (S.papers || []).length > 0,
      experience: (S.experience || []).length > 0,
      education: (S.education || []).length > 0,
      news: (S.news || []).length > 0
    };
    SECTIONS = Object.keys(has).filter(id => has[id]);
    Object.keys(has).forEach(id => {
      const sec = doc.getElementById(id);
      const link = $('#toc a[data-sec="' + id + '"]');
      if (sec) sec.hidden = !has[id];
      if (link) link.hidden = !has[id];
    });
  }

  const NEWS_SHOWN = 4;
  function renderNews() {
    const all = S.news || [];
    const items = state.newsAll ? all : all.slice(0, NEWS_SHOWN);
    $('#newsList').innerHTML = items.map(n =>
      '<div class="row news"><div class="when">' + esc(fmtDate(n.date)) + '</div><div class="what">' + fmt(t(n.text)) + '</div></div>').join('');
    const more = $('#newsMore');
    more.hidden = all.length <= NEWS_SHOWN;
    more.textContent = state.newsAll ? u('newsLess') : u('newsMore')(all.length - NEWS_SHOWN);
  }

  function renderFoot() {
    $('#foot').innerHTML =
      '<span>© ' + new Date().getFullYear() + ' ' + esc(t(S.name)) + (S.updated ? ' · ' + esc(u('updated')) + ' ' + esc(fmtDate(S.updated)) : '') + '</span>' +
      '<span class="keys"><span><kbd>/</kbd>' + esc(u('k_search')) + '</span><span><kbd>T</kbd>' + esc(u('k_theme')) + '</span></span>';
  }

  /* ---------- 装饰图案 ---------- */
  // 每节标题旁的小图标，都是缩小的"论文插图"：等高线、热力图、轨迹、柱状图、折线
  const MARKS = {
    about: '<svg viewBox="0 0 28 28" style="stroke:var(--t1)"><ellipse cx="14" cy="14" rx="11.6" ry="9.6"/><ellipse cx="13" cy="14.5" rx="7.2" ry="5.6"/><ellipse cx="12.2" cy="14.8" rx="2.8" ry="2" style="fill:var(--t1);stroke:none"/></svg>',
    papers: '<svg viewBox="0 0 28 28" style="fill:var(--t2);stroke:none">' +
      [0.95, 0.4, 0.16, 0.4, 0.95, 0.4, 0.16, 0.45, 0.95].map((o, i) => '<rect x="' + (1.5 + (i % 3) * 9) + '" y="' + (1.5 + ((i / 3) | 0) * 9) + '" width="7" height="7" rx="1.6" opacity="' + o + '"/>').join('') + '</svg>',
    experience: '<svg viewBox="0 0 28 28" style="stroke:var(--t3)"><path d="M4 22C10 22 9 11 14 11s5-6 10-6"/><circle cx="4" cy="22" r="2.3" style="fill:var(--bg)"/><circle cx="14" cy="11" r="2.3" style="fill:var(--bg)"/><circle cx="24" cy="5" r="2.7" style="fill:var(--t3)"/></svg>',
    education: '<svg viewBox="0 0 28 28" style="stroke:none"><rect x="3" y="16" width="5.6" height="9" rx="1.6" style="fill:var(--t1)" opacity=".55"/><rect x="11.2" y="10" width="5.6" height="15" rx="1.6" style="fill:var(--t2)" opacity=".8"/><rect x="19.4" y="3" width="5.6" height="22" rx="1.6" style="fill:var(--t3)"/></svg>',
    news: '<svg viewBox="0 0 28 28" style="stroke:var(--t2)"><path d="M3 18h5l3-9 4 13 3-9 2 5h5"/></svg>'
  };

  // 照片还没放进来时的占位图：用小色块拼出的人像剪影，颜色从左下的紫过渡到右上的绿
  function portraitMosaic() {
    const cols = 12, rows = 15, c = 10, g = 3, pad = 16;
    const r = rng(hash('portrait'));
    let cells = '';
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const px = x + 0.5, py = y + 0.5;
      const head = Math.hypot(px - 6, py - 5.1) / 2.7;                  // 小于 1 表示在头部里
      const body = Math.hypot((px - 6) / 5.9, (py - 15.2) / 5.6);       // 小于 1 表示在肩膀里
      const neck = (px > 4.9 && px < 7.1 && py > 7 && py < 10.6) ? 0.6 : 2;
      const d = Math.min(head, body, neck);
      const on = d < 1;
      const k = Math.min(2, Math.max(0, ((px / cols + (1 - py / rows)) / 2 * 3) | 0));
      const o = on ? Math.max(0.3, Math.min(0.95, 0.98 - d * 0.5 + (r() - 0.5) * 0.22)) : 0.06;
      cells += '<rect' + (on ? '' : ' class="dim"') + ' x="' + (pad + x * (c + g)) + '" y="' + (pad + y * (c + g)) + '" width="' + c + '" height="' + c + '" rx="2.4" style="--c:var(--t' + (k + 1) + ');--o:' + o.toFixed(2) + '"/>';
    }
    const w = pad * 2 + cols * (c + g) - g, h = pad * 2 + rows * (c + g) - g;
    return '<svg class="mosaic" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Photo placeholder">' + cells + '</svg>';
  }

  function renderDecor() {
    $$('.sec-mark').forEach(el => { el.innerHTML = MARKS[el.dataset.mark] || ''; });

    // 开头右侧的点阵：把下面那张研究地形图再画一遍，这次用色块，三团颜色对应三个方向
    const art = $('#heroArt');
    if (art) {
      const N = 13, c = 11, g = 5, r = rng(hash('hero-art'));
      const centers = [[2.6, 8.8], [6.3, 3.4], [10.2, 8.4]];
      let cells = '';
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        let best = 0, bi = 0;
        centers.forEach((p, k) => {
          const w = Math.exp(-((x - p[0]) * (x - p[0]) + (y - p[1]) * (y - p[1])) / (2 * 2.1 * 2.1));
          if (w > best) { best = w; bi = k; }
        });
        const on = best > 0.16;
        const o = on ? Math.max(0.14, Math.min(0.95, 0.1 + best * 0.86 + (r() - 0.5) * 0.18)) : 0.07;
        cells += '<rect' + (on ? '' : ' class="dim"') + ' x="' + x * (c + g) + '" y="' + y * (c + g) + '" width="' + c + '" height="' + c + '" rx="2.6" style="--c:var(--t' + (bi + 1) + ');--o:' + o.toFixed(2) + '"/>';
      }
      const size = N * (c + g) - g;
      art.innerHTML = '<svg class="mosaic" viewBox="0 0 ' + size + ' ' + size + '">' + cells + '</svg>';

      // 鼠标划过色块拼图（点阵和照片占位图都算）时，划过的格子亮一下再慢慢暗回去
      doc.addEventListener('pointerover', e => {
        const el = e.target;
        if (!el || !el.tagName || el.tagName.toLowerCase() !== 'rect' || !el.closest('.mosaic')) return;
        el.classList.add('lit');
        setTimeout(() => el.classList.remove('lit'), 420);
      });
      // 平时偶尔有几格轻轻闪动
      if (!reduceMotion) {
        setInterval(() => {
          if (doc.visibilityState !== 'visible') return;
          const on = $$('.mosaic rect:not(.dim)');
          for (let i = 0; i < 4; i++) {
            const el = on[(Math.random() * on.length) | 0];
            if (!el) continue;
            const base = parseFloat(el.style.getPropertyValue('--o')) || 0.5;
            el.style.opacity = Math.max(0.12, Math.min(0.98, base + (Math.random() - 0.5) * 0.5)).toFixed(2);
          }
        }, 900);
      }
    }

    // 照片下面的两排小色块，宽度和照片对齐
    const pb = $('#photoBand');
    if (pb) {
      const r = rng(hash('photo-band')), cols = 13;
      let cells = '';
      for (let i = 0; i < cols * 2; i++) cells += '<i style="--c:var(--t' + (Math.min(2, ((i % cols) / cols * 3) | 0) + 1) + ');opacity:' + (0.2 + r() * 0.75).toFixed(2) + '"></i>';
      pb.innerHTML = cells;
    }

    // 页脚上方的色带：一排小方块，从第一个方向色过渡到第三个
    const band = $('#footArt');
    if (band) {
      const r = rng(hash('foot-art')), n = 60;
      let cells = '';
      for (let i = 0; i < n; i++) cells += '<i style="--c:var(--t' + (Math.min(2, (i / n * 3) | 0) + 1) + ');opacity:' + (0.16 + r() * 0.78).toFixed(2) + '"></i>';
      band.innerHTML = cells;
    }
  }

  /* ---------- 研究地形图 ---------- */
  const land = { W: 0, H: 0, sx: 1, sy: 1, centers: [], pts: [], emph: null, played: false };
  const LEVELS = [0.12, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9];

  function layoutLandscape() {
    const el = $('#landscape');
    const W = el.clientWidth;
    if (!W) return false;
    const themes = S.themes || [];
    const N = Math.max(1, themes.length);
    const narrow = W < 560;
    const H = narrow ? Math.round(Math.max(300, W * (0.34 * N + 0.12))) : Math.round(Math.min(410, Math.max(280, W * 0.45)));
    el.style.aspectRatio = 'auto';
    el.style.height = H + 'px';
    land.W = W; land.H = H;

    const counts = themes.map(th => S.papers.filter(p => p.themes.indexOf(th.id) >= 0).length);
    const maxC = Math.max.apply(null, [1].concat(counts));
    const m = W * 0.2;
    const gap = N > 1 ? (W - 2 * m) / (N - 1) : W;
    land.sx = narrow ? W * 0.185 : Math.min(W * 0.112, gap * 0.38);
    land.sy = narrow ? (H / N) * 0.27 : H * 0.19;
    land.centers = themes.map((th, k) => {
      let cx, cy;
      if (narrow) { cx = W * (k % 2 ? 0.64 : 0.36); cy = H * (0.06 + 0.88 * (k + 0.5) / N); }
      else { cx = N === 1 ? W / 2 : m + k * gap; cy = H * (k % 2 ? 0.43 : 0.58); }
      const a = 0.72 + 0.28 * counts[k] / maxC;
      return { id: th.id, cx: cx, cy: cy, a: a, ly: Math.max(14, cy - land.sy * (1.42 + a * 0.42)) };
    });

    // 论文落在自己方向的山上；跨两个方向的落在两山之间
    const byId = {};
    land.centers.forEach(c => { byId[c.id] = c; });
    // 跨两个相邻方向的论文落在两山之间；跨得更远的（中间隔着别的山），落在它写在前面的那个方向上
    const home = p => {
      const cs = p.themes.map(id => byId[id]).filter(Boolean);
      if (cs.length === 2 && Math.abs(land.centers.indexOf(cs[0]) - land.centers.indexOf(cs[1])) === 1) return cs;
      return cs.slice(0, 1);
    };
    const singles = {};
    S.papers.forEach(p => {
      const cs = home(p);
      if (cs.length === 1) (singles[cs[0].id] = singles[cs[0].id] || []).push(p);
    });
    const pts = S.papers.map(p => {
      const cs = home(p);
      if (cs.length === 1) {
        // 同一方向的论文按黄金角绕着山顶排开，分布均匀又不死板
        const list = singles[cs[0].id], j = list.indexOf(p), n = list.length;
        const ang = rng(hash(cs[0].id))() * Math.PI * 2 + j * 2.39996;
        const rho = n === 1 ? 0.55 : 0.42 + 0.5 * Math.sqrt((j + 0.5) / n);
        return { p: p, x: cs[0].cx + Math.cos(ang) * rho * land.sx, y: cs[0].cy + Math.sin(ang) * rho * land.sy };
      }
      const r = rng(hash(p.id));
      let cx = W / 2, cy = H / 2;
      if (cs.length) { cx = 0; cy = 0; cs.forEach(c => { cx += c.cx; cy += c.cy; }); cx /= cs.length; cy /= cs.length; }
      const ang = r() * Math.PI * 2;
      const rho = 0.08 + r() * 0.2;
      return { p: p, x: cx + Math.cos(ang) * rho * land.sx, y: cy + Math.sin(ang) * rho * land.sy };
    });
    const MIN = 30;
    for (let it = 0; it < 60; it++) {
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j];
        let dx = b.x - a.x, dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 0.01;
        if (d < MIN) { const push = (MIN - d) / 2; dx /= d; dy /= d; a.x -= dx * push; a.y -= dy * push; b.x += dx * push; b.y += dy * push; }
      }
      // 点不要压在方向标签上
      pts.forEach(q => {
        land.centers.forEach(c => {
          if (Math.abs(q.x - c.cx) < 76 && Math.abs(q.y - c.ly) < 22) q.y += (q.y >= c.ly ? 1 : -1) * (22 - Math.abs(q.y - c.ly)) * 0.5 + (q.y >= c.ly ? 0.5 : -0.5);
        });
      });
    }
    pts.forEach(q => { q.x = Math.max(16, Math.min(W - 16, q.x)); q.y = Math.max(16, Math.min(H - 16, q.y)); });
    land.pts = pts;
    return true;
  }

  const gk = (c, x, y) => { const dx = (x - c.cx) / land.sx, dy = (y - c.cy) / land.sy; return c.a * Math.exp(-(dx * dx + dy * dy) / 2); };
  function fieldAt(x, y) {
    let v = 0;
    for (let k = 0; k < land.centers.length; k++) v += gk(land.centers[k], x, y);
    return v + 0.045 * Math.sin(x / 53 + 1.2) * Math.cos(y / 41 - 0.6) + 0.03 * Math.sin((x + y) / 67);
  }

  function hexToRgb(h) {
    h = h.replace('#', '');
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  // 用 marching squares 画等高线，线的颜色由附近哪个方向占主导决定
  function drawField() {
    const cv = $('#field');
    const W = land.W, H = land.H;
    if (!cv || !W) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const cell = 4;
    const cols = Math.ceil(W / cell) + 1, rows = Math.ceil(H / cell) + 1;
    const f = new Float32Array(cols * rows);
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) f[j * cols + i] = fieldAt(i * cell, j * cell);

    const cs = getComputedStyle(root);
    const rgb = land.centers.map((c, k) => hexToRgb(cs.getPropertyValue('--t' + (k % 5 + 1)).trim() || '#888888'));
    const emphK = land.emph ? land.centers.findIndex(c => c.id === land.emph) : -1;
    const dark = root.dataset.theme === 'dark';

    // 先铺底色：每座山一团自己方向的颜色，每越过一条等高线深一层，像分层设色的地形图
    const tint = doc.createElement('canvas');
    tint.width = cols; tint.height = rows;
    const tctx = tint.getContext('2d');
    const img = tctx.createImageData(cols, rows);
    const maxA = dark ? 0.30 : 0.21;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const v = f[j * cols + i];
      let n = 0;
      while (n < LEVELS.length && v > LEVELS[n]) n++;
      if (!n) continue;
      const x = i * cell, y = j * cell;
      let sum = 0;
      const w = land.centers.map(c => { const g = gk(c, x, y); sum += g; return g; });
      sum = sum || 1;
      let r = 0, g = 0, b = 0;
      for (let k = 0; k < w.length; k++) { const q = w[k] / sum; r += rgb[k][0] * q; g += rgb[k][1] * q; b += rgb[k][2] * q; }
      let a = maxA * n / LEVELS.length;
      if (emphK >= 0) a *= 0.12 + 0.88 * (w[emphK] / sum);
      const o = (j * cols + i) * 4;
      img.data[o] = r; img.data[o + 1] = g; img.data[o + 2] = b; img.data[o + 3] = Math.round(a * 255);
    }
    tctx.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(tint, 0, 0, cols, rows, -cell / 2, -cell / 2, cols * cell, rows * cell);

    ctx.lineWidth = 1;
    ctx.lineCap = 'butt';

    const seg = (x1, y1, x2, y2, base) => {
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      let sum = 0;
      const w = land.centers.map(c => { const v = gk(c, mx, my); sum += v; return v; });
      sum = sum || 1;
      let r = 0, g = 0, b = 0;
      for (let k = 0; k < w.length; k++) { const q = w[k] / sum; r += rgb[k][0] * q; g += rgb[k][1] * q; b += rgb[k][2] * q; }
      let alpha = base;
      if (emphK >= 0) alpha *= 0.14 + 0.86 * (w[emphK] / sum);
      ctx.strokeStyle = 'rgba(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ',' + alpha.toFixed(3) + ')';
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    };

    LEVELS.forEach((L, li) => {
      const base = (dark ? 0.3 : 0.26) + (li / (LEVELS.length - 1)) * 0.5;
      for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
        const a = f[j * cols + i], b = f[j * cols + i + 1], c = f[(j + 1) * cols + i + 1], d = f[(j + 1) * cols + i];
        const idx = (a > L ? 8 : 0) | (b > L ? 4 : 0) | (c > L ? 2 : 0) | (d > L ? 1 : 0);
        if (idx === 0 || idx === 15) continue;
        const x = i * cell, y = j * cell;
        const tx = x + cell * (L - a) / (b - a), ry = y + cell * (L - b) / (c - b);
        const bx = x + cell * (L - d) / (c - d), ly = y + cell * (L - a) / (d - a);
        switch (idx) {
          case 1: case 14: seg(x, ly, bx, y + cell, base); break;
          case 2: case 13: seg(bx, y + cell, x + cell, ry, base); break;
          case 3: case 12: seg(x, ly, x + cell, ry, base); break;
          case 4: case 11: seg(tx, y, x + cell, ry, base); break;
          case 6: case 9: seg(tx, y, bx, y + cell, base); break;
          case 7: case 8: seg(x, ly, tx, y, base); break;
          case 5: seg(x, ly, tx, y, base); seg(bx, y + cell, x + cell, ry, base); break;
          case 10: seg(x, ly, bx, y + cell, base); seg(tx, y, x + cell, ry, base); break;
        }
      }
    });
  }

  // 连线的先后：有 date（"年-月"）按 date 排，没有的排在当年最前面
  const paperKey = p => p.date || (p.year + '-00');
  const trajOrder = () => land.pts.slice().sort((a, b) => {
    const ka = paperKey(a.p), kb = paperKey(b.p);
    return ka < kb ? -1 : (ka > kb ? 1 : S.papers.indexOf(b.p) - S.papers.indexOf(a.p));
  });

  // 相邻两篇之间画一段向上拱的弧线，像航线一样跨过山头
  function arcPath(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    let nx = -dy / len, ny = dx / len;
    if (ny > 0) { nx = -nx; ny = -ny; }
    const bulge = Math.min(54, len * 0.24);
    return 'M' + a.x.toFixed(1) + ',' + a.y.toFixed(1) +
      ' Q' + ((a.x + b.x) / 2 + nx * bulge).toFixed(1) + ',' + ((a.y + b.y) / 2 + ny * bulge).toFixed(1) +
      ' ' + b.x.toFixed(1) + ',' + b.y.toFixed(1);
  }

  function renderMarks() {
    if (!land.W) return;
    const order = trajOrder();
    const first = order[0], last = order[order.length - 1];

    $('#marks').innerHTML =
      land.centers.map((c, k) => {
        const th = S.themes[k];
        return '<button class="basin" type="button" data-theme="' + esc(th.id) + '" aria-pressed="false" style="--c:var(--t' + (k % 5 + 1) + ');left:' + c.cx.toFixed(1) + 'px;top:' + c.ly.toFixed(1) + 'px"><i></i>' + esc(t(th.name)) + '</button>';
      }).join('') +
      land.pts.map(q =>
        '<button class="pt' + (q.p.selected ? ' sel' : '') + (q === last ? ' now' : '') + '" type="button" data-id="' + esc(q.p.id) + '" aria-label="' + esc(q.p.title + ', ' + q.p.venue + ' ' + q.p.year) + '" style="--c:' + themeVar(q.p.themes[0]) + ';left:' + q.x.toFixed(1) + 'px;top:' + q.y.toFixed(1) + 'px"></button>'
      ).join('');

    // 年份标在离其他点最远的一侧
    const label = q => {
      const spots = [[0, 25], [0, -15], [30, 4], [-30, 4]];
      let best = spots[0], bestD = -1;
      spots.forEach(s => {
        const x = q.x + s[0], y = q.y + s[1];
        if (x < 18 || x > land.W - 18 || y < 12 || y > land.H - 6) return;
        let dmin = 1e9;
        land.pts.forEach(o => { if (o !== q) dmin = Math.min(dmin, Math.hypot(o.x - x, o.y - y)); });
        // 也别贴着方向标签
        land.centers.forEach(c => { dmin = Math.min(dmin, Math.hypot(Math.max(0, Math.abs(x - c.cx) - 78), Math.max(0, Math.abs(y - c.ly) - 12))); });
        if (dmin > bestD) { bestD = dmin; best = s; }
      });
      return '<text x="' + (q.x + best[0]).toFixed(1) + '" y="' + (q.y + best[1]).toFixed(1) + '">' + q.p.year + '</text>';
    };
    const el = $('#traj');
    el.setAttribute('viewBox', '0 0 ' + land.W + ' ' + land.H);
    // 连线分段画：越早的越淡，越新的越深，一眼能看出走向，也不会糊成一团
    const nSeg = Math.max(0, order.length - 1);
    let segs = '';
    for (let i = 0; i < nSeg; i++) {
      segs += '<path d="' + arcPath(order[i], order[i + 1]) + '" pathLength="1" style="stroke-opacity:' + (0.13 + 0.45 * (nSeg > 1 ? i / (nSeg - 1) : 1)).toFixed(2) + '"/>';
    }
    el.innerHTML = segs + (first ? label(first) : '') + (last && last !== first ? label(last) : '');

    // 首次进入页面时，连线按时间顺序一段一段画出来，点依次出现
    if (!land.played && !reduceMotion && doc.visibilityState === 'visible' && el.animate) {
      const DUR = 2000, DELAY = 300;
      $$('path', el).forEach((path, i) => {
        path.style.strokeDasharray = '1';
        const an = path.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: DUR / nSeg, delay: DELAY + i * DUR / nSeg, easing: 'linear', fill: 'backwards' });
        an.onfinish = () => { path.style.strokeDasharray = ''; };
      });
      order.forEach((q, i) => {
        const pt = $('.pt[data-id="' + q.p.id + '"]');
        if (pt) pt.animate([{ transform: 'scale(.45)' }, { transform: 'scale(1)' }], { duration: 420, delay: DELAY + (order.length > 1 ? i / (order.length - 1) : 0) * DUR * 0.92, easing: 'cubic-bezier(.2,.9,.3,1.3)', fill: 'backwards' });
      });
      $$('text', el).forEach((tx, i) => tx.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, delay: DELAY + (i ? DUR : 100), fill: 'backwards' }));
    }
    land.played = true;
  }

  function setEmph(id) {
    if (land.emph === id) return;
    land.emph = id;
    drawField();
  }

  function syncFigure() {
    const vis = {};
    visiblePapers().forEach(p => { vis[p.id] = true; });
    $$('.pt').forEach(el => el.classList.toggle('dim', !vis[el.dataset.id]));
    $$('.basin').forEach(el => {
      const on = state.filter === el.dataset.theme;
      el.setAttribute('aria-pressed', String(on));
      el.classList.toggle('dim', state.filter !== 'all' && !on);
    });
    setEmph(state.filter === 'all' ? null : state.filter);
  }

  function showTip(id) {
    const q = land.pts.find(x => x.p.id === id);
    const tip = $('#figTip');
    if (!q) return;
    tip.innerHTML = '<b lang="en">' + esc(q.p.title) + '</b><span>' + esc(q.p.venue) + ' ' + q.p.year + (t(q.p.note) ? ' · ' + esc(t(q.p.note)) : '') + '</span>';
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    const x = Math.max(0, Math.min(land.W - tw, q.x - tw / 2));
    let y = q.y - th - 16;
    if (y < 6) y = q.y + 18;
    tip.style.transform = 'translate(' + x.toFixed(0) + 'px,' + y.toFixed(0) + 'px)';
    tip.classList.add('show');
  }
  function hot(id, on, tip) {
    const pt = $('.pt[data-id="' + id + '"]');
    const row = doc.getElementById('p-' + id);
    if (pt) pt.classList.toggle('hot', on);
    if (row) row.classList.toggle('hot', on && tip);
    if (tip) { if (on) showTip(id); else $('#figTip').classList.remove('show'); }
  }

  function refreshLandscape() {
    if (!layoutLandscape()) return;
    drawField();
    renderMarks();
    syncFigure();
  }

  /* ---------- 目录高亮 ---------- */
  let spyCur;
  function spy() {
    const line = window.innerHeight * 0.38;
    let cur = null;
    SECTIONS.forEach(id => { const el = doc.getElementById(id); if (el && el.getBoundingClientRect().top <= line) cur = id; });
    if (window.innerHeight + window.scrollY >= root.scrollHeight - 4) cur = SECTIONS[SECTIONS.length - 1];
    root.classList.toggle('scrolled', $('#name').getBoundingClientRect().bottom < 44);
    if (cur === spyCur) return;
    spyCur = cur;
    const bar = $('.toc-bar');
    $$('#toc a').forEach(a => {
      const on = a.dataset.sec === cur;
      a.classList.toggle('on', on);
      if (on) { a.setAttribute('aria-current', 'true'); bar.style.opacity = '1'; bar.style.transform = 'translateY(' + (a.offsetTop + (a.offsetHeight - 20) / 2 - 6) + 'px)'; }
      else a.removeAttribute('aria-current');
    });
    if (!cur) bar.style.opacity = '0';
  }

  function go(id) {
    const el = doc.getElementById(id);
    if (el) el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  }

  /* ---------- 命令面板 ---------- */
  const pal = $('#palette'), palInput = $('#palInput'), palList = $('#palList');
  let palShown = [], palActive = 0;

  function palItems() {
    const items = [];
    SECTIONS.forEach((id, i) => items.push({ g: 'nav', icon: ICON.hash, label: u(id), hint: String(i + 1), run: () => go(id) }));
    S.papers.forEach(p => items.push({ g: 'papers', dot: themeVar(p.themes[0]), label: p.title, kw: p.venue + ' ' + p.year + ' ' + p.authors.join(' '), hint: p.venue + ' ' + p.year, run: () => openPaper(p.id) }));
    items.push({ g: 'actions', icon: root.dataset.theme === 'dark' ? ICON.sun : ICON.moon, label: u('themeToggle'), kw: 'theme dark light mode night', hint: 'T', run: toggleTheme });
    if (S.email) items.push({ g: 'actions', icon: ICON.mail, label: u('copyEmail'), kw: 'email mail contact ' + S.email, run: () => copy(S.email, u('emailCopied')) });
    items.push({ g: 'actions', icon: ICON.copy, label: u('copyBio'), kw: 'bio about', run: () => copy(bioParas().map(plain).join('\n\n'), u('bioCopied')) });
    (S.links || []).forEach(l => items.push({ g: 'links', icon: l.file ? ICON.down : ICON.arrow, label: t(l.label), run: () => window.open(l.href, '_blank', 'noopener') }));
    return items;
  }

  function palRender() {
    const toks = palInput.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let items = palItems().filter(it => { const hay = (it.label + ' ' + (it.kw || '')).toLowerCase(); return toks.every(k => hay.indexOf(k) >= 0); });
    if (!toks.length) { let n = 0; items = items.filter(it => it.g !== 'papers' || n++ < 3); }
    palShown = [];
    let html = '';
    ['nav', 'papers', 'actions', 'links'].forEach(g => {
      const gi = items.filter(it => it.g === g);
      if (!gi.length) return;
      html += '<div class="pal-group">' + esc(u('g_' + g)) + '</div>';
      gi.forEach(it => {
        const i = palShown.length;
        palShown.push(it);
        html += '<button class="pal-item" type="button" role="option" tabindex="-1" data-i="' + i + '" aria-selected="' + (i === palActive) + '">' +
          (it.dot ? '<span class="dot" style="--c:' + it.dot + '"></span>' : it.icon) +
          '<span class="t">' + esc(it.label) + '</span>' + (it.hint ? '<span class="hint">' + esc(it.hint) + '</span>' : '') + '</button>';
      });
    });
    if (palActive >= palShown.length) palActive = 0;
    palList.innerHTML = html || '<div class="pal-empty">' + esc(u('noResult')) + '</div>';
    palMark(false);
  }
  function palMark(scroll) {
    $$('.pal-item', palList).forEach((el, i) => {
      el.setAttribute('aria-selected', String(i === palActive));
      if (scroll && i === palActive) el.scrollIntoView({ block: 'nearest' });
    });
  }
  function palRun(i) {
    const it = palShown[i];
    if (!it) return;
    pal.close();
    it.run();
  }
  function openPalette() {
    if (pal.open || !pal.showModal) return;
    palInput.value = '';
    palActive = 0;
    palRender();
    pal.showModal();
    palInput.focus();
  }

  /* ---------- 整页渲染 ---------- */
  function renderAll() {
    root.lang = 'en';
    syncSections();
    doc.title = t(S.name) + (t(S.role) ? ' · ' + t(S.role) : '');
    const md = $('meta[name="description"]');
    if (md && !md.content) md.content = plain(t(S.statement));   // index.html 里已经写了介绍就用那一句

    $$('[data-i18n]').forEach(el => { el.textContent = u(el.dataset.i18n); });
    $('#brandName').textContent = t(S.name);
    $('#brand').setAttribute('aria-label', u('home'));
    $('#toc').setAttribute('aria-label', u('toc'));
    $('#themeBtn').setAttribute('aria-label', u('themeToggle'));
    $('#themeBtn').title = u('themeToggle') + ' (T)';
    $('#copyBio').setAttribute('aria-label', u('copyBio'));
    $('#copyBio').title = u('copyBio');
    $('#openPalette').setAttribute('aria-label', u('search'));
    $('#kbdK').textContent = isMac ? '⌘K' : 'Ctrl K';
    palInput.placeholder = u('palPh');
    palInput.setAttribute('aria-label', u('palPh'));
    $('#palFoot').innerHTML = '<span><kbd>↑</kbd><kbd>↓</kbd>' + esc(u('k_select')) + '</span><span><kbd>↵</kbd>' + esc(u('k_run')) + '</span><span><kbd>esc</kbd>' + esc(u('k_close')) + '</span>';

    renderHero();
    renderLegend();
    renderBio();
    renderPapers();
    renderXp();
    renderNews();
    renderFoot();
    renderMarks();
    syncFigure();
    spyCur = undefined;
    spy();
  }

  /* ---------- 事件 ---------- */
  function wire() {
    $('#themeBtn').addEventListener('click', toggleTheme);
    $('#openPalette').addEventListener('click', openPalette);

    // 复制邮箱后，按钮上的图标变成一个对勾，过一会儿变回去
    let mailTimer = 0;
    $('#links').addEventListener('click', e => {
      const b = e.target.closest('#copyEmail');
      if (!b) return;
      copy(S.email, u('emailCopied'));
      b.classList.add('done');
      clearTimeout(mailTimer);
      mailTimer = setTimeout(() => b.classList.remove('done'), 1800);
    });

    $('#copyBio').addEventListener('click', () => copy(bioParas().map(plain).join('\n\n'), u('bioCopied')));

    // 图例：悬停预览，点击筛选
    const legend = $('#legend');
    legend.addEventListener('click', e => { const b = e.target.closest('.theme'); if (b) setFilter(b.dataset.theme, true); });
    legend.addEventListener('pointerover', e => { const b = e.target.closest('.theme'); if (b) setEmph(b.dataset.theme); });
    legend.addEventListener('pointerout', e => { if (e.target.closest('.theme')) setEmph(state.filter === 'all' ? null : state.filter); });

    // 文字里染了方向色的关键词，和图例是同一套动作：悬停时地形图上对应的山亮起来，点击筛出这个方向的论文
    const mainEl = $('#main');
    mainEl.addEventListener('click', e => { const k = e.target.closest('.kw'); if (k) setFilter(k.dataset.theme, true); });
    mainEl.addEventListener('pointerover', e => { const k = e.target.closest('.kw'); if (k) setEmph(k.dataset.theme); });
    mainEl.addEventListener('pointerout', e => { if (e.target.closest('.kw')) setEmph(state.filter === 'all' ? null : state.filter); });

    // 地形图上的点和方向标签
    const marks = $('#marks');
    const enter = e => {
      const pt = e.target.closest('.pt');
      if (pt) hot(pt.dataset.id, true, true);
      const b = e.target.closest('.basin');
      if (b) setEmph(b.dataset.theme);
    };
    const leave = e => {
      const pt = e.target.closest('.pt');
      if (pt) hot(pt.dataset.id, false, true);
      if (e.target.closest('.basin')) setEmph(state.filter === 'all' ? null : state.filter);
    };
    marks.addEventListener('pointerover', enter);
    marks.addEventListener('pointerout', leave);
    marks.addEventListener('focusin', enter);
    marks.addEventListener('focusout', leave);
    marks.addEventListener('click', e => {
      const pt = e.target.closest('.pt');
      if (pt) { hot(pt.dataset.id, false, true); openPaper(pt.dataset.id); return; }
      const b = e.target.closest('.basin');
      if (b) setFilter(state.filter === b.dataset.theme ? 'all' : b.dataset.theme, false);
    });

    // 论文列表
    $('#toolbar').addEventListener('click', e => {
      const c = e.target.closest('.chip');
      if (c) { setFilter(c.dataset.filter, false); return; }
      if (e.target.closest('#selSwitch')) { state.selectedOnly = !state.selectedOnly; flipPapers(renderPapers); }
    });
    const list = $('#paperList');
    list.addEventListener('click', e => {
      const bib = e.target.closest('[data-bib]');
      if (bib) { const p = S.papers.find(x => x.id === bib.dataset.bib); if (p) copy(bibtex(p), u('bibCopied')); return; }
      const head = e.target.closest('.paper-head');
      if (head) { const id = head.parentNode.dataset.id; setOpen(state.open === id ? null : id); }
    });
    list.addEventListener('pointerover', e => { const p = e.target.closest('.paper'); if (p) hot(p.dataset.id, true, false); });
    list.addEventListener('pointerout', e => { const p = e.target.closest('.paper'); if (p) hot(p.dataset.id, false, false); });

    $('#newsMore').addEventListener('click', () => { state.newsAll = !state.newsAll; renderNews(); });

    // 命令面板
    palInput.addEventListener('input', () => { palActive = 0; palRender(); });
    palInput.addEventListener('keydown', e => {
      if (e.isComposing) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (!palShown.length) return;
        palActive = (palActive + (e.key === 'ArrowDown' ? 1 : -1) + palShown.length) % palShown.length;
        palMark(true);
      } else if (e.key === 'Enter') { e.preventDefault(); palRun(palActive); }
    });
    palList.addEventListener('pointermove', e => {
      const el = e.target.closest('.pal-item');
      if (el && +el.dataset.i !== palActive) { palActive = +el.dataset.i; palMark(false); }
    });
    palList.addEventListener('click', e => { const el = e.target.closest('.pal-item'); if (el) palRun(+el.dataset.i); });
    pal.addEventListener('click', e => { if (e.target === pal) pal.close(); });

    // 快捷键
    doc.addEventListener('keydown', e => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (pal.open) pal.close(); else openPalette();
        return;
      }
      const el = e.target;
      const typing = el && (/^(input|textarea|select)$/i.test(el.tagName) || el.isContentEditable);
      if (typing || e.metaKey || e.ctrlKey || e.altKey || pal.open || e.isComposing) return;
      if (e.key === '/') { e.preventDefault(); openPalette(); }
      else if (e.key === 't' || e.key === 'T') toggleTheme();
      else if (/^[1-9]$/.test(e.key) && SECTIONS[+e.key - 1]) go(SECTIONS[+e.key - 1]);
    });

    window.addEventListener('scroll', spy, { passive: true });

    // 宽度变化时重排地形图
    let lastW = 0, raf = 0;
    const onResize = () => {
      const w = $('#landscape').clientWidth;
      if (w === lastW) return;
      lastW = w;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => { refreshLandscape(); spyCur = undefined; spy(); });
    };
    if (window.ResizeObserver) new ResizeObserver(onResize).observe($('#landscape'));
    else window.addEventListener('resize', onResize);
    lastW = $('#landscape').clientWidth;

    // 跟随系统深浅色，除非访客自己选过
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onScheme = e => { if (store.get('theme')) return; root.dataset.theme = e.matches ? 'dark' : 'light'; applyTheme(); };
    if (mq.addEventListener) mq.addEventListener('change', onScheme);
  }

  /* ---------- 启动 ---------- */
  renderDecor();
  layoutLandscape();
  drawField();
  renderAll();
  wire();
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(() => { spyCur = undefined; spy(); });
})();
