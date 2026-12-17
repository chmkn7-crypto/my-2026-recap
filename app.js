/* MY 2026 RECAP · 화면 동작. 문구와 링크는 data.js에 있습니다. */
(function () {
  'use strict';
  var D = window.RECAP_DATA, P = window.PARSE, C = window.UI, esc = C.esc, icon = C.icon;
  var TEACHER = /(^|[?&])teacher(=|&|$)/.test(location.search);
  var KEY = 'my-2026-recap-v2' + (TEACHER ? '-teacher' : '');   /* 선생님 보기는 학생 기록과 따로 저장 */
  var BLUE = '#1700d1';

  var FLOW = [
    { id: 'start', t: '시작' },
    { id: 'm1', t: '내 분야 고르기', en: 'PICK', ic: 'bullseye', tint: 'sky' },
    { id: 'm2', t: '노트북 만들고 자료 넣기', en: 'SOURCES', ic: 'folder-plus', tint: 'sky' },
    { id: 'm3', t: '내 첫 카드 먼저 눌러 두기', en: 'FIRST CARD', ic: 'zap', tint: 'green' },
    { id: 'm4', t: '채팅으로 매거진 재료 뽑기', en: 'CHAT', ic: 'message-text', tint: 'green' },
    { id: 'm5', t: '선택 카드', en: 'CARDS', ic: 'card-stack', tint: 'pink' },
    { id: 'm6', t: '2027 예언', en: 'PREDICTION', ic: 'eye', tint: 'pink' },
    { id: 'm7', t: '나의 한 줄 평', en: 'ONE LINE', ic: 'edit', tint: 'pink' },
    { id: 'm8', t: '내 RECAP 재료', en: 'CONTENTS', ic: 'notes', tint: 'yellow' },
    { id: 'm9', t: '사이트 도구로 매거진 만들기', en: 'MAGAZINE', ic: 'book-open', tint: 'yellow' },
    { id: 'm10', t: '제출하기', en: 'UPLOAD', ic: 'upload', tint: 'yellow' }
  ];
  var LAST = FLOW.length - 1, CHAT = ['keywords', 'top3', 'issue', 'number', 'mypick'], SUBS = CHAT.length;

  /* ---------- 저장 ----------
     선택 카드는 카드마다 따로 저장한다: my-2026-recap-v2:card:words 처럼 카드 하나에 키 하나 */
  function blank() { return { name: '', field: '', custom: '', kind: {}, etc: {}, point: '', way: 'likes', max: 0, checks: {}, first: '', up: {}, chat: {}, pick: '', cite: false, card: '', siteCard: '', future: {}, line: '' }; }
  var S = load(), CARD = loadCards();
  function load() {
    var b = blank(), v;
    try { v = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    if (v && typeof v === 'object') for (var k in b) if (v[k] != null && typeof v[k] === typeof b[k]) b[k] = v[k];
    if (v && v.fav && !b.point) b.point = String(v.fav);   /* 예전 '내 최애' 칸에 적은 내용 이어받기 */
    return b;
  }
  function cardKey(id) { return KEY + ':card:' + id; }
  function loadCards() { var o = {}; D.EXTRAS.forEach(function (e) { try { o[e.id] = localStorage.getItem(cardKey(e.id)) || ''; } catch (x) { o[e.id] = ''; } }); return o; }
  function saveCard(id, text) { CARD[id] = text; try { localStorage.setItem(cardKey(id), text); } catch (e) {} }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function clearAll() { S = blank(); D.EXTRAS.forEach(function (e) { CARD[e.id] = ''; try { localStorage.removeItem(cardKey(e.id)); } catch (x) {} }); save(); }

  /* ---------- 값 ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function tr(s) { return String(s || '').trim(); }
  function fieldObj() { return D.FIELDS.filter(function (f) { return f.id === S.field; })[0] || null; }
  function fieldName() { var f = fieldObj(); return f ? f.name : (S.field === 'custom' && tr(S.custom)) || '내 분야'; }
  function hasField() { return !!fieldObj() || (S.field === 'custom' && !!tr(S.custom)); }
  function T(s) {
    var k = (chatOkRaw('keywords') ? P.items(S.chat.keywords) : []).map(function (x) { return x.t; }).filter(function (t) { return t.length <= 30; });
    return P.fill(s, { '분야': fieldName(), '관심 포인트': tr(S.point) || '내 관심 포인트', '키워드': k.length ? k.join(', ') : '자료의 핵심 내용' });
  }
  function chatOkRaw(key) { return !!tr(S.chat[key]); }
  function isPrompt(key) { var v = tr(S.chat[key]).replace(/\s+/g, ' '); return !!v && v === T(D.CHAT[key].prompt); }
  function chatOk(key) { return chatOkRaw(key) && !isPrompt(key); }
  function cardOk(id) { return !!tr(CARD[id]); }
  function cardsDone() { return D.EXTRAS.filter(function (e) { return cardOk(e.id); }); }
  function siteCard() { var c = cardsDone(); return c.filter(function (e) { return e.id === S.siteCard; })[0] || c[0] || null; }   /* 프롬프트에 넣을 카드 한 장. 기본은 첫 번째 */
  function chats() { return CHAT.filter(chatOk).length; }
  function extra(id) { return D.EXTRAS.filter(function (e) { return e.id === id; })[0]; }
  function cardsMade() { return D.EXTRAS.filter(function (e) { return e.id === S.first || cardOk(e.id) || S.up[e.id]; }); }   /* 패들렛에 올려야 할 카드 */
  function cardUp() { return D.EXTRAS.some(function (e) { return S.up[e.id]; }); }
  function siteUp() { return !!S.checks.site && !!S.up.site; }
  function futureOk() { return !!tr(S.future.a) && !!tr(S.future.b); }
  function numPick() { var n = P.numbers(S.chat.number); return n.indexOf(S.pick) >= 0 ? S.pick : n[0] || ''; }
  function checklist() {
    return [
      { t: '노트북 만들기', ok: !!S.checks.notebook, go: 2 },
      { t: '기본 소스 2개', ok: !!S.checks.sources, go: 2 },
      { t: '나만의 소스 1개 이상', ok: !!S.checks.mine, go: 2 },
      { t: '채팅 재료 5개 (' + chats() + '/5)', ok: chats() === 5, go: 4, sub: Math.max(0, CHAT.map(chatOk).indexOf(false)) },
      { t: '인용 번호로 출처 확인', ok: !!S.cite, go: 4, sub: 3 },
      { t: '선택 카드 1장 이상 만들고 패들렛에 올리기', ok: cardUp(), go: 5 },
      { t: '2027 예언', ok: futureOk(), go: 6 },
      { t: '나의 한 줄 평', ok: !!tr(S.line), go: 7 },
      { t: '사이트 도구 매거진 만들고 패들렛에 올리기', ok: siteUp(), go: 9 }
    ];
  }

  /* 매거진 재료. 재료 확인 화면과 사이트 프롬프트가 같은 값을 쓴다 */
  function list(key, mark) { return chatOk(key) ? P.items(S.chat[key]).map(function (x, i) { return mark(i) + P.cut(x.t, 50) + (x.d ? ': ' + P.cut(x.d, 90) : ''); }) : []; }
  function material() {
    var n = chatOk('number') ? numPick() : '', nt = chatOk('number') ? P.numberText(S.chat.number, n) : '';
    return {
      keywords: list('keywords', function (i) { return (i + 1) + ') '; }), top3: list('top3', function (i) { return (i + 1) + '위 '; }),
      issue: chatOk('issue') ? P.para(S.chat.issue, 320) : '', num: n, numText: P.cut(nt, 160),
      mypick: chatOk('mypick') ? P.para(S.chat.mypick, 240) : '', a: P.para(S.future.a, 240), b: tr(S.future.b).replace(/\s+/g, ' ')
    };
  }
  function siteText() {
    var m = material(), v = {
      '분야': hasField() ? fieldName() : '', '이름': tr(S.name), '관심 포인트': tr(S.point), '키워드': m.keywords.join(' '), 'TOP3': m.top3.join(' '), '빅이슈': m.issue,
      '숫자': m.num && m.numText !== m.num ? m.num + (m.numText ? ' (' + m.numText + ')' : '') : m.numText, '마이픽': m.mypick, '예언 근거': m.a, '내 예상': m.b, '빈칸': tr(S.line)
    }, out = [];
    var c = siteCard(), n = 0, no = {};
    function noField(s) { return v['분야'] ? s : s.replace(/ \{분야\}([를는])?/g, function (_, j) { return j === '를' ? '을' : j === '는' ? '은' : ''; }); }   /* 분야를 안 골랐으면 "2026년을 …" */
    if (c) { v['선택 카드 제목'] = T(noField(c.name)); v['선택 카드 결과'] = tr(CARD[c.id]); }
    for (var key in v) if (/^\(예시\)/.test(v[key])) v[key] = '';   /* 예시 문구는 빈칸으로 본다 */
    D.SITE_PROMPT.forEach(function (line) {
      if (/\{마이픽\}/.test(line) && !v['마이픽']) return;   /* 이야기가 없으면 관심 포인트 이름만 남기지 않고 줄째 빼기 */
      if (!/ \/ \{분야\}/.test(line)) line = noField(line);
      var x = P.compose(line, v); if (x === null) return;
      var it = x.match(/^(?:- | +)(\d+)장: /);   /* 스타일 조건의 장 줄: 짝이 되는 장이 빠졌으면 같이 빼기 */
      if (it && (!no[it[1]] || (/TOP 3/.test(x) && !v['TOP3']))) return;
      out.push(it ? x.replace(/\d+/, no[it[1]]) : x.replace(/^(\d+)장 /, function (_, k) { no[k] = ++n; return n + '장 '; }));   /* 빠진 장이 있으면 번호 당기기 */
    });
    /* "N개만:" 줄은 아래에 남은 장 줄 수에 맞추고, 하나도 없으면 빼기 */
    return out.map(function (x, i) {
      if (!/\d+개만:$/.test(x)) return x;
      for (var k = i + 1; /^ +\d+장: /.test(out[k] || ''); k++);
      return k - i - 1 ? x.replace(/\d+(?=개만:$)/, k - i - 1) : null;
    }).filter(function (x) { return x !== null; }).join('\n');
  }
  /* ---------- 도우미 ---------- */
  var toastT;
  function toast(m) { var t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, 2400); }
  function copy(text, btn) {
    function ok() {
      var s = $('span', btn); if (!btn.dataset.l) btn.dataset.l = s.textContent;
      s.textContent = '복사됨!'; btn.classList.add('ok'); clearTimeout(btn._t);
      btn._t = setTimeout(function () { s.textContent = btn.dataset.l; btn.classList.remove('ok'); }, 1800);
    }
    function old() {
      var ta = document.createElement('textarea'), d = false; ta.value = text; ta.style.cssText = 'position:fixed;top:0;opacity:0';
      document.body.appendChild(ta); ta.select(); try { d = document.execCommand('copy'); } catch (e) {} ta.remove(); btn.focus();
      if (d) ok(); else toast('복사가 막혀 있어요. 글자를 드래그해서 Ctrl+C로 복사해 주세요.');
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(ok, old); else old();
  }
  function copyBtn(text, label, cls) { return '<button type="button" class="btn ' + (cls || '') + '" data-copy="' + esc(text) + '">' + icon('copy', 20) + '<span>' + (label || '복사') + '</span></button>'; }
  function bubble(text, label) { return '<div class="ask"><div class="bubble">' + (label ? '<small>' + esc(label) + '</small>' : '') + '<p>' + esc(text) + '</p></div>' + copyBtn(text) + '</div>'; }
  function tick(key, on, text, attr) { return '<label class="tick' + (on ? ' on' : '') + '"><input type="checkbox" ' + (attr || 'data-check="' + key + '"') + (on ? ' checked' : '') + '><i>' + icon('check', 20, '#ffffff') + '</i><span>' + text + '</span></label>'; }
  function win(title, body, cls, right) {
    return '<section class="win ' + (cls || '') + '"><div class="wt"><span class="wd"><i></i><i></i><i></i></span><b>' + title + '</b><em>' + (right || '') + '</em></div><div class="wb">' + body + '</div></section>';
  }
  function head(i, lead) { return '<h1 tabindex="-1">' + esc(FLOW[i].t) + '</h1><p class="lead">' + lead + '</p>'; }
  function help(list) {
    return '<details class="help"><summary>' + icon('lightbulb', 22) + '막혔어요' + icon('chevron-down', 20) + '</summary><div>' + (list || D.HELP).map(function (h) {
      return '<section><h3>' + esc(h.q) + '</h3><ul>' + h.a.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('') + '</ul>' +
        (h.studio ? '<p>스튜디오에 있는 기능 10개</p><div class="studio">' + D.STUDIO.map(function (s) { return '<span>' + esc(s.name) + (s.isNew ? '<b>NEW</b>' : '') + '</span>'; }).join('') + '</div>' : '') +
        (h.go ? '<button type="button" class="btn sm alt" data-go="' + h.go + '"><span>내 RECAP 재료 열기</span></button>' : '') + '</section>';
    }).join('') + '</div></details>';
  }
  function bonus(list) { return '<aside class="bonus"><b>빨리 끝낸 사람</b><ul>' + list.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></aside>'; }
  function nbBtn(label, cls) { return '<a class="btn ' + (cls || '') + '" href="' + esc(D.NOTEBOOK_URL) + '" target="_blank" rel="noopener">' + icon('external-link', 20) + '<span>' + label + '</span></a>'; }
  function mission(i, body, after, helps) {
    var id = FLOW[i].id, mins = D.MINUTES[id];
    return win('MISSION ' + i + '&nbsp; ' + FLOW[i].en, body + help(helps), 'w-' + id, mins ? '약 ' + mins + '분' : '') + (after || '');
  }

  /* ---------- 화면 ---------- */
  var cur = 0, sub = 0;
  var V = {};
  V.start = function () {
    var back = S.max > 0 && tr(S.name);
    return '<div class="start"><div class="float f1">' + C.folder(BLUE, 120) + '</div><div class="float f2">' + C.folder('#d81b7a', 92) + '</div><div class="float f3">' + C.folder('#2fae4e', 84) + '</div><div class="float f4">' + C.folder(BLUE, 74) + '</div>' +
      '<h1 class="mega" tabindex="-1">MY 2026<br>RECAP</h1><p class="tag">나만의 2026 트렌드 매거진</p>' +
      win('START', back
        ? '<p class="hello"><b>' + esc(S.name) + '</b>님의 RECAP이 저장되어 있어요.</p><button type="button" class="btn big" data-act="resume"><span>이어서 하기</span>' + icon('chevron-right', 22) + '</button><button type="button" class="link" data-act="reset">다른 사람이에요. 처음부터 시작</button>'
        : '<form id="startForm"><label for="name">이름</label><input id="name" autocomplete="off" maxlength="12" placeholder="매거진 표지에 made by 이름으로 들어가요" value="' + esc(S.name) + '"><button class="btn big"><span>시작</span>' + icon('chevron-right', 22) + '</button></form>', 'w-start') + '</div>';
  };

  V.m1 = function () {
    var all = D.FIELDS.concat([{ id: 'custom', name: '직접 입력', icon: 'edit', color: '#6b6f80' }]);
    return mission(1, head(1, '한 해를 정리해 보고 싶은 분야를 하나 누르세요.') +
      '<div class="folders" role="radiogroup" aria-label="분야">' + all.map(function (f) {
        var on = S.field === f.id;
        return '<button type="button" class="fbtn" role="radio" aria-checked="' + on + '" data-field="' + f.id + '">' + C.folder(f.color, 104, f.icon) + '<span>' + esc(f.name) + '</span></button>';
      }).join('') + '</div>' +
      (S.field === 'custom' ? '<label class="fl" for="custom">내 분야 이름</label><input id="custom" data-in="custom" maxlength="14" autocomplete="off" placeholder="예: 캠핑, 패션, 편의점 신상" value="' + esc(S.custom) + '">' : ''));
  };

  function pointAsk() { return tr(S.point) ? bubble(T(D.SEARCH_POINT)) : '<p class="small">관심 포인트를 적으면 검색어가 여기에 나와요.</p>'; }
  function way() { return D.POINT_WAYS.filter(function (w) { return w.id === S.way; })[0] || D.POINT_WAYS[0]; }
  function pointHtml() {
    var f = fieldObj(), w = way(), ex = w.id === 'curious' ? (f ? f.curious : D.CUSTOM_CURIOUS) : (f ? f.likes : D.CUSTOM_LIKES);
    return '<div class="ways" role="tablist" aria-label="고르는 방법">' + D.POINT_WAYS.map(function (x) { return '<button type="button" role="tab" aria-selected="' + (x === w) + '" data-way="' + x.id + '">' + esc(x.name) + '</button>'; }).join('') + '</div>' +
      '<div class="way" role="tabpanel"><p>' + esc(P.fill(w.text, { '예시': ex })) + '</p>' + (w.prompt ? bubble(T(w.prompt)) : '') + '</div>' +
      '<label class="fl" for="point">내 관심 포인트</label><input id="point" data-in="point" maxlength="30" autocomplete="off" placeholder="' + esc(w.ph) + '" value="' + esc(S.point) + '"><div id="pointAsk">' + pointAsk() + '</div>';
  }
  /* 기본 소스: 세부 종류를 고르면 공통 기사 + 그 종류의 기사. 고른 종류는 분야마다 따로 기억한다 */
  function kindId(f) { return S.kind[f.id] || f.kinds[0].name; }   /* 안 고르면 첫 종류의 기사를 바로 보여 준다 */
  function kindOf(f) { var k = kindId(f); return k === 'etc' ? { etc: true } : f.kinds.filter(function (x) { return x.name === k; })[0] || f.kinds[0]; }
  function etcAsk() { var v = tr(S.etc[S.field]); return v ? bubble(P.fill(D.SEARCH_KIND, { '종류': v })) : '<p class="small">종류를 적으면 검색어가 여기에 나와요.</p>'; }
  function basicHtml() {
    var f = fieldObj();
    if (!f) return '<h2>기본 소스: "소스 찾기"에 검색어 넣고 2개 추가하기</h2>' + bubble(T(D.SEARCH_BASIC));
    var k = kindOf(f), out = '<h2>기본 소스: 세부 종류를 고르고 기사 2개 넣기</h2><div class="chips kinds" role="radiogroup" aria-label="세부 종류">' +
      f.kinds.map(function (x) { return [x.name, x.name]; }).concat([['etc', D.KIND_ETC]]).map(function (x) { return '<button type="button" class="chip" role="radio" aria-checked="' + (kindId(f) === x[0]) + '" data-kind="' + esc(x[0]) + '">' + esc(x[1]) + '</button>'; }).join('') + '</div>';
    if (k.etc) return out + '<label class="fl" for="etc">찾고 싶은 종류</label><input id="etc" data-etc maxlength="20" autocomplete="off" placeholder="' + esc(f.name) + '에서 찾고 싶은 종류" value="' + esc(S.etc[f.id] || '') + '"><p class="guide">검색어를 복사해 "소스 찾기"에 넣고 기사 2개를 추가하세요.</p><div id="etcAsk">' + etcAsk() + '</div>';
    var slots = [{ tag: '공통', a: f.common, q: T(D.SEARCH_BASIC) }, { tag: k.name, a: k, q: P.fill(D.SEARCH_KIND, { '종류': k.name }) }];
    var full = slots.filter(function (x) { return x.a && x.a.url; }), none = slots.filter(function (x) { return !x.a || !x.a.url; });
    if (full.length) out += '<p class="guide">기사 주소를 복사해 "웹사이트"에 붙여 넣으세요.</p><div class="arts">' + full.map(function (x) {
      return '<div class="art"><div><a href="' + esc(x.a.url) + '" target="_blank" rel="noopener">' + esc(x.a.title) + '</a><small><b>' + esc(x.tag) + '</b> ' + esc(x.a.from || '') + '</small></div>' + copyBtn(x.a.url, '주소 복사', 'sm alt') + '</div>';
    }).join('') + '</div>' + (full.length > 1 ? copyBtn(full.map(function (x) { return x.a.url; }).join('\n'), '주소 ' + full.length + '개 한 번에 복사') : '');
    if (none.length) out += '<p class="guide">' + (full.length ? '나머지 1개는 이 검색어를 "소스 찾기"에 넣고 추가하세요.' : '검색어를 하나씩 "소스 찾기"에 넣고 기사를 1개씩 추가하세요.') + '</p>' + none.map(function (x) { return bubble(x.q); }).join('') +
      (TEACHER ? '<p class="t-note">TODO: ' + esc(f.name) + '의 ' + none.map(function (x) { return esc(x.tag); }).join(', ') + ' 기사가 비어 있어요. data.js에 넣으면 검색어 대신 기사가 나와요.</p>' : '');
    return out;
  }
  V.m2 = function () {
    return mission(2, head(2, '기본 소스 2개에 내 관심 포인트 소스를 1~2개 더하면 끝이에요.') +
      '<ol class="todo"><li><div><h2>노트북 열고 "새로 만들기" 누르기</h2>' + nbBtn('Gemini Notebook 열기') + '</div></li>' +
      '<li><div id="basicBox">' + basicHtml() + '</div></li>' +
      '<li><div><h2>나만의 소스: 내 관심 포인트 기사 더 넣기</h2><p class="guide">' + esc(D.POINT_GUIDE) + '</p><div id="pointBox">' + pointHtml() + '</div></div></li></ol>' +
      '<div class="ticks t3">' + tick('notebook', S.checks.notebook, '노트북을 만들었어요') + tick('sources', S.checks.sources, '기본 소스 2개를 넣었어요') + tick('mine', S.checks.mine, '나만의 소스를 넣었어요') + '</div>');
  };

  /* 카드 6장 고르기. MISSION 3과 5가 함께 쓴다 */
  function cardGrid(attr, chosen) {
    return '<div class="cards9">' + D.EXTRAS.map(function (x) {
      return '<button type="button" class="pick' + (cardOk(x.id) ? ' done' : '') + '" aria-pressed="' + (x.id === chosen) + '" data-' + attr + '="' + x.id + '"><i>' + icon(cardOk(x.id) ? 'check' : x.icon, 28, '#ffffff') + '</i><b>' + esc(T(x.name)) + '</b><small>' + esc(x.tool) + (x.isNew ? ' <u>NEW</u>' : '') + '</small>' + (x.long ? '<span class="long">⏳ 오래 걸림</span>' : '') + '<em>' + cardState(x.id) + '</em></button>';
    }).join('') + '</div>';
  }
  function cardState(id) { return cardOk(id) ? '완료' : id === S.first ? '먼저 눌러 둔 카드' : ''; }
  function cardHow(e) { return '<p class="where">' + icon('bullseye', 22) + '<span>' + esc(e.where) + '</span></p>' + (e.prompt ? bubble(T(e.prompt)) : '') + (e.note ? '<p class="slow">' + icon('lightbulb', 22) + '<span>' + esc(e.note) + '</span></p>' : ''); }

  /* 📌 지금 패들렛에 올리기 */
  function padletBtn(cls) {
    return D.PADLET_URL ? '<a class="btn ' + (cls || '') + '" href="' + esc(D.PADLET_URL) + '" target="_blank" rel="noopener">' + icon('external-link', 20) + '<span>패들렛 열기</span></a>'
      : '<p class="nopad">' + (TEACHER ? 'data.js의 PADLET_URL에 주소를 넣으면 여기에 패들렛 열기 버튼이 생겨요.' : '선생님이 알려 주는 패들렛에 올리세요.') + '</p>';
  }
  function upBox(id, how) {
    return '<section class="pin' + (S.up[id] ? ' ok' : '') + '" id="pin"><h2>📌 지금 패들렛에 올리기</h2><p>' + esc(how) + '</p><div>' + padletBtn() + tick('', S.up[id], '올렸어요', 'data-up="' + id + '"') + '</div></section>';
  }

  V.m3 = function () {
    var e = extra(S.first);
    return mission(3, head(3, esc(D.FIRST_GUIDE)) + cardGrid('first', S.first) +
      (e ? '<div class="detail" id="detail">' + cardHow(e) + '<p class="slow">' + icon('clock', 22) + '<span>생성을 눌렀으면 기다리지 말고 다음 미션으로 가세요. 결과는 MISSION 5에서 확인해요.</span></p></div>' : ''));
  };
  function previewHtml(key) {
    var raw = tr(S.chat[key]);
    if (!raw) return '';
    if (isPrompt(key)) return '<p class="warn">지금 붙여 넣은 건 질문이에요. 노트북이 답한 글을 복사해 오세요.</p>';
    if (key === 'number') {
      var ns = P.numbers(raw), p = numPick();
      return ns.length ? '<h3>매거진에 크게 넣을 숫자' + (ns.length > 1 ? '를 고르세요' : '') + '</h3><div class="chips" role="radiogroup" aria-label="숫자">' + ns.map(function (n) { return '<button type="button" class="chip" role="radio" aria-checked="' + (n === p) + '" data-num="' + esc(n) + '">' + esc(n) + '</button>'; }).join('') + '</div>'
        : '<p class="warn">숫자가 안 보여요. 답에 숫자가 있는 부분까지 복사했는지 확인하세요.</p>';
    }
    if (key === 'issue' || key === 'mypick') return '<h3>매거진에 이렇게 들어가요</h3><p>' + esc(material()[key]) + '</p>';
    var it = P.items(raw);
    return '<h3>매거진에 이렇게 들어가요</h3><ol class="got">' + it.map(function (x) { return P.cut(x.t, 50); }).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' +
      (it.length < 3 ? '<p class="warn">' + it.length + '개만 찾았어요. 한 줄에 하나씩 적으면 3개가 다 들어가요.</p>' : '');
  }
  V.m4 = function () {
    var key = CHAT[sub], q = D.CHAT[key];
    return mission(4, head(4, '질문을 복사해 노트북 채팅에 보내고, 답을 복사해 오세요. 5번 하면 끝!') +
      '<div class="tabs" role="tablist">' + CHAT.map(function (k, i) { return '<button type="button" role="tab" aria-selected="' + (i === sub) + '" data-sub="' + i + '">' + (chatOk(k) ? icon('check', 18) : '<b>' + (i + 1) + '</b>') + esc(D.CHAT[k].tab) + '</button>'; }).join('') + '</div>' +
      '<div role="tabpanel"><h2 class="step"><b>질문</b> 노트북 채팅에 붙여 넣기</h2>' + bubble(T(q.prompt)) +
      (key === 'mypick' && !tr(S.point) ? '<p class="warn">아직 내 관심 포인트가 비어 있어요. <button type="button" class="link in" data-go="2">MISSION 2에서 적기</button></p>' : '') +
      '<h2 class="step"><label for="ans"><b>답</b> 노트북의 답을 여기에 붙여 넣기</label><button type="button" class="btn sm alt" data-act="paste">' + icon('clipboard', 18) + '<span>붙여넣기</span></button></h2>' +
      '<textarea id="ans" data-chat="' + key + '" rows="5" placeholder="답을 통째로 붙여 넣어도 알아서 정리돼요.">' + esc(S.chat[key] || '') + '</textarea>' +
      '<div id="preview" class="preview" aria-live="polite">' + previewHtml(key) + '</div>' +
      (key === 'number' ? '<div class="ticks">' + tick('', S.cite, '인용 번호를 눌러 원문에서 확인했어요 <small>체크하면 재료 확인 화면에 출처 확인 도장이 찍혀요</small>', 'data-cite') + '</div>' : '') + '</div>');
  };

  V.m5 = function () {
    var e = extra(S.card);
    return mission(5, head(5, (S.first ? '먼저 눌러 둔 카드가 다 됐는지 보고, ' : '마음에 드는 카드를 누르고 ') + '결과를 한 줄만 적으세요. 여러 장도 좋아요.') + cardGrid('card', S.card) +
      (e ? '<div class="detail" id="detail">' + cardHow(e) + (e.slow ? '<p class="slow">' + icon('clock', 22) + '<span>' + esc(e.slow) + '</span></p>' : '') +
        '<label class="fl" for="card-' + e.id + '">' + esc(e.label) + '</label><input id="card-' + e.id + '" name="card-' + e.id + '" data-cardin="' + e.id + '" maxlength="90" autocomplete="off" placeholder="' + esc(e.ph) + '" value="' + esc(CARD[e.id]) + '">' + upBox(e.id, e.capture || D.CAPTURE) + '</div>' : ''),
      bonus(D.BONUS.m5));
  };
  V.m6 = function () {
    var F = D.FUTURE;
    return mission(6, head(6, '전망 기사를 하나 더 넣고, 내년을 직접 예언해 보세요.') +
      '<ol class="todo"><li><div><h2>채팅에서 검색어 만들기</h2>' + bubble(T(F.prompt1)) + '</div></li>' +
      '<li><div><h2>나온 검색어 하나를 "소스 찾기"에 붙여 넣고, 기사 1개 추가하기</h2><p class="guide">검색어가 마음에 안 들면 이걸 쓰세요.</p>' + bubble(T(D.SEARCH_FUTURE)) + '</div></li>' +
      '<li><div><h2>채팅에서 전망 찾기</h2>' + bubble(T(F.prompt2)) +
      '<details class="nofind"><summary>전망 기사를 못 찾았어요' + icon('chevron-down', 20) + '</summary><p>아래 문장으로 근거를 찾고, 예상은 직접 쓰세요.</p>' + bubble(T(F.promptAlt)) + '</details></div></li>' +
      '<li><div><h2>예언 완성하기</h2><label class="fl" for="fa">근거 (인용)</label><textarea id="fa" data-future="a" rows="3" placeholder="노트북이 찾아 준 전망을 붙여 넣으세요">' + esc(S.future.a) + '</textarea>' +
      '<label class="fl" for="fb">내 예상</label><textarea id="fb" data-future="b" rows="2" maxlength="160" placeholder="' + esc(T('2027년 {분야}는 이렇게 될 것 같다')) + '">' + esc(S.future.b) + '</textarea></div></li></ol>');
  };

  V.m7 = function () {
    var ideas = (chatOk('keywords') ? P.items(S.chat.keywords) : []).map(function (x) { return x.t; }).filter(function (t) { return t.length <= 14; });
    ideas = ideas.concat(D.ONE_LINE_IDEAS).filter(function (x, i, a) { return a.indexOf(x) === i; }).slice(0, 9);
    return mission(7, head(7, '빈칸에 들어갈 말을 쓰거나, 아래에서 골라 누르세요.') +
      '<div class="line"><span>' + esc(T(D.ONE_LINE_BEFORE)) + '</span><span class="nb"><input id="line" data-in="line" maxlength="16" autocomplete="off" aria-label="빈칸" placeholder="○○" value="' + esc(S.line) + '"><span>' + esc(D.ONE_LINE_AFTER) + '</span></span></div>' +
      '<div class="chips">' + ideas.map(function (x) { return '<button type="button" class="chip" data-line="' + esc(x) + '" aria-pressed="' + (x === S.line) + '">' + esc(x) + '</button>'; }).join('') + '</div>');
  };

  V.m8 = function () {
    var m = material(), none = '<p class="none">비어 있음</p>';
    function txt(s) { return s ? '<p>' + esc(s) + '</p>' : ''; }
    function lines(a) { return a.length ? '<ul>' + a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : ''; }
    function row(en, body, go, s, cls) {
      return '<section class="mat ' + (body ? '' : 'empty ') + (cls || '') + '"><header><h2' + (/[가-힣]/.test(en) ? ' class="ko"' : '') + '>' + en + '</h2><button type="button" data-go="' + go + '"' + (s != null ? ' data-gosub="' + s + '"' : '') + ' aria-label="' + en + ' 고치기">고치기</button></header>' + (body || none) + '</section>';
    }
    var done = cardsDone(), sc = siteCard();
    function card(e) { return '<b>' + esc(T(e.name)) + '</b> ' + esc(tr(CARD[e.id])); }
    var cards = done.length > 1 ? '<p class="ask1">매거진에 넣을 카드 하나를 고르세요.</p><div class="one" role="radiogroup" aria-label="매거진에 넣을 카드">' + done.map(function (e) {
      return '<button type="button" role="radio" aria-checked="' + (e === sc) + '" data-sitecard="' + e.id + '"><i></i><span>' + card(e) + '</span></button>';
    }).join('') + '</div>' : done.length ? '<p>' + card(done[0]) + '</p>' : '';
    return mission(8, head(8, '매거진에 들어갈 순서예요. 고칠 곳이 있으면 고치기를 누르세요.') + '<div class="mats">' +
      row('COVER', hasField() ? '<p><b>MY 2026 RECAP</b> ' + esc(fieldName()) + (tr(S.name) ? ' / made by ' + esc(tr(S.name)) : '') + '</p>' : '', 1) +
      row('2026 KEYWORDS', lines(m.keywords), 4, 0) + row('TOP 3 TRENDS', lines(m.top3), 4, 1) + row('BIG ISSUE', txt(m.issue), 4, 2) +
      row('BY NUMBERS', m.numText ? (m.num ? '<strong>' + esc(m.num) + '</strong>' : '') + txt(m.numText) + (S.cite ? '<span class="stamp"><b>출처 확인</b><i>SOURCE OK</i></span>' : '') : '', 4, 3, 'num') +
      row('MY PICK', m.mypick || tr(S.point) ? '<p>' + (tr(S.point) ? '<b>' + esc(S.point) + '</b> ' : '') + esc(m.mypick) + '</p>' + (m.mypick ? '' : '<p class="none">이야기가 비어 있음</p>') : '', 4, 4) +
      row('선택 카드', cards, 5) +
      row('2027 PREDICTION', m.a || m.b ? (m.a ? '<p><b>근거</b> ' + esc(m.a) + '</p>' : '<p class="none">근거가 비어 있음</p>') + (m.b ? '<p><b>내 예상</b> ' + esc(m.b) + '</p>' : '<p class="none">내 예상이 비어 있음</p>') : '', 6) +
      row('나의 한 줄 평', tr(S.line) ? '<p>' + esc(T(D.ONE_LINE_BEFORE)) + ' <b>' + esc(tr(S.line)) + '</b>' + esc(D.ONE_LINE_AFTER) + '</p>' : '', 7) + '</div>');
  };

  V.m9 = function () {
    var miss = [['채팅 재료 ' + (5 - chats()) + '개', chats() === 5], ['선택 카드', cardsDone().length], ['2027 예언', futureOk()], ['나의 한 줄 평', tr(S.line)]].filter(function (x) { return !x[1]; }), text = siteText();
    return mission(9, head(9, '아래 프롬프트만 붙여 넣으면 노트북이 내 매거진 사이트를 만들어 줘요.') +
      '<ol class="todo"><li><div><h2>프롬프트 복사하기</h2><pre class="site" tabindex="0">' + esc(text) + '</pre>' + copyBtn(text, '프롬프트 복사', 'big') +
      (miss.length ? '<p class="small">비어 있어서 빠진 곳이 있어요: ' + miss.map(function (x) { return x[0]; }).join(', ') + '. 이대로 만들어도 돼요.</p>' : '') + '</div></li>' +
      '<li><div><h2>노트북에서 순서대로 누르기</h2><div class="flow"><span>스튜디오</span><span>사이트 도구</span><span>언어 "한국어"</span><span>소스 전체 선택</span><span>설명 칸에 붙여 넣기</span><span>지금 생성</span></div></div></li></ol>' +
      '<p class="slow">' + icon('clock', 22) + '<span>사이트가 만들어지는 동안 다음 미션(제출)을 미리 봐 두세요.</span></p>' +
      '<div class="ticks">' + tick('site', S.checks.site, '사이트 도구로 매거진을 만들었어요') + '</div>' + upBox('site', D.CAPTURE_SITE), bonus(D.BONUS.m9), D.HELP_SITE);
  };

  function upRow(id, name, tool, go) {
    var ok = !!S.up[id];
    return '<li class="' + (ok ? 'ok' : '') + '"><button type="button" data-go="' + go + '" data-pin="' + id + '"><i>' + (ok ? icon('check', 18, '#ffffff') : '!') + '</i><span><b>' + esc(name) + '</b><small>' + esc(tool) + '</small></span><em>' + (ok ? '올렸어요' : '아직 안 올림') + '</em></button></li>';
  }
  V.m10 = function () {
    var cl = checklist(), n = cl.filter(function (x) { return x.ok; }).length;
    return mission(10, head(10, n === cl.length ? '체크리스트를 모두 채웠어요. 패들렛에 올리면 끝!' : '빨간 항목이나 빈 칸을 누르면 그 미션으로 바로 가요. 채우지 않아도 제출할 수 있어요.') +
      '<div class="sub2"><div><h2>패들렛에 올릴 결과물</h2><ul class="ups">' + (cardsMade().length ? cardsMade().map(function (e) { return upRow(e.id, T(e.name), e.tool, 5); }).join('') : upRow('', '선택 카드', '아직 고른 카드가 없어요', 5)) + upRow('site', 'MY 2026 RECAP 매거진', '사이트 도구', 9) + '</ul>' + padletBtn('big') + '</div>' +
      '<div><h2>체크리스트 ' + n + '/' + cl.length + '</h2><ul class="check">' + cl.map(function (x) {
        return '<li class="' + (x.ok ? 'ok' : '') + '"><button type="button" data-go="' + x.go + '"' + (x.sub != null ? ' data-gosub="' + x.sub + '"' : '') + '><i>' + (x.ok ? icon('check', 18, '#ffffff') : '') + '</i><span>' + esc(x.t) + '</span>' + (x.ok ? '' : '<em>빈 칸</em>') + '</button></li>';
      }).join('') + '</ul></div></div>', '', D.HELP_SITE.slice(0, 2).concat(D.HELP));
  };
  /* ---------- 공통 틀 ---------- */
  function menubar() {
    var pct = Math.round((TEACHER ? cur : S.max) / LAST * 100), seg = '';
    for (var i = 1; i <= LAST; i++) seg += '<i class="' + (i <= (TEACHER ? cur : S.max) ? 'on' : '') + '"></i>';
    $('#menubar').innerHTML = '<button type="button" class="brand" data-go="0">MY 2026 RECAP</button>' +
      (TEACHER ? '<span class="teach">선생님 보기 <button type="button" data-act="demo">예시로 채우기</button><button type="button" data-act="wipe">비우기</button></span>' : '') +
      (cur > 1 && hasField() ? '<span class="fp">' + esc(fieldName()) + '</span>' : '') +
      '<div class="load" role="progressbar" aria-label="진행" aria-valuenow="' + pct + '" aria-valuemin="0" aria-valuemax="100"><span>' + (pct === 100 ? 'COMPLETE' : 'LOADING...') + '</span><div>' + seg + '</div><b>' + pct + '%</b></div>';
  }
  function files() {
    if (!cur) { $('#filesL').innerHTML = $('#filesR').innerHTML = ''; return; }
    var col = fieldObj() ? fieldObj().color : BLUE;
    function f(label, ok, go, s) { return '<button type="button" class="file' + (ok ? ' ok' : '') + '" data-go="' + go + '"' + (s != null ? ' data-gosub="' + s + '"' : '') + (go <= S.max || TEACHER ? '' : ' disabled') + ' aria-label="' + label + (ok ? ' 완료' : ' 비어 있음') + '">' + (ok ? C.folder(col, 64) : '<i class="ghost"></i>') + '<span>' + label + '</span></button>'; }
    $('#filesL').innerHTML = f('내 분야', hasField(), 1) + f('기본 소스', S.checks.sources, 2) + f('나만의 소스', S.checks.mine, 2) + f('첫 카드', S.first, 3) + f('채팅 재료', chats() === 5, 4);
    $('#filesR').innerHTML = f('출처 확인', S.cite, 4, 3) + f('선택 카드', cardUp(), 5) + f('2027 예언', futureOk(), 6) + f('한 줄 평', tr(S.line), 7) + f('매거진', siteUp(), 9);
  }
  function nextLabel() {
    if (cur === 4 && sub < SUBS - 1) return '다음: ' + D.CHAT[CHAT[sub + 1]].tab;
    return cur === 9 ? '제출하러 가기' : '다음 미션';
  }  function dock() {
    var d = $('#dock'); d.hidden = !cur; if (!cur) return;
    d.innerHTML = '<button type="button" class="btn alt" data-act="prev">' + icon('chevron-left', 22) + '<span>이전</span></button>' +
      '<div class="apps">' + FLOW.slice(1).map(function (f, i) {
        var n = i + 1, open = TEACHER || n <= S.max;
        return '<button type="button" data-go="' + n + '" class="app ' + f.tint + (n === cur ? ' cur' : '') + '"' + (open ? '' : ' disabled') + ' title="' + esc(f.t) + '" aria-label="' + '미션 ' + n + ' ' + esc(f.t) + '"' + (n === cur ? ' aria-current="step"' : '') + '>' + icon(f.ic, 24) + '</button>';
      }).join('') + '</div>' +
      (cur < LAST ? '<button type="button" class="btn" data-act="next"><span>' + esc(nextLabel()) + '</span>' + icon('chevron-right', 22) + '</button>' : '<button type="button" class="btn" data-go="8"><span>내 재료 보기</span></button>');
  }
  function chrome() { menubar(); files(); dock(); }
  function render(focus) {
    document.body.dataset.tint = cur ? FLOW[cur].tint : 'sky';
    document.body.dataset.screen = FLOW[cur].id;
    $('#main').innerHTML = V[FLOW[cur].id]();
    $('#main').classList.toggle('enter', !!focus);
    chrome();
    if (focus) { window.scrollTo(0, 0); var h = $('#main h1') || $('#main'); h.focus({ preventScroll: true }); }
  }
  function go(i, s) {
    i = Math.max(0, Math.min(LAST, i));
    cur = i; sub = s || 0;
    if (i > S.max) { S.max = i; }
    save();
    var h = '#' + FLOW[i].id; if (location.hash !== h) history.pushState(null, '', location.pathname + location.search + h);
    render(true);
  }

  /* ---------- 선생님 보기 예시 ---------- */
  function demo() {
    var m = S.max; clearAll(); S.max = m;
    S.name = '김하늘'; S.field = 'kpop'; S.kind = { kpop: '걸그룹' }; S.point = '중소 기획사의 위기'; S.checks = { notebook: true, sources: true, mine: true }; S.first = 'comic'; S.up = { comic: true }; S.cite = true;
    S.chat = {
      keywords: '자료를 바탕으로 한 키워드 3개입니다.\n\n1. **역대 최다 판매**: 상반기 음반 판매량이 4953만 장으로 가장 많았습니다. [1]\n2. **판매의 이면**: 중소 기획사는 여전히 어렵다고 말합니다. [2]\n3. **숫자와 체감**: 기록은 좋아졌지만 현장의 느낌은 달랐습니다. [1, 2]',
      top3: '1위: 음반 판매 신기록 - 상반기에만 4953만 장이 팔렸습니다. [2]\n2위: 중소 기획사의 위기 - 판매량만으로는 제작비를 감당하기 어렵습니다. [2]\n3위: 황금기 논쟁 - 같은 숫자를 두고 해석이 갈렸습니다. [1]',
      issue: '가장 큰 사건은 상반기 음반 판매 신기록입니다. [1]\n2023년 상반기 4617만 장을 넘어섰습니다. [2]\n하지만 중소 기획사는 체감하지 못한다고 말해, 숫자를 어떻게 읽을지가 중요해졌습니다. [2]',
      number: '가장 인상적인 숫자는 **4953만 장**입니다. 2026년 상반기 K팝 음반 판매량으로, 2023년 상반기 4617만 장보다 많습니다. [2]',
      mypick: '중소 기획사 제작자들은 음반 판매 신기록을 체감하지 못한다고 말합니다. [2]'
    };
    S.future = { a: '음반 판매량만으로는 제작비를 감당하기 어렵다는 말이 나옵니다. [2]', b: '판매량보다 공연이 더 중요해질 것 같다' };
    S.card = 'comic'; saveCard('comic', '신기록 소식에 다 같이 기뻐하다가 통장을 보는 기획사 사장님'); saveCard('words', '초동 = 앨범이 나오고 일주일 동안 팔린 양');
    S.line = '신기록과 질문';
  }
  /* ---------- 이벤트 ---------- */
  var ACT = {
    prev: function () { if (cur === 4 && sub > 0) { sub--; render(true); } else go(cur - 1, cur === 5 ? SUBS - 1 : 0); },
    next: function () {
      if (cur === 1 && !hasField()) { toast(S.field === 'custom' ? '내 분야 이름을 적으면 질문에 자동으로 들어가요.' : '분야를 하나 누르면 질문에 자동으로 들어가요.'); if (!ACT.next.warned) { ACT.next.warned = true; return; } }
      if (cur === 4 && sub < SUBS - 1) { sub++; render(true); } else go(cur + 1);
    },
    resume: function () { go(Math.max(1, S.max)); },
    reset: function () { if (confirm('저장된 내용을 모두 지우고 새로 시작할까요? 되돌릴 수 없어요.')) { clearAll(); render(true); } },
    paste: function () {
      var ta = $('#ans');
      function fail() { ta.focus(); toast('입력칸을 누르고 Ctrl+V로 붙여 넣으세요.'); }
      if (!navigator.clipboard || !navigator.clipboard.readText) return fail();
      navigator.clipboard.readText().then(function (t) { if (!tr(t)) return fail(); ta.value = t; ta.dispatchEvent(new Event('input', { bubbles: true })); }, fail);
    },
    demo: function () { demo(); save(); render(); toast('예시 내용을 채웠어요. 학생 기록과는 따로 저장돼요.'); },
    wipe: function () { clearAll(); go(0); }
  };
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('button,[data-copy]'); if (!b || b.disabled) return;
    var d = b.dataset;
    if (d.copy != null) return copy(d.copy, b);
    if (d.act) return ACT[d.act](b);
    if (d.go != null) {
      if (d.pin && d.pin !== 'site') S.card = d.pin;
      go(+d.go, d.gosub ? +d.gosub : 0);
      if (d.pin && $('#pin')) $('#pin').scrollIntoView({ block: 'center' });
      return;
    }
    if (d.kind) { S.kind[S.field] = d.kind; save(); $('#basicBox').innerHTML = basicHtml(); (d.kind === 'etc' ? $('#etc') : $('#basicBox [aria-checked=true]')).focus(); return; }
    if (d.way) { S.way = d.way; save(); $('#pointBox').innerHTML = pointHtml(); $('[data-way="' + d.way + '"]').focus(); return; }
    if (d.first) { S.first = S.card = d.first; save(); render(); $('[data-first="' + d.first + '"]').focus({ preventScroll: true }); $('#detail').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
    if (d.field) { S.field = d.field; save(); render(); var t = d.field === 'custom' ? $('#custom') : $('[data-field="' + d.field + '"]'); t.focus(); return; }
    if (d.sub != null) { sub = +d.sub; render(); $('[data-sub="' + sub + '"]').focus(); return; }
    if (d.num != null) { S.pick = d.num; save(); $$('[data-num]').forEach(function (x) { x.setAttribute('aria-checked', x === b); }); return; }
    if (d.card) {
      S.card = d.card; save(); render();
      $('[data-card="' + d.card + '"]').focus({ preventScroll: true }); $('#detail').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return;
    }
    if (d.line) { S.line = d.line; save(); $('#line').value = d.line; $$('[data-line]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); chrome(); return; }
    if (d.sitecard) { S.siteCard = d.sitecard; save(); $$('[data-sitecard]').forEach(function (x) { x.setAttribute('aria-checked', x === b); }); return; }
  });
  document.addEventListener('input', function (ev) {
    var t = ev.target, d = t.dataset;
    if (d.in) { S[d.in] = t.value; if (d.in === 'line') $$('[data-line]').forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.line === t.value); }); if (d.in === 'point') $('#pointAsk').innerHTML = pointAsk(); }
    else if ('etc' in d) { S.etc[S.field] = t.value; $('#etcAsk').innerHTML = etcAsk(); }
    else if (d.chat) { S.chat[d.chat] = t.value; $('#preview').innerHTML = previewHtml(d.chat); }
    else if (d.future) S.future[d.future] = t.value;
    else if (d.cardin) {   /* 입력칸에 적힌 카드 id로만 저장한다 */
      saveCard(d.cardin, t.value);
      var pk = $('[data-card="' + d.cardin + '"]'), ex = extra(d.cardin), ok = cardOk(d.cardin);
      pk.classList.toggle('done', ok); $('i', pk).innerHTML = icon(ok ? 'check' : ex.icon, 28, '#ffffff'); $('em', pk).textContent = cardState(d.cardin);
    }    else return;
    save(); menubar(); files();
  });
  document.addEventListener('change', function (ev) {
    var t = ev.target, d = t.dataset;
    if (t.type !== 'checkbox') return;
    if (d.check) S.checks[d.check] = t.checked;
    else if (d.up) {
      S.up[d.up] = t.checked; $('#pin').classList.toggle('ok', t.checked);
      if (d.up === 'site' && t.checked) { S.checks.site = true; var mk = $('[data-check=site]'); mk.checked = true; mk.closest('.tick').classList.add('on'); }
    }
    else if ('cite' in d) S.cite = t.checked;
    t.closest('.tick').classList.toggle('on', t.checked);
    save(); files();
  });
  document.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var v = tr($('#name').value); if (!v) { toast('이름을 적으면 매거진 표지에 들어가요.'); $('#name').focus(); return; }
    S.name = v; go(1);
  });
  function route() {
    var i = FLOW.map(function (f) { return '#' + f.id; }).indexOf(location.hash);
    if (i < 0) i = 0;
    if (!TEACHER) i = Math.min(i, S.max);
    cur = i; sub = 0;
    render();
  }
  window.addEventListener('popstate', route);
  route();
})();
