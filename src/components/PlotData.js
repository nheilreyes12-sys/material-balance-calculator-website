import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Chart, ScatterController, LinearScale, PointElement, LineElement, LineController, Tooltip, Legend } from 'chart.js';
import 'katex/dist/katex.min.css';
import { BlockMath, InlineMath } from 'react-katex';
import { linearRegression } from '../utils/mbeEngine';

Chart.register(ScatterController, LinearScale, PointElement, LineElement, LineController, Tooltip, Legend);

const CHART_OPTIONS = (xLabel, yLabel) => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { labels: { color: '#8a9ab0', font: { family: 'IBM Plex Mono', size: 10 }, padding: 10, boxWidth: 14 } },
    tooltip: {
      backgroundColor: '#0a1628',
      borderColor: 'rgba(58,184,212,0.2)',
      borderWidth: 1,
      titleColor: '#fafcff',
      bodyColor: '#8a9ab0',
      titleFont: { family: 'IBM Plex Mono', size: 10 },
      bodyFont: { family: 'IBM Plex Mono', size: 10 },
      padding: 8,
      callbacks: { label: ctx => ` x=${ctx.parsed.x.toFixed(6)}, y=${ctx.parsed.y.toFixed(6)}` },
    },
  },
  scales: {
    x: { title: { display: true, text: xLabel, color: '#8a9ab0', font: { family: 'IBM Plex Mono', size: 10 } }, grid: { color: 'rgba(58,184,212,0.07)' }, ticks: { color: '#8a9ab0', font: { family: 'IBM Plex Mono', size: 10 } } },
    y: { title: { display: true, text: yLabel, color: '#8a9ab0', font: { family: 'IBM Plex Mono', size: 10 } }, grid: { color: 'rgba(58,184,212,0.07)' }, ticks: { color: '#8a9ab0', font: { family: 'IBM Plex Mono', size: 10 } } },
  },
});

function DataTable({ rows, setRow, removeRow, reg, xLabel, yLabel }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table className="data-table" style={{ marginBottom: 0 }}>
        <thead>
          <tr>
            <th style={{ width: 30 }}>#</th>
            <th style={{ color: 'var(--accent2)' }}>X — {xLabel}</th>
            <th style={{ color: 'var(--accent)' }}>Y — {yLabel}</th>
            <th style={{ color: '#3ec864' }}>Slope</th>
            <th style={{ color: '#c084fc' }}>Intercept</th>
            <th style={{ width: 40 }} />
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              <td style={{ color: 'var(--muted)', textAlign: 'center' }}>{i + 1}</td>
              <td>
                <input type="number" step="any" value={row.x} onChange={e => setRow(i, 'x', e.target.value)}
                  style={{ width: '100%', background: 'rgba(10,22,40,0.8)', border: '1px solid rgba(58,184,212,0.2)', borderRadius: 3, color: 'var(--white)', fontFamily: 'IBM Plex Mono', fontSize: 11, padding: '5px 7px', outline: 'none' }} placeholder="0.000" />
              </td>
              <td>
                <input type="number" step="any" value={row.y} onChange={e => setRow(i, 'y', e.target.value)}
                  style={{ width: '100%', background: 'rgba(10,22,40,0.8)', border: '1px solid rgba(232,160,32,0.2)', borderRadius: 3, color: 'var(--white)', fontFamily: 'IBM Plex Mono', fontSize: 11, padding: '5px 7px', outline: 'none' }} placeholder="0.000" />
              </td>
              <td style={{ color: '#3ec864', textAlign: 'center' }}>{reg ? reg.slope.toFixed(4) : '—'}</td>
              <td style={{ color: '#c084fc', textAlign: 'center' }}>{reg ? reg.intercept.toExponential(3) : '—'}</td>
              <td>
                <button onClick={() => removeRow(i)} style={{ background: 'rgba(248,113,113,0.12)', border: '1px solid rgba(248,113,113,0.25)', color: 'var(--red)', fontFamily: 'IBM Plex Mono', fontSize: 10, padding: '3px 7px', borderRadius: 3, cursor: 'pointer' }}>✕</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function PlotData({ setup, onInterpret, onBack }) {
  // Determine plot type based on reservoir type
  const isGas = setup?.resType === 'gas';
  const [plotType, setPlotType] = useState(isGas ? 'gas-ho' : 'oil-ho');
  const [rows, setRows] = useState([{ x: '', y: '' }, { x: '', y: '' }, { x: '', y: '' }]);
  const [reg, setReg] = useState(null);
  const chartRef = useRef(null);
  const chartInst = useRef(null);

  const validPts = rows.filter(r => r.x !== '' && r.y !== '' && isFinite(parseFloat(r.x)) && isFinite(parseFloat(r.y)))
    .map(r => ({ x: parseFloat(r.x), y: parseFloat(r.y) }));

  const addRow = () => setRows(p => [...p, { x: '', y: '' }]);
  const removeRow = i => setRows(p => p.filter((_, idx) => idx !== i));
  const setRow = (i, field, val) => setRows(p => p.map((r, idx) => idx === i ? { ...r, [field]: val } : r));
  const clearAll = () => { setRows([{ x:'',y:'' },{ x:'',y:'' },{ x:'',y:'' }]); setReg(null); };

  const PLOT_CONFIGS = {
    'oil-ho': {
      label: 'Oil Havlena-Odeh',
      equation: String.raw`F = N(E_o+mE_g+E_{f,w})+W_e \quad\Rightarrow\quad y = Nx + W_e`,
      xLabel: 'Eo + mEg + Ef,w  (rb/STB)',
      yLabel: 'F — Total Withdrawal (rb)',
      xAxis: { label: 'X', eq: 'E_o+mE_g+E_{f,w}', note: 'Total expansion (rb/STB)' },
      yAxis: { label: 'Y', eq: 'F', note: 'Total withdrawal (rb)' },
      slopeLabel: 'N (OOIP)',   slopeUnit: 'MMSTB',
      intLabel:   'We (influx)', intUnit: 'MMBBL',
      slopeColor: '#3ec864', intColor: '#c084fc',
    },
    'gas-ho': {
      label: 'Gas Havlena-Odeh',
      equation: String.raw`\frac{F}{E_g} = G - \frac{W_e}{E_g} \quad\Rightarrow\quad y = -x + G`,
      xLabel: 'We/Eg  (scf)',
      yLabel: 'F/Eg  (scf)',
      xAxis: { label: 'X', eq: 'W_e/E_g', note: 'Water influx / gas expansion' },
      yAxis: { label: 'Y', eq: 'F/E_g', note: 'Withdrawal / gas expansion' },
      slopeLabel: 'slope (−1 expected)', slopeUnit: '',
      intLabel:   'G (GIIP, y-intercept)', intUnit: 'scf',
      slopeColor: '#3ec864', intColor: '#c084fc',
    },
    'pz': {
      label: 'p/z vs Gp (Gas)',
      equation: String.raw`\frac{p}{z} = \frac{p_i}{z_i} - m' G_p \quad\Rightarrow\quad y = -m'x + \frac{p_i}{z_i}`,
      xLabel: 'Gp — Cumulative Gas (scf)',
      yLabel: 'p/z  (psia)',
      xAxis: { label: 'X', eq: 'G_p', note: 'Cumulative gas produced (scf)' },
      yAxis: { label: 'Y', eq: 'p/z', note: 'Pressure/z-factor (psia)' },
      slopeLabel: "m' = (pi/zi)/G (negative)", slopeUnit: 'psia/scf',
      intLabel:   'pi/zi (y-intercept)',       intUnit: 'psia',
      slopeColor: '#3ec864', intColor: '#c084fc',
    },
  };

  const cfg = PLOT_CONFIGS[plotType];

  const buildChart = useCallback((pts, regression) => {
    if (!chartRef.current) return;
    if (chartInst.current) { chartInst.current.destroy(); chartInst.current = null; }
    if (pts.length === 0) return;

    const xVals = pts.map(p => p.x);
    const minX = Math.min(...xVals), maxX = Math.max(...xVals);
    const lineData = regression ? [
      { x: minX, y: regression.slope * minX + regression.intercept },
      { x: maxX, y: regression.slope * maxX + regression.intercept },
    ] : [];

    chartInst.current = new Chart(chartRef.current, {
      type: 'scatter',
      data: {
        datasets: [
          {
            label: 'Data Points',
            data: pts,
            backgroundColor: 'rgba(58,184,212,0.85)',
            borderColor: '#3ab8d4',
            pointRadius: 7,
            pointHoverRadius: 10,
            showLine: false,
          },
          ...(regression ? [{
            label: `y=${regression.slope.toFixed(4)}x ${regression.intercept>=0?'+':'−'} ${Math.abs(regression.intercept).toExponential(2)}  (R²=${regression.r2.toFixed(4)})`,
            data: lineData,
            type: 'line',
            borderColor: 'rgba(232,160,32,0.95)',
            backgroundColor: 'transparent',
            borderWidth: 2.5,
            pointRadius: 0,
            showLine: true,
          }] : []),
        ],
      },
      options: CHART_OPTIONS(cfg.xLabel, cfg.yLabel),
    });
  }, [cfg]);

  useEffect(() => {
    const r = validPts.length >= 2 ? linearRegression(validPts) : null;
    setReg(r);
    buildChart(validPts, r);
  }, [rows, plotType]);

  useEffect(() => () => { if (chartInst.current) chartInst.current.destroy(); }, []);

  return (
    <div>
      <div style={{ textAlign: 'center', paddingBottom: 20 }}>
        <h3 style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 'clamp(18px,3vw,26px)', color: 'var(--white)', marginBottom: 4 }}>Plot Data Entry</h3>
        <p style={{ fontFamily: 'IBM Plex Mono', fontSize: 10, color: 'var(--muted)', letterSpacing: '.08em', textTransform: 'uppercase' }}>Straight-Line Equation — Graphical Analysis Method</p>
      </div>

      {/* Plot type selector */}
      <div className="tab-row" style={{ justifyContent: 'center', marginBottom: 20 }}>
        {Object.entries(PLOT_CONFIGS).map(([k, c]) => (
          <button key={k} className={`tab-btn ${plotType === k ? 'active' : ''}`} onClick={() => { setPlotType(k); clearAll(); }}>{c.label}</button>
        ))}
      </div>

      {/* Equation explanation */}
      <div style={{ background: 'rgba(10,22,40,0.85)', border: '1px solid rgba(58,184,212,0.2)', borderLeft: '3px solid var(--accent2)', borderRadius: 8, padding: '16px 20px', marginBottom: 20 }}>
        <div className="section-tag" style={{ marginBottom: 10 }}>Equation of Straight Line — {cfg.label}</div>
        <div style={{ overflowX: 'auto', marginBottom: 14 }}>
          <BlockMath math={cfg.equation} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10 }}>
          {[
            { lbl: `X — ${cfg.xAxis.label}`, eq: cfg.xAxis.eq, note: cfg.xAxis.note, col: 'var(--accent2)', bg: 'rgba(58,184,212,0.08)' },
            { lbl: `Y — ${cfg.yAxis.label}`, eq: cfg.yAxis.eq, note: cfg.yAxis.note, col: 'var(--accent)',  bg: 'rgba(232,160,32,0.08)' },
            { lbl: 'Slope',     eq: plotType==='gas-ho' ? '-1' : 'N', note: cfg.slopeLabel, col: cfg.slopeColor, bg: 'rgba(62,200,100,0.08)' },
            { lbl: 'Intercept', eq: plotType==='gas-ho' ? 'G' : plotType==='pz' ? 'p_i/z_i' : 'W_e', note: cfg.intLabel, col: cfg.intColor, bg: 'rgba(192,132,252,0.08)' },
          ].map(item => (
            <div key={item.lbl} style={{ background: item.bg, border: `1px solid ${item.col}44`, borderRadius: 5, padding: '9px 12px' }}>
              <div style={{ fontFamily: 'IBM Plex Mono', fontSize: 9, color: item.col, marginBottom: 4 }}>{item.lbl}</div>
              <div style={{ color: 'var(--white)', fontSize: 13, marginBottom: 3 }}><InlineMath math={item.eq} /></div>
              <div style={{ fontSize: 10, color: 'var(--muted)' }}>{item.note}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="two-col">
        {/* Left: data entry */}
        <div className="card-dk">
          <div className="card-title">Enter Data Points</div>
          <div className="card-sub">Enter X and Y pairs. Regression is computed automatically when ≥2 points are entered.</div>

          <DataTable rows={rows} setRow={setRow} removeRow={removeRow} reg={reg} xLabel={cfg.xLabel} yLabel={cfg.yLabel} />

          <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
            <button onClick={addRow} style={{ background: 'rgba(58,184,212,0.1)', border: '1px solid rgba(58,184,212,0.28)', color: 'var(--accent2)', fontFamily: 'IBM Plex Mono', fontSize: 11, padding: '7px 14px', borderRadius: 4, cursor: 'pointer' }}>+ Add Row</button>
            <button onClick={clearAll} className="btn btn-danger" style={{ padding: '7px 14px', fontSize: 11, borderRadius: 4 }}>✕ Clear</button>
          </div>

          {/* Regression results */}
          {reg && (
            <div style={{ marginTop: 14, background: 'rgba(10,22,40,0.7)', border: '1px solid rgba(58,184,212,0.15)', borderRadius: 6, padding: '12px 14px' }}>
              <div className="section-tag" style={{ marginBottom: 10 }}>Regression Results</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                {[
                  { lbl: cfg.slopeLabel, val: reg.slope.toFixed(6),          unit: cfg.slopeUnit, col: cfg.slopeColor },
                  { lbl: cfg.intLabel,   val: reg.intercept.toExponential(4), unit: cfg.intUnit,   col: cfg.intColor },
                  { lbl: 'R² — Goodness of Fit', val: reg.r2.toFixed(6), unit: '', col: reg.r2>=0.95?'#3ec864':reg.r2>=0.85?'var(--accent)':'var(--red)' },
                  { lbl: 'Data Points', val: reg.n, unit: 'pts', col: 'var(--muted)' },
                ].map(item => (
                  <div key={item.lbl} style={{ background: 'rgba(16,30,56,0.8)', border: '1px solid rgba(58,184,212,0.1)', borderRadius: 4, padding: '8px 10px' }}>
                    <div style={{ fontFamily: 'IBM Plex Mono', fontSize: 9, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 3 }}>{item.lbl}</div>
                    <div style={{ fontFamily: 'IBM Plex Mono', fontSize: 13, fontWeight: 700, color: item.col }}>{item.val} <span style={{ fontSize: 9, opacity: .7 }}>{item.unit}</span></div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 10, fontFamily: 'IBM Plex Mono', fontSize: 11, color: 'var(--accent2)', textAlign: 'center' }}>
                y = {reg.slope.toFixed(4)}x {reg.intercept >= 0 ? '+' : '−'} {Math.abs(reg.intercept).toExponential(3)}  |  R² = {reg.r2.toFixed(4)}
              </div>
            </div>
          )}
        </div>

        {/* Right: chart */}
        <div className="card-dk">
          <div className="card-title">Live Plot</div>
          <div className="card-sub">Updates as you enter data. Regression line (amber) appears with ≥2 points.</div>
          <div style={{ height: 320, position: 'relative' }}>
            {validPts.length === 0 ? (
              <div className="chart-empty" style={{ height: '100%', flexDirection: 'column', gap: 8 }}>
                <span style={{ fontSize: 28 }}>📊</span>
                <span>Enter data points to see the plot.</span>
              </div>
            ) : (
              <canvas ref={chartRef} />
            )}
          </div>

          {/* Gas HO note */}
          {plotType === 'gas-ho' && (
            <div className="alert-info" style={{ marginTop: 12 }}>
              <strong>Gas H-O:</strong> Line has slope = −1. Y-intercept (x=0) = G (GIIP in scf). Formula: F/Eg = G − We/Eg → y = −x + G.
            </div>
          )}
          {plotType === 'pz' && (
            <div className="alert-info" style={{ marginTop: 12 }}>
              <strong>p/z method:</strong> Y-intercept = pi/zi. X-intercept (y=0) = G (GIIP). Slope m' = (pi/zi)/G (negative).
            </div>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 20, flexWrap: 'wrap' }}>
        <button className="btn btn-ghost" onClick={onBack}>← Back to Results</button>
        <button className="btn btn-teal" disabled={validPts.length < 2} onClick={() => onInterpret(reg, validPts, plotType)}>
          Interpret Graph →
        </button>
      </div>
    </div>
  );
}
