import React, { useState } from 'react';

// All fields with scale factors (user enters in display units, solver needs base units)
const ALL_FIELDS = {
  N:     { lbl:'N',     unit:'MMSTB',    hint:'Initial oil in place',       scale: 1e6 },
  Np:    { lbl:'Np',    unit:'MMSTB',    hint:'Cumulative oil produced',     scale: 1e6 },
  G:     { lbl:'G',     unit:'MMscf',    hint:'Gas initially in place',      scale: 1e6 },
  Gp:    { lbl:'Gp',    unit:'MMscf',    hint:'Cumulative gas produced',     scale: 1e6 },
  Bo:    { lbl:'Bo',    unit:'rb/STB',   hint:'Current oil FVF (1.0–3.0)',   scale: 1 },
  Boi:   { lbl:'Boi',  unit:'rb/STB',   hint:'Initial oil FVF',             scale: 1 },
  Rs:    { lbl:'Rs',    unit:'scf/STB',  hint:'Current solution GOR',        scale: 1 },
  Rsi:   { lbl:'Rsi',  unit:'scf/STB',  hint:'Initial solution GOR',        scale: 1 },
  Rp:    { lbl:'Rp',    unit:'scf/STB',  hint:'Producing GOR = Gp/Np',      scale: 1 },
  Bg:    { lbl:'Bg',    unit:'rb/scf',   hint:'Current gas FVF (NOT ft³!)',  scale: 1 },
  Bgi:   { lbl:'Bgi',  unit:'rb/scf',   hint:'Initial gas FVF (NOT ft³!)',  scale: 1 },
  Bw:    { lbl:'Bw',    unit:'rb/STB',   hint:'Water FVF (typ ≈ 1.00)',      scale: 1 },
  We:    { lbl:'We',    unit:'MMBBL',    hint:'Cumulative water influx',     scale: 1e6 },
  Wp:    { lbl:'Wp',    unit:'MMSTB',    hint:'Cumulative water produced',   scale: 1e6 },
  m:     { lbl:'m',     unit:'fraction', hint:'Gas cap ratio Vgas/Voil',     scale: 1 },
  Ginj:  { lbl:'Ginj', unit:'MMscf',    hint:'Cumulative gas injected',     scale: 1e6 },
  Bginj: { lbl:'Bginj',unit:'rb/scf',   hint:'Injected gas FVF',            scale: 1 },
  Winj:  { lbl:'Winj', unit:'MMSTB',    hint:'Cumulative water injected',   scale: 1e6 },
  Bwi:   { lbl:'Bwi',  unit:'rb/STB',   hint:'Injected water FVF',          scale: 1 },
  Cw:    { lbl:'Cw',    unit:'1/psi',    hint:'Water compressibility',       scale: 1 },
  Cf:    { lbl:'Cf',    unit:'1/psi',    hint:'Formation compressibility',   scale: 1 },
  Swi:   { lbl:'Swi',  unit:'fraction', hint:'Initial water saturation',    scale: 1 },
  dp:    { lbl:'Δp',    unit:'psi',      hint:'Pressure drop Pi − P',        scale: 1 },
};

// Which fields to show for each unk + excludes combination
function getActiveKeys(unk, ex, resType) {
  const { noFreeGas, noWater, noGasCap, noCompress, noGinj, noWinj } = ex;
  if (resType === 'gas') {
    const f = ['Bg', 'Bgi', 'Bw'];
    if (!noWater)    f.push('Gp', 'We', 'Wp');
    else             f.push('Gp');
    if (!noCompress) f.push('Cw', 'Cf', 'Swi', 'dp');
    if (unk !== 'G') f.push('G');
    return [...new Set(f)].filter(k => k !== unk);
  }
  // RF undersaturated
  if (unk === 'RF' && noFreeGas) return ['Bo', 'Boi', 'Swi', 'Cw', 'Cf', 'dp'];
  // RF saturated
  if (unk === 'RF') return ['Bo', 'Boi', 'Rs', 'Rsi', 'Rp', 'Bg'];
  // Sg
  if (unk === 'Sg') {
    const f = ['N', 'Np', 'Bo', 'Boi', 'Swi'];
    if (!noFreeGas) f.push('Rs', 'Rsi', 'Rp', 'Bg');
    return [...new Set(f)];
  }
  // General oil
  const f = ['Np', 'Bo', 'Boi', 'Bw'];
  if (!noFreeGas) f.push('Rs', 'Rsi', 'Rp', 'Bg', 'Bgi');
  if (!noWater)   f.push('We', 'Wp');
  if (!noGasCap)  { f.push('m'); if (!f.includes('Bgi')) f.push('Bgi'); }
  if (!noCompress) f.push('Cw', 'Cf', 'Swi', 'dp');
  if (!noGinj)    f.push('Ginj', 'Bginj');
  if (!noWinj)    f.push('Winj', 'Bwi');
  if (unk !== 'N') f.push('N');
  return [...new Set(f)].filter(k => k !== unk);
}

function getWarnings(vals) {
  const w = [];
  const bo  = parseFloat(vals.Bo);
  const boi = parseFloat(vals.Boi);
  const bg  = parseFloat(vals.Bg);
  const bgi = parseFloat(vals.Bgi);
  const rs  = parseFloat(vals.Rs);
  const rsi = parseFloat(vals.Rsi);
  const rp  = parseFloat(vals.Rp);
  if (isFinite(bo) && (bo < 0.5 || bo > 5.5))
    w.push(`Bo = ${bo} rb/STB is unusual (typ 1.0–3.0). Must be rb/STB, not bbl/bbl.`);
  if (isFinite(boi) && (boi < 0.5 || boi > 5.5))
    w.push(`Boi = ${boi} rb/STB is unusual (typ 1.0–3.0).`);
  if (isFinite(bg) && (bg < 0.0001 || bg > 0.08))
    w.push(`Bg = ${bg} rb/scf is unusual (typ 0.001–0.015). If you have ft³/scf, divide by 5.615 to get rb/scf.`);
  if (isFinite(bgi) && (bgi < 0.0001 || bgi > 0.08))
    w.push(`Bgi = ${bgi} rb/scf is unusual. Check units.`);
  if (isFinite(rs) && isFinite(rsi) && rs > rsi)
    w.push(`Rs (${rs}) > Rsi (${rsi}). Current solution GOR should be ≤ initial.`);
  if (isFinite(rp) && isFinite(rs) && rp < rs)
    w.push(`Rp (${rp}) < Rs (${rs}). Producing GOR should be ≥ solution GOR.`);
  return w;
}

export default function InputData({ setup, onCalculate, onBack, prefilled }) {
  const { unk, ex, resType } = setup;
  const activeKeys = getActiveKeys(unk, ex, resType);

  const initVals = {};
  activeKeys.forEach(k => { initVals[k] = prefilled?.[k] !== undefined ? String(prefilled[k]) : ''; });
  const [vals, setVals] = useState(initVals);
  const [rpCalc, setRpCalc] = useState({ gp: '', np: '' });
  const [mCalc,  setMCalc]  = useState({ vgas: '', voil: '' });
  const [warnings, setWarnings] = useState([]);

  const set = (k, v) => setVals(p => ({ ...p, [k]: v }));

  const computeRp = () => {
    const gp = parseFloat(rpCalc.gp), np = parseFloat(rpCalc.np);
    if (!isFinite(gp) || !isFinite(np) || np === 0) return;
    set('Rp', (gp / np).toFixed(4)); // MMscf / MMSTB = scf/STB (prefixes cancel)
  };

  const computeM = () => {
    const vgas = parseFloat(mCalc.vgas), voil = parseFloat(mCalc.voil);
    if (!isFinite(vgas) || !isFinite(voil) || voil === 0) return;
    set('m', (vgas / voil).toFixed(6));
  };

  const handleCalculate = () => {
    const w = getWarnings(vals);
    setWarnings(w);
    // Build inputs scaled to base units
    const inputs = {};
    activeKeys.forEach(k => {
      const raw = parseFloat(vals[k]);
      if (isFinite(raw)) inputs[k] = raw * (ALL_FIELDS[k]?.scale || 1);
    });
    onCalculate(inputs);
  };

  const unkMeta = ALL_FIELDS[unk] || { lbl: unk, unit: '' };
  const showRpCalc = activeKeys.includes('Rp');
  const showMCalc  = activeKeys.includes('m');

  return (
    <div>
      <div className="two-col">
        {/* Input grid */}
        <div className="card-dk">
          <div className="card-title">Enter Known Values</div>
          <div className="card-sub">
            The <span style={{ color: 'var(--accent)', fontFamily: 'IBM Plex Mono', fontSize: 10 }}>amber field</span> is the unknown — it is left blank.
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 7, marginBottom: 12 }}>
            {activeKeys.map(k => {
              const f = ALL_FIELDS[k]; if (!f) return null;
              return (
                <div key={k} className="inp-wrap">
                  <div className="inp-lbl">{f.lbl}</div>
                  <input type="number" step="any" value={vals[k] || ''} onChange={e => set(k, e.target.value)} placeholder={f.hint} />
                  <div className="inp-unit">{f.unit}</div>
                </div>
              );
            })}
            {/* Unknown field (disabled) */}
            <div className="inp-wrap unk">
              <div className="inp-lbl">{unkMeta.lbl} ?</div>
              <input disabled placeholder="← Solving for this…" />
              <div className="inp-unit">{unkMeta.unit}</div>
            </div>
          </div>

          <div className="alert-info">
            <strong>Units:</strong> Bg and Bgi must be in <strong>rb/scf</strong>. N, Np, Wp in <strong>MMSTB</strong>. We in <strong>MMBBL</strong>. Gp in <strong>MMscf</strong>. Bg(ft³/scf) ÷ 5.615 = Bg(rb/scf).
          </div>
        </div>

        {/* Calculators + summary */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Rp auto-calculator */}
          {showRpCalc && (
            <div className="card card-teal">
              <div className="section-tag" style={{ marginBottom: 8 }}>Auto-Calculate Rp</div>
              <p style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 10, lineHeight: 1.65 }}>
                Rp = Gp (MMscf) ÷ Np (MMSTB). Prefixes cancel → scf/STB.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 7, alignItems: 'flex-end' }}>
                <div>
                  <div style={{ fontFamily: 'IBM Plex Mono', fontSize: 9, color: 'var(--muted)', marginBottom: 4 }}>Gp (MMscf)</div>
                  <div className="inp-wrap"><input type="number" step="any" value={rpCalc.gp} onChange={e => setRpCalc(p => ({ ...p, gp: e.target.value }))} placeholder="e.g. 5.5" /></div>
                </div>
                <div>
                  <div style={{ fontFamily: 'IBM Plex Mono', fontSize: 9, color: 'var(--muted)', marginBottom: 4 }}>Np (MMSTB)</div>
                  <div className="inp-wrap"><input type="number" step="any" value={rpCalc.np} onChange={e => setRpCalc(p => ({ ...p, np: e.target.value }))} placeholder="e.g. 5.0" /></div>
                </div>
                <button className="btn btn-teal" style={{ padding: '9px 14px', fontSize: 10 }} onClick={computeRp}>→</button>
              </div>
              {vals.Rp && <div style={{ marginTop: 7, fontFamily: 'IBM Plex Mono', fontSize: 11, color: 'var(--accent2)' }}>Rp = {vals.Rp} scf/STB ✓</div>}
            </div>
          )}

          {/* m auto-calculator */}
          {showMCalc && (
            <div className="card card-green">
              <div className="section-tag" style={{ marginBottom: 8, color: 'var(--green)' }}>Auto-Calculate m</div>
              <p style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 10, lineHeight: 1.65 }}>
                m = V<sub>gas zone</sub> (ac-ft) ÷ V<sub>oil zone</sub> (ac-ft)
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 7, alignItems: 'flex-end' }}>
                <div>
                  <div style={{ fontFamily: 'IBM Plex Mono', fontSize: 9, color: 'var(--muted)', marginBottom: 4 }}>Gas zone (ac-ft)</div>
                  <div className="inp-wrap"><input type="number" step="any" value={mCalc.vgas} onChange={e => setMCalc(p => ({ ...p, vgas: e.target.value }))} placeholder="20000" /></div>
                </div>
                <div>
                  <div style={{ fontFamily: 'IBM Plex Mono', fontSize: 9, color: 'var(--muted)', marginBottom: 4 }}>Oil zone (ac-ft)</div>
                  <div className="inp-wrap"><input type="number" step="any" value={mCalc.voil} onChange={e => setMCalc(p => ({ ...p, voil: e.target.value }))} placeholder="100000" /></div>
                </div>
                <button className="btn btn-green" style={{ padding: '9px 14px', fontSize: 10 }} onClick={computeM}>→</button>
              </div>
              {vals.m && <div style={{ marginTop: 7, fontFamily: 'IBM Plex Mono', fontSize: 11, color: 'var(--green)' }}>m = {vals.m} ✓</div>}
            </div>
          )}

          {/* Values summary */}
          <div className="card">
            <div className="section-tag" style={{ marginBottom: 10 }}>Values Summary</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 3 }}>
              {activeKeys.map(k => {
                const f = ALL_FIELDS[k]; if (!f || !vals[k]) return null;
                return (
                  <div key={k} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, padding: '3px 0', borderBottom: '1px solid rgba(58,184,212,0.05)' }}>
                    <span style={{ fontFamily: 'IBM Plex Mono', color: 'var(--accent2)' }}>{f.lbl}</span>
                    <span style={{ fontFamily: 'IBM Plex Mono', color: 'var(--white)' }}>{vals[k]} <span style={{ color: 'var(--muted)', fontSize: 8 }}>{f.unit}</span></span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Warnings */}
      {warnings.length > 0 && (
        <div className="alert-warn" style={{ marginTop: 14 }}>
          {warnings.map((w, i) => <div key={i}>⚠ {w}</div>)}
        </div>
      )}

      {/* Actions */}
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>
        <button className="btn btn-ghost" onClick={onBack}>← Back</button>
        <button className="btn btn-amber" onClick={handleCalculate}>Calculate →</button>
      </div>
    </div>
  );
}
