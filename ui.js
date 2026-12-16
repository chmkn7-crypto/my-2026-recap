/* 아이콘과 폴더 그림 */
(function () {
  'use strict';
  var uid = 0;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function icon(name, size, color) {
    return '<svg class="ic" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" aria-hidden="true"><path fill="' + (color || 'currentColor') + '" d="' + (window.ICONS[name] || '') + '"/></svg>';
  }
  function mix(hex, to, k) {
    function p(h, i) { return parseInt(h.substr(1 + i * 2, 2), 16); }
    return '#' + [0, 1, 2].map(function (i) { return ('0' + Math.round(p(hex, i) + (p(to, i) - p(hex, i)) * k).toString(16)).slice(-2); }).join('');
  }
  /* 광택 폴더 */
  function folder(color, w, ic) {
    var a = 'f' + (++uid), b = a + 'b', h = Math.round(w * 0.78);
    return '<svg class="folder" width="' + w + '" height="' + h + '" viewBox="0 0 100 78" aria-hidden="true"><defs>' +
      '<linearGradient id="' + a + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + mix(color, '#ffffff', 0.62) + '"/><stop offset="1" stop-color="' + color + '"/></linearGradient>' +
      '<linearGradient id="' + b + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + mix(color, '#000000', 0.12) + '"/><stop offset="1" stop-color="' + mix(color, '#000000', 0.3) + '"/></linearGradient></defs>' +
      '<path d="M4 12a8 8 0 0 1 8-8h22a8 8 0 0 1 6 3l5 6h43a8 8 0 0 1 8 8v40H4z" fill="url(#' + b + ')"/>' +
      '<path d="M2 30a8 8 0 0 1 8-8h80a8 8 0 0 1 8 8l-3 38a8 8 0 0 1-8 7H13a8 8 0 0 1-8-7z" fill="url(#' + a + ')"/>' +
      '<path d="M10 24.5h80" stroke="#ffffff" stroke-opacity=".75" stroke-width="1.6" stroke-linecap="round"/>' +
      (ic ? '<g transform="translate(35 33) scale(1.25)"><path fill="#ffffff" d="' + window.ICONS[ic] + '"/></g>' : '') + '</svg>';
  }

  window.UI = { icon: icon, folder: folder, esc: esc };
})();
