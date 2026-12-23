(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var elModo = $('modo');
  var pCasa = $('panel-casa');
  var pTanque = $('panel-tanque');
  var rowLarg = $('row-larg');
  var resMain = $('res-main');
  var resSub = $('res-sub');
  var resGrid = $('res-grid');
  var fig = $('fig');
  var btnCopy = $('btn-copy');
  var lastCopy = '';

  var TAMANHOS = [310, 500, 750, 1000, 1500, 2000, 2500, 3000, 5000, 7500, 10000, 15000, 20000];
  var PER_CAPITA = { casa: 150, ap: 200, pop: 120, com: 50 };

  function num(el) {
    if (!el) return NaN;
    var s = String(el.value || '').trim();
    if (!s) return NaN;
    if (s.indexOf(',') !== -1) {
      s = s.replace(/\./g, '').replace(',', '.');
    } else if (/^\d{1,3}(\.\d{3})+$/.test(s)) {
      s = s.replace(/\./g, '');
    }
    var n = parseFloat(s);
    return isFinite(n) ? n : NaN;
  }

  function fmt(v, d) {
    return Number(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  function tiles(arr) {
    return arr.map(function (t) {
      return '<div class="res-tile"><span>' + t[0] + '</span><strong>' + t[1] + '</strong></div>';
    }).join('');
  }

  function tamanhoComercial(litros) {
    for (var i = 0; i < TAMANHOS.length; i++) {
      if (TAMANHOS[i] >= litros) return TAMANHOS[i];
    }
    return Math.ceil(litros / 1000) * 1000;
  }

  function modoAtual() {
    return (elModo && elModo.value) === 'tanque' ? 'tanque' : 'casa';
  }

  function syncModo() {
    var m = modoAtual();
    if (pCasa) pCasa.hidden = m !== 'casa';
    if (pTanque) pTanque.hidden = m !== 'tanque';
    syncForma();
    calc();
  }

  function syncForma() {
    var f = ($('t-forma') && $('t-forma').value) || 'cil';
    if (rowLarg) rowLarg.hidden = f !== 'ret';
  }

  function clearResult(msg) {
    resMain.textContent = '—';
    resSub.textContent = msg;
    resGrid.innerHTML = '';
    lastCopy = '';
    window.CaixaVisual.render(fig, null);
    if (window.Kit && Kit.show) Kit.show(null);
  }

  function calc() {
    if (modoAtual() === 'casa') {
      var mor = num($('c-moradores'));
      var imovel = ($('c-imovel') && $('c-imovel').value) || 'casa';
      var dias = num($('c-dias'));
      if (!(dias > 0)) dias = 2;
      if (!(mor > 0)) {
        clearResult('Informe o número de moradores ou ocupantes para dimensionar a caixa d\x27água.');
        return;
      }
      var perCap = PER_CAPITA[imovel] || 150;
      var diaL = mor * perCap;
      var necL = diaL * dias;
      var comL = tamanhoComercial(necL);
      var pesoKg = Math.round(comL + comL * 0.025); // água (1 kg/L) + ~2,5% tara polietileno
      var mesM3 = (diaL * 30) / 1000;
      var pctUso = Math.min(100, (necL / comL) * 100);

      resMain.textContent = fmt(comL, 0) + ' litros';
      resMain.setAttribute('data-peek-value', resMain.textContent);
      resSub.textContent = 'Modelo comercial recomendado · consumo de ' + fmt(diaL, 0) + ' L/dia (' + fmt(necL, 0) + ' L para ' + fmt(dias, 0) + (dias === 1 ? ' dia' : ' dias') + ')';
      resGrid.innerHTML = tiles([
        ['Consumo diário estimado', fmt(diaL, 0) + ' L/dia (' + fmt(perCap, 0) + ' L/pessoa)'],
        ['Reserva mínima (' + fmt(dias, 0) + (dias === 1 ? ' dia)' : ' dias)'), fmt(necL, 0) + ' litros'],
        ['Peso cheia na laje (~tara)', fmt(pesoKg, 0) + ' kg (' + fmt(pesoKg / 1000, 2) + ' t)'],
        ['Consumo mensal estimado', fmt(mesM3, 1) + ' m³/mês']
      ]);
      lastCopy = 'Caixa d\x27Água Clara — ' + fmt(mor, 0) + ' pessoas (' + fmt(perCap, 0) + ' L/dia, ' + fmt(dias, 0) + ' dias): recomendado reservatório de ' + fmt(comL, 0) + ' L (demanda ' + fmt(necL, 0) + ' L, peso cheia ~' + fmt(pesoKg, 0) + ' kg).';

      window.CaixaVisual.render(fig, {
        titulo: 'Reservatório sugerido: ' + fmt(comL, 0) + ' L (' + fmt(pctUso, 0) + '% da capacidade)',
        badge: fmt(comL, 0) + ' L',
        peso: fmt(pesoKg, 0) + ' kg (~' + fmt(pesoKg / 1000, 2) + ' ton)',
        sub: 'Consumo: ' + fmt(diaL, 0) + ' L/dia · ' + fmt(mesM3, 1) + ' m³/mês',
        pct: pctUso,
        rodape: 'Referência ABNT NBR 5626: 1 a 2 dias de reserva. Confira o suporte estrutural da laje.'
      });
      if (window.Kit && Kit.show) Kit.show({ mode: 'casa', litros: comL });
    } else {
      var forma = ($('t-forma') && $('t-forma').value) || 'cil';
      var a = num($('t-a'));
      var b = num($('t-b'));
      var h = num($('t-h'));
      if (!(a > 0) || !(h > 0) || (forma === 'ret' && !(b > 0))) {
        clearResult('Informe as dimensões internas úteis (em metros) para calcular a capacidade em litros.');
        return;
      }
      var volM3 = forma === 'cil' ? Math.PI * Math.pow(a / 2, 2) * h : a * b * h;
      var litros = volM3 * 1000;
      var pesoAgua = Math.round(litros);
      var aut4 = litros / 600; // 4 pessoas × 150 L/dia
      var horasEnch = (litros / 12) / 60; // vazão típica 12 L/min

      resMain.textContent = fmt(litros, 0) + ' litros';
      resMain.setAttribute('data-peek-value', resMain.textContent);
      resSub.textContent = 'Volume útil de ' + fmt(volM3, 2) + ' m³ (' + (forma === 'cil' ? 'cilíndrico Ø ' + fmt(a, 2) + ' m × ' + fmt(h, 2) + ' m' : fmt(a, 2) + ' × ' + fmt(b, 2) + ' × ' + fmt(h, 2) + ' m') + ')';
      resGrid.innerHTML = tiles([
        ['Volume em metros cúbicos', fmt(volM3, 2) + ' m³'],
        ['Peso somente da água', fmt(pesoAgua, 0) + ' kg (' + fmt(pesoAgua / 1000, 2) + ' t)'],
        ['Autonomia (4 pessoas)', fmt(aut4, 1) + (aut4 < 1.5 ? ' dia' : ' dias')],
        ['Tempo p/ encher (12 L/min)', fmt(horasEnch, 1) + ' horas']
      ]);
      lastCopy = 'Caixa d\x27Água Clara — Reservatório ' + (forma === 'cil' ? 'cilíndrico' : 'retangular') + ': ' + fmt(litros, 0) + ' litros (' + fmt(volM3, 2) + ' m³), peso da água ' + fmt(pesoAgua, 0) + ' kg.';

      window.CaixaVisual.render(fig, {
        titulo: (forma === 'cil' ? 'Tanque cilíndrico' : 'Cisterna retangular') + ' — ' + fmt(volM3, 2) + ' m³',
        badge: fmt(litros, 0) + ' L',
        peso: fmt(pesoAgua, 0) + ' kg (água)',
        sub: 'Autonomia: ~' + fmt(aut4, 1) + ' dias (4 moradores)',
        pct: 85,
        rodape: '1 m³ equivale a 1.000 litros (~1.000 kg de água). Use a altura útil até a boia.'
      });
      if (window.Kit && Kit.show) Kit.show({ mode: 'tanque', litros: Math.round(litros) });
    }
  }

  function exemplo() {
    if (modoAtual() === 'casa') {
      $('c-moradores').value = '4';
      $('c-imovel').value = 'casa';
      $('c-dias').value = '2';
    } else {
      $('t-forma').value = 'cil';
      syncForma();
      $('t-a').value = '1,50';
      $('t-h').value = '1,10';
    }
    calc();
  }

  function limpar() {
    ['c-moradores', 't-a', 't-b', 't-h'].forEach(function (id) {
      var el = $(id);
      if (el) el.value = '';
    });
    calc();
  }

  if (btnCopy) {
    btnCopy.addEventListener('click', function () {
      if (!lastCopy) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lastCopy).then(function () {
          if (window.Kit && Kit.toast) Kit.toast('Resumo copiado');
        });
      }
    });
  }

  if (elModo) {
    elModo.addEventListener('change', syncModo);
    elModo.addEventListener('ct-change', syncModo);
  }
  if ($('t-forma')) {
    $('t-forma').addEventListener('change', function () { syncForma(); calc(); });
  }
  ['c-moradores', 'c-imovel', 'c-dias', 't-a', 't-b', 't-h'].forEach(function (id) {
    var el = $(id);
    if (!el) return;
    el.addEventListener('input', calc);
    el.addEventListener('change', calc);
  });

  if ($('btn-ex')) $('btn-ex').addEventListener('click', exemplo);
  if ($('btn-limpar')) $('btn-limpar').addEventListener('click', limpar);

  if (location.hash === '#volume' && elModo) elModo.value = 'tanque';
  syncModo();
})();
