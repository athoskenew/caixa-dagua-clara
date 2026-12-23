(function () {
  'use strict';
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  window.CaixaVisual = {
    render: function (el, data) {
      if (!el) return;
      if (!data) {
        el.innerHTML = '<svg viewBox="0 0 420 132" role="img" aria-label="Esquema do reservatório de água">' +
          '<rect x="16" y="16" width="388" height="100" rx="10" fill="#F0F9FF" stroke="#7DD3FC" stroke-dasharray="5 4"/>' +
          '<text x="210" y="70" text-anchor="middle" font-size="13" fill="#0369A1" font-family="Inter,sans-serif">Preencha os dados para visualizar o reservatório e o peso na laje</text>' +
          '</svg>';
        return;
      }
      var pct = Math.max(15, Math.min(100, data.pct || 80));
      var tankH = 74;
      var waterH = (tankH * pct) / 100;
      var waterY = 38 + (tankH - waterH);
      el.innerHTML = '<svg viewBox="0 0 420 142" role="img" aria-label="' + esc(data.titulo) + '">' +
        '<text x="22" y="20" font-size="12.5" font-weight="600" fill="#0F172A" font-family="Inter,sans-serif">' + esc(data.titulo) + '</text>' +
        '<rect x="30" y="32" width="126" height="8" rx="4" fill="#0369A1"/>' +
        '<rect x="36" y="38" width="114" height="' + tankH + '" rx="8" fill="#E0F2FE" stroke="#0284C7" stroke-width="2"/>' +
        '<rect x="38" y="' + waterY.toFixed(1) + '" width="110" height="' + Math.max(4, waterH - 2).toFixed(1) + '" rx="6" fill="#0284C7" opacity="0.78"/>' +
        '<text x="93" y="80" text-anchor="middle" font-size="13" font-weight="700" fill="#FFFFFF" font-family="Space Grotesk,Inter,sans-serif">' + esc(data.badge) + '</text>' +
        '<rect x="172" y="34" width="228" height="78" rx="10" fill="#FFFFFF" stroke="#E2E8F0"/>' +
        '<text x="186" y="56" font-size="11" fill="#64748B" font-family="Inter,sans-serif">PESO APROX. CHEIA NA LAJE</text>' +
        '<text x="186" y="78" font-size="16" font-weight="700" fill="#0284C7" font-family="Space Grotesk,Inter,sans-serif">' + esc(data.peso) + '</text>' +
        '<text x="186" y="98" font-size="11.5" fill="#334155" font-family="Inter,sans-serif">' + esc(data.sub) + '</text>' +
        '<text x="22" y="131" font-size="11" fill="#64748B" font-family="Inter,sans-serif">' + esc(data.rodape || '') + '</text>' +
        '</svg>';
    }
  };
})();
