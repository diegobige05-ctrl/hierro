/* Ilustraciones propias (SVG) del material, los lugares, los objetivos y el heraldo que guía la bienvenida.
   Clases: qs trazo claro · qt trazo fino · qh asa gruesa · qp acolchado (color) · qr aro de color · qr2 aro azul
           qa relleno de color · qb relleno oscuro de color · qd relleno oscuro · qm metal · ql brillo */
(function (root) {
  var I = {
    barra: '<path class="qs" d="M3 32h58"/><rect class="qa" x="10" y="16" width="6" height="32" rx="2"/><rect class="qb" x="17" y="21" width="4" height="22" rx="1.5"/><rect class="qa" x="48" y="16" width="6" height="32" rx="2"/><rect class="qb" x="43" y="21" width="4" height="22" rx="1.5"/><path class="qt" d="M24 29v6M40 29v6"/>',
    barra_z: '<path class="qs" d="M3 32h15l4-5 5 10 5-7 5 7 5-10 4 5h15"/><rect class="qa" x="7" y="20" width="6" height="24" rx="2"/><rect class="qa" x="51" y="20" width="6" height="24" rx="2"/>',
    trap: '<path class="qs" d="M16 18h32l9 14-9 14H16L7 32z"/><path class="qs" d="M1 32h6M57 32h6"/><rect class="qb" x="0" y="23" width="5" height="18" rx="1.5"/><rect class="qb" x="59" y="23" width="5" height="18" rx="1.5"/><rect class="qa" x="21" y="25" width="5" height="14" rx="2.5"/><rect class="qa" x="38" y="25" width="5" height="14" rx="2.5"/>',
    mancuernas: '<path class="qs" d="M21 32h22"/><rect class="qa" x="8" y="20" width="9" height="24" rx="3"/><rect class="qb" x="16" y="24" width="5" height="16" rx="2"/><rect class="qa" x="47" y="20" width="9" height="24" rx="3"/><rect class="qb" x="43" y="24" width="5" height="16" rx="2"/>',
    kettlebell: '<path class="qh" d="M22 31c-3-17 23-17 20 0"/><circle class="qa" cx="32" cy="38" r="15"/><rect class="qa" x="21" y="47" width="22" height="6" rx="2"/><circle class="ql" cx="26" cy="33" r="4"/>',
    banco: '<path class="qp" d="M9 26h46"/><path class="qs" d="M16 30v22M48 30v22M11 52h10M43 52h10M16 41h32"/>',
    banco_inc: '<path class="qp" d="M13 13l16 21"/><path class="qp" d="M33 37h19"/><path class="qs" d="M29 39l-4 13M46 40v12M18 52h34M28 32l7 5"/>',
    rack: '<path class="qs" d="M14 6v48M50 6v48M14 8h36M9 54h10M45 54h10"/><path class="qt" d="M14 41h36" stroke-dasharray="3 3"/><path class="qs" d="M4 24h56"/><rect class="qa" x="4" y="16" width="5" height="16" rx="1.5"/><rect class="qa" x="55" y="16" width="5" height="16" rx="1.5"/><rect class="qm" x="12" y="25" width="5" height="5" rx="1"/><rect class="qm" x="47" y="25" width="5" height="5" rx="1"/>',
    landmine: '<path class="qs" d="M5 55h18"/><circle class="qm" cx="12" cy="50" r="4"/><path class="qs" d="M12 50L54 19"/><path class="qp" style="stroke-width:9" d="M43.7 19.4L50.3 28.2"/>',
    predicador: '<path class="qs" d="M18 54V36M10 54h38M40 54V40M18 46h22"/><path class="qp" d="M11 36h13"/><path class="qp" d="M28 21l14 13"/><path class="qs" d="M42 41h17"/><rect class="qb" x="56" y="35" width="4" height="12" rx="1.5"/>',
    lastre: '<path class="qh" d="M9 13c6 13 40 13 46 0"/><path class="qt" d="M22 22l8 15M42 22l-8 15" stroke-dasharray="2 3"/><circle class="qa" cx="32" cy="45" r="11"/><circle class="qd" cx="32" cy="45" r="3"/>',
    dominadas: '<path class="qs" d="M10 58V12h44v46"/><path class="qp" d="M3 21h58"/><path class="qt" d="M16 21v-9M48 21v-9"/>',
    paralelas: '<path class="qs" d="M15 56V31M49 56V31M8 56h14M42 56h14M15 44l-5 0M49 44h5"/><path class="qp" d="M7 26l14 6M43 32l14-6"/>',
    anillas: '<path class="qs" d="M6 5h52"/><path class="qt" d="M22 5v21M42 5v21"/><circle class="qr" cx="22" cy="34" r="8"/><circle class="qr" cx="42" cy="34" r="8"/>',
    bandas: '<ellipse class="qr" cx="30" cy="28" rx="23" ry="9" transform="rotate(-16 30 28)"/><ellipse class="qr2" cx="34" cy="39" rx="21" ry="8" transform="rotate(12 34 39)"/>',
    rueda: '<path class="qs" d="M8 34h48"/><circle class="qd" cx="32" cy="34" r="15"/><circle class="qr" style="stroke-width:5" cx="32" cy="34" r="14"/><circle class="qm" cx="32" cy="34" r="4"/><path class="qp" d="M5 34h9M50 34h9"/>',
    hiper: '<path class="qs" d="M8 56h48M15 56l22-31M37 25l13 31"/><path class="qp" d="M28 22l13-8"/><circle class="qa" cx="18" cy="47" r="3.5"/><circle class="qa" cx="24" cy="49" r="3.5"/>',
    cajon: '<path class="qd" d="M10 26h34v30H10z"/><path class="qd2" d="M44 26l10-10v30l-10 10z"/><path class="qa" d="M10 26l10-10h34l-10 10z"/><path class="qs" d="M10 26h34v30H10zM44 26l10-10v30l-10 10M10 26l10-10h34"/>',
    comba: '<path class="qs" d="M14 23C5 66 59 66 50 23"/><rect class="qa" x="11" y="7" width="6" height="17" rx="3"/><rect class="qa" x="47" y="7" width="6" height="17" rx="3"/>',
    polea: '<path class="qs" d="M14 6v50M7 56h22M14 8h17"/><circle class="qm" cx="31" cy="11" r="4"/><path class="qt" d="M31 15l15 24"/><path class="qr" d="M41 41h11"/><rect class="qd" x="18" y="29" width="9" height="23" rx="1.5"/><path class="qt" d="M18 34h9M18 39h9M18 44h9"/><rect class="qa" x="18" y="44" width="9" height="8" rx="1"/>',
    smith: '<path class="qs" d="M12 6v48M52 6v48M7 54h10M47 54h10M12 8h40"/><path class="qs" d="M4 28h56"/><rect class="qa" x="4" y="20" width="5" height="16" rx="1.5"/><rect class="qa" x="55" y="20" width="5" height="16" rx="1.5"/><rect class="qm" x="10" y="24" width="5" height="8" rx="1.5"/><rect class="qm" x="49" y="24" width="5" height="8" rx="1.5"/>',
    prensa: '<path class="qs" d="M4 56h56M20 54l30-38M12 50v6M24 50v6"/><path class="qp" d="M6 35l8 14h10"/><path class="qp" d="M32.5 24.6L43.5 33.4"/><circle class="qa" cx="46" cy="20" r="6"/>',
    hack: '<path class="qs" d="M8 56h46M16 56l18-46M28 56l14-36"/><path class="qp" d="M22 44l8-20"/><path class="qp" d="M9 52h20"/><circle class="qa" cx="40" cy="14" r="6"/>',
    pendulo: '<path class="qs" d="M48 56V12M36 56h24"/><circle class="qm" cx="44" cy="12" r="4"/><path class="qs" d="M44 12L22 38"/><path class="qp" d="M19 31l10-12"/><circle class="qa" cx="53" cy="12" r="6"/><path class="qp" d="M8 54h18"/>',
    belt: '<path class="qp" d="M8 50h36"/><path class="qs" d="M44 50h12M52 50V20M52 22l-20 8"/><path class="qt" d="M32 30v8"/><ellipse class="qr" cx="32" cy="42" rx="10" ry="4"/><circle class="qa" cx="52" cy="16" r="6"/>',
    extension: '<path class="qp" d="M10 13l4 23h17"/><path class="qs" d="M20 36v20M10 56h44M31 36l9 10M40 46v10"/><circle class="qa" cx="42" cy="46" r="4.5"/><rect class="qd" x="46" y="16" width="10" height="24" rx="1.5"/><path class="qt" d="M46 22h10M46 28h10M46 34h10"/>',
    curl_femoral: '<path class="qp" d="M5 31h36"/><path class="qs" d="M11 35v21M35 35v21M7 56h42M41 31l9-9"/><circle class="qa" cx="51" cy="20" r="4.5"/><rect class="qd" x="48" y="33" width="9" height="20" rx="1.5"/><path class="qt" d="M48 39h9M48 45h9"/>',
    maq_pecho: '<path class="qp" d="M16 11v24"/><path class="qp" d="M16 41h16"/><path class="qs" d="M22 41v15M11 56h44M50 8v48M50 14H40M26 25h16"/><path class="qr" d="M42 19v12"/>',
    pec_deck: '<path class="qp" d="M32 11v25"/><path class="qp" d="M22 42h20"/><path class="qs" d="M32 42v14M20 56h24M13 13c5-7 33-7 38 0"/><path class="qp" d="M12 17v18M52 17v18"/>',
    maq_remo: '<path class="qp" d="M34 14v22"/><path class="qp" d="M13 44h15"/><path class="qs" d="M20 44v12M8 56h48M34 36v20M38 25h12"/><path class="qr" d="M51 19v12"/>',
    maq_hombro: '<path class="qp" d="M18 14v24"/><path class="qp" d="M18 43h16"/><path class="qs" d="M24 43v13M11 56h41M46 6v50M46 10H32M32 10v8"/><path class="qr" d="M26 19h12"/>',
    maq_brazo: '<path class="qp" d="M13 46h15"/><path class="qp" d="M25 23l14 11"/><path class="qs" d="M20 46v10M9 56h40M42 35v21M42 35l7-13"/><circle class="qm" cx="42" cy="35" r="3"/><path class="qr" d="M45 20h11"/>',
    maq_gemelo: '<path class="qs" d="M14 6v50M50 6v50M8 56h48M14 10h36"/><path class="qp" d="M20 20h24"/><path class="qp" d="M22 50h20"/><path class="qt" d="M26 20v-6M38 20v-6"/>',
    maq_gluteo: '<path class="qp" d="M7 30h17"/><path class="qs" d="M14 30v26M5 56h52M30 38l17-15M47 23v33"/><path class="qp" d="M26 37h15"/><circle class="qa" cx="49" cy="18" r="6"/>',
    abductor: '<path class="qp" d="M32 10v24"/><path class="qp" d="M20 40h24"/><path class="qs" d="M32 40v16M18 56h28M20 40l-7-5M44 40l7-5"/><path class="qp" d="M11 34l-2 15M53 34l2 15"/>',
    asistida: '<path class="qs" d="M12 6v50M52 6v50M6 56h52M12 10h40M32 40v12"/><path class="qp" d="M5 12h11M48 12h11"/><path class="qp" d="M22 40h20"/><path class="qp" d="M12 28h9M43 28h9"/><rect class="qd" x="27" y="46" width="10" height="8" rx="1"/>',
    maq_abs: '<path class="qp" d="M16 12v24"/><path class="qp" d="M16 41h16"/><path class="qs" d="M22 41v15M10 56h40M16 14c9-5 19-3 25 5M44 8v48"/><path class="qr" d="M38 18l5 7"/>',
    cinta: '<path class="qd" d="M5 44h43l6 8H8z"/><path class="qs" d="M5 44h43l6 8H8zM48 44l5-29M45 25h11"/><rect class="qa" x="9" y="44" width="38" height="3" rx="1"/><rect class="qa" x="45" y="9" width="15" height="7" rx="2"/>',
    bici: '<circle class="qd" cx="44" cy="42" r="10"/><circle class="qs" cx="44" cy="42" r="10"/><path class="qs" d="M12 56h40M21 56l9-28M44 52l-8-28M36 24v-8"/><path class="qp" d="M21 26h13"/><path class="qp" d="M34 15h11"/><circle class="qa" cx="31" cy="42" r="3.5"/>',
    eliptica: '<circle class="qd" cx="14" cy="42" r="8"/><circle class="qs" cx="14" cy="42" r="8"/><path class="qs" d="M5 56h54M50 56V18M20 46l24-6M45 10l-5 34"/><path class="qp" d="M22 46h10"/><path class="qp" d="M44 8l5 5"/><rect class="qa" x="47" y="14" width="10" height="6" rx="2"/>',
    remoergo: '<path class="qs" d="M5 48h44M10 48v8M45 48v8M4 56h48"/><circle class="qd" cx="52" cy="40" r="9"/><circle class="qs" cx="52" cy="40" r="9"/><path class="qp" d="M15 44h12"/><path class="qp" d="M38 35l4 9"/><path class="qt" d="M37 30l13 6"/><path class="qr" d="M29 30h8"/>',
    escaladora: '<path class="qd" d="M8 56V46h12V36h12V26h12V16h12v40z"/><path class="qr" d="M8 46h12M20 36h12M32 26h12M44 16h12"/><path class="qs" d="M8 56V46h12V36h12V26h12V16h12v40"/>',
    airbike: '<circle class="qd" cx="44" cy="36" r="14"/><circle class="qs" cx="44" cy="36" r="14"/><path class="qt" d="M44 22v28M30 36h28M34 26l20 20M54 26L34 46"/><path class="qs" d="M10 56h44M18 56l7-24M27 44L20 8"/><path class="qp" d="M14 31h13"/><path class="qp" d="M15 8h10"/>',
    trineo: '<rect class="qd" x="8" y="45" width="40" height="7" rx="1.5"/><path class="qs" d="M4 52h45c6 0 10-3 10-8M14 46l8-30M30 46l4-28"/><path class="qp" d="M19 15h7M31 17h7"/><circle class="qa" cx="41" cy="40" r="6"/>',
    cuerdas: '<rect class="qm" x="54" y="18" width="6" height="38" rx="2"/><path class="qr" d="M5 25c6-9 12 9 18 0s12 9 18 0 8 6 13 3"/><path class="qr2" d="M5 41c6-9 12 9 18 0s12 9 18 0 8 6 13 3"/>',
    balon: '<circle class="qa" cx="32" cy="34" r="19"/><path class="qse" d="M13 34h38M32 15c-8 8-8 30 0 38M32 15c8 8 8 30 0 38"/><circle class="ql" cx="24" cy="26" r="4"/>'
  };
  var P = { // lugares (120 × 84)
    gym: '<path class="qs" d="M8 78h104M16 78V34l44-22 44 22v44"/><path class="qd" d="M24 78V40h72v38z"/><path class="qs" d="M24 78V40h72v38"/><path class="qt" d="M60 40v38"/><path class="qs" d="M38 60h44"/><rect class="qa" x="32" y="50" width="6" height="20" rx="2"/><rect class="qa" x="82" y="50" width="6" height="20" rx="2"/><rect class="qb" x="39" y="54" width="4" height="12" rx="1.5"/><rect class="qb" x="77" y="54" width="4" height="12" rx="1.5"/><rect class="qa" x="46" y="18" width="28" height="9" rx="3"/>',
    garaje: '<path class="qs" d="M8 78h104M14 78V30l46-20 46 20v48"/><path class="qd" d="M26 78V40h68v38z"/><path class="qt" d="M26 46h68M26 52h68"/><path class="qs" d="M26 78V40h68v38"/><path class="qs" d="M34 64h52"/><rect class="qa" x="30" y="56" width="5" height="16" rx="1.5"/><rect class="qa" x="85" y="56" width="5" height="16" rx="1.5"/><path class="qs" d="M44 78V58M76 78V58"/>',
    casa: '<path class="qs" d="M8 78h104M20 78V38L60 10l40 28v40"/><path class="qd" d="M28 78V44h64v34z"/><rect class="qa" x="70" y="52" width="14" height="12" rx="2"/><path class="qs" d="M38 72h24"/><rect class="qa" x="32" y="64" width="7" height="14" rx="2.5"/><rect class="qa" x="61" y="64" width="7" height="14" rx="2.5"/><path class="qs" d="M20 78V38L60 10l40 28v40"/>',
    corporal: '<path class="qs" d="M6 78h108M30 14h60"/><path class="qp" d="M28 14h64"/><circle class="qa" cx="60" cy="30" r="7"/><path class="qh" d="M48 16l6 14M72 16l-6 14M60 37v20M60 57l-8 18M60 57l8 18"/>'
  };
  var GO = { // objetivos (64)
    fuerza: '<path class="qs" d="M3 36c18-8 40-8 58 0"/><rect class="qa" x="8" y="20" width="6" height="28" rx="2" transform="rotate(-12 11 34)"/><rect class="qa" x="50" y="20" width="6" height="28" rx="2" transform="rotate(12 53 34)"/><path class="qr2" d="M24 14l4 6M32 10v8M40 14l-4 6"/>',
    hipertrofia: '<path class="qa" d="M7 53V38c5-10 19-14 25-5l4-11c0-9 15-11 15-1v22c0 9-7 14-15 14H11z"/><path class="qse" d="M16 42c4-4 11-4 15 1M37 24c3 1 7 1 10-1"/><circle class="ql" cx="20" cy="36" r="3"/>',
    general: '<path class="qa" d="M32 54C18 44 9 35 9 25c0-7 5-12 12-12 5 0 9 3 11 7 2-4 6-7 11-7 7 0 12 5 12 12 0 10-9 19-23 29z"/><path class="qw" d="M13 31h10l4-8 6 15 4-7h14"/>'
  };
  var SX = {
    h: '<circle class="qr2" cx="26" cy="38" r="14"/><path class="qr2" d="M36 28l14-14M38 14h12v12"/>',
    m: '<circle class="qr" cx="32" cy="24" r="14"/><path class="qr" d="M32 38v18M24 48h16"/>'
  };
  // El heraldo: casco de caballero con penacho (personaje propio)
  var HERALD = '<svg class="her" viewBox="0 -2 66 66" aria-hidden="true"><defs><linearGradient id="hgS" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f6f9"/><stop offset=".55" stop-color="#9aa3b0"/><stop offset="1" stop-color="#4c535e"/></linearGradient></defs>'
    + '<path d="M33 12C36 3 52 0 62 9c-9-2-16 0-21 7z" fill="#ff4d3d"/><path d="M38 9c5-4 13-5 19-2" stroke="#ffb3a8" stroke-width="1.8" fill="none" stroke-linecap="round"/>'
    + '<path d="M32 8c-11 0-19 8-19 20v18c0 7 5 11 11 13h16c6-2 11-6 11-13V28C51 16 43 8 32 8z" fill="url(#hgS)" stroke="#20242c" stroke-width="1.5"/>'
    + '<path d="M32 9v49" stroke="rgba(255,255,255,.35)" stroke-width="2"/><rect x="17" y="29" width="30" height="6" rx="3" fill="#0b0c0f"/>'
    + '<circle cx="25" cy="32" r="2" fill="#ff8a7a"/><circle cx="39" cy="32" r="2" fill="#ff8a7a"/>'
    + '<path d="M22 43h2M22 47h2M40 43h2M40 47h2" stroke="#2b3038" stroke-width="2" stroke-linecap="round"/></svg>';
  function svg(inner, cls, vb) { return '<svg class="eqa' + (cls ? ' ' + cls : '') + '" viewBox="' + (vb || '0 0 64 64') + '" aria-hidden="true">' + inner + '</svg>'; }
  root.EQART = {
    item: function (id, cls) { return svg(I[id] || '<circle class="qs" cx="32" cy="32" r="14"/>', cls); },
    place: function (id, cls) { return svg(P[id] || P.gym, cls, '0 0 120 84'); },
    goal: function (id, cls) { return svg(GO[id] || '', cls); },
    sex: function (id, cls) { return svg(SX[id] || '', cls); },
    herald: HERALD, has: function (id) { return !!I[id]; }
  };
})(window);
