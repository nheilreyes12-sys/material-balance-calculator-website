import { useEffect, useRef } from "react";

/* ══════════════════════════════════════════════════════════════
   RESULTS.JSX  — Full Solution, Interpretation & PDF Export
   Receives: { resultData } prop from InputData.jsx
   resultData shape:
   {
     tab, subTab, resType,          // context
     inputParams,                   // { key: { label, unit, value, mode } }
     computedRows,                  // array of row objects with _F, _Eo, _Eg, _Efw, _X, _Y, _dp
     solverResult,                  // steps[], driveIndices?, answer?
     reg,                           // { slope, intercept, r2 } | null
     N_result, We_result,           // graphing results
     sharedVals, sharedModes,       // initial conditions for graphing
     gasMode,                       // for gas graphing tabs
     G_result,                      // gas GIIP
   }
══════════════════════════════════════════════════════════════ */

const css = `
@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Syne:wght@600;700;800&display=swap');
:root{
  --bg:#0d0f14;--surf:#13161e;--card:#191d28;--bdr:#252a38;
  --acc:#f0a500;--acc2:#3ab8d4;--grn:#3dd68c;--red:#f05252;
  --pur:#a78bfa;--wht:#e8eaf0;--mut:#6b7280;--mut2:#4b5563;
}
*{box-sizing:border-box;margin:0;padding:0}
body{background:var(--bg);color:var(--wht);font-family:'IBM Plex Mono',monospace;font-size:13px}

/* ── RESULTS PAGE ── */
.results-page{min-height:100vh;padding:24px;max-width:1100px;margin:0 auto}
.results-topbar{display:flex;align-items:center;gap:12px;margin-bottom:24px;flex-wrap:wrap}
.results-title{font-family:'Syne',sans-serif;font-size:20px;font-weight:800;color:var(--wht);flex:1}
.results-badge{font-size:10px;background:rgba(61,214,140,.15);border:1px solid rgba(61,214,140,.3);color:var(--grn);padding:4px 12px;border-radius:20px;letter-spacing:.06em;font-weight:600;text-transform:uppercase}
.btn-pdf{background:var(--acc);color:#000;border:none;border-radius:7px;font-family:'IBM Plex Mono',monospace;font-size:11px;font-weight:700;padding:10px 20px;cursor:pointer;letter-spacing:.05em;transition:background .15s}
.btn-pdf:hover{background:#ffb82e}
.btn-back{background:transparent;border:1px solid var(--bdr);color:var(--mut);border-radius:7px;font-family:'IBM Plex Mono',monospace;font-size:11px;font-weight:600;padding:10px 20px;cursor:pointer;letter-spacing:.04em;transition:all .15s}
.btn-back:hover{border-color:var(--acc2);color:var(--acc2)}

/* ── SECTION CARDS ── */
.rsec{background:var(--card);border:1px solid var(--bdr);border-radius:12px;margin-bottom:18px;overflow:hidden}
.rsec-header{padding:14px 20px;border-bottom:1px solid var(--bdr);display:flex;align-items:center;gap:10px}
.rsec-num{width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;background:rgba(240,165,0,.15);color:var(--acc);flex-shrink:0;border:1px solid rgba(240,165,0,.3)}
.rsec-title{font-family:'Syne',sans-serif;font-size:13px;font-weight:700;color:var(--wht)}
.rsec-sub{font-size:10px;color:var(--mut);margin-left:auto}
.rsec-body{padding:18px 20px}

/* ── INPUT TABLE ── */
.inp-table{width:100%;border-collapse:collapse;font-size:11px}
.inp-table th{background:var(--surf);color:var(--acc2);font-size:9px;letter-spacing:.1em;text-transform:uppercase;padding:7px 12px;border:1px solid var(--bdr);text-align:left}
.inp-table td{padding:6px 12px;border:1px solid var(--bdr);color:var(--wht);vertical-align:top}
.inp-table td.key-col{color:var(--acc);font-weight:600;white-space:nowrap}
.inp-table td.val-col{color:var(--grn);font-weight:600;font-family:'IBM Plex Mono',monospace}
.inp-table td.unit-col{color:var(--mut2);font-size:10px}
.inp-table td.status-ni{color:var(--mut);font-style:italic}

/* ── FORMULA STEPS ── */
.fstep{margin-bottom:12px;padding:12px 16px;border-radius:8px}
.fstep.original{background:rgba(58,184,212,.06);border-left:3px solid var(--acc2)}
.fstep.removed{background:rgba(240,82,82,.06);border-left:3px solid var(--red)}
.fstep.simplified{background:rgba(167,139,250,.07);border-left:3px solid var(--pur)}
.fstep.breakdown{background:rgba(61,214,140,.05);border-left:3px solid var(--grn)}
.fstep.substituted{background:rgba(240,165,0,.06);border-left:3px solid var(--acc)}
.fstep.rearranged{background:rgba(58,184,212,.08);border-left:3px solid var(--acc2)}
.fstep.answer{background:rgba(61,214,140,.10);border-left:4px solid var(--grn)}
.fstep-lbl{font-size:9px;letter-spacing:.14em;text-transform:uppercase;color:var(--mut);margin-bottom:6px;font-weight:600}
.fstep-eq{font-size:12px;line-height:2;color:var(--wht);white-space:pre-wrap;word-break:break-word;font-family:'IBM Plex Mono',monospace}
.answer-big{font-family:'Syne',sans-serif;font-size:28px;font-weight:800;color:var(--grn);margin-top:6px}

/* ── RESULTS GRID ── */
.res-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px;margin-bottom:16px}
.res-card{background:var(--surf);border:1px solid var(--bdr);border-radius:8px;padding:14px 16px}
.res-card.highlight{border-color:var(--grn);background:rgba(61,214,140,.06)}
.res-card.highlight2{border-color:var(--acc2);background:rgba(58,184,212,.06)}
.res-card.warn{border-color:var(--acc)}
.res-lbl{font-size:9px;color:var(--mut);text-transform:uppercase;letter-spacing:.1em;margin-bottom:6px}
.res-val{font-family:'Syne',sans-serif;font-size:20px;font-weight:800;color:var(--grn)}
.res-val.amber{color:var(--acc)}
.res-val.blue{color:var(--acc2)}
.res-val.pur{color:var(--pur)}
.res-unit{font-size:10px;color:var(--mut);margin-top:2px}

/* ── DATA TABLE ── */
.dtable{width:100%;border-collapse:collapse;font-size:10px;overflow-x:auto}
.dtable th{background:var(--surf);color:var(--acc2);font-size:9px;letter-spacing:.08em;text-transform:uppercase;padding:7px 8px;border:1px solid var(--bdr);white-space:nowrap;text-align:left}
.dtable td{padding:5px 8px;border:1px solid var(--bdr);color:var(--wht);font-family:'IBM Plex Mono',monospace}
.dtable td.grn{color:var(--grn);font-weight:600}
.dtable td.amb{color:var(--acc);font-weight:600}

/* ── DRIVE BARS ── */
.dibars{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:12px}
.dicard{background:var(--surf);border:1px solid var(--bdr);border-radius:8px;padding:12px;text-align:center}
.dilbl{font-size:9px;color:var(--mut);text-transform:uppercase;letter-spacing:.07em;margin-bottom:4px}
.dival{font-size:18px;font-weight:700}
.dibar{height:5px;background:var(--bdr);border-radius:3px;margin-top:8px}
.difill{height:100%;border-radius:3px;transition:width .5s}

/* ── INTERPRETATION ── */
.interp-box{background:rgba(240,165,0,.05);border:1px solid rgba(240,165,0,.2);border-radius:10px;padding:18px 20px;margin-bottom:12px}
.interp-box.info{background:rgba(58,184,212,.05);border-color:rgba(58,184,212,.2)}
.interp-box.success{background:rgba(61,214,140,.05);border-color:rgba(61,214,140,.2)}
.interp-title{font-family:'Syne',sans-serif;font-size:12px;font-weight:700;color:var(--acc);margin-bottom:10px;display:flex;align-items:center;gap:8px}
.interp-title.info{color:var(--acc2)}
.interp-title.success{color:var(--grn)}
.interp-text{font-size:11px;color:var(--wht);line-height:2;white-space:pre-line}
.interp-list{list-style:none;padding:0;margin:0}
.interp-list li{font-size:11px;color:var(--wht);line-height:1.9;padding-left:16px;position:relative}
.interp-list li::before{content:'▸';position:absolute;left:0;color:var(--acc);font-size:10px}
.interp-list li.info::before{color:var(--acc2)}
.interp-list li.success::before{color:var(--grn)}
.interp-list li.warn::before{color:var(--red)}

/* ── PRINT / PDF ── */
@media print {
  @page { size: A4; margin: 18mm 14mm; }
  body { background: #fff !important; color: #1a1a1a !important; font-size:11px }
  .no-print { display: none !important }
  .results-page { padding: 0; max-width: 100% }
  .rsec { border: 1px solid #ccc; border-radius: 6px; margin-bottom: 14px; page-break-inside: avoid }
  .rsec-header { background: #f5f5f5 !important; border-bottom: 1px solid #ddd }
  .rsec-title, .results-title { color: #1a1a1a !important }
  .rsec-num { background: #e8f4e8 !important; color: #2d7a2d !important; border-color: #2d7a2d !important }
  .fstep { border-radius: 4px; page-break-inside: avoid; margin-bottom: 8px }
  .fstep.original { background: #e8f4fb !important; border-left-color: #2980b9 !important }
  .fstep.simplified { background: #f0ecfb !important; border-left-color: #8e44ad !important }
  .fstep.substituted { background: #fef9e7 !important; border-left-color: #d4ac0d !important }
  .fstep.answer { background: #e8f8e8 !important; border-left-color: #27ae60 !important }
  .fstep.breakdown { background: #eafaf1 !important; border-left-color: #27ae60 !important }
  .fstep.rearranged { background: #e8f4fb !important; border-left-color: #2980b9 !important }
  .fstep.removed { background: #fdf0f0 !important; border-left-color: #e74c3c !important }
  .fstep-lbl { color: #555 !important }
  .fstep-eq { color: #1a1a1a !important; font-size: 11px }
  .answer-big { color: #27ae60 !important }
  .res-card { background: #fafafa !important; border: 1px solid #ddd !important }
  .res-card.highlight { background: #e8f8e8 !important }
  .res-card.highlight2 { background: #e8f4fb !important }
  .res-lbl { color: #777 !important }
  .res-val { color: #2d7a2d !important; font-size: 16px }
  .res-val.amber { color: #b7770d !important }
  .res-val.blue { color: #1a6b8a !important }
  .res-unit { color: #888 !important }
  .inp-table th { background: #f0f0f0 !important; color: #333 !important }
  .inp-table td { color: #1a1a1a !important }
  .inp-table td.key-col { color: #b7770d !important }
  .inp-table td.val-col { color: #27ae60 !important }
  .dtable th { background: #f0f0f0 !important; color: #333 !important }
  .dtable td { color: #1a1a1a !important }
  .dtable td.grn { color: #27ae60 !important }
  .dtable td.amb { color: #b7770d !important }
  .interp-box { background: #fffbe6 !important; border-color: #d4ac0d !important }
  .interp-box.info { background: #ebf5fb !important; border-color: #1a6b8a !important }
  .interp-box.success { background: #eafaf1 !important; border-color: #27ae60 !important }
  .interp-title { color: #b7770d !important }
  .interp-title.info { color: #1a6b8a !important }
  .interp-title.success { color: #27ae60 !important }
  .interp-text, .interp-list li { color: #1a1a1a !important }
  .interp-list li::before { color: #b7770d !important }
  .dicard { background: #fafafa !important; border: 1px solid #ccc !important }
  .dilbl { color: #777 !important }
  .dibars { gap: 5px }
  .pdf-formula-section { page-break-before: always }
}
`;

function fmtN(v, sig = 6) {
  if (!isFinite(v)) return 'N/A';
  if (v === 0) return '0';
  const abs = Math.abs(v);
  if (abs < 1e-4 || abs >= 1e10) return v.toExponential(4);
  if (abs >= 1e6) return v.toLocaleString(undefined, { maximumFractionDigits: 2 });
  const dec = Math.max(0, sig - Math.floor(Math.log10(abs)) - 1);
  return parseFloat(v.toFixed(Math.min(dec, 8))).toString();
}

/* ── INTERPRETATION ENGINE ── */
function generateInterpretation(resultData) {
  const { tab, subTab, resType, solverResult, reg, N_result, We_result, G_result, sharedVals, computedRows } = resultData;
  const items = [];

  if (tab === 'oil' && subTab === 'graph') {
    // Graphing interpretation
    const N = N_result;
    const We = We_result;
    const r2 = reg ? reg.r2 : null;
    const isSat = resType === 'saturated';

    if (isFinite(N) && N > 0) {
      items.push({ type: 'success', text: `The original oil in place (N) was determined to be ${fmtN(N)} STB through material balance graphical analysis.` });
      items.push({ type: 'info', text: `This value was obtained as the slope of the best-fit line on the F vs (${isSat ? 'Eo+Eg+Ef,w' : 'Eo+Ef,w'}) plot.` });
    }
    if (isFinite(We)) {
      if (Math.abs(We) < 1e3) {
        items.push({ type: 'info', text: `The y-intercept (We ≈ ${fmtN(We)} RB) is approximately zero, indicating a volumetric reservoir with negligible water influx.` });
      } else {
        items.push({ type: 'warn', text: `The y-intercept suggests significant cumulative water influx (We ≈ ${fmtN(We)} RB). The reservoir exhibits active aquifer support.` });
      }
    }
    if (r2 !== null) {
      if (r2 > 0.99) items.push({ type: 'success', text: `Excellent linear fit (R² = ${r2.toFixed(5)}). The data points closely follow the MBE linear relationship, confirming the reservoir model is appropriate.` });
      else if (r2 > 0.95) items.push({ type: 'info', text: `Good linear fit (R² = ${r2.toFixed(5)}). The material balance model is generally valid, though some deviation exists.` });
      else items.push({ type: 'warn', text: `Poor linear fit (R² = ${r2.toFixed(5)}). The scatter suggests possible unaccounted drive mechanisms, data inconsistencies, or an inappropriate reservoir model.` });
    }
    if (isSat) {
      items.push({ type: 'info', text: `Saturated reservoir analysis (P < Pb): Gas liberation drives production. The Eg term captures the energy from dissolved gas coming out of solution.` });
    } else {
      items.push({ type: 'info', text: `Undersaturated reservoir analysis (P > Pb): Reservoir is above bubble point. Only liquid expansion and rock/water compressibility drive production (Eg = 0).` });
    }
    return items;
  }

  if (tab === 'gas' && ['pz','bg','feg'].includes(subTab || '')) {
    if (isFinite(G_result) && G_result > 0) {
      items.push({ type: 'success', text: `Gas Initially In Place (G) = ${fmtN(G_result)} scf was determined using the ${subTab === 'pz' ? 'P/Z' : subTab === 'bg' ? 'Bg (F vs Eg)' : 'F/Eg'} method.` });
    }
    if (subTab === 'pz') items.push({ type: 'info', text: `P/Z method: The linear decline of P/Z vs Gp extrapolates to P/Z = 0 at abandonment. The x-intercept gives G directly.` });
    if (subTab === 'feg') items.push({ type: 'warn', text: `F/Eg method indicates aquifer support. The y-intercept = G and scatter from linearity reflects water influx magnitude.` });
    const r2 = reg ? reg.r2 : null;
    if (r2 !== null) {
      if (r2 > 0.99) items.push({ type: 'success', text: `Excellent fit quality (R² = ${r2.toFixed(5)}) — high confidence in the GIIP estimate.` });
      else if (r2 > 0.95) items.push({ type: 'info', text: `Acceptable fit (R² = ${r2.toFixed(5)}). Review data quality for any outliers.` });
      else items.push({ type: 'warn', text: `Low R² = ${r2.toFixed(5)} — the linear assumption may not hold. Check for aquifer effects or data errors.` });
    }
    return items;
  }

  if (!solverResult) return [];

  const answer = solverResult.answer;
  const driveIndices = solverResult.driveIndices;

  if (tab === 'oil') {
    if (answer && answer.key === 'N') {
      items.push({ type: 'success', text: `Original Oil In Place (OOIP) N = ${fmtN(answer.val)} STB.\nThis is the volumetric estimate of recoverable oil within the reservoir boundaries.` });
    }
    if (answer && answer.key === 'Np') {
      items.push({ type: 'success', text: `Cumulative Oil Production Np = ${fmtN(answer.val)} STB.\nThis is the expected cumulative oil recovery consistent with the given reservoir conditions.` });
    }
    if (answer && answer.key === 'We') {
      const weVal = answer.val;
      if (weVal > 0) items.push({ type: 'info', text: `Cumulative Water Influx We = ${fmtN(weVal)} RB.\nPositive We confirms active aquifer drive supporting reservoir pressure.` });
      else items.push({ type: 'warn', text: `Negative We result — check inputs. We should be positive for aquifer influx.` });
    }
    items.push({ type: 'info', text: `The oil reservoir material balance equation accounts for:\n  • Fluid expansion (Bo vs Boi)\n  • Dissolved gas liberation (Rsi − Rs) × Bg\n  • Gas cap expansion if present (m > 0)\n  • Rock and connate water compressibility\n  • Water influx and injection` });
  }

  if (tab === 'gas') {
    if (answer && answer.key === 'G') {
      items.push({ type: 'success', text: `Gas Initially In Place (GIIP) G = ${fmtN(answer.val)} scf.\nThis represents the total gas volume at initial reservoir conditions.` });
    }
    if (answer && answer.key === 'Gp') {
      items.push({ type: 'success', text: `Cumulative Gas Production Gp = ${fmtN(answer.val)} scf.\nThis is the recoverable gas volume consistent with the given pressure depletion.` });
    }
  }

  if (tab === 'drive' && driveIndices) {
    const { DDI, SDI, WDI, EDI, total } = driveIndices;
    const dominant = [['Depletion Drive (DDI)', DDI], ['Gas Cap Drive (SDI)', SDI], ['Water Drive (WDI)', WDI], ['Expansion Drive (EDI)', EDI]]
      .sort((a, b) => b[1] - a[1])[0];
    items.push({ type: 'success', text: `Drive Mechanism Index Sum = ${(total * 100).toFixed(2)}%\n${total > 0.98 && total < 1.02 ? '✓ Sum ≈ 1.0 — material balance is consistent.' : '⚠ Sum ≠ 1.0 — verify input values.'}` });
    items.push({ type: 'info', text: `Dominant Drive Mechanism: ${dominant[0]} (${(dominant[1] * 100).toFixed(2)}%)\n\nThis means reservoir energy is primarily supplied by ${dominant[0].toLowerCase()}.` });
    if (DDI > 0.6) items.push({ type: 'warn', text: `High Depletion Drive Index (${(DDI * 100).toFixed(2)}%) — expect rapid pressure decline without secondary recovery. Consider water or gas injection to maintain pressure.` });
    if (WDI > 0.5) items.push({ type: 'success', text: `Strong Water Drive (${(WDI * 100).toFixed(2)}%) — aquifer support maintains reservoir pressure. Monitor water production (WOR) closely.` });
    if (SDI > 0.3) items.push({ type: 'info', text: `Significant Gas Cap Drive (${(SDI * 100).toFixed(2)}%) — gas expansion supplements recovery. Avoid gas cap penetration during production.` });
  }

  if (tab === 'fgs') {
    if (answer && answer.key === 'Sg') {
      const sg = answer.val;
      items.push({ type: 'success', text: `Free Gas Saturation Sg = ${fmtN(sg)} (${(sg * 100).toFixed(3)}%)` });
      if (sg < 0.03) items.push({ type: 'info', text: `Sg < 3% — gas saturation is below critical level. Free gas is immobile; reservoir pressure may still be near bubble point.` });
      else if (sg < 0.15) items.push({ type: 'info', text: `Sg is moderate (${(sg * 100).toFixed(1)}%). Some free gas mobility expected. Monitor GOR trends.` });
      else items.push({ type: 'warn', text: `High free gas saturation (${(sg * 100).toFixed(1)}%). Significant gas breakout has occurred. Producing GOR will be elevated.` });
    }
  }

  if (tab === 'rf') {
    if (answer && answer.key === 'RF') {
      const rf = answer.val;
      items.push({ type: 'success', text: `Recovery Factor RF = ${fmtN(rf)} (${(rf * 100).toFixed(4)}%)` });
      if (rf < 0.05) items.push({ type: 'warn', text: `Very low recovery factor (< 5%). This may indicate very low compressibility drive or undersaturated reservoir with minimal pressure drop.` });
      else if (rf < 0.15) items.push({ type: 'info', text: `Typical primary recovery range for volumetric undersaturated reservoir (5–15%).` });
      else if (rf < 0.35) items.push({ type: 'info', text: `Good recovery factor. Suggests strong natural drive or significant pressure maintenance.` });
      else items.push({ type: 'success', text: `Excellent recovery factor (> 35%). Strong drive mechanism or effective pressure maintenance strategy.` });
    }
  }

  return items;
}

/* ── FORMULA REFERENCE (print-formatted, proper math notation) ── */
function FormulaReference({ tab, subTab, resType }) {
  const isSat = resType === 'saturated';
  const formulas = [];

  if (tab === 'oil' && subTab === 'graph') {
    formulas.push({
      title: 'Material Balance Equation (General)',
      eq: 'F = N(Eo + Eg + Ef,w) + We',
      note: isSat ? 'Saturated Reservoir (P < Pb)' : 'Undersaturated Reservoir (P > Pb): Eg = 0, m = 0',
    });
    formulas.push({ title: 'Fluid Withdrawal (Y-axis)', eq: 'F = Np · Bo + Wp · Bw' });
    formulas.push({ title: 'Oil Expansion Term', eq: isSat ? 'Eo = (Bo − Boi) + (Rsi − Rs) · Bg' : 'Eo = Bo − Boi' });
    if (isSat) formulas.push({ title: 'Solution Gas Expansion', eq: 'Eg = (Rsi − Rs) · Bg' });
    formulas.push({ title: 'Rock & Water Compressibility', eq: isSat ? 'Ef,w = Boi · (1 + m) · [(Swi · Cw + Cf) / (1 − Swi)] · Δp' : 'Ef,w = Boi · [(Swi · Cw + Cf) / (1 − Swi)] · Δp' });
    formulas.push({ title: 'Pressure Drop', eq: 'Δp = Pi − P̄r' });
    formulas.push({ title: 'Slope (OOIP)', eq: 'N = (Y₂ − Y₁) / (X₂ − X₁)   [two-point method]' });
    formulas.push({ title: 'Linear Regression', eq: 'N = slope of F vs (Eo + ' + (isSat ? 'Eg + ' : '') + 'Ef,w)\nWe = y-intercept' });
  } else if (tab === 'oil') {
    if (subTab === 'bt') {
      formulas.push({ title: 'MBE using Total FVF (Bt)', eq: 'N = [Np(Bt + (Rp − Rsi)Bg) − (We − WpBw) − GinjBginj − WinjBwi]\n    / [(Bt − Bti) + mBoi(Bg/Bgi − 1) + Boi(1+m)(SwiCw+Cf)/(1−Swi)·Δp]' });
      formulas.push({ title: 'Total FVF', eq: 'Bt = Bo + (Rsi − Rs) · Bg' });
    } else {
      formulas.push({ title: 'General Oil MBE', eq: 'N = [Np(Bo + (Rp − Rs)Bg) − (We − WpBw) − GinjBginj − WinjBwi]\n    / [(Bo − Boi) + (Rsi − Rs)Bg + mBoi(Bg/Bgi − 1) + Boi(1+m)(SwiCw+Cf)/(1−Swi)·Δp]' });
    }
    formulas.push({ title: 'Gas FVF (if calculated)', eq: 'Bg = 0.02827 × (Z × T) / P   [rb/scf]' });
    formulas.push({ title: 'Producing GOR (if calculated)', eq: 'Rp = Gp / Np   [scf/STB]' });
  } else if (tab === 'gas') {
    formulas.push({ title: 'General Gas MBE', eq: 'G = [Gp · Bg − (We − Wp · Bw)]\n    / [(Bg − Bgi) + Bgi · (Cw + Cf) / (1 − Swi) · Δp]' });
    formulas.push({ title: 'Gas FVF', eq: 'Bg = 0.02827 × (Z × T) / P   [rb/scf]' });
  } else if (tab === 'drive') {
    formulas.push({ title: 'Drive Index Equations', eq: 'DDI + SDI + WDI + EDI = 1\nA = Np · (Bt + (Rp − Rsi) · Bg)\nDDI = N(Bt − Bti) / A\nSDI = N · m · Bti · (Bg/Bgi − 1) / A\nWDI = (We − Wp · Bw) / A\nEDI = N · Boi · (1+m) · [(SwiCw + Cf)/(1 − Swi)] · Δp / A' });
  } else if (tab === 'fgs') {
    if (subTab === 'rp') {
      formulas.push({ title: 'Free Gas Saturation (with Rp)', eq: 'Sg = N · [(Rsi − Rs) − Np · (Rp − Rs)] · Bg\n     / [(1 − Sw) · N · Boi]' });
    } else {
      formulas.push({ title: 'Free Gas Saturation (Oil Shrinkage)', eq: 'Sg = 1 − (1 − Np/N) · (Bo/Boi) · (1 − Swc)' });
    }
  } else if (tab === 'rf') {
    if (subTab === 'us') {
      formulas.push({ title: 'Recovery Factor — Undersaturated', eq: 'RF = Np/N = Boi · Ce · ΔP / Bo\nCe = (Co · So + Cw · Swi + Cf) / (1 − Swi)\nCo = (Bo − Boi) / (Boi · ΔP)\nSo = 1 − Swi' });
    } else {
      formulas.push({ title: 'Recovery Factor — Saturated', eq: 'RF = Numerator / Denominator\nNumerator = (Bo − Boi) + (Rsi − Rs)Bg + mBoi(Bg/Bgi−1) + Boi(1+m)(SwiCw+Cf)/(1−Swi)·Δp\nDenominator = (Bo + (Rp−Rs)Bg) − (We−WpBw)/Np − GinjBginj/Np' });
    }
  }

  return (
    <div style={{ marginTop: 8 }}>
      {formulas.map((f, i) => (
        <div key={i} style={{
          background: 'var(--surf)', border: '1px solid var(--bdr)', borderRadius: 8,
          padding: '12px 16px', marginBottom: 10
        }}>
          <div style={{ fontSize: 9, color: 'var(--mut)', textTransform: 'uppercase', letterSpacing: '.1em', marginBottom: 6, fontWeight: 600 }}>{f.title}</div>
          <pre style={{ fontSize: 12, color: 'var(--acc2)', fontFamily: 'IBM Plex Mono, monospace', whiteSpace: 'pre-wrap', lineHeight: 2 }}>{f.eq}</pre>
          {f.note && <div style={{ fontSize: 10, color: 'var(--acc)', marginTop: 4, fontStyle: 'italic' }}>{f.note}</div>}
        </div>
      ))}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   MAIN RESULTS COMPONENT
══════════════════════════════════════════════════════════════ */
export default function Results({ resultData, onBack }) {
  const printRef = useRef(null);

  const handlePrint = () => {
    window.print();
  };

  if (!resultData) {
    return (
      <>
        <style>{css}</style>
        <div className="results-page">
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--mut)' }}>
            No result data available. Please solve a problem first.
            <br /><br />
            <button className="btn-back" onClick={onBack}>← Go Back</button>
          </div>
        </div>
      </>
    );
  }

  const {
    tab, subTab, resType, inputParams, computedRows, solverResult,
    reg, N_result, We_result, G_result, sharedVals, sharedModes, gasMode
  } = resultData;

  const interpretations = generateInterpretation(resultData);
  const isOilGraph = tab === 'oil' && subTab === 'graph';
  const isGasGraph = tab === 'gas' && ['pz', 'bg', 'feg'].includes(gasMode || '');

  const tabLabel = {
    oil: 'Oil Reservoir MBE',
    gas: 'Gas Reservoir MBE',
    drive: 'Drive Mechanism Analysis',
    fgs: 'Free Gas Saturation',
    rf: 'Recovery Factor',
  }[tab] || 'MBE Analysis';

  const subLabel = isOilGraph
    ? `Graphical Method — ${resType === 'saturated' ? 'Saturated (P<Pb)' : 'Undersaturated (P>Pb)'}`
    : isGasGraph
    ? `Gas Graphical — ${gasMode === 'pz' ? 'P/Z Method' : gasMode === 'bg' ? 'Bg Method' : 'F/Eg Method'}`
    : subTab === 'bt' ? 'Bt (Two-Phase FVF)'
    : subTab === 'std' ? 'Standard (Bo/Boi)'
    : subTab === 'us' ? 'Undersaturated'
    : subTab === 's' ? 'Saturated'
    : subTab === 'rp' ? 'With Rp'
    : subTab === 'shrink' ? 'Oil Shrinkage'
    : '';

  const today = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <>
      <style>{css}</style>
      <div className="results-page" ref={printRef}>

        {/* ── TOP BAR ── */}
        <div className="results-topbar no-print">
          <button className="btn-back" onClick={onBack}>← Back to Calculator</button>
          <div className="results-title">Full Solution Report</div>
          <span className="results-badge">✓ Computed</span>
          <button className="btn-pdf" onClick={handlePrint}>⬇ Export PDF</button>
        </div>

        {/* ── PRINT HEADER ── */}
        <div style={{ display: 'none' }} className="pdf-header">
          <div style={{ textAlign: 'center', marginBottom: 20, borderBottom: '2px solid #333', paddingBottom: 12 }}>
            <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 800, color: '#1a1a1a' }}>
              Reservoir Material Balance — Full Solution Report
            </div>
            <div style={{ fontSize: 11, color: '#555', marginTop: 4 }}>
              {tabLabel} &nbsp;|&nbsp; {subLabel} &nbsp;|&nbsp; Generated: {today}
            </div>
          </div>
        </div>

        {/* ── SECTION 1: PROBLEM CONTEXT ── */}
        <div className="rsec">
          <div className="rsec-header">
            <div className="rsec-num">1</div>
            <div className="rsec-title">Problem Context &amp; Analysis Type</div>
            <div className="rsec-sub">{today}</div>
          </div>
          <div className="rsec-body">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 10 }}>
              {[
                ['Analysis Type', tabLabel],
                ['Method', subLabel || '—'],
                ['Reservoir Type', resType ? (resType === 'saturated' ? 'Saturated (P < Pb)' : 'Undersaturated (P > Pb)') : '—'],
              ].map(([lbl, val]) => (
                <div key={lbl} style={{ background: 'var(--surf)', borderRadius: 7, padding: '10px 14px', border: '1px solid var(--bdr)' }}>
                  <div style={{ fontSize: 9, color: 'var(--mut)', textTransform: 'uppercase', letterSpacing: '.08em', marginBottom: 4 }}>{lbl}</div>
                  <div style={{ fontSize: 12, color: 'var(--wht)', fontWeight: 600 }}>{val}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── SECTION 2: INPUT DATA ── */}
        {inputParams && Object.keys(inputParams).length > 0 && (
          <div className="rsec">
            <div className="rsec-header">
              <div className="rsec-num">2</div>
              <div className="rsec-title">Input Data — Known Values</div>
              <div className="rsec-sub">{Object.values(inputParams).filter(p => p.mode === 'input' || p.mode === 'calculate').length} values provided</div>
            </div>
            <div className="rsec-body">
              <div style={{ overflowX: 'auto' }}>
                <table className="inp-table">
                  <thead>
                    <tr>
                      <th>Parameter</th>
                      <th>Description</th>
                      <th>Value</th>
                      <th>Unit</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(inputParams).map(([k, p]) => (
                      <tr key={k}>
                        <td className="key-col">{p.label || k}</td>
                        <td style={{ color: 'var(--mut)', fontSize: 10 }}>{p.hint || '—'}</td>
                        <td className={p.mode === 'not-included' ? 'status-ni' : 'val-col'}>
                          {p.mode === 'not-included' ? 'Not Included' : p.mode === 'unknown' ? '? (solving)' : (p.value || '—')}
                        </td>
                        <td className="unit-col">{p.unit || '—'}</td>
                        <td style={{ fontSize: 10, color: p.mode === 'unknown' ? 'var(--acc)' : p.mode === 'not-included' ? 'var(--mut2)' : 'var(--grn)' }}>
                          {p.mode === 'unknown' ? '⇧ Solving' : p.mode === 'not-included' ? 'Excluded' : p.mode === 'input' ? 'Given' : 'Calculated'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ── SECTION 2b: GRAPHING INITIAL CONDITIONS ── */}
        {(isOilGraph || isGasGraph) && sharedVals && (
          <div className="rsec">
            <div className="rsec-header">
              <div className="rsec-num" style={{ background: 'rgba(58,184,212,.15)', color: 'var(--acc2)', borderColor: 'rgba(58,184,212,.3)' }}>2</div>
              <div className="rsec-title">Initial Conditions &amp; Time-Step Data</div>
            </div>
            <div className="rsec-body">
              <div style={{ fontSize: 11, color: 'var(--acc)', marginBottom: 10, fontWeight: 600 }}>Initial Conditions (constant):</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(160px,1fr))', gap: 8, marginBottom: 16 }}>
                {Object.entries(sharedVals).filter(([k, v]) => v !== '' && v !== undefined).map(([k, v]) => (
                  <div key={k} style={{ background: 'var(--surf)', borderRadius: 6, padding: '8px 12px', border: '1px solid var(--bdr)' }}>
                    <div style={{ fontSize: 9, color: 'var(--mut)', marginBottom: 2 }}>{k}</div>
                    <div style={{ fontSize: 12, color: 'var(--grn)', fontWeight: 600, fontFamily: 'IBM Plex Mono' }}>{v}</div>
                  </div>
                ))}
              </div>

              {computedRows && computedRows.length > 0 && (
                <>
                  <div style={{ fontSize: 11, color: 'var(--acc)', marginBottom: 8, fontWeight: 600 }}>Time-Step Computed Values:</div>
                  <div style={{ overflowX: 'auto' }}>
                    <table className="dtable">
                      <thead>
                        <tr>
                          <th>Step</th>
                          <th>P̄avg</th>
                          <th>Np</th>
                          <th>Bo</th>
                          {resType === 'saturated' && <><th>Rs</th><th>Bg</th></>}
                          <th>Δp</th>
                          <th className="grn">F (Y)</th>
                          <th>Eo</th>
                          {resType === 'saturated' && <th>Eg</th>}
                          <th>Ef,w</th>
                          <th className="amb">X</th>
                        </tr>
                      </thead>
                      <tbody>
                        {computedRows.map((r, i) => (
                          <tr key={i}>
                            <td>{r.label || `t${i + 1}`}</td>
                            <td>{r.Pavg || '—'}</td>
                            <td>{r.Np || '—'}</td>
                            <td>{r.Bo || '—'}</td>
                            {resType === 'saturated' && <><td>{r.Rs || '—'}</td><td>{r.Bg || '—'}</td></>}
                            <td>{isFinite(r._dp) ? fmtN(r._dp) : '—'}</td>
                            <td className="grn">{isFinite(r._F) ? fmtN(r._F) : '—'}</td>
                            <td>{isFinite(r._Eo) ? fmtN(r._Eo) : '—'}</td>
                            {resType === 'saturated' && <td>{isFinite(r._Eg) ? fmtN(r._Eg) : '—'}</td>}
                            <td>{isFinite(r._Efw) ? fmtN(r._Efw) : '—'}</td>
                            <td className="amb">{isFinite(r._X) ? fmtN(r._X) : '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* ── SECTION 3: FORMULA REFERENCE ── */}
        <div className="rsec pdf-formula-section">
          <div className="rsec-header">
            <div className="rsec-num" style={{ background: 'rgba(167,139,250,.15)', color: 'var(--pur)', borderColor: 'rgba(167,139,250,.3)' }}>3</div>
            <div className="rsec-title">Formula Reference — Mathematical Equations</div>
          </div>
          <div className="rsec-body">
            <FormulaReference tab={tab} subTab={subTab} resType={resType} />
          </div>
        </div>

        {/* ── SECTION 4: STEP-BY-STEP SOLUTION ── */}
        {solverResult && solverResult.steps && (
          <div className="rsec">
            <div className="rsec-header">
              <div className="rsec-num" style={{ background: 'rgba(240,165,0,.15)', color: 'var(--acc)', borderColor: 'rgba(240,165,0,.3)' }}>4</div>
              <div className="rsec-title">Step-by-Step Full Solution</div>
              <div className="rsec-sub">{solverResult.steps.length} steps</div>
            </div>
            <div className="rsec-body">
              {solverResult.steps.map((s, i) => (
                <div key={i} className={`fstep ${s.type}`}>
                  <div className="fstep-lbl">Step {i + 1} — {s.label}</div>
                  <pre className="fstep-eq">{s.eq}</pre>
                  {s.type === 'answer' && (
                    <div className="answer-big">{s.eq.split('=').slice(1).join('=').trim()}</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── SECTION 4b: GRAPHING RESULTS ── */}
        {(isOilGraph || isGasGraph) && (
          <div className="rsec">
            <div className="rsec-header">
              <div className="rsec-num" style={{ background: 'rgba(240,165,0,.15)', color: 'var(--acc)', borderColor: 'rgba(240,165,0,.3)' }}>4</div>
              <div className="rsec-title">Graphical Analysis Results</div>
            </div>
            <div className="rsec-body">
              <div className="res-grid">
                {isOilGraph && isFinite(N_result) && (
                  <div className="res-card highlight">
                    <div className="res-lbl">N — OOIP (Slope)</div>
                    <div className="res-val">{fmtN(N_result)}</div>
                    <div className="res-unit">STB</div>
                  </div>
                )}
                {isOilGraph && isFinite(We_result) && (
                  <div className="res-card highlight2">
                    <div className="res-lbl">We — Water Influx (Y-intercept)</div>
                    <div className="res-val blue">{fmtN(We_result)}</div>
                    <div className="res-unit">RB</div>
                  </div>
                )}
                {isGasGraph && isFinite(G_result) && (
                  <div className="res-card highlight">
                    <div className="res-lbl">G — GIIP</div>
                    <div className="res-val">{fmtN(G_result)}</div>
                    <div className="res-unit">scf</div>
                  </div>
                )}
                {reg && (
                  <>
                    <div className="res-card">
                      <div className="res-lbl">Slope (m)</div>
                      <div className="res-val amber">{fmtN(reg.slope)}</div>
                    </div>
                    <div className="res-card">
                      <div className="res-lbl">Y-Intercept (b)</div>
                      <div className="res-val blue">{fmtN(reg.intercept)}</div>
                    </div>
                    <div className="res-card" style={{ borderColor: reg.r2 > 0.95 ? 'var(--grn)' : 'var(--acc)' }}>
                      <div className="res-lbl">R² — Linear Fit Quality</div>
                      <div className="res-val" style={{ color: reg.r2 > 0.95 ? 'var(--grn)' : 'var(--acc)', fontSize: 18 }}>{reg.r2.toFixed(5)}</div>
                    </div>
                  </>
                )}
              </div>

              {reg && (
                <div style={{ background: 'var(--surf)', borderRadius: 8, padding: '12px 16px', border: '1px solid var(--bdr)', fontSize: 11 }}>
                  <div style={{ color: 'var(--mut)', marginBottom: 6, fontSize: 10, textTransform: 'uppercase', letterSpacing: '.08em' }}>Regression Equation</div>
                  <code style={{ color: 'var(--acc2)', fontSize: 12 }}>
                    y = {fmtN(reg.slope)} · x + {fmtN(reg.intercept)}
                  </code>
                  <div style={{ color: 'var(--mut)', marginTop: 6, fontSize: 10 }}>
                    where y = F (fluid withdrawal), x = {isOilGraph ? (resType === 'saturated' ? 'Eo + Eg + Ef,w' : 'Eo + Ef,w') : gasMode === 'pz' ? 'Gp' : gasMode === 'bg' ? 'Eg' : 'We/Eg'}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── SECTION 5: KEY RESULTS SUMMARY ── */}
        {solverResult && solverResult.answer && (
          <div className="rsec">
            <div className="rsec-header">
              <div className="rsec-num" style={{ background: 'rgba(61,214,140,.15)', color: 'var(--grn)', borderColor: 'rgba(61,214,140,.3)' }}>5</div>
              <div className="rsec-title">Key Results Summary</div>
            </div>
            <div className="rsec-body">
              <div className="res-grid">
                <div className="res-card highlight" style={{ gridColumn: '1 / -1' }}>
                  <div className="res-lbl">✓ Primary Answer — {solverResult.answer.key}</div>
                  <div className="res-val" style={{ fontSize: 32 }}>{fmtN(solverResult.answer.val)}</div>
                  <div className="res-unit" style={{ fontSize: 12 }}>{solverResult.answer.unit}</div>
                </div>
                {solverResult.extra && (
                  <div className="res-card highlight2">
                    <div className="res-lbl">Derived — {solverResult.extra.key}</div>
                    <div className="res-val blue">{fmtN(solverResult.extra.val)}</div>
                    <div className="res-unit">{solverResult.extra.unit}</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── SECTION 5b: DRIVE INDICES ── */}
        {solverResult && solverResult.driveIndices && (
          <div className="rsec">
            <div className="rsec-header">
              <div className="rsec-num" style={{ background: 'rgba(61,214,140,.15)', color: 'var(--grn)', borderColor: 'rgba(61,214,140,.3)' }}>5</div>
              <div className="rsec-title">Drive Index Results</div>
            </div>
            <div className="rsec-body">
              <div className="dibars">
                {[['DDI', 'Depletion Drive', 'var(--acc)'], ['SDI', 'Gas Cap Drive', 'var(--acc2)'], ['WDI', 'Water Drive', 'var(--grn)'], ['EDI', 'Expansion Drive', 'var(--pur)']].map(([k, lbl, c]) => {
                  const val = solverResult.driveIndices[k] || 0;
                  return (
                    <div key={k} className="dicard">
                      <div className="dilbl">{lbl}</div>
                      <div className="dival" style={{ color: c }}>{(val * 100).toFixed(2)}%</div>
                      <div style={{ fontSize: 10, color: 'var(--mut)', marginTop: 2 }}>{k}</div>
                      <div className="dibar"><div className="difill" style={{ width: `${Math.min(Math.abs(val) * 100, 100)}%`, background: c }} /></div>
                    </div>
                  );
                })}
              </div>
              <div style={{ marginTop: 14, fontSize: 12, color: 'var(--mut)' }}>
                Sum = <span style={{ color: 'var(--wht)', fontWeight: 600 }}>{(solverResult.driveIndices.total * 100).toFixed(3)}%</span>
                <span style={{ marginLeft: 12, color: solverResult.driveIndices.total > 0.98 && solverResult.driveIndices.total < 1.02 ? 'var(--grn)' : 'var(--red)' }}>
                  {solverResult.driveIndices.total > 0.98 && solverResult.driveIndices.total < 1.02 ? '✓ Consistent (≈ 100%)' : '⚠ Check inputs — sum should equal 100%'}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* ── SECTION 6: ENGINEERING INTERPRETATION ── */}
        <div className="rsec">
          <div className="rsec-header">
            <div className="rsec-num" style={{ background: 'rgba(58,184,212,.15)', color: 'var(--acc2)', borderColor: 'rgba(58,184,212,.3)' }}>6</div>
            <div className="rsec-title">Engineering Interpretation &amp; Recommendations</div>
          </div>
          <div className="rsec-body">
            {interpretations.length === 0 && (
              <div style={{ color: 'var(--mut)', fontSize: 11 }}>No interpretation data available. Solve a problem first.</div>
            )}
            {interpretations.map((item, i) => (
              <div key={i} className={`interp-box ${item.type === 'info' ? 'info' : item.type === 'success' ? 'success' : ''}`} style={{ marginBottom: 12 }}>
                <div className={`interp-title ${item.type === 'info' ? 'info' : item.type === 'success' ? 'success' : ''}`}>
                  {item.type === 'success' ? '✓' : item.type === 'warn' ? '⚠' : 'ℹ'} {item.type === 'success' ? 'Finding' : item.type === 'warn' ? 'Caution' : 'Note'}
                </div>
                <div className="interp-text">{item.text}</div>
              </div>
            ))}

            {/* General MBE principles note */}
            <div className="interp-box info" style={{ marginTop: 16 }}>
              <div className="interp-title info">ℹ General Notes on Material Balance Equation</div>
              <ul className="interp-list">
                <li className="info">MBE is a conservation of mass principle: Production = Expansion + Influx + Injection</li>
                <li className="info">Accuracy depends on reliable PVT data (Bo, Bg, Rs) and accurate production/pressure histories</li>
                <li className="info">The method assumes equilibrium between fluids — non-equilibrium effects reduce accuracy</li>
                <li className="info">Graphical MBE methods (F vs expansion terms) improve reliability by using multiple data points and regression</li>
                <li>Results should be validated against volumetric OOIP/GIIP estimates where available</li>
              </ul>
            </div>
          </div>
        </div>

        {/* ── SECTION 7: PRINT SIGNATURE ── */}
        <div style={{ marginTop: 24, borderTop: '1px solid var(--bdr)', paddingTop: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 10, color: 'var(--mut)' }}>
          <span>Reservoir MBE Calculator — Full Solution Report</span>
          <span>{today}</span>
          <span>Generated automatically from input data</span>
        </div>

      </div>
    </>
  );
}

