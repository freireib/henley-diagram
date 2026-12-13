(function () {
  const data = JSON.parse(JSON.stringify(window.HENLEY_DATA));
  const originalData = JSON.parse(JSON.stringify(window.HENLEY_DATA));

  const svg = document.getElementById('chartSvg');
  const fixedAxis = document.getElementById('fixedAxis');
  const storageKey = 'henley-waste-v02';
  let view = 'all';
  let basis = 'HHV';
  const properties=window.HENLEY_PROPERTIES;
  const energy=c=>properties.activeEnergy(c,basis);
  function canUseLHV(){
    return data.commodities.filter(c=>c.band).every(c=>{
      const b=properties.activeBand(c,'LHV');
      return b.mmbtu_per_unit_low>0 && Math.max(Math.abs(b.price_native_low),Math.abs(b.price_native_high))/b.mmbtu_per_unit_low<=10000;
    });
  }
  function setBasis(value){
    if(value==='LHV'&&!canUseLHV()){alert('LHV is nonpositive or outside the display limit for a saved waste scenario. Adjust HHV, moisture or hydrogen first.');value='HHV';}
    basis=value;document.getElementById('basisSelect').value=basis;
  }
  const waste = () => data.commodities.find(c=>c.id===document.getElementById('wasteSelect').value);
  function shown() {
    if(view==='historical') return data.commodities.filter(c=>c.group!=='waste');
    if(view==='thermal') return data.commodities.filter(c=>['natural_gas','coal','crude_oil','biomass','electricity','msw','rdf'].includes(c.id));
    return data.commodities;
  }
  function valid(b) {
    return ['price_native_low','price_native_nominal','price_native_high','mmbtu_per_unit_low','mmbtu_per_unit_nominal','mmbtu_per_unit_high'].every(k=>Number.isFinite(b[k])) &&
      b.mmbtu_per_unit_low>0 && b.mmbtu_per_unit_low<=b.mmbtu_per_unit_nominal && b.mmbtu_per_unit_nominal<=b.mmbtu_per_unit_high &&
      b.price_native_low<=b.price_native_nominal && b.price_native_nominal<=b.price_native_high &&
      Math.max(Math.abs(b.price_native_low),Math.abs(b.price_native_high))/b.mmbtu_per_unit_low<=10000 &&
      b.mmbtu_per_unit_high<=1000 && Number.isFinite(b.moisture_wet) && b.moisture_wet>=0 && b.moisture_wet<1 && Number.isFinite(b.hydrogen_dry) && b.hydrogen_dry>=0 && b.hydrogen_dry<=.2;
  }
  function setBand(c,b){Object.assign(c.band,b);c.mmbtu_per_unit=c.band.mmbtu_per_unit_nominal;c.markers[0].native_price=c.band.price_native_nominal;}
  try {
    const saved=JSON.parse(localStorage.getItem(storageKey)||'{}');
    data.commodities.filter(c=>c.band).forEach(c=>{const b=saved?.[c.id];if(b&&valid({...c.band,...b}))setBand(c,{...c.band,...b})});
  } catch(e) {}
  function saveLocal(){try{localStorage.setItem(storageKey,JSON.stringify(Object.fromEntries(data.commodities.filter(c=>c.band).map(c=>[c.id,c.band]))))}catch(e){}}
  function adjustAxis(cs){
    const points=[0];
    for(const c of cs){
      for(const p of c.markers||[])points.push(nativeToEnergy(p.native_price,c));
      if(c.band){const r=calculateMswRanges(c);points.push(r.outerMin,r.outerMax);}
    }
    const lo=Math.min(view==='historical'?0:-20,...points),hi=Math.max(view==='historical'?50:60,...points);
    const step=Math.max(10,Math.ceil((hi-lo)/100/10)*10);
    data.meta.y_min=Math.floor(lo/step)*step;
    data.meta.y_max=Math.ceil(hi/step)*step;
    data.meta.y_major_step=step;data.meta.y_minor_step=step/5;
  }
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
    return nativeValue * c.dollars_per_price_unit / energy(c);
  }

  function energyToNative(energyValue, c) {
    return energyValue * energy(c) / c.dollars_per_price_unit;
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

  function ranges(b,k=1){const calc=(p,h)=>k*p/h;const inner=[calc(b.price_native_nominal,b.mmbtu_per_unit_low),calc(b.price_native_nominal,b.mmbtu_per_unit_high)];const price=[calc(b.price_native_low,b.mmbtu_per_unit_nominal),calc(b.price_native_high,b.mmbtu_per_unit_nominal)];const all=[b.price_native_low,b.price_native_high].flatMap(p=>[b.mmbtu_per_unit_low,b.mmbtu_per_unit_high].map(h=>calc(p,h)));return {nominal:calc(b.price_native_nominal,b.mmbtu_per_unit_nominal),innerMin:Math.min(...inner),innerMax:Math.max(...inner),priceMin:Math.min(...price),priceMax:Math.max(...price),outerMin:Math.min(...all),outerMax:Math.max(...all)}}
  function calculateMswRanges(c){return ranges(properties.activeBand(c,basis),c.dollars_per_price_unit);}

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
    basisLabel.textContent = basis==='legacy'?'Original factors (waste HHV)':basis+(basis==='LHV'?' · estimates included':' · reference');
    data.meta.basis=basis;
    notesList.innerHTML = '';
    data.meta.notes.forEach(note => {
      const li = document.createElement('li');
      li.textContent = note;
      notesList.appendChild(li);
    });

    const commodities = shown(); adjustAxis(commodities);
    const W_LEFT = 78;
    const W_COL = 86;
    const W_RIGHT = 40;
    const TOP = 44;
    const PLOT_H = 560;
    const BOTTOM = 84;
    const H = TOP + PLOT_H + BOTTOM;
    const W = W_LEFT + commodities.length * W_COL + W_RIGHT;
    svg.setAttribute('width', W);
    svg.setAttribute('height', H);
    svg.innerHTML = '';

    const y = yScaleFactory(data.meta, TOP, PLOT_H);

    const bg = makeSvg('rect', { x: 0, y: 0, width: W, height: H, fill: '#ffffff' });
    svg.appendChild(bg);

    // backgrounds per commodity
    commodities.forEach((c, i) => {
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
    fixedAxis.setAttribute('width',W_LEFT); fixedAxis.setAttribute('height',H); fixedAxis.innerHTML='';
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

    // Copy just the common axis into a fixed overlay.
    const axisElements=Array.from(svg.children).slice(-((Math.round((data.meta.y_max-data.meta.y_min)/data.meta.y_major_step)+1)*2+2));
    fixedAxis.appendChild(makeSvg('rect',{x:0,y:0,width:W_LEFT,height:H,fill:'#fff'}));
    axisElements.forEach(el=>fixedAxis.appendChild(el.cloneNode(true)));
    // commodity columns
    commodities.forEach((c, i) => {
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
      const stride = Math.max(1,Math.ceil((nativeMax-nativeMin)/c.minor_tick/140));
      const tickStep = c.minor_tick*stride;
      const minorStart = Math.ceil(nativeMin / tickStep) * tickStep;
      for (let nv = minorStart; nv <= nativeMax + 1e-9; nv += tickStep) {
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
    shown().forEach(c => {
      const card = document.createElement('div');
      card.className = 'detail-card';
      const nominalMarkers = (c.markers || []).map(m => `${m.label}: ${formatEnergy(nativeToEnergy(m.native_price, c))}`).join(' · ');
      const p=properties.properties[c.id];
      const hh=c.band?c.band.mmbtu_per_unit_nominal:p.hhv;
      const ll=c.band?properties.activeBand(c,'LHV').mmbtu_per_unit_nominal:p.lhv;
      const fmt=n=>Number.isFinite(n)&&n>0?Number(n.toPrecision(5)).toString():'not available';
      const original=c.band?'not in original':fmt(c.mmbtu_per_unit);
      const links=p.sources.map((u,i)=>'<a href="'+u+'" target="_blank" rel="noopener">Source '+(i+1)+'</a>').join(' · ');
      card.innerHTML = `
        <h3>${c.name.replace(/\n/g, ' ')}</h3>
        <p><strong>Quoted unit:</strong> ${c.unit}</p>
        <p><strong>Active energy:</strong> ${fmt(energy(c))} MMBtu / ${p.unit}</p>
        <p>Original: ${original} · HHV: ${fmt(hh)} · LHV: ${fmt(ll)}</p>
        <p><strong>Basis:</strong> ${p.basis}</p>
        <p><strong>${p.status}:</strong> ${p.method}</p>
        <p>${p.density_note||''} ${links}</p>
        <p><strong>Markers:</strong> ${nominalMarkers || '—'}</p>
        <p><strong>Notes:</strong> ${c.notes || '—'}</p>
      `;
      details.appendChild(card);
    });
  }

  function renderMswSummary() {
    const msw = waste();
    const r = calculateMswRanges(msw);
    mswSummary.innerHTML = `
      <div><strong>Nominal:</strong> ${formatEnergy(r.nominal)}</div>
      <div><strong>Inner band:</strong> ${formatEnergy(r.innerMin)} to ${formatEnergy(r.innerMax)}</div>
      <div><strong>Price-only:</strong> ${formatEnergy(r.priceMin)} to ${formatEnergy(r.priceMax)}</div>
      <div><strong>Outer band:</strong> ${formatEnergy(r.outerMin)} to ${formatEnergy(r.outerMax)}</div>
      <div class="muted" style="margin-top:0.4rem;">${basis==='LHV'?'LHV envelope at fixed scenario moisture and hydrogen; HHV bounds converted without changing price.':'HHV envelope at entered HHV bounds.'}</div>
    `;
  }

  function bindControls() {
    let msw = waste();
    document.getElementById('wasteSelect').addEventListener('change',()=>{msw=waste();loadValues(msw);renderMswSummary()});
    document.getElementById('viewSelect').addEventListener('change',e=>{view=e.target.value;setBasis(view==='historical'?'legacy':'HHV');render()});
    document.getElementById('basisSelect').addEventListener('change',e=>{setBasis(e.target.value);render()});
    document.getElementById('jumpWaste').addEventListener('click',()=>document.querySelector('.sidebar').scrollIntoView({behavior:'smooth'}));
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
      document.getElementById('wasteMoisture').value=Number((source.band.moisture_wet*100).toFixed(4));
      document.getElementById('wasteHydrogen').value=Number((source.band.hydrogen_dry*100).toFixed(4));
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
      const moisture=document.getElementById('wasteMoisture').value, hydrogen=document.getElementById('wasteHydrogen').value;
      if(moisture.trim()===''||hydrogen.trim()===''){alert('Enter moisture and dry hydrogen.');return;}
      next.moisture_wet=Number(moisture)/100;next.hydrogen_dry=Number(hydrogen)/100;
      if (!valid(next)) {
        alert('Use positive heating values and ordered low, nominal and high bounds within the display range.'); return;
      }
      Object.assign(msw.band, next);
      msw.mmbtu_per_unit = msw.band.mmbtu_per_unit_nominal;
      if (msw.markers && msw.markers[0]) {
        msw.markers[0].native_price = msw.band.price_native_nominal;
      }
      saveLocal(); setBasis(basis); render();
    });

    document.getElementById('resetMswBtn').addEventListener('click', () => {
      const msw0=originalData.commodities.find(c=>c.id===msw.id);
      msw.band = JSON.parse(JSON.stringify(msw0.band));
      msw.mmbtu_per_unit = msw0.mmbtu_per_unit;
      msw.markers = JSON.parse(JSON.stringify(msw0.markers));
      loadValues(msw0);
      saveLocal(); render();
    });

    document.getElementById('downloadJsonBtn').addEventListener('click', () => {
      const blob = new Blob([JSON.stringify({...data,property_database_version:properties.version,display_basis:basis,active_energy_by_commodity:Object.fromEntries(data.commodities.map(c=>[c.id,energy(c)]))}, null, 2)], { type: 'application/json' });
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
