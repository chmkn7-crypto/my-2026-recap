/* 붙여 넣은 AI 답을 카드에 넣기 좋게 정리하는 함수 모음 */
(function (root) {
  'use strict';

  /* ---------- 조사 맞추기: K-POP를 → K-POP을 ---------- */
  function hasFinal(word) {
    var s = String(word).replace(/[^가-힣A-Za-z0-9]+$/, ''), c = s.charAt(s.length - 1);
    if (/[가-힣]/.test(c)) return (c.charCodeAt(0) - 0xac00) % 28 > 0;
    if (/[0-9]/.test(c)) return '013678'.indexOf(c) >= 0;
    if (/pop$/i.test(s)) return true;
    return /[lmnr]/i.test(c);
  }
  var JOSA = { '은': ['은', '는'], '는': ['은', '는'], '을': ['을', '를'], '를': ['을', '를'], '이': ['이', '가'], '가': ['이', '가'], '과': ['과', '와'], '와': ['과', '와'] };
  function fill(tpl, vars) {
    return String(tpl).replace(/\{([^}]+)\}([은는을를이가과와](?=\s|$))?/g, function (all, key, j) {
      var v = vars[key];
      if (v == null) return all;
      return v + (j ? JOSA[j][hasFinal(v) ? 0 : 1] : '');
    });
  }

  /* ---------- 인용 번호·마크다운 지우기 ---------- */
  function clean(line) {
    return String(line)
      .replace(/​|﻿/g, '')
      .replace(/^(\s*(?:[-*•·]\s*)?(?:\*\*|#+\s*)?)(?:🥇|🥈|🥉)\s*(?=\S*\d)/u, '$1')   /* 🥇 1위 */
      .replace(/(\d)️?⃣/g, '$1.')                                   /* 1️⃣ */
      .replace(/\s*\[\d{1,3}(?:\s*[,\-–~]\s*\d{1,3})*\]/g, '')                /* [1, 2] */
      .replace(/([.!?])\s?\d{1,2}(?:\s*,\s*\d{1,2})*\s*$/, '$1')              /* …했습니다.1, 2 */
      .replace(/([가-힣])\s\d{1,2}(?:\s*,\s*\d{1,2})*\s*\.\s*$/, '$1.')       /* …했습니다 1. */
      .replace(/\*\*|__|`/g, '')
      .replace(/^\s*#{1,6}\s*/, '')
      .replace(/\s+/g, ' ').trim();
  }
  function unquote(s) { return s.replace(/^["'“”‘’「『<\[]+|["'“”‘’」』>\]]+$/g, '').trim(); }

  var NUM = /^(?:[-*•·]\s*)?(?:(?:제\s*)?\d{1,2}\s*위(?:\s*[.):：\-–—]|(?=\s|$))|(?:키워드|트렌드|TOP)\s*\d{1,2}\s*(?:[.):：\-–—]|$)|\d{1,2}\s*[.)]|[①②③④⑤]|🥇|🥈|🥉)\s*/i;
  var BUL = /^[-*•·]\s+/;

  function split(text) {
    var s = text.replace(/^(?:이유|설명|뜻)\s*[:：]\s*/, ''), m;
    m = s.match(/^(.{1,34}?)\s*[:：]\s+(.+)$/) || s.match(/^(.{1,34}?)\s*[:：](?!\d)(.+)$/) || s.match(/^(.{1,34}?)\s+[-–—]\s+(.+)$/);
    if (m) return { t: unquote(m[1]), d: m[2].trim() };
    return { t: unquote(s), d: '' };
  }

  /* 답 → [{t: 제목, d: 설명}] 최대 3개 */
  function items(raw) {
    var lines = String(raw || '').replace(/\r/g, '').split('\n').map(function (l) {
      return { blank: !l.trim(), indent: (l.match(/^\s*/)[0] || '').replace(/\t/g, '    ').length, c: clean(l) };
    });
    var isNum = function (l) { return !l.blank && NUM.test(l.c); };
    var isBul = function (l) { return !l.blank && BUL.test(l.c); };
    var nums = lines.filter(isNum), buls = lines.filter(isBul), start = null;
    if (nums.length >= 2) {
      var ni = Math.min.apply(null, nums.map(function (l) { return l.indent; }));
      start = function (l) { return isNum(l) && l.indent <= ni + 1; };
    } else if (buls.length >= 2) {
      var bi = Math.min.apply(null, buls.map(function (l) { return l.indent; }));
      start = function (l) { return isBul(l) && l.indent === bi; };
    }
    var out = [], cur = null, gap = false, ended = false;
    if (start) {
      lines.forEach(function (l) {
        if (l.blank) { gap = true; return; }
        if (start(l)) { cur = [l.c.replace(BUL, '').replace(NUM, '').trim()]; out.push(cur); }
        else if (cur && !ended) {
          /* 3번째 항목 뒤에 빈 줄을 두고 나오는 마무리 인사는 버린다 */
          if (gap && out.length >= 3 && !isBul(l) && (cur.filter(Boolean).length > 1 || split(cur[0]).d)) ended = true;
          else cur.push(l.c.replace(BUL, ''));
        }
        gap = false;
      });
      out = out.map(function (parts) {
        parts = parts.filter(Boolean);
        if (!parts.length) return null;
        var head = split(parts[0].replace(/[:：]\s*$/, '')), rest = parts.slice(1).map(function (p) { return p.replace(/^(?:이유|설명|뜻|한 줄 설명)\s*[:：]\s*/, ''); }).join(' ');
        return { t: head.t, d: (head.d + ' ' + rest).trim() };
      }).filter(Boolean);
    } else {
      var plain = lines.filter(function (l) { return !l.blank; }).map(function (l) { return l.c.replace(BUL, '').replace(NUM, ''); });
      if (plain.length > 1 && (/[:：]$/.test(plain[0]) || /다음과 같|정리해 드|알려 드/.test(plain[0]))) plain.shift();
      if (plain.length === 1 && plain[0].length <= 60 && /[,，\/]/.test(plain[0])) plain = plain[0].split(/\s*[,，\/]\s*/).filter(Boolean);
      out = plain.filter(Boolean).map(split);
    }
    return out.slice(0, 3);
  }

  /* 답 → 카드에 크게 넣을 숫자 후보 */
  var UNIT = '(?:\\s?(?:조|억|만|천)(?:\\s?\\d[\\d,.]*\\s?(?:억|만|천)?)*)?\\s?(?:여\\s?)?(?:%p|%|퍼센트|명|장|회|뷰|원|달러|배|건|편|개|권|대|곳|관|점|시간|분|위|톤|종|표|석|골|승|팀|경기)?';
  function numbers(raw) {
    var text = String(raw || '').split('\n').map(clean).join('\n'), re = new RegExp('\\d[\\d,]*(?:\\.\\d+)?' + UNIT, 'g'), m, found = [], seen = {};
    while ((m = re.exec(text))) {
      var v = m[0].trim().replace(/,$/, ''), after = text.slice(m.index + m[0].length, m.index + m[0].length + 2), before = text.slice(Math.max(0, m.index - 1), m.index);
      if (/[A-Za-z\-]/.test(before)) continue;
      var bare = /^\d[\d,]*(?:\.\d+)?$/.test(v);
      if (bare && /^\s?(?:년|월|일|세|차|번|호|반기|분기|[.)])/.test(after)) continue;
      if (bare && v.replace(/[^\d]/g, '').length < 3) continue;
      if (/^(?:19|20)\d\d$/.test(v)) continue;
      if (seen[v]) continue;
      seen[v] = 1;
      var score = (/[조억만]/.test(v) ? 4 : 0) + (/%|퍼센트|배$/.test(v) ? 3 : 0) + (bare ? 0 : 2) + Math.min(3, v.replace(/[^\d]/g, '').length / 2) - (/위$/.test(v) ? 3 : 0);
      found.push({ v: v, s: score, i: found.length });
    }
    return found.sort(function (a, b) { return b.s - a.s || a.i - b.i; }).slice(0, 4).map(function (x) { return x.v; });
  }

  /* 숫자 답에서 설명 문장 (고른 숫자가 들어 있는 문장 우선) */
  function numberText(raw, pick) {
    var t = String(raw || '').split('\n').map(clean).map(function (l) { return l.replace(BUL, '').replace(/^\d{1,2}[.)]\s+/, ''); }).filter(Boolean);
    if (t.length > 1 && /[:：]$/.test(t[0])) t.shift();
    var sents = t.join(' ').match(/[^.!?]+(?:\.\d+[^.!?]*)*[.!?]*/g) || [];
    sents = sents.map(function (s) { return s.trim(); }).filter(Boolean);
    var i = 0;
    if (pick) for (var k = 0; k < sents.length; k++) if (sents[k].indexOf(pick) >= 0 && sents[k].length > pick.length + 8) { i = k; break; }
    var out = sents[i] || '';
    if (sents[i + 1] && (out + sents[i + 1]).length <= 110) out += ' ' + sents[i + 1];
    return out;
  }

  /* 문장 단위로 max 글자 안에서 자르기 */
  function cut(s, max) {
    if (s.length <= max) return s;
    var h = s.slice(0, max), m = h.match(/^.*[.!?](?=\s|$)/);
    return m && m[0].length > max * .4 ? m[0] : h.replace(/\s+\S*$/, '') + '…';
  }
  /* 여러 줄 답 → 한 문단 (머리말, 번호, 인용 번호 정리) */
  function para(raw, max) {
    var t = String(raw || '').split('\n').map(clean).map(function (l) { return l.replace(BUL, '').replace(/^\d{1,2}[.)]\s+/, ''); }).filter(Boolean);
    if (t.length > 1 && (/[:：]$/.test(t[0]) || /다음과 같|정리해 드|알려 드|설명해 드/.test(t[0]))) t.shift();
    return cut(t.join(' '), max || 300);
  }
  /* 설명문 한 줄: 빈 {값}이 든 조각을 빼고, 남는 값이 없으면 null */
  function compose(line, vars) {
    if (!/\{[^}]+\}/.test(line)) return line;
    var m = line.match(/^([^:]{1,40}: )(.*)$/), head = m ? m[1] : '', body = m ? m[2] : line;
    var parts = body.split(/( \/ | — )/), out = '', used = false;
    function bad(s) { return (s.match(/\{[^}]+\}/g) || []).some(function (k) { return !String(vars[k.slice(1, -1)] || '').trim(); }); }
    if (bad(head)) return null;
    for (var i = 0; i < parts.length; i += 2) {
      if (bad(parts[i])) continue;
      if (/\{/.test(parts[i])) used = true;
      out += (out ? parts[i - 1] : '') + parts[i];
    }
    return used ? fill(head + out, vars) : null;
  }

  var api = { fill: fill, cut: cut, para: para, compose: compose, hasFinal: hasFinal, clean: clean, items: items, numbers: numbers, numberText: numberText };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PARSE = api;
})(this);
