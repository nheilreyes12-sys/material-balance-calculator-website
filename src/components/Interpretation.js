import React, { useEffect, useRef } from 'react';
import { Chart, ScatterController, LinearScale, PointElement, LineElement, LineController, Tooltip, Legend } from 'chart.js';

Chart.register(ScatterController, LinearScale, PointElement, LineElement, LineController, Tooltip, Legend);

const PLOT_LABELS = {
  'oil-ho': { x: 'Eo+mEg+Ef,w (rb/STB)', y: 'F — Withdrawal (rb)', yCat: 'N (OOIP)', intCat: 'We (influx)' },
  'gas-ho': { x: 'We/Eg (scf)', y: 'F/Eg (scf)', yCat: 'slope=−1', intCat: 'G = y-intercept (GIIP)' },
  'pz':     { x: 'Gp (scf)', y: 'p/z (psia)', yCat: "slope m'", intCat: 'pi/zi' },
};

export default function Interpretation({ regression, points, plotType = 'oil-ho', onExport, onBack, onReset }) {
  const chartRef = useRef(null);
  const chartInst = useRef(null);
  const cfg = PLOT_LABELS[plotType] || PLOT_LABELS['oil-ho'];

  useEffect(() => {
    if (!chartRef.current || !points || points.length === 0) return;
    if (chartInst.current) { chartInst.current.destroy(); chartInst.current = null; }

    const xVals = points.map(p => p.x);
    const minX = Math.min(...xVals), maxX = Math.max(...xVals);
    const lineData = regression ? [
      { x: minX, y: regression.slope * minX + regression.intercept },
      { x: maxX, y: regression.slope * maxX + regression.intercept },
    ] : [];

    chartInst.current = new Chart(chartRef.current, {
      type: 'scatter',
      data: {
        datasets: [
          { label: 'Data Points', data: points, backgroundColor: 'rgba(58,184,212,0.85)', borderColor: '#3ab8d4', pointRadius: 8, pointHoverRadius: 11, showLine: false },
          ...(regression ? [{ label: `${cfg.yCat} = ${regression.slope.toFixed(4)}  (R²=${regression.r2.toFixed(4)})`, data: lineData, type: 'line', borderColor: 'rgba(232,160,32,0.95)', backgroundColor: 'transparent', borderWidth: 3, pointRadius: 0, showLine: true }] : []),
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: '#8a9ab0', font: { family: 'IBM Plex Mono', size: 10 }, padding: 10, boxWidth: 14 } },
          tooltip: { backgroundColor: '#0a1628', borderColor: 'rgba(58,184,212,0.2)', borderWidth: 1, titleColor: '#fafcff', bodyColor: '#8a9ab0', titleFont: { family: 'IBM Plex Mono', size: 10 }, bodyFont: { family: 'IBM Plex Mono', size: 10 }, padding: 8, callbacks: { label: ctx => ` x=${ctx.parsed.x.toFixed(6)}, y=${ctx.parsed.y.toFixed(6)}` } },
        },
        scales: {
          x: { title: { display: true, text: cfg.x, color: '#8a9ab0', font: { family: 'IBM Plex Mono', size: 10 } }, grid: { color: 'rgba(58,184,212,0.07)' }, ticks: { color: '#8a9ab0', font: { family: 'IBM Plex Mono', size: 10 } } },
          y: { title: { display: true, text: cfg.y, color: '#8a9ab0', font: { family: 'IBM Plex Mono', size: 10 } }, grid: { color: 'rgba(58,184,212,0.07)' }, ticks: { color: '#8a9ab0', font: { family: 'IBM Plex Mono', size: 10 } } },
        },
      },
    });
    return () => { if (chartInst.current) chartInst.current.destroy(); };
  }, [regression, points, plotType]);

  if (!regression) return <div className="alert-error">No regression data. Go back and enter ≥2 data points.</div>;

  const { slope: m, intercept: b, r2, n } = regression;
  const r2Quality = r2 >= 0.98 ? 'Excellent' : r2 >= 0.92 ? 'Good' : r2 >= 0.80 ? 'Moderate' : 'Poor';
  const r2Color   = r2 >= 0.95 ? '#3ec864' : r2 >= 0.85 ? 'var(--accent)' : 'var(--red)';

  // Plot-type specific findings
  const findings = plotType === 'gas-ho'
    ? `Gas Havlena-Odeh analysis: F/Eg = G − We/Eg (y = −x + G). Y-intercept = G = ${b.toExponential(4)} scf. The slope should be −1; computed slope = ${m.toFixed(4)} (${Math.abs(m + 1) < 0.1 ? 'consistent with theory ✓' : 'check data — expected ≈ −1'}). R² = ${r2.toFixed(4)} (${r2Quality} fit). ${n >= 4 ? 'Sufficient data points.' : 'More points would improve confidence.'}`
    : plotType === 'pz'
    ? `p/z plot: p/z = pi/zi − m'·Gp. Y-intercept (Gp=0) = pi/zi = ${b.toExponential(4)} psia. X-intercept (p/z=0) = G = ${Math.abs(b/m).toExponential(4)} scf. Slope m' = ${m.toFixed(6)} psia/scf (negative). R² = ${r2.toFixed(4)} (${r2Quality} fit). ${Math.abs(m+1)<0.3 ? '' : 'Straight line confirms volumetric gas reservoir assumption.'}`
    : `Oil Havlena-Odeh analysis: F = N(Eo+mEg+Ef,w) + We. Slope = N = ${m.toFixed(4)} MMSTB. Y-intercept = We = ${b.toExponential(4)} MMBBL. R² = ${r2.toFixed(4)} (${r2Quality} fit). ${Math.abs(b) < 0.001 * Math.abs(m) ? 'Near-zero intercept — negligible water drive.' : 'Non-zero intercept confirms active water influx.'} ${n >= 5 ? 'Sufficient data.' : 'More points recommended.'}`;

  const strategy = { Excellent: 'Excellent R² — model is valid. OOIP and drive indices are reliable.', Good: 'Good fit. Minor scatter may reflect measurement uncertainty. Computed N is reliable.', Moderate: 'Moderate fit — possible heterogeneity or variable water influx. Review PVT quality.', Poor: 'Poor fit — data may not conform to straight-line model. Review drive setup and data quality.' }[r2Quality];

  const tableData = points.map((p, i) => ({
    i: i + 1, x: p.x, y: p.y,
    yFit: m * p.x + b,
    res: p.y - (m * p.x + b),
  }));

  const handleExport = () => {
    const rows = tableData.map(r => `<tr><td>${r.i}</td><td>${r.x.toFixed(6)}</td><td>${r.y.toFixed(6)}</td><td>${r.yFit.toFixed(6)}</td><td>${r.res.toExponential(4)}</td></tr>`).join('');
    const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>ResSim Report</title>
<style>body{font-family:Georgia,serif;padding:32px;color:#1a1208}h1{font-size:22px}h2{font-size:16px;border-bottom:2px solid #8b1a1a;padding-bottom:4px;margin:22px 0 10px}table{width:100%;border-collapse:collapse;font-size:11px}th{background:#0a1628;color:#fff;padding:6px 10px;text-align:left}td{padding:5px 10px;border-bottom:1px solid #e2ddd0}.big{font-size:20px;font-weight:900;color:#8b1a1a}</style>
</head><body>
<h1>ABC's ResSim Lab — Graphical Analysis Report</h1>
<p>Generated: ${new Date().toLocaleString()}</p>
<h2>Plot Type: ${plotType === 'gas-ho' ? 'Gas Havlena-Odeh' : plotType === 'pz' ? 'p/z Method' : 'Oil Havlena-Odeh'}</h2>
<h2>Regression Results</h2>
<p>Slope = <span class="big">${m.toFixed(6)}</span> ${cfg.yCat}</p>
<p>Intercept = <span class="big">${b.toExponential(6)}</span> ${cfg.intCat}</p>
<p>R² = ${r2.toFixed(6)} (${r2Quality})</p>
<p>Equation: y = ${m.toFixed(4)}x ${b>=0?'+':'−'} ${Math.abs(b).toExponential(3)}</p>
<h2>Findings</h2><p>${findings}</p>
<h2>Interpretation</h2><p>${strategy}</p>
<h2>Data Table with Residuals</h2>
<table><thead><tr><th>#</th><th>X</th><th>Y Measured</th><th>Y Fitted</th><th>Residual</th></tr></thead>
<tbody>${rows}</tbody></table>
</body></html>`;
    const w = window.open('', '_blank');
    if (!w) { alert('Pop-up blocked. Allow pop-ups to export.'); return; }
    w.document.write(html);
    w.document.close();
    setTimeout(() => { w.focus(); w.print(); }, 500);
  };

  return (
    <div>
      <div style={{ textAlign: 'center', paddingBottom: 20 }}>
        <h3 style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 'clamp(18px,3vw,26px)', color: 'var(--white)', marginBottom: 4 }}>Graphical Analysis & Interpretation</h3>
        <p style={{ fontFamily: 'IBM Plex Mono', fontSize: 10, color: 'var(--muted)', letterSpacing: '.08em', textTransform: 'uppercase' }}>Straight-Line Analysis — Findings & Summary</p>
      </div>

      <div className="two-col" style={{ marginBottom: 20 }}>
        {/* Chart + findings */}
        <div className="card-dk">
          <div className="card-title">Plot Analysis</div>
          <div style={{ height: 280, position: 'relative', marginBottom: 14 }}>
            <canvas ref={chartRef} />
          </div>
          <div style={{ background: 'rgba(10,22,40,0.7)', border: '1px solid rgba(58,184,212,0.15)', borderLeft: '3px solid var(--accent2)', borderRadius: 5, padding: '12px 14px', fontSize: 13, color: 'rgba(240,235,224,0.85)', lineHeight: 1.75, fontStyle: 'italic' }}>
            "{findings}"
          </div>
        </div>

        {/* Summary */}
        <div className="card-dk">
          <div className="card-title">Summary</div>
          <p style={{ fontSize: 13, color: 'rgba(240,235,224,0.85)', lineHeight: 1.8, marginBottom: 14 }}>{strategy}</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            {[
              { lbl: cfg.yCat,                           val: `${m.toFixed(6)}`, col: '#3ec864' },
              { lbl: cfg.intCat,                         val: `${b.toExponential(6)}`, col: '#c084fc' },
              { lbl: `R² — ${r2Quality} fit`,            val: r2.toFixed(6), col: r2Color },
              { lbl: 'Data points',                      val: `${n}`, col: 'var(--muted)' },
              { lbl: 'Regression equation',              val: `y=${m.toFixed(4)}x ${b>=0?'+':'−'} ${Math.abs(b).toExponential(3)}`, col: 'var(--white)' },
              { lbl: 'Model validity',                   val: r2 >= 0.95 ? '✓ Valid' : '⚠ Review data', col: r2 >= 0.95 ? '#3ec864' : 'var(--accent)' },
            ].map(item => (
              <div key={item.lbl} className="cfg-row">
                <span className="cfg-key text-xs">{item.lbl}</span>
                <span style={{ fontFamily: 'IBM Plex Mono', fontSize: 10, color: item.col, fontWeight: 600 }}>{item.val}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Data table */}
      <div className="card-dk" style={{ marginBottom: 20 }}>
        <div className="card-title" style={{ marginBottom: 12 }}>Data Table with Fitted Values & Residuals</div>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                {['#', `X (${cfg.x})`, `Y Measured (${cfg.y})`, `Y Fitted`, 'Residual'].map(h => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tableData.map(row => (
                <tr key={row.i}>
                  <td style={{ color: 'var(--muted)', textAlign: 'center' }}>{row.i}</td>
                  <td style={{ color: 'var(--accent2)' }}>{row.x.toFixed(6)}</td>
                  <td style={{ color: 'var(--accent)' }}>{row.y.toFixed(6)}</td>
                  <td style={{ color: '#3ec864' }}>{row.yFit.toFixed(6)}</td>
                  <td style={{ color: Math.abs(row.res) > 0.05 * Math.abs(row.y) ? 'var(--accent)' : 'var(--muted)' }}>{row.res.toExponential(4)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
        <button className="btn btn-ghost" onClick={onBack}>← Back to Plot</button>
        <button className="btn btn-amber" onClick={handleExport}>⬇ Export Report PDF</button>
        <button className="btn btn-ghost" onClick={onReset}>↺ New Problem</button>
      </div>
    </div>
  );
}
