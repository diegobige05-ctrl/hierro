/* Logo de Hierro: una «H» hecha con una barra olímpica (dos discos y la barra que los atraviesa),
   sobre una placa con degradado violeta → azul. */
(function (root) {
  'use strict';
  var n = 0;
  function glyph(c) {
    return '<rect x="3.5" y="22" width="41" height="4" rx="2" fill="' + c + '"/>'
      + '<rect x="14" y="10" width="7.2" height="28" rx="3" fill="' + c + '"/>'
      + '<rect x="26.8" y="10" width="7.2" height="28" rx="3" fill="' + c + '"/>'
      + '<rect x="8.6" y="15.5" width="4" height="17" rx="2" fill="' + c + '" opacity=".78"/>'
      + '<rect x="35.4" y="15.5" width="4" height="17" rx="2" fill="' + c + '" opacity=".78"/>';
  }
  // placa con degradado (cabecera, iconos)
  function mark(size, opts) {
    opts = opts || {}; var id = 'hb' + (++n);
    return '<svg viewBox="0 0 48 48" width="' + (size || 32) + '" height="' + (size || 32) + '" aria-hidden="true" class="hmark">'
      + '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b5cf6"/><stop offset=".55" stop-color="#6366f1"/><stop offset="1" stop-color="#3b82f6"/></linearGradient>'
      + '<linearGradient id="' + id + 's" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>'
      + '<rect width="48" height="48" rx="' + (opts.square ? 0 : 14) + '" fill="url(#' + id + ')"/>'
      + '<rect width="48" height="48" rx="' + (opts.square ? 0 : 14) + '" fill="url(#' + id + 's)"/>'
      + glyph('#fff') + '</svg>';
  }
  // solo el símbolo, en un color
  function glyphSvg(size, color) {
    return '<svg viewBox="0 0 48 48" width="' + size + '" height="' + size + '" aria-hidden="true">' + glyph(color || 'currentColor') + '</svg>';
  }
  root.BRAND = { mark: mark, glyph: glyphSvg };
})(typeof window !== 'undefined' ? window : globalThis);
