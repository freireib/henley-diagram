(function () {
  const data = JSON.parse(JSON.stringify(window.HENLEY_DATA));
  const originalData = JSON.parse(JSON.stringify(window.HENLEY_DATA));

  const svg = document.getElementById('chartSvg');
  const notesList = document.getElementById('notesList');
  const details = document.getElementById('commodityDetails');
  const basisLabel = document.getElementById('basisLabel');
  const mswSummary = document.getElementById('mswSummary');

  const groupFill = {
    fossil: getCssVar('--fossil'),
    biomass: getCssVar('--biomass'),
    corn: getCssVar('--corn'),
    electricity: getCssVar('--electricity'),
    waste: getCssVar('--waste')
  };

  function getCssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function nativeToEnergy(nativeValue, c) {
    return nativeValue * c.dollars_per_price_unit / c.mmbtu_per_unit;
  }

  function energyToNative(energyValue, c) {
    return energyValue * c.mmbtu_per_unit / c.dollars_per_price_unit;
  }

  function formatNative(value, c) {
    const av = Math.abs(value);
    if (av >= 100) return value.toFixed(0);
    if (av >= 10) return value.toFixed(0);
    if (av >= 1) return value.toFixed(2).replace(/\.00$/, '');
    return value.toFixed(3).replace(/0+$/, '').replace(/\.$/, '');
  }

  function formatEnergy(value) {
    return `${value.toFixed(2).replace(/\.00$/, '')} $/MMBtu`;
  }

  function calculateMswRanges(msw) {
    const b = msw.band;
    const innerA = b.price_native_nominal / b.mmbtu_per_unit_low;
    const innerB = b.price_native_nominal / b.mmbtu_per_unit_high;
    const innerMin = Math.min(innerA, innerB);
    const innerMax = Math.max(innerA, innerB);

    const combos = [
      b.price_native_low / b.mmbtu_per_unit_low,
      b.price_native_low / b.mmbtu_per_unit_high,
      b.price_native_high / b.mmbtu_per_unit_low,
      b.price_native_high / b.mmbtu_per_unit_high
    ];
    const outerMin = Math.min(...combos);
    const outerMax = Math.max(...combos);
    const nominal = b.price_native_nominal / b.mmbtu_per_unit_nominal;

    return { nominal, innerMin, innerMax, outerMin, outerMax };
  }

  function yScaleFactory(meta, top, plotHeight) {
    return function (value) {
      const frac = (meta.y_max - value) / (meta.y_max - meta.y_min);
      return top + frac * plotHeight;
    };
  }

  function makeSvg(tag, attrs = {}) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, v);
    }
    return el;
  }

  function addText(parent, x, y, text, attrs = {}) {
    const t = makeSvg('text', { x, y, ...attrs });
    const lines = String(text).split('\n');
    if (lines.length === 1) {
      t.textContent = text;
    } else {
      lines.forEach((line, idx) => {
        const tsp = makeSvg('tspan', { x, dy: idx === 0 ? 0 : 14 });
        tsp.textContent = line;
        t.appendChild(tsp);
      });
    }
    parent.appendChild(t);
    return t;
  }

  function render() {
    basisLabel.textContent = data.meta.basis;
    notesList.innerHTML = '';
    data.meta.notes.forEach(note => {
      const li = document.createElement('li');
      li.textContent = note;
      notesList.appendChild(li);
    });

    const W_LEFT = 78;
    const W_COL = 86;
    const W_RIGHT = 40;
    const TOP = 44;
    const PLOT_H = 560;
    const BOTTOM = 84;
    const H = TOP + PLOT_H + BOTTOM;
    const W = W_LEFT + data.commodities.length * W_COL + W_RIGHT;
    svg.setAttribute('width', W);
    svg.setAttribute('height', H);
    svg.innerHTML = '';

    const y = yScaleFactory(data.meta, TOP, PLOT_H);

    const bg = makeSvg('rect', { x: 0, y: 0, width: W, height: H, fill: '#ffffff' });
    svg.appendChild(bg);

    // backgrounds per commodity
    data.commodities.forEach((c, i) => {
      const x = W_LEFT + i * W_COL;
      const rect = makeSvg('rect', {
        x,
        y: TOP,
        width: W_COL,
        height: PLOT_H,
        fill: groupFill[c.group] || '#efefef',
        stroke: '#d8dde6',
        'stroke-width': 1
      });
      svg.appendChild(rect);
    });

    // axis grid
    for (let v = data.meta.y_min; v <= data.meta.y_max + 1e-9; v += data.meta.y_minor_step) {
      const isMajor = Math.abs(v / data.meta.y_major_step - Math.round(v / data.meta.y_major_step)) < 1e-9;
      const yy = y(v);
      const line = makeSvg('line', {
        x1: W_LEFT,
        x2: W - W_RIGHT + 4,
        y1: yy,
        y2: yy,
        stroke: isMajor ? '#d4d9e1' : '#edf0f4',
        'stroke-width': isMajor ? 1.0 : 0.7
      });
      svg.appendChild(line);
    }

    // left axis
    const axis = makeSvg('line', { x1: W_LEFT, x2: W_LEFT, y1: TOP, y2: TOP + PLOT_H, stroke: '#697384', 'stroke-width': 1.4 });
    svg.appendChild(axis);
    for (let v = data.meta.y_min; v <= data.meta.y_max + 1e-9; v += data.meta.y_major_step) {
      const yy = y(v);
      svg.appendChild(makeSvg('line', { x1: W_LEFT - 8, x2: W_LEFT, y1: yy, y2: yy, stroke: '#697384', 'stroke-width': 1.2 }));
      addText(svg, W_LEFT - 12, yy + 4, String(v), { 'text-anchor': 'end', 'font-size': 12, fill: '#445063' });
    }
    addText(svg, 18, TOP + PLOT_H / 2, '$/MM. BTU', {
      transform: `rotate(-90 18 ${TOP + PLOT_H / 2})`,
      'text-anchor': 'middle',
      'font-size': 18,
      fill: '#1f2733'
    });

    // commodity columns
    data.commodities.forEach((c, i) => {
      const x = W_LEFT + i * W_COL;
      const cx = x + W_COL / 2;

      // column-specific ruler ticks
      const nativeMinEnergyBound = data.meta.y_min;
      const nativeMaxEnergyBound = data.meta.y_max;
      let nativeMin = energyToNative(nativeMinEnergyBound, c);
      let nativeMax = energyToNative(nativeMaxEnergyBound, c);
      if (!(c.group === 'waste' || (c.markers || []).some(m => m.native_price < 0))) {
        nativeMin = Math.max(0, nativeMin);
      }
      const minorStart = Math.ceil(nativeMin / c.minor_tick) * c.minor_tick;
      for (let nv = minorStart; nv <= nativeMax + 1e-9; nv += c.minor_tick) {
        const yy = y(nativeToEnergy(nv, c));
        const isMajor = Math.abs(nv / c.major_tick - Math.round(nv / c.major_tick)) < 1e-9;
        if (yy < TOP - 0.5 || yy > TOP + PLOT_H + 0.5) continue;
        const tickLen = isMajor ? 18 : 10;
        svg.appendChild(makeSvg('line', {
          x1: cx - tickLen / 2,
          x2: cx + tickLen / 2,
          y1: yy,
          y2: yy,
          stroke: '#5b6574',
          'stroke-width': isMajor ? 1.0 : 0.8
        }));
        if (isMajor) {
          addText(svg, cx + 15, yy + 4, formatNative(nv, c), { 'font-size': 11, fill: '#3b4657' });
        }
      }

      // MSW bands
      if (c.band) {
        const r = calculateMswRanges(c);
        const outerY = y(r.outerMax);
        const outerH = y(r.outerMin) - y(r.outerMax);
        const innerY = y(r.innerMax);
        const innerH = y(r.innerMin) - y(r.innerMax);
        svg.appendChild(makeSvg('rect', {
          x: x + 12,
          y: outerY,
          width: W_COL - 24,
          height: outerH,
          fill: getCssVar('--band-outer'),
          stroke: 'none',
          rx: 6
        }));
        svg.appendChild(makeSvg('rect', {
          x: x + 22,
          y: innerY,
          width: W_COL - 44,
          height: innerH,
          fill: getCssVar('--band-inner'),
          stroke: 'none',
          rx: 5
        }));
      }

      // unit label top
      addText(svg, cx, TOP - 12, c.unit, { 'font-size': 12, 'font-weight': 600, 'text-anchor': 'middle', fill: '#2f3948' });
      // commodity label bottom
      addText(svg, cx, TOP + PLOT_H + 28, c.name, { 'font-size': 12, 'text-anchor': 'middle', fill: '#1f2733' });

      // markers
      (c.markers || []).forEach((m, idx) => {
        const yy = y(nativeToEnergy(m.native_price, c));
        if (yy < TOP || yy > TOP + PLOT_H) return;
        const mx = x + 10;
        const tagW = 34;
        const tagH = 18;
        const points = [
          [mx, yy],
          [mx + 10, yy - tagH / 2],
          [mx + tagW, yy - tagH / 2],
          [mx + tagW, yy + tagH / 2],
          [mx + 10, yy + tagH / 2]
        ].map(p => p.join(',')).join(' ');
        svg.appendChild(makeSvg('polygon', {
          points,
          fill: m.color || '#e6d95c',
          stroke: '#7f7f5e',
          'stroke-width': 0.9
        }));
        addText(svg, mx + 21, yy + 4, m.label, { 'font-size': 10.5, 'font-weight': 700, 'text-anchor': 'middle', fill: '#2c2c2c' });
      });
    });

    renderDetails();
    renderMswSummary();
  }

  function renderDetails() {
    details.innerHTML = '';
    data.commodities.forEach(c => {
      const card = document.createElement('div');
      card.className = 'detail-card';
      const nominalMarkers = (c.markers || []).map(m => `${m.label}: ${formatEnergy(nativeToEnergy(m.native_price, c))}`).join(' · ');
      card.innerHTML = `
        <h3>${c.name.replace(/\n/g, ' ')}</h3>
        <p><strong>Quoted unit:</strong> ${c.unit}</p>
        <p><strong>Energy content:</strong> ${c.mmbtu_per_unit.toFixed(4).replace(/0+$/, '').replace(/\.$/, '')} MMBtu per unit</p>
        <p><strong>Markers:</strong> ${nominalMarkers || '—'}</p>
        <p><strong>Notes:</strong> ${c.notes || '—'}</p>
      `;
      details.appendChild(card);
    });
  }

  function renderMswSummary() {
    const msw = data.commodities.find(c => c.id === 'msw');
    const r = calculateMswRanges(msw);
    mswSummary.innerHTML = `
      <div><strong>Nominal:</strong> ${formatEnergy(r.nominal)}</div>
      <div><strong>Inner band:</strong> ${formatEnergy(r.innerMin)} to ${formatEnergy(r.innerMax)}</div>
      <div><strong>Outer band:</strong> ${formatEnergy(r.outerMin)} to ${formatEnergy(r.outerMax)}</div>
      <div class="muted" style="margin-top:0.4rem;">${msw.band.explanation}</div>
    `;
  }

  function bindControls() {
    const msw = data.commodities.find(c => c.id === 'msw');
    const msw0 = originalData.commodities.find(c => c.id === 'msw');
    const ids = {
      msw_price_nominal: 'price_native_nominal',
      msw_price_low: 'price_native_low',
      msw_price_high: 'price_native_high',
      msw_hhv_nominal: 'mmbtu_per_unit_nominal',
      msw_hhv_low: 'mmbtu_per_unit_low',
      msw_hhv_high: 'mmbtu_per_unit_high'
    };

    function loadValues(source) {
      document.getElementById('msw_price_nominal').value = source.band.price_native_nominal;
      document.getElementById('msw_price_low').value = source.band.price_native_low;
      document.getElementById('msw_price_high').value = source.band.price_native_high;
      document.getElementById('msw_hhv_nominal').value = source.band.mmbtu_per_unit_nominal;
      document.getElementById('msw_hhv_low').value = source.band.mmbtu_per_unit_low;
      document.getElementById('msw_hhv_high').value = source.band.mmbtu_per_unit_high;
    }

    loadValues(msw);

    document.getElementById('applyMswBtn').addEventListener('click', () => {
      const next = {};
      for (const [id, field] of Object.entries(ids)) {
        const raw = document.getElementById(id).value;
        if (raw.trim() === '' || !Number.isFinite(Number(raw))) {
          alert('Enter a finite number in every MSW field.'); return;
        }
        next[field] = Number(raw);
      }
      if (next.mmbtu_per_unit_low <= 0 ||
          next.mmbtu_per_unit_low > next.mmbtu_per_unit_nominal ||
          next.mmbtu_per_unit_nominal > next.mmbtu_per_unit_high ||
          next.price_native_low > next.price_native_nominal ||
          next.price_native_nominal > next.price_native_high) {
        alert('Use positive heating values and ordered low, nominal and high bounds.'); return;
      }
      Object.assign(msw.band, next);
      msw.mmbtu_per_unit = msw.band.mmbtu_per_unit_nominal;
      if (msw.markers && msw.markers[0]) {
        msw.markers[0].native_price = msw.band.price_native_nominal;
      }
      render();
    });

    document.getElementById('resetMswBtn').addEventListener('click', () => {
      msw.band = JSON.parse(JSON.stringify(msw0.band));
      msw.mmbtu_per_unit = msw0.mmbtu_per_unit;
      msw.markers = JSON.parse(JSON.stringify(msw0.markers));
      loadValues(msw0);
      render();
    });

    document.getElementById('downloadJsonBtn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'henley-diagram-scenario.json';
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  bindControls();
  render();
})();
