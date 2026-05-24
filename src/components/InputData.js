import { useState, useCallback, useMemo, useRef, useEffect } from "react";

/* ══════════════════════════════════════════════════════════════
   RESULTS PAGE — embedded component (renders when showResultsPage=true)
══════════════════════════════════════════════════════════════ */

const resultsCss = `
.rp-page{min-height:100vh;padding:24px;max-width:1100px;margin:0 auto}
.rp-topbar{display:flex;align-items:center;gap:12px;margin-bottom:24px;flex-wrap:wrap}
.rp-title{font-family:'Syne',sans-serif;font-size:20px;font-weight:800;color:var(--wht);flex:1}
.rp-badge{font-size:10px;background:rgba(61,214,140,.15);border:1px solid rgba(61,214,140,.3);color:var(--grn);padding:4px 12px;border-radius:20px;letter-spacing:.06em;font-weight:600;text-transform:uppercase}
.btn-pdf{background:var(--acc);color:#000;border:none;border-radius:7px;font-family:'IBM Plex Mono',monospace;font-size:11px;font-weight:700;padding:10px 20px;cursor:pointer;letter-spacing:.05em;transition:background .15s}
.btn-pdf:hover{background:#ffb82e}
.btn-back-rp{background:transparent;border:1px solid var(--bdr);color:var(--mut);border-radius:7px;font-family:'IBM Plex Mono',monospace;font-size:11px;font-weight:600;padding:10px 20px;cursor:pointer;letter-spacing:.04em;transition:all .15s}
.btn-back-rp:hover{border-color:var(--acc2);color:var(--acc2)}
.rsec{background:var(--card);border:1px solid var(--bdr);border-radius:12px;margin-bottom:18px;overflow:hidden}
.rsec-header{padding:14px 20px;border-bottom:1px solid var(--bdr);display:flex;align-items:center;gap:10px}
.rsec-num{width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;background:rgba(240,165,0,.15);color:var(--acc);flex-shrink:0;border:1px solid rgba(240,165,0,.3)}
.rsec-title{font-family:'Syne',sans-serif;font-size:13px;font-weight:700;color:var(--wht)}
.rsec-sub{font-size:10px;color:var(--mut);margin-left:auto}
.rsec-body{padding:18px 20px}
.inp-tbl{width:100%;border-collapse:collapse;font-size:11px}
.inp-tbl th{background:var(--surf);color:var(--acc2);font-size:9px;letter-spacing:.1em;text-transform:uppercase;padding:7px 12px;border:1px solid var(--bdr);text-align:left}
.inp-tbl td{padding:6px 12px;border:1px solid var(--bdr);color:var(--wht)}
.inp-tbl td.k{color:var(--acc);font-weight:600}
.inp-tbl td.v{color:var(--grn);font-weight:600;font-family:'IBM Plex Mono',monospace}
.inp-tbl td.u{color:var(--mut2);font-size:10px}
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
.rp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px;margin-bottom:16px}
.rp-card{background:var(--surf);border:1px solid var(--bdr);border-radius:8px;padding:14px 16px}
.rp-card.hl{border-color:var(--grn);background:rgba(61,214,140,.06)}
.rp-card.hl2{border-color:var(--acc2);background:rgba(58,184,212,.06)}
.rp-lbl{font-size:9px;color:var(--mut);text-transform:uppercase;letter-spacing:.1em;margin-bottom:6px}
.rp-val{font-family:'Syne',sans-serif;font-size:20px;font-weight:800;color:var(--grn)}
.rp-val.am{color:var(--acc)}
.rp-val.bl{color:var(--acc2)}
.rp-unit{font-size:10px;color:var(--mut);margin-top:2px}
.ibox{background:rgba(240,165,0,.05);border:1px solid rgba(240,165,0,.2);border-radius:10px;padding:16px 18px;margin-bottom:12px}
.ibox.info{background:rgba(58,184,212,.05);border-color:rgba(58,184,212,.2)}
.ibox.succ{background:rgba(61,214,140,.05);border-color:rgba(61,214,140,.2)}
.ibox-title{font-family:'Syne',sans-serif;font-size:12px;font-weight:700;color:var(--acc);margin-bottom:8px}
.ibox-title.info{color:var(--acc2)}
.ibox-title.succ{color:var(--grn)}
.ibox-text{font-size:11px;color:var(--wht);line-height:2;white-space:pre-line}
.rp-dibars{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:12px}
.rp-dicard{background:var(--surf);border:1px solid var(--bdr);border-radius:8px;padding:12px;text-align:center}
.rp-dilbl{font-size:9px;color:var(--mut);text-transform:uppercase;letter-spacing:.07em;margin-bottom:4px}
.rp-dival{font-size:18px;font-weight:700}
.rp-dibar{height:5px;background:var(--bdr);border-radius:3px;margin-top:8px}
.rp-difill{height:100%;border-radius:3px}
.fref-box{background:var(--surf);border:1px solid var(--bdr);border-radius:8px;padding:12px 16px;margin-bottom:10px}
.fref-lbl{font-size:9px;color:var(--mut);text-transform:uppercase;letter-spacing:.1em;margin-bottom:6px;font-weight:600}
.fref-eq{font-size:12px;color:var(--acc2);font-family:'IBM Plex Mono',monospace;white-space:pre-wrap;line-height:2}
@media print {
  @page{size:A4;margin:16mm 12mm}
  body{background:#fff!important;color:#1a1a1a!important;font-size:11px}
  .rp-topbar{display:none!important}
  .rp-page{padding:0;max-width:100%}
  .rsec{border:1px solid #ccc;border-radius:6px;margin-bottom:12px;page-break-inside:avoid}
  .rsec-header{background:#f5f5f5!important;border-bottom:1px solid #ddd}
  .rsec-title,.rp-title{color:#1a1a1a!important}
  .rsec-num{background:#e8f4e8!important;color:#2d7a2d!important;border-color:#2d7a2d!important}
  .fstep{page-break-inside:avoid;margin-bottom:7px}
  .fstep.original{background:#e8f4fb!important;border-left-color:#2980b9!important}
  .fstep.simplified{background:#f0ecfb!important;border-left-color:#8e44ad!important}
  .fstep.removed{background:#fdf0f0!important;border-left-color:#e74c3c!important}
  .fstep.substituted{background:#fef9e7!important;border-left-color:#d4ac0d!important}
  .fstep.breakdown{background:#eafaf1!important;border-left-color:#27ae60!important}
  .fstep.rearranged{background:#e8f4fb!important;border-left-color:#2980b9!important}
  .fstep.answer{background:#e8f8e8!important;border-left-color:#27ae60!important}
  .fstep-lbl{color:#555!important}
  .fstep-eq{color:#1a1a1a!important}
  .answer-big{color:#27ae60!important}
  .rp-card{background:#fafafa!important;border:1px solid #ddd!important}
  .rp-card.hl{background:#e8f8e8!important}
  .rp-card.hl2{background:#e8f4fb!important}
  .rp-lbl{color:#777!important}
  .rp-val{color:#2d7a2d!important;font-size:16px}
  .rp-val.am{color:#b7770d!important}
  .rp-val.bl{color:#1a6b8a!important}
  .inp-tbl th{background:#f0f0f0!important;color:#333!important}
  .inp-tbl td{color:#1a1a1a!important}
  .inp-tbl td.k{color:#b7770d!important}
  .inp-tbl td.v{color:#27ae60!important}
  .ibox{background:#fffbe6!important;border-color:#d4ac0d!important}
  .ibox.info{background:#ebf5fb!important;border-color:#1a6b8a!important}
  .ibox.succ{background:#eafaf1!important;border-color:#27ae60!important}
  .ibox-title{color:#b7770d!important}
  .ibox-title.info{color:#1a6b8a!important}
  .ibox-title.succ{color:#27ae60!important}
  .ibox-text{color:#1a1a1a!important}
  .fref-box{background:#fafafa!important;border-color:#ccc!important}
  .fref-lbl{color:#555!important}
  .fref-eq{color:#1a6b8a!important}
  .rp-dicard{background:#fafafa!important;border:1px solid #ccc!important}
  .rp-dilbl{color:#777!important}
}
`;

function fmtNR(v,sig=6){if(!isFinite(v))return'N/A';if(v===0)return'0';const abs=Math.abs(v);if(abs<1e-4||abs>=1e10)return v.toExponential(4);if(abs>=1e6)return v.toLocaleString(undefined,{maximumFractionDigits:2});const dec=Math.max(0,sig-Math.floor(Math.log10(abs))-1);return parseFloat(v.toFixed(Math.min(dec,8))).toString();}

function generateInterp(rd){
  const{tab,subTab,resType,solverResult,reg,N_result,We_result,G_result}=rd;
  const items=[];
  if(tab==='oil'&&subTab==='graph'){
    const isSat=resType==='saturated';
    if(isFinite(N_result)&&N_result>0)items.push({t:'succ',title:'✓ OOIP Determined',text:`N = ${fmtNR(N_result)} STB — determined as the slope of F vs (${isSat?'Eo+Eg+Ef,w':'Eo+Ef,w'}) best-fit line.`});
    if(isFinite(We_result)){if(Math.abs(We_result)<1e3)items.push({t:'info',title:'ℹ Water Influx',text:`Y-intercept ≈ 0 (We ≈ ${fmtNR(We_result)} RB) — volumetric reservoir, negligible aquifer support.`});else items.push({t:'warn',title:'⚠ Active Aquifer',text:`Significant water influx We ≈ ${fmtNR(We_result)} RB. Active aquifer support confirmed.`});}
    if(reg){if(reg.r2>0.99)items.push({t:'succ',title:'✓ Excellent Fit',text:`R² = ${reg.r2.toFixed(5)} — data closely follows MBE linear relationship. High confidence in N.`});else if(reg.r2>0.95)items.push({t:'info',title:'ℹ Good Fit',text:`R² = ${reg.r2.toFixed(5)} — model generally valid. Minor deviation may exist.`});else items.push({t:'warn',title:'⚠ Poor Fit',text:`R² = ${reg.r2.toFixed(5)} — significant scatter. Check for unaccounted drive mechanisms or data errors.`});}
    items.push({t:'info',title:`ℹ ${isSat?'Saturated':'Undersaturated'} Reservoir`,text:isSat?'P < Pb: Gas liberation drives production. Eo includes (Rsi−Rs)·Bg. Eg captures free gas energy.':'P > Pb: Above bubble point. Only liquid/rock expansion drives production. Eg = 0.'});
    return items;
  }
  if(tab==='gas'&&['pz','bg','feg'].includes(subTab||'')){
    if(isFinite(G_result)&&G_result>0)items.push({t:'succ',title:'✓ GIIP Determined',text:`G = ${fmtNR(G_result)} scf using the ${subTab==='pz'?'P/Z':subTab==='bg'?'Bg (F vs Eg)':'F/Eg'} method.`});
    if(reg){if(reg.r2>0.99)items.push({t:'succ',title:'✓ Excellent Fit',text:`R² = ${reg.r2.toFixed(5)} — high confidence in GIIP.`});else if(reg.r2>0.95)items.push({t:'info',title:'ℹ Acceptable Fit',text:`R² = ${reg.r2.toFixed(5)} — review data for outliers.`});else items.push({t:'warn',title:'⚠ Poor Fit',text:`R² = ${reg.r2.toFixed(5)} — check for aquifer effects or data errors.`});}
    if(subTab==='feg')items.push({t:'warn',title:'⚠ Aquifer Indicated',text:'F/Eg method: scatter from linearity reflects water influx magnitude.'});
    return items;
  }
  if(!solverResult)return[];
  const{answer,driveIndices}=solverResult;
  if(tab==='oil'){
    if(answer?.key==='N')items.push({t:'succ',title:'✓ OOIP Result',text:`N = ${fmtNR(answer.val)} STB — volumetric estimate of oil within reservoir boundaries.`});
    if(answer?.key==='Np')items.push({t:'succ',title:'✓ Cumulative Production',text:`Np = ${fmtNR(answer.val)} STB — consistent with given reservoir conditions.`});
    if(answer?.key==='We')items.push({t:answer.val>0?'info':'warn',title:answer.val>0?'ℹ Aquifer Influx':'⚠ Check We',text:answer.val>0?`We = ${fmtNR(answer.val)} RB — positive, confirms active aquifer drive.`:`We = ${fmtNR(answer.val)} RB — negative, verify input data.`});
    items.push({t:'info',title:'ℹ MBE Components',text:'• Fluid expansion (Bo vs Boi) and dissolved gas liberation\n• Gas cap expansion when m > 0\n• Rock and connate water compressibility\n• Water influx / injection if applicable'});
  }
  if(tab==='gas'){
    if(answer?.key==='G')items.push({t:'succ',title:'✓ GIIP Result',text:`G = ${fmtNR(answer.val)} scf — total gas at initial reservoir conditions.`});
    if(answer?.key==='Gp')items.push({t:'succ',title:'✓ Gas Production',text:`Gp = ${fmtNR(answer.val)} scf — recoverable gas for given pressure depletion.`});
  }
  if(tab==='drive'&&driveIndices){
    const{DDI,SDI,WDI,EDI,total}=driveIndices;
    const dom=[['Depletion Drive (DDI)',DDI],['Gas Cap Drive (SDI)',SDI],['Water Drive (WDI)',WDI],['Expansion (EDI)',EDI]].sort((a,b)=>b[1]-a[1])[0];
    items.push({t:'succ',title:'✓ Drive Index Sum',text:`Sum = ${(total*100).toFixed(2)}%  ${total>0.98&&total<1.02?'✓ Consistent (≈100%)':'⚠ Check inputs — should equal 100%'}`});
    items.push({t:'info',title:'ℹ Dominant Mechanism',text:`${dom[0]} (${(dom[1]*100).toFixed(2)}%) is the primary energy source.`});
    if(DDI>0.6)items.push({t:'warn',title:'⚠ High Depletion Drive',text:`DDI = ${(DDI*100).toFixed(1)}% — expect rapid pressure decline. Consider injection for pressure maintenance.`});
    if(WDI>0.5)items.push({t:'succ',title:'✓ Strong Water Drive',text:`WDI = ${(WDI*100).toFixed(1)}% — aquifer maintains pressure. Monitor WOR closely.`});
    if(SDI>0.3)items.push({t:'info',title:'ℹ Gas Cap Drive',text:`SDI = ${(SDI*100).toFixed(1)}% — gas expansion supplements recovery. Avoid gas cap penetration.`});
  }
  if(tab==='fgs'&&answer?.key==='Sg'){
    const sg=answer.val;
    items.push({t:'succ',title:'✓ Free Gas Saturation',text:`Sg = ${fmtNR(sg)} (${(sg*100).toFixed(3)}%)`});
    if(sg<0.03)items.push({t:'info',title:'ℹ Below Critical Sg',text:'Sg < 3% — gas saturation below critical. Free gas is immobile.'});
    else if(sg<0.15)items.push({t:'info',title:'ℹ Moderate Gas Saturation',text:`Sg = ${(sg*100).toFixed(1)}% — some gas mobility. Monitor GOR trends.`});
    else items.push({t:'warn',title:'⚠ High Gas Saturation',text:`Sg = ${(sg*100).toFixed(1)}% — significant free gas. Elevated producing GOR expected.`});
  }
  if(tab==='rf'&&answer?.key==='RF'){
    const rf=answer.val;
    items.push({t:'succ',title:'✓ Recovery Factor',text:`RF = ${fmtNR(rf)} (${(rf*100).toFixed(4)}%)`});
    if(rf<0.05)items.push({t:'warn',title:'⚠ Very Low RF',text:'RF < 5% — verify pressure drop and compressibility inputs.'});
    else if(rf<0.15)items.push({t:'info',title:'ℹ Typical Primary RF',text:'5–15% — typical primary recovery for undersaturated volumetric reservoir.'});
    else if(rf<0.35)items.push({t:'info',title:'ℹ Good RF',text:'Good recovery. Indicates strong drive or pressure maintenance.'});
    else items.push({t:'succ',title:'✓ Excellent RF',text:'RF > 35% — excellent recovery. Strong natural drive or effective secondary recovery.'});
  }
  items.push({t:'info',title:'ℹ MBE Principles',text:'• MBE is conservation of mass: Production = Expansion + Influx + Injection\n• Accuracy depends on reliable PVT data and production/pressure history\n• Graphical methods improve reliability through regression over multiple points\n• Results should be validated against volumetric OOIP/GIIP estimates'});
  return items;
}

function buildFormulaRefs(tab,subTab,resType){
  const isSat=resType==='saturated';
  const refs=[];
  if(tab==='oil'&&subTab==='graph'){
    refs.push({lbl:'Material Balance (General)',eq:isSat?'F = N(Eo + Eg + Ef,w) + We':'F = N(Eo + Ef,w) + We',note:isSat?'Saturated (P < Pb)':'Undersaturated (P > Pb) — Eg=0, m=0'});
    refs.push({lbl:'F — Fluid Withdrawal (Y-axis)',eq:'F = Np · Bo + Wp · Bw'});
    refs.push({lbl:'Eo — Oil Expansion',eq:isSat?'Eo = (Bo − Boi) + (Rsi − Rs) · Bg':'Eo = Bo − Boi'});
    if(isSat)refs.push({lbl:'Eg — Solution Gas Drive',eq:'Eg = (Rsi − Rs) · Bg'});
    refs.push({lbl:'Ef,w — Rock & Water Expansion',eq:isSat?'Ef,w = Boi · (1+m) · [(Swi·Cw+Cf)/(1−Swi)] · Δp':'Ef,w = Boi · [(Swi·Cw+Cf)/(1−Swi)] · Δp'});
    refs.push({lbl:'Δp — Pressure Drop',eq:'Δp = Pi − P̄avg'});
    refs.push({lbl:'N (Slope) and We (Y-intercept)',eq:'N = slope of F vs X\nWe = y-intercept\nTwo-point: N = (Y₂−Y₁) / (X₂−X₁)'});
  }else if(tab==='oil'){
    refs.push({lbl:subTab==='bt'?'MBE using Total FVF (Bt)':'General Oil MBE',eq:subTab==='bt'?'N = [Np(Bt+(Rp−Rsi)Bg)−(We−WpBw)−GinjBginj−WinjBwi]\n    / [(Bt−Bti)+mBoi(Bg/Bgi−1)+Boi(1+m)(SwiCw+Cf)/(1−Swi)·Δp]':'N = [Np(Bo+(Rp−Rs)Bg)−(We−WpBw)−GinjBginj−WinjBwi]\n    / [(Bo−Boi)+(Rsi−Rs)Bg+mBoi(Bg/Bgi−1)+Boi(1+m)(SwiCw+Cf)/(1−Swi)·Δp]'});
    if(subTab==='bt')refs.push({lbl:'Total FVF',eq:'Bt = Bo + (Rsi − Rs) · Bg'});
    refs.push({lbl:'Gas FVF (if calculated)',eq:'Bg = 0.02827 × (Z × T) / P   [rb/scf]'});
  }else if(tab==='gas'){
    refs.push({lbl:'General Gas MBE',eq:'G = [Gp·Bg − (We−Wp·Bw)]\n    / [(Bg−Bgi)+Bgi·(Cw+Cf)/(1−Swi)·Δp]'});
    refs.push({lbl:'Gas FVF',eq:'Bg = 0.02827 × (Z × T) / P   [rb/scf]'});
  }else if(tab==='drive'){
    refs.push({lbl:'Drive Index Equations',eq:'DDI+SDI+WDI+EDI = 1\nA = Np·(Bt+(Rp−Rsi)·Bg)\nDDI = N(Bt−Bti)/A\nSDI = N·m·Bti·(Bg/Bgi−1)/A\nWDI = (We−Wp·Bw)/A\nEDI = N·Boi·(1+m)·[(SwiCw+Cf)/(1−Swi)]·Δp/A'});
  }else if(tab==='fgs'){
    if(subTab==='rp')refs.push({lbl:'Free Gas Saturation (Rp Method)',eq:'Sg = N·[(Rsi−Rs)−Np·(Rp−Rs)]·Bg\n     / [(1−Sw)·N·Boi]'});
    else refs.push({lbl:'Free Gas Saturation (Oil Shrinkage)',eq:'Sg = 1 − (1−Np/N)·(Bo/Boi)·(1−Swc)'});
  }else if(tab==='rf'){
    if(subTab==='us')refs.push({lbl:'Recovery Factor — Undersaturated',eq:'RF = Np/N = Boi·Ce·ΔP/Bo\nCe=(Co·So+Cw·Swi+Cf)/(1−Swi)\nCo=(Bo−Boi)/(Boi·ΔP)\nSo=1−Swi'});
    else refs.push({lbl:'Recovery Factor — Saturated',eq:'RF = Numerator/Denominator\nNumerator = (Bo−Boi)+(Rsi−Rs)Bg+mBoi(Bg/Bgi−1)+Boi(1+m)(SwiCw+Cf)/(1−Swi)·Δp\nDenominator = (Bo+(Rp−Rs)Bg)−(We−WpBw)/Np'});
  }
  return refs;
}

function ResultsPage({rd,onBack}){
  const interps=generateInterp(rd);
  const fRefs=buildFormulaRefs(rd.tab,rd.subTab,rd.resType);
  const today=new Date().toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'});
  const tabLabel={oil:'Oil Reservoir MBE',gas:'Gas Reservoir MBE',drive:'Drive Mechanism',fgs:'Free Gas Saturation',rf:'Recovery Factor'}[rd.tab]||'MBE';
  const subLabel=rd.subTab==='graph'?`Graphical — ${rd.resType==='saturated'?'Saturated (P<Pb)':'Undersaturated (P>Pb)'}`:rd.subTab==='bt'?'Bt (Two-Phase FVF)':rd.subTab==='std'?'Standard (Bo/Boi)':rd.subTab==='us'?'Undersaturated':rd.subTab==='s'?'Saturated':rd.subTab==='rp'?'With Rp':rd.subTab==='shrink'?'Oil Shrinkage':rd.subTab==='pz'?'P/Z Method':rd.subTab==='bg'?'Bg Method':rd.subTab==='feg'?'F/Eg Method':'';
  const isGraph=(rd.tab==='oil'&&rd.subTab==='graph')||(rd.tab==='gas'&&['pz','bg','feg'].includes(rd.subTab||''));
  return(
    <>
      <style>{resultsCss}</style>
      <div className="rp-page">
        <div className="rp-topbar">
          <button className="btn-back-rp" onClick={onBack}>← Back to Calculator</button>
          <div className="rp-title">Full Solution Report</div>
          <span className="rp-badge">✓ Computed</span>
          <button className="btn-pdf" onClick={()=>window.print()}>⬇ Export PDF</button>
        </div>
        {/* Section 1 */}
        <div className="rsec">
          <div className="rsec-header"><div className="rsec-num">1</div><div className="rsec-title">Problem Context</div><div className="rsec-sub">{today}</div></div>
          <div className="rsec-body">
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(190px,1fr))',gap:10}}>
              {[['Analysis',tabLabel],['Method',subLabel||'—'],['Reservoir Type',rd.resType?(rd.resType==='saturated'?'Saturated (P<Pb)':'Undersaturated (P>Pb)'):'—']].map(([l,v])=>(
                <div key={l} style={{background:'var(--surf)',borderRadius:7,padding:'10px 14px',border:'1px solid var(--bdr)'}}>
                  <div style={{fontSize:9,color:'var(--mut)',textTransform:'uppercase',letterSpacing:'.08em',marginBottom:4}}>{l}</div>
                  <div style={{fontSize:12,color:'var(--wht)',fontWeight:600}}>{v}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
        {/* Section 2 — Input params */}
        {rd.inputParams&&Object.keys(rd.inputParams).length>0&&(
          <div className="rsec">
            <div className="rsec-header"><div className="rsec-num">2</div><div className="rsec-title">Input Data — Known Values</div><div className="rsec-sub">{Object.values(rd.inputParams).filter(p=>p.mode==='input'||p.mode==='calculate').length} values given</div></div>
            <div className="rsec-body">
              <div style={{overflowX:'auto'}}>
                <table className="inp-tbl">
                  <thead><tr><th>Parameter</th><th>Description</th><th>Value</th><th>Unit</th><th>Status</th></tr></thead>
                  <tbody>
                    {Object.entries(rd.inputParams).map(([k,p])=>(
                      <tr key={k}>
                        <td className="k">{p.label||k}</td>
                        <td style={{color:'var(--mut)',fontSize:10}}>{p.hint||'—'}</td>
                        <td className={p.mode==='not-included'?'':p.mode==='unknown'?'':'v'} style={p.mode==='not-included'?{color:'var(--mut)',fontStyle:'italic'}:p.mode==='unknown'?{color:'var(--acc)'}:{}}>
                          {p.mode==='not-included'?'Not Included':p.mode==='unknown'?'? (solving)':(p.value||'—')}
                        </td>
                        <td className="u">{p.unit||'—'}</td>
                        <td style={{fontSize:10,color:p.mode==='unknown'?'var(--acc)':p.mode==='not-included'?'var(--mut2)':'var(--grn)'}}>
                          {p.mode==='unknown'?'⇧ Solving':p.mode==='not-included'?'Excluded':p.mode==='input'?'Given':'Calculated'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
        {/* Section 2b — Graphing initial conditions */}
        {isGraph&&rd.sharedVals&&Object.keys(rd.sharedVals).some(k=>rd.sharedVals[k])&&(
          <div className="rsec">
            <div className="rsec-header"><div className="rsec-num" style={{background:'rgba(58,184,212,.15)',color:'var(--acc2)',borderColor:'rgba(58,184,212,.3)'}}>2</div><div className="rsec-title">Initial Conditions &amp; Time-Step Data</div></div>
            <div className="rsec-body">
              <div style={{fontSize:11,color:'var(--acc)',marginBottom:8,fontWeight:600}}>Initial Conditions (constant):</div>
              <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(150px,1fr))',gap:8,marginBottom:16}}>
                {Object.entries(rd.sharedVals).filter(([,v])=>v!==''&&v!==undefined).map(([k,v])=>(
                  <div key={k} style={{background:'var(--surf)',borderRadius:6,padding:'8px 12px',border:'1px solid var(--bdr)'}}>
                    <div style={{fontSize:9,color:'var(--mut)',marginBottom:2}}>{k}</div>
                    <div style={{fontSize:12,color:'var(--grn)',fontWeight:600,fontFamily:'IBM Plex Mono'}}>{v}</div>
                  </div>
                ))}
              </div>
              {rd.computedRows&&rd.computedRows.length>0&&(
                <>
                  <div style={{fontSize:11,color:'var(--acc)',marginBottom:8,fontWeight:600}}>Time-Step Computed Values:</div>
                  <div style={{overflowX:'auto'}}>
                    <table className="inp-tbl">
                      <thead>
                        <tr>
                          <th>Step</th><th>P̄avg</th><th>Np</th><th>Bo</th>
                          {rd.resType==='saturated'&&<><th>Rs</th><th>Bg</th></>}
                          <th>Δp</th><th style={{color:'var(--grn)'}}>F</th><th>Eo</th>
                          {rd.resType==='saturated'&&<th>Eg</th>}
                          <th>Ef,w</th><th style={{color:'var(--acc)'}}>X</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rd.computedRows.map((r,i)=>(
                          <tr key={i}>
                            <td className="k">{r.label||`t${i+1}`}</td>
                            <td>{r.Pavg||'—'}</td><td>{r.Np||'—'}</td><td>{r.Bo||'—'}</td>
                            {rd.resType==='saturated'&&<><td>{r.Rs||'—'}</td><td>{r.Bg||'—'}</td></>}
                            <td>{isFinite(r._dp)?fmtNR(r._dp):'—'}</td>
                            <td className="v">{isFinite(r._F)?fmtNR(r._F):'—'}</td>
                            <td>{isFinite(r._Eo)?fmtNR(r._Eo):'—'}</td>
                            {rd.resType==='saturated'&&<td>{isFinite(r._Eg)?fmtNR(r._Eg):'—'}</td>}
                            <td>{isFinite(r._Efw)?fmtNR(r._Efw):'—'}</td>
                            <td style={{color:'var(--acc)',fontWeight:600}}>{isFinite(r._X)?fmtNR(r._X):'—'}</td>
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
        {/* Section 3 — Formula Reference */}
        <div className="rsec">
          <div className="rsec-header"><div className="rsec-num" style={{background:'rgba(167,139,250,.15)',color:'var(--pur)',borderColor:'rgba(167,139,250,.3)'}}>3</div><div className="rsec-title">Formula Reference — Mathematical Equations</div></div>
          <div className="rsec-body">
            {fRefs.map((f,i)=>(
              <div key={i} className="fref-box">
                <div className="fref-lbl">{f.lbl}</div>
                <pre className="fref-eq">{f.eq}</pre>
                {f.note&&<div style={{fontSize:10,color:'var(--acc)',marginTop:4,fontStyle:'italic'}}>{f.note}</div>}
              </div>
            ))}
          </div>
        </div>
        {/* Section 4 — Steps */}
        {rd.solverResult?.steps&&(
          <div className="rsec">
            <div className="rsec-header"><div className="rsec-num" style={{background:'rgba(240,165,0,.15)',color:'var(--acc)',borderColor:'rgba(240,165,0,.3)'}}>4</div><div className="rsec-title">Step-by-Step Full Solution</div><div className="rsec-sub">{rd.solverResult.steps.length} steps</div></div>
            <div className="rsec-body">
              {rd.solverResult.steps.map((s,i)=>(
                <div key={i} className={`fstep ${s.type}`}>
                  <div className="fstep-lbl">Step {i+1} — {s.label}</div>
                  <pre className="fstep-eq">{s.eq}</pre>
                  {s.type==='answer'&&<div className="answer-big">{s.eq.split('=').slice(1).join('=').trim()}</div>}
                </div>
              ))}
            </div>
          </div>
        )}
        {/* Section 4b — Graphing results */}
        {isGraph&&(rd.reg||isFinite(rd.N_result)||isFinite(rd.G_result))&&(
          <div className="rsec">
            <div className="rsec-header"><div className="rsec-num" style={{background:'rgba(240,165,0,.15)',color:'var(--acc)',borderColor:'rgba(240,165,0,.3)'}}>4</div><div className="rsec-title">Graphical Analysis Results</div></div>
            <div className="rsec-body">
              <div className="rp-grid">
                {isFinite(rd.N_result)&&<div className="rp-card hl"><div className="rp-lbl">N — OOIP (Slope)</div><div className="rp-val">{fmtNR(rd.N_result)}</div><div className="rp-unit">STB</div></div>}
                {isFinite(rd.We_result)&&<div className="rp-card hl2"><div className="rp-lbl">We — Y-intercept</div><div className="rp-val bl">{fmtNR(rd.We_result)}</div><div className="rp-unit">RB</div></div>}
                {isFinite(rd.G_result)&&<div className="rp-card hl"><div className="rp-lbl">G — GIIP</div><div className="rp-val">{fmtNR(rd.G_result)}</div><div className="rp-unit">scf</div></div>}
                {rd.reg&&<><div className="rp-card"><div className="rp-lbl">Slope</div><div className="rp-val am">{fmtNR(rd.reg.slope)}</div></div><div className="rp-card"><div className="rp-lbl">Y-Intercept</div><div className="rp-val bl">{fmtNR(rd.reg.intercept)}</div></div><div className="rp-card" style={{borderColor:rd.reg.r2>0.95?'var(--grn)':'var(--acc)'}}><div className="rp-lbl">R²</div><div className="rp-val" style={{color:rd.reg.r2>0.95?'var(--grn)':'var(--acc)',fontSize:18}}>{rd.reg.r2.toFixed(5)}</div></div></>}
              </div>
              {rd.reg&&<div style={{background:'var(--surf)',borderRadius:8,padding:'12px 16px',border:'1px solid var(--bdr)',fontSize:11,marginTop:10}}><div style={{color:'var(--mut)',marginBottom:4,fontSize:10,textTransform:'uppercase',letterSpacing:'.08em'}}>Regression Equation</div><code style={{color:'var(--acc2)',fontSize:12}}>y = {fmtNR(rd.reg.slope)} · x + {fmtNR(rd.reg.intercept)}</code></div>}
            </div>
          </div>
        )}
        {/* Section 5 — Key answer */}
        {rd.solverResult?.answer&&(
          <div className="rsec">
            <div className="rsec-header"><div className="rsec-num" style={{background:'rgba(61,214,140,.15)',color:'var(--grn)',borderColor:'rgba(61,214,140,.3)'}}>5</div><div className="rsec-title">Key Results Summary</div></div>
            <div className="rsec-body">
              <div className="rp-grid">
                <div className="rp-card hl" style={{gridColumn:'1 / -1'}}>
                  <div className="rp-lbl">✓ Primary Answer — {rd.solverResult.answer.key}</div>
                  <div className="rp-val" style={{fontSize:32}}>{fmtNR(rd.solverResult.answer.val)}</div>
                  <div className="rp-unit" style={{fontSize:12}}>{rd.solverResult.answer.unit}</div>
                </div>
                {rd.solverResult.extra&&<div className="rp-card hl2"><div className="rp-lbl">Derived — {rd.solverResult.extra.key}</div><div className="rp-val bl">{fmtNR(rd.solverResult.extra.val)}</div><div className="rp-unit">{rd.solverResult.extra.unit}</div></div>}
              </div>
            </div>
          </div>
        )}
        {/* Section 5b — Drive indices */}
        {rd.solverResult?.driveIndices&&(
          <div className="rsec">
            <div className="rsec-header"><div className="rsec-num" style={{background:'rgba(61,214,140,.15)',color:'var(--grn)',borderColor:'rgba(61,214,140,.3)'}}>5</div><div className="rsec-title">Drive Index Results</div></div>
            <div className="rsec-body">
              <div className="rp-dibars">
                {[['DDI','Depletion Drive','var(--acc)'],['SDI','Gas Cap Drive','var(--acc2)'],['WDI','Water Drive','var(--grn)'],['EDI','Expansion Drive','var(--pur)']].map(([k,lbl,c])=>{
                  const val=rd.solverResult.driveIndices[k]||0;
                  return(<div key={k} className="rp-dicard"><div className="rp-dilbl">{lbl}</div><div className="rp-dival" style={{color:c}}>{(val*100).toFixed(2)}%</div><div style={{fontSize:10,color:'var(--mut)',marginTop:2}}>{k}</div><div className="rp-dibar"><div className="rp-difill" style={{width:`${Math.min(Math.abs(val)*100,100)}%`,background:c}}/></div></div>);
                })}
              </div>
              <div style={{marginTop:14,fontSize:12,color:'var(--mut)'}}>Sum = <span style={{color:'var(--wht)',fontWeight:600}}>{(rd.solverResult.driveIndices.total*100).toFixed(3)}%</span><span style={{marginLeft:12,color:rd.solverResult.driveIndices.total>0.98&&rd.solverResult.driveIndices.total<1.02?'var(--grn)':'var(--red)'}}>{rd.solverResult.driveIndices.total>0.98&&rd.solverResult.driveIndices.total<1.02?'✓ Consistent':'⚠ Check inputs'}</span></div>
            </div>
          </div>
        )}
        {/* Section 6 — Interpretation */}
        <div className="rsec">
          <div className="rsec-header"><div className="rsec-num" style={{background:'rgba(58,184,212,.15)',color:'var(--acc2)',borderColor:'rgba(58,184,212,.3)'}}>6</div><div className="rsec-title">Engineering Interpretation &amp; Recommendations</div></div>
          <div className="rsec-body">
            {interps.map((item,i)=>(
              <div key={i} className={`ibox ${item.t==='info'?'info':item.t==='succ'?'succ':''}`} style={{marginBottom:10}}>
                <div className={`ibox-title ${item.t==='info'?'info':item.t==='succ'?'succ':''}`}>{item.title}</div>
                <div className="ibox-text">{item.text}</div>
              </div>
            ))}
          </div>
        </div>
        {/* Footer */}
        <div style={{marginTop:20,borderTop:'1px solid var(--bdr)',paddingTop:12,display:'flex',justifyContent:'space-between',fontSize:10,color:'var(--mut)'}}>
          <span>Reservoir MBE Calculator — Full Solution Report</span>
          <span>{today}</span>
          <span>Auto-generated from input data</span>
        </div>
      </div>
    </>
  );
}

/* ══════════════════════════════════════════════════════════════
   ORIGINAL APP CODE — unchanged from document 4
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
.app{min-height:100vh;padding:20px;max-width:1120px;margin:0 auto}
h1{font-family:'Syne',sans-serif;font-size:22px;font-weight:800;letter-spacing:-.5px}
.subtitle{font-size:11px;color:var(--mut);margin-top:4px;margin-bottom:22px}
.tabs{display:flex;gap:4px;background:var(--surf);border:1px solid var(--bdr);border-radius:10px;padding:5px;margin-bottom:18px;flex-wrap:wrap}
.tab{flex:1;min-width:120px;padding:9px 10px;border:none;border-radius:7px;cursor:pointer;font-family:'IBM Plex Mono',monospace;font-size:10px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;transition:all .15s;background:transparent;color:var(--mut)}
.tab.active{background:var(--card);color:var(--wht);box-shadow:0 1px 8px rgba(0,0,0,.4)}
.tab.oil.active{border-bottom:2px solid var(--acc);color:var(--acc)}
.tab.gas.active{border-bottom:2px solid var(--acc2);color:var(--acc2)}
.tab.drive.active{border-bottom:2px solid var(--grn);color:var(--grn)}
.tab.fgs.active{border-bottom:2px solid var(--pur);color:var(--pur)}
.tab.rf.active{border-bottom:2px solid var(--red);color:var(--red)}
.subtabs{display:flex;gap:6px;margin-bottom:14px;flex-wrap:wrap}
.subtab{padding:6px 14px;border:1px solid var(--bdr);border-radius:6px;cursor:pointer;font-size:10px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;background:transparent;color:var(--mut);transition:all .15s}
.subtab.active{background:rgba(240,165,0,.12);border-color:var(--acc);color:var(--acc)}
.subtab.gas-active{background:rgba(58,184,212,.12);border-color:var(--acc2);color:var(--acc2)}
.fbanner{background:var(--surf);border:1px solid var(--bdr);border-radius:8px;padding:12px 16px;margin-bottom:18px}
.ftitle{font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--mut);margin-bottom:8px}
.feq{font-size:11px;color:var(--acc2);line-height:1.9;word-break:break-all;white-space:pre-wrap}
.sec-title{font-family:'Syne',sans-serif;font-size:13px;font-weight:700;color:var(--wht);margin-bottom:12px;display:flex;align-items:center;gap:8px}
.sec-title::before{content:'';display:block;width:3px;height:14px;border-radius:2px;background:var(--acc)}
.sec-title.gas::before{background:var(--acc2)}
.sec-title.drive::before{background:var(--grn)}
.sec-title.fgs::before{background:var(--pur)}
.sec-title.rf::before{background:var(--red)}
.pgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:10px}
.prow{background:var(--card);border:1px solid var(--bdr);border-radius:8px;padding:10px 12px;transition:border-color .15s}
.prow.err{border-color:var(--red)}
.prow.unk{border-color:var(--acc);background:rgba(240,165,0,.05)}
.prow.ni{opacity:.42}
.prow.calc{border-color:var(--grn);background:rgba(61,214,140,.04)}
.phdr{display:flex;align-items:center;gap:8px;margin-bottom:8px}
.plbl{font-weight:600;font-size:13px;color:var(--acc);min-width:44px}
.phint{font-size:10px;color:var(--mut);flex:1;line-height:1.4}
.punit{font-size:10px;color:var(--mut2);background:rgba(255,255,255,.04);padding:2px 6px;border-radius:4px;white-space:nowrap}
.pctrl{display:flex;flex-direction:column;gap:6px}
.pctrl-top{display:flex;align-items:center;gap:6px}
select{background:var(--surf);border:1px solid var(--bdr);border-radius:5px;color:var(--wht);font-family:'IBM Plex Mono',monospace;font-size:10px;padding:5px 8px;cursor:pointer;flex-shrink:0;width:140px}
select:focus{outline:none;border-color:var(--acc2)}
.pstatus{font-size:10px;color:var(--mut);padding-left:2px}
.pstatus.unk-lbl{color:var(--acc)}
.inp-wrap{width:100%}
.inp-wrap input{background:var(--surf);border:1px solid var(--bdr);border-radius:5px;color:var(--wht);font-family:'IBM Plex Mono',monospace;font-size:12px;padding:6px 10px;width:100%;display:block;}
.inp-wrap input:focus{outline:none;border-color:var(--acc2);background:rgba(58,184,212,.04)}
.inp-wrap input.inp-err{border-color:var(--red)}
.cpanel{margin-top:8px;background:rgba(61,214,140,.06);border:1px solid rgba(61,214,140,.2);border-radius:6px;padding:10px}
.cpanel-title{font-size:10px;color:var(--grn);margin-bottom:7px;font-weight:600}
.cinputs{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:6px;align-items:end}
.cinputs label{font-size:10px;color:var(--mut);display:block;margin-bottom:3px}
.cbtn{background:rgba(61,214,140,.15);border:1px solid rgba(61,214,140,.35);border-radius:5px;color:var(--grn);font-family:'IBM Plex Mono',monospace;font-size:10px;font-weight:600;padding:7px 12px;cursor:pointer;white-space:nowrap;transition:background .15s;margin-top:10px}
.cbtn:hover{background:rgba(61,214,140,.28)}
.cresult{margin-top:7px;font-size:11px;color:var(--grn)}
.errmsg{font-size:10px;color:var(--red);margin-top:4px}
.actions{display:flex;gap:10px;justify-content:flex-end;margin-top:22px;flex-wrap:wrap}
.btn{border-radius:7px;font-family:'IBM Plex Mono',monospace;font-size:11px;font-weight:600;padding:10px 22px;cursor:pointer;border:none;letter-spacing:.04em;transition:all .15s}
.btn-amber{background:var(--acc);color:#000}
.btn-amber:hover{background:#ffb82e}
.btn-amber:disabled{opacity:.4;cursor:not-allowed}
.btn-ghost{background:transparent;border:1px solid var(--bdr);color:var(--mut)}
.btn-ghost:hover{border-color:var(--acc2);color:var(--acc2)}
.btn-acc2{background:var(--acc2);color:#000}
.btn-acc2:hover{background:#5ccfe6}
.warnbox{background:rgba(240,165,0,.07);border:1px solid rgba(240,165,0,.25);border-radius:7px;padding:10px 14px;margin-top:14px;font-size:11px;color:var(--acc);line-height:1.7}
.valbox{background:rgba(240,82,82,.08);border:1px solid rgba(240,82,82,.3);border-radius:7px;padding:10px 14px;margin-top:14px;font-size:11px;color:var(--red)}
.results{margin-top:20px}
.rcard{background:var(--card);border:1px solid var(--bdr);border-radius:10px;padding:16px 20px;margin-bottom:12px}
.rtitle{font-family:'Syne',sans-serif;font-size:11px;font-weight:700;color:var(--mut);text-transform:uppercase;letter-spacing:.08em;margin-bottom:10px}
.step{margin-bottom:10px;padding:10px 12px;border-radius:6px}
.step.original{background:rgba(58,184,212,.06);border-left:2px solid var(--acc2)}
.step.removed{background:rgba(240,82,82,.06);border-left:2px solid var(--red)}
.step.simplified{background:rgba(167,139,250,.06);border-left:2px solid var(--pur)}
.step.breakdown{background:rgba(61,214,140,.05);border-left:2px solid var(--grn)}
.step.substituted{background:rgba(240,165,0,.06);border-left:2px solid var(--acc)}
.step.rearranged{background:rgba(58,184,212,.08);border-left:2px solid var(--acc2)}
.step.answer{background:rgba(61,214,140,.09);border-left:3px solid var(--grn)}
.slbl{font-size:9px;letter-spacing:.12em;text-transform:uppercase;color:var(--mut);margin-bottom:5px}
.seq{font-size:12px;line-height:1.9;color:var(--wht);white-space:pre-wrap;word-break:break-word}
.answer-val{font-family:'Syne',sans-serif;font-size:26px;font-weight:800;color:var(--grn);margin-top:6px}
.dibars{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:10px}
.dicard{background:var(--surf);border:1px solid var(--bdr);border-radius:7px;padding:10px;text-align:center}
.dilbl{font-size:9px;color:var(--mut);text-transform:uppercase;letter-spacing:.07em;margin-bottom:4px}
.dival{font-size:15px;font-weight:700}
.dibar{height:4px;background:var(--bdr);border-radius:2px;margin-top:6px}
.difill{height:100%;border-radius:2px;transition:width .5s}
.graph-section{margin-top:0}
.graph-info{background:var(--surf);border:1px solid var(--bdr);border-radius:8px;padding:12px 16px;margin-bottom:16px;font-size:11px;color:var(--mut);line-height:1.8}
.graph-info strong{color:var(--acc2)}
.graph-info .eq{font-size:11px;color:var(--acc);font-family:'IBM Plex Mono',monospace;margin:6px 0;white-space:pre-wrap}
.gtable-wrap{overflow-x:auto;margin-bottom:16px}
table.gtable{width:100%;border-collapse:collapse;font-size:11px}
table.gtable th{background:var(--surf);color:var(--acc2);font-size:9px;letter-spacing:.1em;text-transform:uppercase;padding:8px 10px;border:1px solid var(--bdr);white-space:nowrap}
table.gtable td{padding:5px 6px;border:1px solid var(--bdr);background:var(--card)}
table.gtable td input{background:transparent;border:none;color:var(--wht);font-family:'IBM Plex Mono',monospace;font-size:11px;width:100%;outline:none;padding:2px 4px}
table.gtable td input:focus{background:rgba(58,184,212,.07);border-radius:3px}
table.gtable td.computed{color:var(--grn);font-size:11px;padding:5px 10px}
table.gtable td.computed.neg{color:var(--red)}
table.gtable tr:hover td{background:rgba(255,255,255,.02)}
.row-btn{background:transparent;border:1px solid var(--bdr);border-radius:4px;color:var(--mut);cursor:pointer;font-size:10px;padding:2px 8px;font-family:'IBM Plex Mono',monospace}
.row-btn:hover{border-color:var(--red);color:var(--red)}
.add-row-btn{background:rgba(58,184,212,.1);border:1px dashed var(--acc2);border-radius:6px;color:var(--acc2);cursor:pointer;font-family:'IBM Plex Mono',monospace;font-size:11px;font-weight:600;padding:8px 18px;width:100%;margin-bottom:16px;transition:background .15s}
.add-row-btn:hover{background:rgba(58,184,212,.2)}
.graph-results{background:var(--card);border:1px solid var(--bdr);border-radius:10px;padding:16px 20px;margin-top:16px}
.slope-box{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px;margin-top:12px}
.sbox{background:var(--surf);border:1px solid var(--bdr);border-radius:7px;padding:12px}
.sbox-lbl{font-size:9px;color:var(--mut);text-transform:uppercase;letter-spacing:.1em;margin-bottom:4px}
.sbox-val{font-family:'Syne',sans-serif;font-size:18px;font-weight:700;color:var(--grn)}
.sbox-val.amber{color:var(--acc)}
.sbox-val.blue{color:var(--acc2)}
.pz-inputs{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px;margin-bottom:16px}
.pz-field{background:var(--card);border:1px solid var(--bdr);border-radius:8px;padding:10px 12px}
.pz-field label{font-size:10px;color:var(--mut);display:block;margin-bottom:5px;text-transform:uppercase;letter-spacing:.06em}
.pz-field input{background:var(--surf);border:1px solid var(--bdr);border-radius:5px;color:var(--wht);font-family:'IBM Plex Mono',monospace;font-size:12px;padding:6px 10px;width:100%}
.pz-field input:focus{outline:none;border-color:var(--acc2)}
.res-tabs{display:flex;gap:0;margin-bottom:18px;border:1px solid var(--bdr);border-radius:8px;overflow:hidden}
.res-tab{flex:1;padding:10px 16px;border:none;cursor:pointer;font-family:'IBM Plex Mono',monospace;font-size:11px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;transition:all .2s;background:var(--surf);color:var(--mut);border-right:1px solid var(--bdr)}
.res-tab:last-child{border-right:none}
.res-tab.sat-active{background:rgba(58,184,212,.15);color:var(--acc2);box-shadow:inset 0 -2px 0 var(--acc2)}
.res-tab.unsat-active{background:rgba(240,165,0,.12);color:var(--acc);box-shadow:inset 0 -2px 0 var(--acc)}
.formula-box{background:var(--surf);border:1px solid var(--bdr);border-radius:8px;padding:16px 20px;margin-bottom:16px}
.formula-box.saturated{border-color:rgba(58,184,212,.4)}
.formula-box.undersaturated{border-color:rgba(240,165,0,.4)}
.formula-title{font-size:9px;letter-spacing:.14em;text-transform:uppercase;color:var(--mut);margin-bottom:12px;font-weight:600}
.formula-main{font-size:13px;color:var(--wht);font-family:'IBM Plex Mono',monospace;line-height:2.2;margin-bottom:12px}
.formula-sub{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:8px;margin-top:8px}
.formula-item{background:var(--card);border-radius:6px;padding:8px 12px}
.formula-item-label{font-size:9px;color:var(--mut);text-transform:uppercase;letter-spacing:.09em;margin-bottom:4px}
.formula-item-eq{font-size:11px;font-family:'IBM Plex Mono',monospace;line-height:1.8}
.formula-item-eq .var{color:var(--acc2)}
.formula-item-eq .result{color:var(--acc)}
.ip-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px;margin-bottom:18px}
.ip-card{background:var(--card);border:1px solid var(--bdr);border-radius:8px;padding:10px 14px}
.ip-card.required-card{border-color:rgba(61,214,140,.25)}
.ip-header{display:flex;align-items:center;gap:8px;margin-bottom:8px}
.ip-sym{font-weight:700;font-size:14px;color:var(--acc);min-width:40px;font-family:'IBM Plex Mono',monospace}
.ip-desc{font-size:10px;color:var(--mut);flex:1;line-height:1.3}
.ip-unit-badge{font-size:9px;color:var(--mut2);background:rgba(255,255,255,.04);padding:2px 6px;border-radius:4px;white-space:nowrap}
.ip-select{width:100%;background:var(--surf);border:1px solid var(--bdr);border-radius:5px;color:var(--wht);font-family:'IBM Plex Mono',monospace;font-size:10px;padding:5px 8px;cursor:pointer;margin-bottom:6px}
.ip-select:focus{outline:none;border-color:var(--acc2)}
.ip-input{width:100%;background:var(--surf);border:1px solid var(--bdr);border-radius:5px;color:var(--wht);font-family:'IBM Plex Mono',monospace;font-size:12px;padding:6px 10px;display:block}
.ip-input:focus{outline:none;border-color:var(--acc2)}
.ip-calc-panel{margin-top:8px;background:rgba(61,214,140,.05);border:1px solid rgba(61,214,140,.18);border-radius:6px;padding:10px}
.ip-calc-title{font-size:10px;color:var(--grn);margin-bottom:6px;font-weight:600}
.required-badge{font-size:9px;background:rgba(61,214,140,.15);border:1px solid rgba(61,214,140,.3);color:var(--grn);padding:2px 8px;border-radius:4px;margin-left:auto}
/* NEW — See Results button & banner */
.see-results-banner{background:rgba(61,214,140,.07);border:1px solid rgba(61,214,140,.3);border-radius:10px;padding:14px 20px;margin-top:18px;display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.see-results-text{font-size:12px;color:var(--grn);font-weight:600;flex:1}
.see-results-sub{font-size:10px;color:var(--mut);margin-top:2px;font-weight:400}
.btn-see-results{background:linear-gradient(135deg,#3dd68c,#3ab8d4);color:#000;border:none;border-radius:7px;font-family:'IBM Plex Mono',monospace;font-size:11px;font-weight:700;padding:10px 26px;cursor:pointer;letter-spacing:.05em;box-shadow:0 2px 14px rgba(61,214,140,.3);transition:opacity .15s}
.btn-see-results:hover{opacity:.85}
`;

function parseSci(raw) {
  if (raw === null || raw === undefined || raw === '') return NaN;
  const s = String(raw).trim();
  const xMatch = s.match(/^([+-]?[\d.]+)\s*[×xX]\s*10\s*\^\s*([+-]?\d+)$/);
  if (xMatch) return parseFloat(xMatch[1]) * Math.pow(10, parseInt(xMatch[2]));
  return parseFloat(s);
}

function fmtN(v, sig = 6) {
  if (!isFinite(v)) return 'N/A';
  if (v === 0) return '0';
  const abs = Math.abs(v);
  if (abs < 1e-4 || abs >= 1e10) return v.toExponential(4);
  if (abs >= 1e6) return v.toLocaleString(undefined, { maximumFractionDigits: 2 });
  const dec = Math.max(0, sig - Math.floor(Math.log10(abs)) - 1);
  return parseFloat(v.toFixed(Math.min(dec, 8))).toString();
}

const F = {
  N:{lbl:'N',unit:'stb',hint:'Initial oil in place'},Np:{lbl:'Np',unit:'stb',hint:'Cumulative oil produced'},Bo:{lbl:'Bo',unit:'rb/stb',hint:'Current oil FVF'},Boi:{lbl:'Boi',unit:'rb/stb',hint:'Initial oil FVF'},Rs:{lbl:'Rs',unit:'scf/stb',hint:'Solution GOR at current P'},Rsi:{lbl:'Rsi',unit:'scf/stb',hint:'Initial solution GOR'},Rp:{lbl:'Rp',unit:'scf/stb',hint:'Producing GOR (Gp÷Np)',canCalc:true},Gp:{lbl:'Gp',unit:'scf',hint:'Cumulative gas produced'},Bg:{lbl:'Bg',unit:'rb/scf',hint:'Current gas FVF',canCalc:true},Bgi:{lbl:'Bgi',unit:'rb/scf',hint:'Initial gas FVF'},Bw:{lbl:'Bw',unit:'rb/stb',hint:'Water FVF (≈1.00)'},We:{lbl:'We',unit:'bbl',hint:'Cumulative water influx'},Wp:{lbl:'Wp',unit:'stb',hint:'Cumulative water produced'},m:{lbl:'m',unit:'frac',hint:'Gas cap ratio Vgas÷Voil',canCalc:true},Ginj:{lbl:'Ginj',unit:'scf',hint:'Cumulative gas injected'},Bginj:{lbl:'Bginj',unit:'rb/scf',hint:'Injected gas FVF'},Winj:{lbl:'Winj',unit:'stb',hint:'Cumulative water injected'},Bwi:{lbl:'Bwi',unit:'rb/stb',hint:'Injected water FVF'},Cw:{lbl:'Cw',unit:'1/psi',hint:'Water compressibility'},Cf:{lbl:'Cf',unit:'1/psi',hint:'Formation compressibility'},Swi:{lbl:'Swi',unit:'frac',hint:'Initial water saturation'},dp:{lbl:'Δp',unit:'psi',hint:'Pressure drop (Pi − P)'},G:{lbl:'G',unit:'scf',hint:'Gas initially in place'},Bt:{lbl:'Bt',unit:'rb/stb',hint:'Total (two-phase) FVF',canCalc:true},Bti:{lbl:'Bti',unit:'rb/stb',hint:'Initial total FVF (= Boi)',canCalc:true},Sw:{lbl:'Sw',unit:'frac',hint:'Current water saturation'},Sg:{lbl:'Sg',unit:'frac',hint:'Free gas saturation'},Swc:{lbl:'Swc',unit:'frac',hint:'Connate water saturation'},RF:{lbl:'RF',unit:'frac',hint:'Recovery factor (Np/N)'},Co:{lbl:'Co',unit:'1/psi',hint:'Oil compressibility',canCalc:true},Ce:{lbl:'Ce',unit:'1/psi',hint:'Effective compressibility',canCalc:true},So:{lbl:'So',unit:'frac',hint:'Oil saturation (= 1−Swi)',canCalc:true},DDI:{lbl:'DDI',unit:'frac',hint:'Depletion Drive Index'},SDI:{lbl:'SDI',unit:'frac',hint:'Segregation Drive Index'},WDI:{lbl:'WDI',unit:'frac',hint:'Water Drive Index'},EDI:{lbl:'EDI',unit:'frac',hint:'Expansion Drive Index'},Pi:{lbl:'Pi',unit:'psi',hint:'Initial reservoir pressure'},Pb:{lbl:'Pb',unit:'psi',hint:'Bubble point pressure'},
};
const fd = k => F[k] || { lbl:k, unit:'', hint:'' };

const OIL_STD=['N','Np','Bo','Boi','Rs','Rsi','Rp','Bg','Bgi','Bw','We','Wp','m','Ginj','Bginj','Winj','Bwi','Cw','Cf','Swi','dp'];
const OIL_BT=['N','Np','Bt','Bti','Rs','Rsi','Rp','Bg','Bgi','Boi','Bw','We','Wp','m','Ginj','Bginj','Winj','Bwi','Cw','Cf','Swi','dp'];
const GAS_PARAMS=['G','Gp','Bg','Bgi','Bw','We','Wp','Cw','Cf','Swi','dp'];
const DRIVE_PARAMS=['N','Np','Rp','Rsi','Bt','Bti','Bg','Bgi','Boi','m','We','Wp','Bw','Cw','Cf','Swi','dp','DDI','SDI','WDI','EDI'];
const RF_PARAMS_US=['RF','Np','N','Boi','Ce','Bo','Cw','Cf','Co','Swi','dp','So'];
const RF_PARAMS_S=['RF','Np','N','Bo','Boi','Rs','Rsi','Bg','Bgi','m','Bw','We','Wp','Rp','Ginj','Bginj','Winj','Bwi','Cw','Cf','Swi','dp'];

const FORMULA_BANNERS = {
  oil_std:`N = [ Np(Bo + (Rp−Rs)Bg) − (We−Wp·Bw) − Ginj·Bginj − Winj·Bwi ]\n    / [ (Bo−Boi) + (Rsi−Rs)Bg + m·Boi(Bg/Bgi−1) + Boi(1+m)(Swi·Cw+Cf)/(1−Swi)·Δp ]`,
  oil_bt:`N = [ Np(Bt + (Rp−Rsi)Bg) − (We−Wp·Bw) − Ginj·Bginj − Winj·Bwi ]\n    / [ (Bt−Bti) + m·Boi(Bg/Bgi−1) + Boi(1+m)(Swi·Cw+Cf)/(1−Swi)·Δp ]`,
  gas:`G = [ Gp·Bg − (We−Wp·Bw) ]\n    / [ (Bg−Bgi) + Bgi·(Cw+Cf)/(1−Swi)·Δp ]`,
  gas_pz:`P/Z = (Pi/Zi) − m·Gp\nWhere: m = (Pi/Zi)(1/G)\nLinear: y = mx + b\n  y=P/Z  x=Gp  b=Pi/Zi\n  Slope = −(Pi/Zi)/G\n  G at P/Z → 0`,
  gas_bg:`G = (Gp·Bg) / (Bg − Bgi)  [in terms of Bg]\nLinear: F = G·Eg\n  F = Gp·Bg   Eg = Bg−Bgi\nSlope = G`,
  gas_feg:`F/Eg = G − We/Eg  [with aquifer]\ny = −x + G\nY-intercept = G`,
  oil_graph_sat:`SATURATED RESERVOIR (P < Pb)  —  F = N(Eo + Eg + Ef,w) + We\n  F    = Np·Bo + Wp·Bw              [y-axis]\n  Eo   = (Bo − Boi) + (Rsi − Rs)·Bg  [oil & liberated gas expansion]\n  Eg   = (Rsi − Rs)·Bg              [solution gas drive]\n  Ef,w = Boi(1+m)·[(Swi·Cw+Cf)/(1−Swi)]·Δp  [rock & water]\n  X    = Eo + Eg + Ef,w             [x-axis]\n  Δp   = Pi − P̄r`,
  oil_graph_unsat:`UNDERSATURATED RESERVOIR (P > Pb)  —  F = N(Eo + Ef,w) + We\n  F    = Np·Bo + Wp·Bw              [y-axis — no free gas term]\n  Eo   = Bo − Boi                   [oil expansion only]\n  Ef,w = Boi·[(Swi·Cw+Cf)/(1−Swi)]·Δp  [m=0, no gas cap]\n  X    = Eo + Ef,w                  [x-axis]\n  Δp   = Pi − P̄r\n  N    = slope of F vs (Eo+Ef,w)`,
  drive:`DDI + SDI + WDI + EDI = 1\n  A = Np·(Bt + (Rp−Rsi)·Bg)\n  DDI = N(Bt−Bti)/A  |  SDI = N·m·Bti(Bg/Bgi−1)/A\n  WDI = (We−Wp·Bw)/A  |  EDI = N·Boi(1+m)(Swi·Cw+Cf)/(1−Swi)·Δp/A`,
  fgs_rp:`Sg (with Rp) = N[(Rsi−Rs) − Np(Rp−Rs)]·Bg / [(1−Sw)·N·Boi]`,
  fgs_shrink:`Sg (oil shrinkage) = 1 − (1 − Np/N)·(Bo/Boi)·(1 − Swc)`,
  rf_us:`RF = Np/N = Boi·Ce·ΔP / Bo\n  Ce = (Co·So + Cw·Swi + Cf) / (1−Swi)\n  Co = (Bo−Boi) / (Boi·ΔP)    So = 1−Swi`,
  rf_s:`RF = Np/N = [ (Bo−Boi)+(Rsi−Rs)Bg+m·Boi(Bg/Bgi−1)+Boi(1+m)(Swi·Cw+Cf)/(1−Swi)·Δp ]\n       / [ (Bo+(Rp−Rs)Bg) − (We−Wp·Bw)/Np − Ginj·Bginj/Np − Winj·Bwi/Np ]`,
};

function linReg(pts){const n=pts.length;if(n<2)return null;const sx=pts.reduce((a,p)=>a+p.x,0),sy=pts.reduce((a,p)=>a+p.y,0),sxx=pts.reduce((a,p)=>a+p.x*p.x,0),sxy=pts.reduce((a,p)=>a+p.x*p.y,0),denom=n*sxx-sx*sx;if(denom===0)return null;const slope=(n*sxy-sx*sy)/denom,intercept=(sy-slope*sx)/n,ymean=sy/n,ss_tot=pts.reduce((a,p)=>a+(p.y-ymean)**2,0),ss_res=pts.reduce((a,p)=>a+(p.y-(slope*p.x+intercept))**2,0),r2=ss_tot===0?1:1-ss_res/ss_tot;return{slope,intercept,r2};}

function ScatterChart({pts,reg,xLabel,yLabel,title}){
  const canvasRef=useRef(null);
  useEffect(()=>{
    const canvas=canvasRef.current;if(!canvas||!pts||pts.length===0)return;
    const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height,pad={top:30,right:20,bottom:50,left:65},cw=W-pad.left-pad.right,ch=H-pad.top-pad.bottom;
    ctx.clearRect(0,0,W,H);ctx.fillStyle='#13161e';ctx.fillRect(0,0,W,H);
    const validPts=pts.filter(p=>isFinite(p.x)&&isFinite(p.y));if(validPts.length===0)return;
    const xs=validPts.map(p=>p.x),ys=validPts.map(p=>p.y);
    let xMin=Math.min(...xs),xMax=Math.max(...xs),yMin=Math.min(...ys),yMax=Math.max(...ys);
    if(reg){const ry0=reg.slope*xMin+reg.intercept,ry1=reg.slope*xMax+reg.intercept;yMin=Math.min(yMin,ry0,ry1);yMax=Math.max(yMax,ry0,ry1);}
    const xPad=(xMax-xMin)*0.1||1,yPad=(yMax-yMin)*0.1||1;xMin-=xPad;xMax+=xPad;yMin-=yPad;yMax+=yPad;
    const toX=v=>pad.left+(v-xMin)/(xMax-xMin)*cw,toY=v=>pad.top+ch-(v-yMin)/(yMax-yMin)*ch;
    ctx.strokeStyle='#252a38';ctx.lineWidth=1;
    for(let i=0;i<=5;i++){const y=pad.top+(ch/5)*i;ctx.beginPath();ctx.moveTo(pad.left,y);ctx.lineTo(pad.left+cw,y);ctx.stroke();const x=pad.left+(cw/5)*i;ctx.beginPath();ctx.moveTo(x,pad.top);ctx.lineTo(x,pad.top+ch);ctx.stroke();}
    ctx.strokeStyle='#4b5563';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(pad.left,pad.top);ctx.lineTo(pad.left,pad.top+ch);ctx.stroke();ctx.beginPath();ctx.moveTo(pad.left,pad.top+ch);ctx.lineTo(pad.left+cw,pad.top+ch);ctx.stroke();
    if(reg){ctx.strokeStyle='#f0a500';ctx.lineWidth=2;ctx.setLineDash([6,3]);ctx.beginPath();ctx.moveTo(toX(xMin),toY(reg.slope*xMin+reg.intercept));ctx.lineTo(toX(xMax),toY(reg.slope*xMax+reg.intercept));ctx.stroke();ctx.setLineDash([]);}
    ctx.fillStyle='#3ab8d4';validPts.forEach((p,i)=>{ctx.beginPath();ctx.arc(toX(p.x),toY(p.y),5,0,Math.PI*2);ctx.fill();ctx.fillStyle='#e8eaf0';ctx.font='10px IBM Plex Mono';ctx.fillText(p.label||`${i+1}`,toX(p.x)+8,toY(p.y)+4);ctx.fillStyle='#3ab8d4';});
    ctx.fillStyle='#6b7280';ctx.font='10px IBM Plex Mono';ctx.textAlign='center';ctx.fillText(xLabel||'x',pad.left+cw/2,H-8);ctx.save();ctx.translate(12,pad.top+ch/2);ctx.rotate(-Math.PI/2);ctx.fillText(yLabel||'y',0,0);ctx.restore();
    ctx.fillStyle='#e8eaf0';ctx.font='bold 11px Syne,sans-serif';ctx.fillText(title||'',pad.left+cw/2,18);
    ctx.fillStyle='#4b5563';ctx.font='9px IBM Plex Mono';ctx.textAlign='right';for(let i=0;i<=4;i++){const val=yMin+(yMax-yMin)*i/4;ctx.fillText(fmtN(val,3),pad.left-4,toY(val)+3);}
    ctx.textAlign='center';for(let i=0;i<=4;i++){const val=xMin+(xMax-xMin)*i/4;ctx.fillText(fmtN(val,3),toX(val),pad.top+ch+14);}
  },[pts,reg,xLabel,yLabel,title]);
  return <canvas ref={canvasRef} width={800} height={320} style={{width:'100%',height:'auto',borderRadius:8,display:'block'}}/>;
}

function InlineCalcPanel({paramKey,onComputed}){
  const[cv,setCv]=useState({});const[res,setRes]=useState(null);
  const s=(k,v)=>setCv(p=>({...p,[k]:v}));const g=k=>cv[k]||'';const p=k=>parseSci(cv[k]);
  const inp=(k,lbl,ph)=>(<div><label style={{fontSize:10,color:'var(--mut)',display:'block',marginBottom:3}}>{lbl}</label><input className="ip-input" style={{fontSize:11}} placeholder={ph||'value'} value={g(k)} onChange={e=>s(k,e.target.value)}/></div>);
  if(paramKey==='Bg'){const compute=()=>{const Z=p('Z'),T=p('T'),P=p('P');if(!isFinite(Z)||!isFinite(T)||!isFinite(P)||P===0)return;const r=0.02827*(Z*T/P);setRes(r);onComputed(r);};return(<div className="ip-calc-panel"><div className="ip-calc-title">Bg = 0.02827 × (Z × T / P)</div><div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:6,marginBottom:8}}>{inp('Z','Z-factor','e.g. 0.85')}{inp('T','T (°Rankine)','e.g. 660')}{inp('P','P (psia)','e.g. 3000')}</div><button className="cbtn" onClick={compute}>Compute Bg →</button>{res!==null&&<div className="cresult">Bg = {fmtN(res)} rb/scf ✓</div>}</div>);}
  if(paramKey==='m'){const compute=()=>{const vg=p('vg'),vo=p('vo');if(!isFinite(vg)||!isFinite(vo)||vo===0)return;const r=vg/vo;setRes(r);onComputed(r);};return(<div className="ip-calc-panel"><div className="ip-calc-title">m = V_gascap ÷ V_oilzone</div><div style={{display:'grid',gridTemplateColumns:'repeat(2,1fr)',gap:6,marginBottom:8}}>{inp('vg','Gas zone (ac-ft)','e.g. 20000')}{inp('vo','Oil zone (ac-ft)','e.g. 100000')}</div><button className="cbtn" onClick={compute}>Compute m →</button>{res!==null&&<div className="cresult">m = {fmtN(res)} ✓</div>}</div>);}
  return null;
}

function InputParamCard({paramKey,label,unit,hint,required,mode,value,onMode,onValue}){
  const canCalc=paramKey==='Bg'||paramKey==='m';
  const opts=['input','not-included',...(canCalc?['calculate']:[])];
  const oLbl={input:'Input Value','not-included':'Not Included',calculate:'Calculate Value'};
  return(<div className={`ip-card${required?' required-card':''}`}><div className="ip-header"><span className="ip-sym">{label}</span><span className="ip-desc">{hint}</span><span className="ip-unit-badge">{unit}</span>{required&&<span className="required-badge">required</span>}</div><select className="ip-select" value={mode||''} onChange={e=>onMode(e.target.value)}><option value="">— Select —</option>{opts.map(o=><option key={o} value={o}>{oLbl[o]}</option>)}</select>{mode==='input'&&<input className="ip-input" type="text" placeholder="e.g. 1.5e-3" value={value} onChange={e=>onValue(e.target.value)}/>}{mode==='calculate'&&canCalc&&<InlineCalcPanel paramKey={paramKey} onComputed={v=>onValue(String(v))}/>}</div>);
}

/* OilGraphTab — ORIGINAL + onGraphResult callback added */
function OilGraphTab({onGraphResult}){
  const[resType,setResType]=useState('saturated');
  const makeRow=()=>({id:Date.now()+Math.random(),label:'',Pavg:'',Np:'',Bo:'',Rp:'',Rs:'',Bg:'',Wp:'0',Bw:'1'});
  const[rows,setRows]=useState([makeRow(),makeRow(),makeRow()]);
  const[computed,setComputed]=useState([]);const[reg,setReg]=useState(null);const[N_result,setN_result]=useState(null);const[We_result,setWe_result]=useState(null);const[showTwoPoint,setShowTwoPoint]=useState(false);const[pt1,setPt1]=useState('0');const[pt2,setPt2]=useState('1');
  const[sharedModes,setSharedModes]=useState({});const[sharedVals,setSharedVals]=useState({Bw:'1',m:'0'});
  const setSM=(k,v)=>setSharedModes(p=>({...p,[k]:v}));const setSV=(k,v)=>setSharedVals(p=>({...p,[k]:v}));
  const getShared=k=>{const m=sharedModes[k];if(m==='not-included')return NaN;const n=parseSci(sharedVals[k]);return isFinite(n)?n:NaN;};
  const addRow=()=>setRows(r=>[...r,makeRow()]);const delRow=id=>setRows(r=>r.filter(x=>x.id!==id));const updateRow=(id,field,val)=>setRows(r=>r.map(x=>x.id===id?{...x,[field]:val}:x));

  const handleCompute=()=>{
    const vBoi=getShared('Boi'),vRsi=getShared('Rsi'),vBgi=getShared('Bgi'),vm=isFinite(getShared('m'))?getShared('m'):0,vSwi=isFinite(getShared('Swi'))?getShared('Swi'):0,vCw=isFinite(getShared('Cw'))?getShared('Cw'):0,vCf=isFinite(getShared('Cf'))?getShared('Cf'):0,vPi=getShared('Pi');
    const isSat=resType==='saturated';
    const calc=rows.map((row)=>{
      const vNp=parseSci(row.Np)||0,vBo=parseSci(row.Bo),vRp=isSat?(parseSci(row.Rp)||0):0,vRs=isSat?(parseSci(row.Rs)||0):0,vBg=isSat?(parseSci(row.Bg)||0):0,vWp=parseSci(row.Wp)||0,vBw=parseSci(row.Bw)||1,vPavg=parseSci(row.Pavg)||0,vdp=isFinite(vPi)?(vPi-vPavg):0;
      const F=(isFinite(vNp)&&isFinite(vBo))?vNp*vBo+vWp*vBw:NaN;
      let Eo=NaN;if(isFinite(vBo)&&isFinite(vBoi))Eo=isSat?((vBo-vBoi)+(vRsi-vRs)*vBg):(vBo-vBoi);
      const Eg=isSat&&isFinite(vRsi)&&isFinite(vRs)&&isFinite(vBg)?(vRsi-vRs)*vBg:0;
      const mVal=isSat?vm:0,Efw=(isFinite(vdp)&&isFinite(vBoi)&&(1-vSwi)!==0)?vBoi*(1+mVal)*((vSwi*vCw+vCf)/(1-vSwi))*vdp:0;
      const X=isFinite(Eo)?Eo+(isSat?Eg:0)+Efw:NaN;
      return{...row,_F:F,_Eo:Eo,_Eg:Eg,_Efw:Efw,_X:X,_Y:F,_dp:vdp};
    });
    setComputed(calc);
    const pts=calc.filter(r=>isFinite(r._X)&&isFinite(r._Y)).map((r,i)=>({x:r._X,y:r._Y,label:r.label||String(i+1)}));
    let rr=null,nr=null,wr=null;
    if(pts.length>=2){rr=linReg(pts);if(rr){nr=rr.slope;wr=rr.intercept;}}
    setReg(rr);setN_result(nr);setWe_result(wr);
    /* notify parent for See Results */
    if(onGraphResult)onGraphResult({tab:'oil',subTab:'graph',resType,computedRows:calc,reg:rr,N_result:nr,We_result:wr,sharedVals:{...sharedVals},sharedModes:{...sharedModes},inputParams:{},solverResult:null,G_result:null});
  };

  const twoPointN=()=>{const i1=parseInt(pt1),i2=parseInt(pt2);const r1=computed[i1],r2=computed[i2];if(!r1||!r2||!isFinite(r1._X)||!isFinite(r2._X)||r2._X===r1._X)return null;return(r2._Y-r1._Y)/(r2._X-r1._X);};
  const tpN=twoPointN();const pts=computed.filter(r=>isFinite(r._X)&&isFinite(r._Y)).map((r,i)=>({x:r._X,y:r._Y,label:r.label||String(i+1)}));
  const isSat=resType==='saturated',accentColor=isSat?'var(--acc2)':'var(--acc)',xAxisLabel=isSat?'X = Eo + Eg + Ef,w':'X = Eo + Ef,w',chartTitle=isSat?'Saturated — F vs (Eo+Eg+Ef,w)  |  Slope = N':'Undersaturated — F vs (Eo+Ef,w)  |  Slope = N';
  const SHARED_PARAMS=[{k:'N',lbl:'N',unit:'stb',hint:'Initial oil in place',required:true},{k:'Pi',lbl:'Pi',unit:'psi',hint:'Initial reservoir pressure',required:true},{k:'Boi',lbl:'Boi',unit:'rb/stb',hint:'Initial oil FVF',required:true},{k:'Rsi',lbl:'Rsi',unit:'scf/stb',hint:'Initial solution GOR',required:isSat},{k:'Bgi',lbl:'Bgi',unit:'rb/scf',hint:'Initial gas cap FVF',required:isSat},{k:'m',lbl:'m',unit:'frac',hint:'Gas cap ratio',required:isSat},{k:'Swi',lbl:'Swi',unit:'frac',hint:'Initial water saturation',required:true},{k:'Pb',lbl:'Pb',unit:'psi',hint:'Bubble point pressure',required:true},{k:'Bw',lbl:'Bw',unit:'rb/stb',hint:'Water FVF (≈ 1.0)',required:false},{k:'Cw',lbl:'Cw',unit:'1/psi',hint:'Water compressibility',required:false},{k:'Cf',lbl:'Cf',unit:'1/psi',hint:'Rock compressibility',required:false}];
  const filteredParams=isSat?SHARED_PARAMS:SHARED_PARAMS.filter(p=>!['Rsi','Bgi','m'].includes(p.k));

  return(
    <div className="graph-section">
      <div className="res-tabs">
        <button className={`res-tab ${resType==='saturated'?'sat-active':''}`} onClick={()=>{setResType('saturated');setComputed([]);setReg(null);setN_result(null);setWe_result(null);}}>Saturated Reservoir (P &lt; Pb)</button>
        <button className={`res-tab ${resType==='undersaturated'?'unsat-active':''}`} onClick={()=>{setResType('undersaturated');setComputed([]);setReg(null);setN_result(null);setWe_result(null);}}>Undersaturated Reservoir (P &gt; Pb)</button>
      </div>
      <div className={`formula-box ${resType}`} style={{marginBottom:16}}>
        <div className="formula-title" style={{color:accentColor}}>{isSat?'▸ Saturated Reservoir — General MBE':'▸ Undersaturated Reservoir — Simplified MBE'}</div>
        <div className="formula-main" style={{color:accentColor}}>{isSat?'F = N(Eo + Eg + Ef,w) + We':'F = N(Eo + Ef,w) + We'}</div>
        <div className="formula-sub">
          <div className="formula-item"><div className="formula-item-label" style={{color:'var(--grn)'}}>F — Fluid withdrawal (y-axis)</div><div className="formula-item-eq"><span className="result">F = Np·Bo + Wp·Bw</span></div></div>
          <div className="formula-item"><div className="formula-item-label" style={{color:accentColor}}>Eo — Oil expansion</div><div className="formula-item-eq"><span className="result">{isSat?'Eo = (Bo − Boi) + (Rsi − Rs)·Bg':'Eo = Bo − Boi'}</span></div></div>
          {isSat&&<div className="formula-item"><div className="formula-item-label" style={{color:accentColor}}>Eg — Solution gas drive</div><div className="formula-item-eq"><span className="result">Eg = (Rsi − Rs)·Bg</span></div></div>}
          <div className="formula-item"><div className="formula-item-label" style={{color:accentColor}}>Ef,w — Rock &amp; water expansion</div><div className="formula-item-eq">{isSat?<span className="result">Ef,w = Boi·(1+m)·[(Swi·Cw+Cf)/(1−Swi)]·Δp</span>:<><span className="result">Ef,w = Boi·[(Swi·Cw+Cf)/(1−Swi)]·Δp</span><div style={{fontSize:10,color:'var(--mut)',marginTop:2}}>(m=0: no gas cap)</div></>}</div></div>
          <div className="formula-item"><div className="formula-item-label" style={{color:'var(--acc)'}}>X — x-axis coordinate</div><div className="formula-item-eq"><span className="result">{isSat?'X = Eo + Eg + Ef,w':'X = Eo + Ef,w'}</span></div></div>
          <div className="formula-item"><div className="formula-item-label" style={{color:'var(--pur)'}}>Δp — Pressure drop</div><div className="formula-item-eq"><span className="result">Δp = Pi − P̄r</span><div style={{fontSize:10,color:'var(--mut)',marginTop:2}}>Enter P̄avg per time step</div></div></div>
          <div className="formula-item"><div className="formula-item-label" style={{color:'var(--grn)'}}>N (slope) &amp; We (y-intercept)</div><div className="formula-item-eq"><span className="result">N = (Y₂−Y₁)/(X₂−X₁)</span><div style={{fontSize:10,color:'var(--mut)',marginTop:2}}>We = y-intercept of linear fit</div></div></div>
          {!isSat&&(<div className="formula-item" style={{borderLeft:'3px solid var(--acc)'}}><div className="formula-item-label" style={{color:'var(--acc)'}}>Undersaturated Simplification</div><div className="formula-item-eq" style={{fontSize:10,color:'var(--mut)',lineHeight:1.6}}>No free gas (P &gt; Pb), so Eg = 0<br/>Gas cap m = 0 → Ef,w uses Boi·[(Swi·Cw+Cf)/(1−Swi)]·Δp<br/>Rs, Bg, Rsi excluded from table</div></div>)}
        </div>
      </div>
      <div style={{background:'var(--surf)',border:'1px solid var(--bdr)',borderRadius:8,padding:'12px 16px',marginBottom:16}}>
        <div style={{fontSize:10,color:accentColor,textTransform:'uppercase',letterSpacing:'.1em',marginBottom:10,fontWeight:700}}>Column Structure</div>
        <div style={{overflowX:'auto'}}><table style={{fontSize:10,borderCollapse:'collapse',width:'100%'}}><thead><tr style={{background:'var(--card)'}}><th style={{padding:'6px 10px',border:'1px solid var(--bdr)',color:'var(--acc2)',textAlign:'left'}}>Column</th><th style={{padding:'6px 10px',border:'1px solid var(--bdr)',color:'var(--acc2)',textAlign:'left'}}>Formula</th><th style={{padding:'6px 10px',border:'1px solid var(--bdr)',color:'var(--acc2)',textAlign:'left'}}>Role</th></tr></thead><tbody>{(isSat?[['P̄avg','Input (average reservoir pressure)','Input'],['F','Np·Bo + Wp·Bw','← Y-axis'],['Eo','(Bo − Boi) + (Rsi − Rs)·Bg','Component'],['Eg','(Rsi − Rs) × Bg','Component'],['Δp','Pi − P̄avg','Computed'],['Ef,w','Boi·(1+m)·[(Swi·Cw+Cf)/(1−Swi)]·Δp','Component'],['X = Eo+Eg+Ef,w','Sum of expansion terms','← X-axis']]:[['P̄avg','Input (average reservoir pressure)','Input'],['F','Np·Bo + Wp·Bw','← Y-axis'],['Eo','Bo − Boi','Component'],['Δp','Pi − P̄avg','Computed'],['Ef,w','Boi·[(Swi·Cw+Cf)/(1−Swi)]·Δp','Component'],['X = Eo+Ef,w','Sum of expansion terms','← X-axis']]).map(([col,formula,role])=>(<tr key={col}><td style={{padding:'5px 10px',border:'1px solid var(--bdr)',background:'var(--card)',color:'var(--acc)',fontWeight:600}}>{col}</td><td style={{padding:'5px 10px',border:'1px solid var(--bdr)',background:'var(--card)',color:'var(--wht)',fontFamily:'IBM Plex Mono,monospace'}}>{formula}</td><td style={{padding:'5px 10px',border:'1px solid var(--bdr)',background:'var(--card)',color:role.startsWith('←')?'var(--grn)':'var(--mut)'}}>{role}</td></tr>))}</tbody></table></div>
      </div>
      <div style={{background:'var(--surf)',border:`1px solid ${isSat?'rgba(58,184,212,.35)':'rgba(240,165,0,.35)'}`,borderRadius:8,padding:'14px 18px',marginBottom:16}}>
        <div style={{fontSize:10,color:accentColor,textTransform:'uppercase',letterSpacing:'.1em',marginBottom:12,fontWeight:700}}>▸ Required Inputs — Constant Initial Conditions</div>
        <div className="ip-grid">{filteredParams.map(({k,lbl,unit,hint,required})=>(<InputParamCard key={k} paramKey={k} label={lbl} unit={unit} hint={hint} required={required} mode={sharedModes[k]||''} value={sharedVals[k]||''} onMode={v=>setSM(k,v)} onValue={v=>setSV(k,v)}/>))}</div>
        <div style={{fontSize:9,color:'var(--mut2)',marginTop:4}}>{isSat?'Set m=0 and Bgi=0 to exclude gas cap expansion (Eg=0). Set Cw=Cf=0 to exclude rock/water expansion.':'Undersaturated: m=0 always (no gas cap). Set Cw=Cf=0 to exclude rock/water expansion.'}</div>
      </div>
      <div style={{fontSize:10,color:accentColor,textTransform:'uppercase',letterSpacing:'.09em',fontWeight:700,marginBottom:8}}>Time-Step Data Table — Enter per pressure step</div>
      <div className="gtable-wrap">
        <table className="gtable">
          <thead><tr><th>Label</th><th>P̄avg (psi)<br/><span style={{color:'var(--mut2)',fontWeight:400}}>Avg reservoir P</span></th><th>Np (stb)<br/><span style={{color:'var(--mut2)',fontWeight:400}}>Cum. oil prod.</span></th><th>Bo (rb/stb)<br/><span style={{color:'var(--mut2)',fontWeight:400}}>Current oil FVF</span></th>{isSat&&<><th>Rp (scf/stb)<br/><span style={{color:'var(--mut2)',fontWeight:400}}>Cum. GOR</span></th><th>Rs (scf/stb)<br/><span style={{color:'var(--mut2)',fontWeight:400}}>Sol. GOR cur. P</span></th><th>Bg (rb/scf)<br/><span style={{color:'var(--mut2)',fontWeight:400}}>Gas FVF</span></th></>}<th>Wp (stb)<br/><span style={{color:'var(--mut2)',fontWeight:400}}>Cum. water prod.</span></th><th>Bw (rb/stb)<br/><span style={{color:'var(--mut2)',fontWeight:400}}>Water FVF</span></th><th style={{color:'var(--mut)'}}>Δp (psi)<br/><span style={{fontWeight:400}}>Pi−P̄avg</span></th><th style={{color:'var(--grn)'}}>F ▸<br/><span style={{fontWeight:400}}>Y-axis</span></th><th style={{color:accentColor}}>Eo ▸</th>{isSat&&<th style={{color:accentColor}}>Eg ▸</th>}<th style={{color:accentColor}}>Ef,w ▸</th><th style={{color:'var(--acc)',fontWeight:700}}>X ▸<br/><span style={{fontWeight:400}}>X-axis</span></th><th>Del</th></tr></thead>
          <tbody>{rows.map((row,idx)=>{const cr=computed.find(c=>c.id===row.id);return(<tr key={row.id}><td><input value={row.label} onChange={e=>updateRow(row.id,'label',e.target.value)} placeholder={`t${idx+1}`} style={{width:44}}/></td><td><input value={row.Pavg||''} onChange={e=>updateRow(row.id,'Pavg',e.target.value)} placeholder="e.g. 3800"/></td><td><input value={row.Np} onChange={e=>updateRow(row.id,'Np',e.target.value)} placeholder="e.g. 5e5"/></td><td><input value={row.Bo} onChange={e=>updateRow(row.id,'Bo',e.target.value)} placeholder="e.g. 1.35"/></td>{isSat&&<><td><input value={row.Rp||''} onChange={e=>updateRow(row.id,'Rp',e.target.value)} placeholder="e.g. 600"/></td><td><input value={row.Rs||''} onChange={e=>updateRow(row.id,'Rs',e.target.value)} placeholder="e.g. 450"/></td><td><input value={row.Bg||''} onChange={e=>updateRow(row.id,'Bg',e.target.value)} placeholder="e.g. 0.005"/></td></>}<td><input value={row.Wp} onChange={e=>updateRow(row.id,'Wp',e.target.value)} placeholder="0"/></td><td><input value={row.Bw} onChange={e=>updateRow(row.id,'Bw',e.target.value)} placeholder="1.0"/></td>{cr?<><td className="computed" style={{color:'var(--mut)'}}>{isFinite(cr._dp)?fmtN(cr._dp):'—'}</td><td className="computed" style={{color:'var(--grn)',fontWeight:600}}>{isFinite(cr._F)?fmtN(cr._F):'—'}</td><td className="computed">{isFinite(cr._Eo)?fmtN(cr._Eo):'—'}</td>{isSat&&<td className="computed">{isFinite(cr._Eg)?fmtN(cr._Eg):'—'}</td>}<td className="computed">{isFinite(cr._Efw)?fmtN(cr._Efw):'—'}</td><td className="computed" style={{color:'var(--acc)',fontWeight:700}}>{isFinite(cr._X)?fmtN(cr._X):'—'}</td></>:Array(isSat?6:5).fill(0).map((_,i)=><td key={i} className="computed">—</td>)}<td><button className="row-btn" onClick={()=>delRow(row.id)}>✕</button></td></tr>);})}</tbody>
        </table>
      </div>
      <button className="add-row-btn" onClick={addRow}>+ Add Row</button>
      <div style={{display:'flex',gap:10,marginBottom:16,flexWrap:'wrap',alignItems:'center'}}>
        <button className="btn btn-amber" onClick={handleCompute}>⇧ Compute &amp; Plot →</button>
        <button className="btn btn-ghost" onClick={()=>{setRows([makeRow(),makeRow(),makeRow()]);setComputed([]);setReg(null);setN_result(null);setWe_result(null);}}>Reset</button>
        {computed.filter(r=>isFinite(r._X)).length>=2&&(<button className="btn btn-ghost" style={{borderColor:'var(--pur)',color:'var(--pur)'}} onClick={()=>setShowTwoPoint(p=>!p)}>{showTwoPoint?'▲ Hide':'▼ Show'} Shift-Solve: N = (Y₂−Y₁)/(X₂−X₁)</button>)}
      </div>
      {showTwoPoint&&computed.filter(r=>isFinite(r._X)).length>=2&&(
        <div style={{background:'rgba(167,139,250,.07)',border:'1px solid rgba(167,139,250,.4)',borderRadius:8,padding:'14px 18px',marginBottom:16}}>
          <div style={{fontSize:11,color:'var(--pur)',fontWeight:700,marginBottom:4}}>⇧ Shift-Solve — N = (Y₂ − Y₁) / (X₂ − X₁)</div>
          <div style={{display:'flex',gap:12,alignItems:'flex-end',flexWrap:'wrap',marginBottom:10}}>
            <div><label style={{fontSize:10,color:'var(--mut)',display:'block',marginBottom:3}}>Point 1 (X₁, Y₁)</label><select value={pt1} onChange={e=>setPt1(e.target.value)} style={{width:160}}>{computed.filter(r=>isFinite(r._X)).map((r,i)=>(<option key={i} value={computed.indexOf(r)}>Row {computed.indexOf(r)+1}{r.label?` — ${r.label}`:''}</option>))}</select></div>
            <div><label style={{fontSize:10,color:'var(--mut)',display:'block',marginBottom:3}}>Point 2 (X₂, Y₂)</label><select value={pt2} onChange={e=>setPt2(e.target.value)} style={{width:160}}>{computed.filter(r=>isFinite(r._X)).map((r,i)=>(<option key={i} value={computed.indexOf(r)}>Row {computed.indexOf(r)+1}{r.label?` — ${r.label}`:''}</option>))}</select></div>
          </div>
          {computed[parseInt(pt1)]&&computed[parseInt(pt2)]&&(()=>{const r1=computed[parseInt(pt1)],r2=computed[parseInt(pt2)],x1=r1._X,y1=r1._Y,x2=r2._X,y2=r2._Y,dY=y2-y1,dX=x2-x1,N_tp=isFinite(dX)&&dX!==0?dY/dX:null;return(<div style={{display:'grid',gap:8}}><div style={{background:'rgba(58,184,212,.06)',borderLeft:'2px solid var(--acc2)',borderRadius:5,padding:'8px 12px'}}><div style={{fontSize:9,color:'var(--mut)',textTransform:'uppercase',letterSpacing:'.1em',marginBottom:4}}>Step 1 — Coordinates</div><code style={{fontSize:11,color:'var(--wht)',display:'block'}}>P1: X₁ = {fmtN(x1)}, Y₁ = {fmtN(y1)}<br/>P2: X₂ = {fmtN(x2)}, Y₂ = {fmtN(y2)}</code></div><div style={{background:'rgba(240,165,0,.06)',borderLeft:'2px solid var(--acc)',borderRadius:5,padding:'8px 12px'}}><div style={{fontSize:9,color:'var(--mut)',textTransform:'uppercase',letterSpacing:'.1em',marginBottom:4}}>Step 2 — Substitute</div><code style={{fontSize:11,color:'var(--acc)',display:'block'}}>N = ({fmtN(y2)} − {fmtN(y1)}) / ({fmtN(x2)} − {fmtN(x1)})<br/>N = {fmtN(dY)} / {fmtN(dX)}</code></div><div style={{background:'rgba(61,214,140,.09)',borderLeft:'3px solid var(--grn)',borderRadius:5,padding:'10px 14px'}}>{isFinite(N_tp)?<div style={{fontFamily:'Syne,sans-serif',fontSize:22,fontWeight:800,color:'var(--grn)'}}>N = {fmtN(N_tp)} <span style={{fontSize:12,color:'var(--mut)'}}>STB</span></div>:<div style={{color:'var(--red)',fontSize:11}}>Cannot solve — X₁ and X₂ must differ.</div>}</div></div>);})()}
        </div>
      )}
      {reg&&(
        <div className="graph-results">
          <div className="rtitle">📊 Regression Results — {isSat?'F vs (Eo+Eg+Ef,w)':'F vs (Eo+Ef,w)'}</div>
          <div className="slope-box">
            <div className="sbox" style={{border:'1px solid var(--grn)',background:'rgba(61,214,140,.06)'}}><div className="sbox-lbl">N — Oil Initially In Place (slope)</div><div className="sbox-val">{fmtN(N_result)} STB</div><div style={{fontSize:9,color:'var(--mut)',marginTop:3}}>= slope of F vs X</div></div>
            <div className="sbox" style={{border:'1px solid var(--acc2)'}}><div className="sbox-lbl">We — Cumulative Water Influx (y-intercept)</div><div className="sbox-val blue">{fmtN(We_result)} RB</div></div>
            <div className="sbox"><div className="sbox-lbl">R² (linear fit quality)</div><div className="sbox-val" style={{color:reg.r2>0.95?'var(--grn)':'var(--acc)'}}>{reg.r2.toFixed(5)}</div></div>
            <div className="sbox"><div className="sbox-lbl">Points plotted</div><div className="sbox-val amber">{pts.length}</div></div>
          </div>
          {computed.filter(r=>isFinite(r._X)&&isFinite(r._Y)).length>0&&(<div style={{marginTop:16,overflowX:'auto'}}><div style={{fontSize:10,color:accentColor,textTransform:'uppercase',letterSpacing:'.09em',marginBottom:8,fontWeight:600}}>Computed Values Summary</div><table className="gtable"><thead><tr><th>Label</th><th style={{color:'var(--grn)'}}>F (rb) — Y</th><th>Eo</th>{isSat&&<th>Eg</th>}<th>Ef,w</th><th style={{color:'var(--acc)'}}>X</th><th style={{color:'var(--mut)'}}>F/X check ≈ N</th></tr></thead><tbody>{computed.filter(r=>isFinite(r._X)&&isFinite(r._Y)).map((r,i)=>(<tr key={r.id}><td className="computed" style={{color:'var(--wht)'}}>{r.label||`t${i+1}`}</td><td className="computed" style={{color:'var(--grn)',fontWeight:600}}>{fmtN(r._Y)}</td><td className="computed">{fmtN(r._Eo)}</td>{isSat&&<td className="computed">{fmtN(r._Eg)}</td>}<td className="computed">{fmtN(r._Efw)}</td><td className="computed" style={{color:'var(--acc)',fontWeight:600}}>{fmtN(r._X)}</td><td className="computed" style={{color:'var(--mut)'}}>{r._X!==0?fmtN(r._Y/r._X):'—'}</td></tr>))}</tbody></table></div>)}
          {pts.length>=2&&<ScatterChart pts={pts} reg={reg} xLabel={xAxisLabel} yLabel="F = Np·Bo + Wp·Bw  (rb)" title={chartTitle}/>}
        </div>
      )}
    </div>
  );
}
function GasGraphTab({mode,onGraphResult}){
  const makeRow=()=>({id:Date.now()+Math.random(),T:'',P:'',Gp:'',Bg:'',We:''});
  const[rows,setRows]=useState([makeRow(),makeRow(),makeRow()]);const[Pi,setPi]=useState('');const[Zi,setZi]=useState('');const[computed,setComputed]=useState([]);const[reg,setReg]=useState(null);const[G_result,setG_result]=useState(null);
  const addRow=()=>setRows(r=>[...r,makeRow()]);const delRow=id=>setRows(r=>r.filter(x=>x.id!==id));const updateRow=(id,field,val)=>setRows(r=>r.map(x=>x.id===id?{...x,[field]:val}:x));
  const handleCompute=()=>{
    const pi=parseSci(Pi),zi=parseSci(Zi),PiZi=(isFinite(pi)&&isFinite(zi)&&zi!==0)?pi/zi:null;
    const calc=rows.map(row=>{const P=parseSci(row.P),Gp=parseSci(row.Gp),Bg=parseSci(row.Bg),We=parseSci(row.We),Z=parseSci(row.Bg);let result={...row,_P:P,_Gp:Gp,_Bg:Bg,_We:We};if(mode==='pz'){const pz=(isFinite(P)&&isFinite(Z)&&Z!==0)?P/Z:NaN;result._PZ=pz;result._x=Gp;result._y=pz;}else if(mode==='bg'){const F=(isFinite(Gp)&&isFinite(Bg))?Gp*Bg:NaN;result._F=F;result._Bg=Bg;result._y=F;}else if(mode==='feg'){const F=(isFinite(Gp)&&isFinite(Bg))?Gp*Bg:NaN;result._F=F;result._We=We;result._Bg=Bg;}return result;});
    if(mode==='bg'){const bgiRow=calc.find(r=>isFinite(r._Bg));const Bgi=bgiRow?bgiRow._Bg:NaN;calc.forEach(r=>{const Eg=isFinite(r._Bg)?r._Bg-Bgi:NaN;r._Eg=Eg;r._Bgi=Bgi;r._x=Eg;});}
    if(mode==='feg'){const bgiRow=calc.find(r=>isFinite(r._Bg));const Bgi=bgiRow?bgiRow._Bg:NaN;calc.forEach(r=>{const Eg=isFinite(r._Bg)?r._Bg-Bgi:NaN;r._Eg=Eg;r._Bgi=Bgi;const FEg=(isFinite(r._F)&&isFinite(Eg)&&Eg!==0)?r._F/Eg:NaN,WeEg=(isFinite(r._We)&&isFinite(Eg)&&Eg!==0)?r._We/Eg:NaN;r._FEg=FEg;r._WeEg=WeEg;r._x=WeEg;r._y=FEg;});}
    setComputed(calc);
    const pts=calc.filter(r=>isFinite(r._x)&&isFinite(r._y)&&r._x!==0&&r._y!==0).map(r=>({x:r._x,y:r._y,label:r.T||''}));
    let rr=null,gr=null;
    if(pts.length>=2){rr=linReg(pts);if(rr){if(mode==='pz'){const PiZi_val=PiZi||rr.intercept;gr=PiZi_val&&rr.slope!==0?-PiZi_val/rr.slope:-rr.intercept/rr.slope;}else if(mode==='bg')gr=rr.slope;else if(mode==='feg')gr=rr.intercept;}}
    setReg(rr);setG_result(gr);
    if(onGraphResult)onGraphResult({tab:'gas',subTab:mode,computedRows:calc,reg:rr,G_result:gr,N_result:null,We_result:null,sharedVals:{},sharedModes:{},inputParams:{},solverResult:null,resType:null});
  };
  const pts=computed.filter(r=>isFinite(r._x)&&isFinite(r._y)).map(r=>({x:r._x,y:r._y,label:r.T||''}));
  const chartX=mode==='pz'?'Gp (scf)':mode==='bg'?'Eg = Bg−Bgi (rb/scf)':'We/Eg',chartY=mode==='pz'?'P/Z':mode==='bg'?'F = Gp·Bg (rb)':'F/Eg',chartTitle=mode==='pz'?'P/Z vs Gp':mode==='bg'?'F vs Eg (G = slope)':'F/Eg vs We/Eg (G = intercept)';
  const renderInputCols=row=>{if(mode==='pz')return<><td><input value={row.T} onChange={e=>updateRow(row.id,'T',e.target.value)} placeholder="e.g. 1"/></td><td><input value={row.P} onChange={e=>updateRow(row.id,'P',e.target.value)} placeholder="e.g. 3900"/></td><td><input value={row.Bg} onChange={e=>updateRow(row.id,'Bg',e.target.value)} placeholder="e.g. 0.85"/></td><td><input value={row.Gp} onChange={e=>updateRow(row.id,'Gp',e.target.value)} placeholder="e.g. 2.79e10"/></td></>;return<><td><input value={row.T} onChange={e=>updateRow(row.id,'T',e.target.value)} placeholder="e.g. 1"/></td><td><input value={row.Gp} onChange={e=>updateRow(row.id,'Gp',e.target.value)} placeholder="e.g. 2.79e10"/></td><td><input value={row.Bg} onChange={e=>updateRow(row.id,'Bg',e.target.value)} placeholder="e.g. 0.00098"/></td>{mode==='feg'&&<td><input value={row.We} onChange={e=>updateRow(row.id,'We',e.target.value)} placeholder="e.g. 2.3e6"/></td>}</>;};
  const renderComputedCols=r=>{if(mode==='pz')return<td className={`computed${isFinite(r._PZ)&&r._PZ<0?' neg':''}`}>{isFinite(r._PZ)?fmtN(r._PZ):'—'}</td>;if(mode==='bg')return<><td className="computed">{isFinite(r._F)?fmtN(r._F):'—'}</td><td className="computed">{isFinite(r._Eg)?fmtN(r._Eg):'—'}</td></>;if(mode==='feg')return<><td className="computed">{isFinite(r._Eg)?fmtN(r._Eg):'—'}</td><td className="computed">{isFinite(r._F)?fmtN(r._F):'—'}</td><td className="computed">{isFinite(r._FEg)?fmtN(r._FEg):'—'}</td><td className="computed">{isFinite(r._WeEg)?fmtN(r._WeEg):'—'}</td></>;};
  const inputHeaders=mode==='pz'?['Time','P (psi)','Z factor','Gp (scf)']:mode==='bg'?['Time','Gp (scf)','Bg (rb/scf)']:['Time','Gp (scf)','Bg (rb/scf)','We (bbl)'];
  const computedHeaders=mode==='pz'?['P/Z']:mode==='bg'?['F = Gp·Bg (rb)','Eg = Bg−Bgi']:['Eg = Bg−Bgi','F = Gp·Bg','F/Eg','We/Eg'];
  return(
    <div className="graph-section">
      <div className="graph-info">{mode==='pz'&&<><strong>P/Z Method</strong> — P/Z vs Gp<br/><span className="eq">P/Z = (Pi/Zi) − (Pi/Zi)/G · Gp</span>Slope = −(Pi/Zi)/G &nbsp;|&nbsp; Y-int = Pi/Zi &nbsp;|&nbsp; G = −(Pi/Zi)/slope</>}{mode==='bg'&&<><strong>Bg Method</strong> — F vs Eg<br/><span className="eq">F = G·Eg  where F = Gp·Bg, Eg = Bg−Bgi</span>Slope = G (GIIP). Bgi from first row.</>}{mode==='feg'&&<><strong>F/Eg Method</strong> — with aquifer<br/><span className="eq">F/Eg = G − We/Eg</span>Y-intercept = G.</>}</div>
      {mode==='pz'&&(<div className="pz-inputs"><div className="pz-field"><label>Pi — Initial Pressure (psi)</label><input value={Pi} onChange={e=>setPi(e.target.value)} placeholder="e.g. 4000"/></div><div className="pz-field"><label>Zi — Initial Z-factor</label><input value={Zi} onChange={e=>setZi(e.target.value)} placeholder="e.g. 0.93"/></div>{Pi&&Zi&&<div className="pz-field"><label>Pi/Zi (computed)</label><input readOnly value={isFinite(parseSci(Pi)/parseSci(Zi))?fmtN(parseSci(Pi)/parseSci(Zi)):'—'} style={{color:'var(--grn)'}}/></div>}</div>)}
      <div className="gtable-wrap"><table className="gtable"><thead><tr>{inputHeaders.map(h=><th key={h}>{h}</th>)}{computedHeaders.map(h=><th key={h} style={{color:'var(--grn)'}}>{h} ▸</th>)}<th>Del</th></tr></thead><tbody>{rows.map(row=>{const cr=computed.find(c=>c.id===row.id);return(<tr key={row.id}>{renderInputCols(row)}{cr?renderComputedCols(cr):computedHeaders.map((_,i)=><td key={i} className="computed">—</td>)}<td><button className="row-btn" onClick={()=>delRow(row.id)}>✕</button></td></tr>);})}</tbody></table></div>
      <button className="add-row-btn" onClick={addRow}>+ Add Row</button>
      <div style={{display:'flex',gap:10,marginBottom:16}}>
        <button className="btn btn-acc2" onClick={handleCompute}>⇧ Compute Columns &amp; Plot →</button>
        <button className="btn btn-ghost" onClick={()=>{setRows([makeRow(),makeRow(),makeRow()]);setComputed([]);setReg(null);setG_result(null);}}>Reset</button>
      </div>
      {reg&&(<div className="graph-results"><div className="rtitle">📊 Regression Analysis &amp; Results</div><div className="slope-box"><div className="sbox"><div className="sbox-lbl">Slope (m)</div><div className="sbox-val amber">{fmtN(reg.slope)}</div></div><div className="sbox"><div className="sbox-lbl">Y-Intercept (b)</div><div className="sbox-val blue">{fmtN(reg.intercept)}</div></div><div className="sbox"><div className="sbox-lbl">R² (fit quality)</div><div className="sbox-val" style={{color:reg.r2>0.95?'var(--grn)':'var(--acc)'}}>{reg.r2.toFixed(5)}</div></div>{isFinite(G_result)&&<div className="sbox" style={{border:'1px solid var(--grn)',background:'rgba(61,214,140,.06)'}}><div className="sbox-lbl">G — Gas Initially In Place</div><div className="sbox-val">{fmtN(G_result)} scf</div><div style={{fontSize:9,color:'var(--mut)',marginTop:4}}>{mode==='pz'&&'= −(Pi/Zi) / slope'}{mode==='bg'&&'= slope of F vs Eg'}{mode==='feg'&&'= y-intercept of F/Eg vs We/Eg'}</div></div>}</div><div style={{marginTop:14,fontSize:10,color:'var(--mut)',lineHeight:1.8}}><strong style={{color:'var(--wht)'}}>Regression equation:</strong>&nbsp; y = {fmtN(reg.slope)}·x + {fmtN(reg.intercept)}</div>{pts.length>=2&&<ScatterChart pts={pts} reg={reg} xLabel={chartX} yLabel={chartY} title={chartTitle}/>}</div>)}
    </div>
  );
}


function CalcPanel({paramKey,onComputed}){
  const[cv,setCv]=useState({});const[res,setRes]=useState(null);
  const s=(k,v)=>setCv(p=>({...p,[k]:v}));const g=k=>cv[k]||'';const p=k=>parseSci(cv[k]);
  const inputEl=(k,lbl,ph)=>(<div><label>{lbl}</label><input type="text" placeholder={ph||'e.g. 1.5e-3'} value={g(k)} onChange={e=>s(k,e.target.value)}/></div>);
  let title='',body=null;
  if(paramKey==='Rp'){title='Rp = Gp ÷ Np';const compute=()=>{const gp=p('gp'),np=p('np');if(!isFinite(gp)||!isFinite(np)||np===0)return;const r=gp/np;setRes(r);onComputed(r);};body=(<><div className="cinputs">{inputEl('gp','Gp (scf)','e.g. 5.5e6')}{inputEl('np','Np (stb)','e.g. 5e5')}</div><button className="cbtn" onClick={compute}>Compute →</button>{res!==null&&<div className="cresult">Rp = {fmtN(res)} scf/stb ✓</div>}</>);}
  else if(paramKey==='m'){title='m = V_gascap ÷ V_oilzone';const compute=()=>{const vg=p('vg'),vo=p('vo');if(!isFinite(vg)||!isFinite(vo)||vo===0)return;const r=vg/vo;setRes(r);onComputed(r);};body=(<><div className="cinputs">{inputEl('vg','Gas zone (ac-ft)','e.g. 20000')}{inputEl('vo','Oil zone (ac-ft)','e.g. 100000')}</div><button className="cbtn" onClick={compute}>Compute →</button>{res!==null&&<div className="cresult">m = {fmtN(res)} ✓</div>}</>);}
  else if(paramKey==='Bg'){title='Bg = 0.02827 × (Z×T / P)';const compute=()=>{const Z=p('Z'),T=p('T'),P=p('P');if(!isFinite(Z)||!isFinite(T)||!isFinite(P)||P===0)return;const r=0.02827*(Z*T/P);setRes(r);onComputed(r);};body=(<><div className="cinputs">{inputEl('Z','Z (factor)','e.g. 0.85')}{inputEl('T','T (°Rankine)','e.g. 660')}{inputEl('P','P (psia)','e.g. 3000')}</div><button className="cbtn" onClick={compute}>Compute →</button>{res!==null&&<div className="cresult">Bg = {fmtN(res)} rb/scf ✓</div>}</>);}
  else if(paramKey==='Bt'){title='Bt = Bo + (Rsi − Rs) × Bg';const compute=()=>{const Bo=p('Bo'),Rsi=p('Rsi'),Rs=p('Rs'),Bg=p('Bg');if(!isFinite(Bo)||!isFinite(Rsi)||!isFinite(Rs)||!isFinite(Bg))return;const r=Bo+(Rsi-Rs)*Bg;setRes(r);onComputed(r);};body=(<><div className="cinputs">{inputEl('Bo','Bo (rb/stb)','e.g. 1.35')}{inputEl('Rsi','Rsi (scf/stb)','e.g. 600')}{inputEl('Rs','Rs (scf/stb)','e.g. 400')}{inputEl('Bg','Bg (rb/scf)','e.g. 0.005')}</div><button className="cbtn" onClick={compute}>Compute →</button>{res!==null&&<div className="cresult">Bt = {fmtN(res)} rb/stb ✓</div>}</>);}
  else if(paramKey==='Bti'){title='Bti = Boi (initial total FVF)';const compute=()=>{const Boi=p('Boi');if(!isFinite(Boi))return;setRes(Boi);onComputed(Boi);};body=(<><div className="cinputs">{inputEl('Boi','Boi (rb/stb)','e.g. 1.20')}</div><button className="cbtn" onClick={compute}>Compute →</button>{res!==null&&<div className="cresult">Bti = {fmtN(res)} rb/stb ✓</div>}</>);}
  else if(paramKey==='Ce'){title='Ce = (Co·So + Cw·Swi + Cf) / (1−Swi)';const compute=()=>{const Co=p('Co'),Cw=p('Cw'),Cf=p('Cf'),Swi=p('Swi');if(!isFinite(Co)||!isFinite(Cw)||!isFinite(Cf)||!isFinite(Swi))return;const So=1-Swi;const r=(1-Swi!==0)?(Co*So+Cw*Swi+Cf)/(1-Swi):0;setRes(r);onComputed(r);};body=(<><div className="cinputs">{inputEl('Co','Co (1/psi)','e.g. 1.5e-5')}{inputEl('Cw','Cw (1/psi)','e.g. 3e-6')}{inputEl('Cf','Cf (1/psi)','e.g. 4e-6')}{inputEl('Swi','Swi (frac)','e.g. 0.25')}</div><button className="cbtn" onClick={compute}>Compute →</button>{res!==null&&<div className="cresult">Ce = {fmtN(res)} 1/psi ✓</div>}</>);}
  else if(paramKey==='Co'){title='Co = (Bo − Boi) / (Boi · ΔP)';const compute=()=>{const bo=p('bo'),boi=p('boi'),dp=p('dp');if(!isFinite(bo)||!isFinite(boi)||!isFinite(dp)||(boi*dp)===0)return;const r=(bo-boi)/(boi*dp);setRes(r);onComputed(r);};body=(<><div className="cinputs">{inputEl('bo','Bo (rb/stb)','e.g. 1.35')}{inputEl('boi','Boi (rb/stb)','e.g. 1.20')}{inputEl('dp','ΔP (psi)','e.g. 200')}</div><button className="cbtn" onClick={compute}>Compute →</button>{res!==null&&<div className="cresult">Co = {fmtN(res)} 1/psi ✓</div>}</>);}
  else if(paramKey==='So'){title='So = 1 − Swi';const compute=()=>{const swi=p('swi');if(!isFinite(swi))return;const r=1-swi;setRes(r);onComputed(r);};body=(<><div className="cinputs">{inputEl('swi','Swi (frac)','e.g. 0.25')}</div><button className="cbtn" onClick={compute}>Compute →</button>{res!==null&&<div className="cresult">So = {fmtN(res)} frac ✓</div>}</>);}
  return(<div className="cpanel"><div className="cpanel-title">{title}</div>{body}</div>);
}

function ParamRow({pk,mode,value,onMode,onValue,error}){
  const field=fd(pk);const hasCalc=!!field.canCalc;
  const opts=['input','unknown','not-included',...(hasCalc?['calculate']:[])];
  const oLbl={input:'Input Value',unknown:'Unknown Value','not-included':'Not Included',calculate:'Calculate Value'};
  const cls=['prow',error?'err':'',mode==='unknown'?'unk':'',mode==='not-included'?'ni':'',mode==='calculate'?'calc':''].filter(Boolean).join(' ');
  return(<div className={cls}><div className="phdr"><span className="plbl">{field.lbl}</span><span className="phint">{field.hint}</span><span className="punit">{field.unit}</span></div><div className="pctrl"><div className="pctrl-top"><select value={mode||''} onChange={e=>onMode(e.target.value)}><option value="">— Select —</option>{opts.map(o=><option key={o} value={o}>{oLbl[o]}</option>)}</select>{mode==='unknown'&&<span className="pstatus unk-lbl">← solving for this</span>}{mode==='not-included'&&<span className="pstatus">excluded from eq.</span>}</div>{mode==='input'&&(<div className="inp-wrap"><input type="text" autoComplete="off" spellCheck={false} className={error?'inp-err':''} placeholder="Enter value (e.g. 1.5e6)" value={value} onChange={e=>onValue(e.target.value)}/></div>)}</div>{mode==='calculate'&&<CalcPanel paramKey={pk} onComputed={v=>onValue(String(v))}/>}{error&&<div className="errmsg">⚠ Required — select an option or enter a valid value</div>}</div>);
}

function getV(modes,values){const v={};Object.keys(modes).forEach(k=>{if(modes[k]==='input'||modes[k]==='calculate'){const n=parseSci(values[k]);if(isFinite(n))v[k]=n;}});return v;}
const ni=(modes,k)=>modes[k]==='not-included';
const unknownKey=(modes,params)=>params.find(k=>modes[k]==='unknown');

function solveOil(modes,values,useBt){
  const v=getV(modes,values);const steps=[];
  const hasWater=!ni(modes,'We')&&!ni(modes,'Wp')&&!ni(modes,'Bw'),hasGinj=!ni(modes,'Ginj')&&!ni(modes,'Bginj'),hasWinj=!ni(modes,'Winj')&&!ni(modes,'Bwi'),hasGasCap=!ni(modes,'m')&&!ni(modes,'Bgi'),hasCompress=!ni(modes,'Cw')&&!ni(modes,'Cf')&&!ni(modes,'Swi')&&!ni(modes,'dp');
  const removed=[];
  steps.push({type:'original',label:useBt?'General MBE (Bt given)':'General MBE Formula',eq:useBt?'N = [ Np(Bt+(Rp−Rsi)Bg) − (We−WpBw) − GinjBginj − WinjBwi ]\n    / [ (Bt−Bti) + mBoi(Bg/Bgi−1) + Boi(1+m)(SwiCw+Cf)/(1−Swi)·Δp ]':'N = [ Np(Bo+(Rp−Rs)Bg) − (We−WpBw) − GinjBginj − WinjBwi ]\n    / [ (Bo−Boi) + (Rsi−Rs)Bg + mBoi(Bg/Bgi−1) + Boi(1+m)(SwiCw+Cf)/(1−Swi)·Δp ]'});
  if(!hasWater)removed.push('(We − Wp·Bw)');if(!hasGinj)removed.push('Ginj·Bginj');if(!hasWinj)removed.push('Winj·Bwi');if(!hasGasCap)removed.push('m·Boi·(Bg/Bgi−1)');if(!hasCompress)removed.push('Boi(1+m)(SwiCw+Cf)/(1−Swi)·Δp');
  if(removed.length)steps.push({type:'removed',label:'Excluded Terms',eq:removed.join('\n')});
  let simpN='Np·(Bt + (Rp−Rsi)·Bg)';if(hasWater)simpN+=' − (We−Wp·Bw)';if(hasGinj)simpN+=' − Ginj·Bginj';if(hasWinj)simpN+=' − Winj·Bwi';
  let simpD=useBt?'(Bt−Bti)':'(Bo−Boi)+(Rsi−Rs)Bg';if(hasGasCap)simpD+=' + m·Boi·(Bg/Bgi−1)';if(hasCompress)simpD+=' + Boi·(1+m)·(SwiCw+Cf)/(1−Swi)·Δp';
  steps.push({type:'simplified',label:'Simplified Formula',eq:`N = [ ${simpN} ]\n    / [ ${simpD} ]`});
  const vBo=v.Bo||0,vBoi=v.Boi||0,vRp=v.Rp||0,vRs=v.Rs||0,vRsi=v.Rsi||0,vBg=v.Bg||0,vBt=v.Bt||0,vBti=v.Bti||0,vNp=v.Np||0,vWe=v.We||0,vWp=v.Wp||0,vBw=v.Bw||1,vGinj=v.Ginj||0,vBginj=v.Bginj||0,vWinj=v.Winj||0,vBwi=v.Bwi||0,vm=v.m||0,vBgi=v.Bgi||0,vSwi=v.Swi||0,vCw=v.Cw||0,vCf=v.Cf||0,vdp=v.dp||0;
  const breakdown={};
  if(isFinite(vNp)&&vNp!==0)breakdown[useBt?'Produced = Np·(Bt+(Rp−Rsi)·Bg)':'Produced = Np·(Bo+(Rp−Rs)·Bg)']=useBt?vNp*(vBt+(vRp-vRsi)*vBg):vNp*(vBo+(vRp-vRs)*vBg);
  if(hasWater)breakdown['Net Water = We−Wp·Bw']=vWe-vWp*vBw;
  if(!useBt)breakdown['Oil Expansion = Bo−Boi']=vBo-vBoi;else breakdown['Two-phase = Bt−Bti']=vBt-vBti;
  if(hasGasCap)breakdown['Gas Cap = m·Boi·(Bg/Bgi−1)']=vm*vBoi*(vBg/vBgi-1);
  if(hasCompress)breakdown['Rock/Liquid']=vBoi*(1+vm)*((vSwi*vCw+vCf)/(1-vSwi))*vdp;
  let numVal=null,denVal=null;
  const numReady=isFinite(vNp)&&(useBt?(isFinite(vBt)&&isFinite(vBg)):isFinite(vBo));
  if(numReady){numVal=useBt?vNp*(vBt+(vRp-vRsi)*vBg):vNp*(vBo+(vRp-vRs)*vBg);if(hasWater&&isFinite(vWe))numVal-=(vWe-vWp*vBw);if(hasGinj&&isFinite(vGinj))numVal-=vGinj*vBginj;if(hasWinj&&isFinite(vWinj))numVal-=vWinj*vBwi;}
  const denReady=useBt?(isFinite(vBt)&&isFinite(vBti)):(isFinite(vBo)&&isFinite(vBoi));
  if(denReady){denVal=useBt?(vBt-vBti):(vBo-vBoi+(vRsi-vRs)*vBg);if(hasGasCap&&isFinite(vm)&&isFinite(vBgi)&&isFinite(vBg))denVal+=vm*vBoi*(vBg/vBgi-1);if(hasCompress)denVal+=vBoi*(1+vm)*((vSwi*vCw+vCf)/(1-vSwi))*vdp;}
  if(isFinite(numVal)||isFinite(denVal)){steps.push({type:'substituted',label:'Substituted & Computed',eq:Object.entries(breakdown).map(([k,val])=>`  ${k} = ${fmtN(val)} rb`).join('\n')+`\n\nNumerator = ${isFinite(numVal)?fmtN(numVal):'?'}\nDenominator = ${isFinite(denVal)?fmtN(denVal):'?'}`});}
  const uk=unknownKey(modes,useBt?OIL_BT:OIL_STD);let answer=null;
  if(uk==='N'&&isFinite(numVal)&&isFinite(denVal)&&denVal!==0)answer={key:'N',val:numVal/denVal,unit:'stb'};
  else if(uk==='Np'&&isFinite(v.N)&&isFinite(denVal)){const dF=useBt?(vBt+(vRp-vRsi)*vBg):(vBo+(vRp-vRs)*vBg);if(isFinite(dF)&&dF!==0){let lhs=v.N*denVal;if(hasWater&&isFinite(vWe))lhs+=(vWe-vWp*vBw);if(hasGinj&&isFinite(vGinj))lhs+=vGinj*vBginj;if(hasWinj&&isFinite(vWinj))lhs+=vWinj*vBwi;answer={key:'Np',val:lhs/dF,unit:'stb'};}}
  else if(uk==='We'&&isFinite(v.N)&&isFinite(denVal)){const prodTerm=isFinite(vNp)?vNp*(useBt?(vBt+(vRp-vRsi)*vBg):(vBo+(vRp-vRs)*vBg)):0;let lhs=prodTerm-(v.N*denVal);if(hasGinj&&isFinite(vGinj))lhs-=vGinj*vBginj;if(hasWinj&&isFinite(vWinj))lhs-=vWinj*vBwi;answer={key:'We',val:lhs+(vWp*vBw),unit:'rb'};}
  if(uk&&!answer)steps.push({type:'rearranged',label:'Shift-Solve',eq:`Solving for ${uk}...\nInsufficient known values.`});
  else if(answer){let eq='';if(uk==='N')eq=`N = ${fmtN(numVal)} / ${fmtN(denVal)}`;else if(uk==='Np')eq=`Np = [N·Den + adjustments] / (Bt+(Rp−Rsi)Bg)`;else if(uk==='We')eq=`We = Np·(Bt+(Rp−Rsi)Bg) − N·Den − Ginj·Bginj − Winj·Bwi + Wp·Bw`;steps.push({type:'rearranged',label:'Shift-Solve: Isolating Unknown',eq});steps.push({type:'answer',label:`✓ Solved: ${fd(answer.key).lbl}`,eq:`${fd(answer.key).lbl} = ${fmtN(answer.val)} ${answer.unit}`});}
  return{steps,breakdown,answer};
}

function solveGas(modes,values){
  const v=getV(modes,values);const steps=[];
  const hasWater=!ni(modes,'We')&&!ni(modes,'Wp')&&!ni(modes,'Bw'),hasCompress=!ni(modes,'Cw')&&!ni(modes,'Cf')&&!ni(modes,'Swi')&&!ni(modes,'dp');
  const removed=[];if(!hasWater)removed.push('(We − Wp·Bw)');if(!hasCompress)removed.push('Bgi(Cw+Cf)/(1−Swi)·Δp');
  steps.push({type:'original',label:'General Gas MBE',eq:'G = [ Gp·Bg − (We−Wp·Bw) ]\n    / [ (Bg−Bgi) + Bgi(Cw+Cf)/(1−Swi)·Δp ]'});
  if(removed.length)steps.push({type:'removed',label:'Excluded Terms',eq:removed.join('\n')});
  let simpN='Gp·Bg',simpD='(Bg−Bgi)';if(hasWater)simpN+=' − (We−Wp·Bw)';if(hasCompress)simpD+=' + Bgi(Cw+Cf)/(1−Swi)·Δp';
  steps.push({type:'simplified',label:'Simplified',eq:`G = [ ${simpN} ] / [ ${simpD} ]`});
  const vGp=v.Gp||0,vBg=v.Bg||0,vBgi=v.Bgi||0,vWe=v.We||0,vWp=v.Wp||0,vBw=v.Bw||1,vCw=v.Cw||0,vCf=v.Cf||0,vSwi=v.Swi||0,vdp=v.dp||0;
  let numVal=null,denVal=null;
  if(isFinite(vGp)&&isFinite(vBg)){numVal=vGp*vBg;if(hasWater&&isFinite(vWe))numVal-=(vWe-vWp*vBw);}
  if(isFinite(vBg)&&isFinite(vBgi)){denVal=vBg-vBgi;if(hasCompress)denVal+=vBgi*((vCw+vCf)/(1-vSwi))*vdp;}
  const breakdown={};if(isFinite(vGp)&&isFinite(vBg))breakdown['F = Gp·Bg']=vGp*vBg;if(isFinite(vBg)&&isFinite(vBgi))breakdown['Eg = Bg−Bgi']=vBg-vBgi;if(hasWater&&isFinite(vWe))breakdown['Net Water = We−Wp·Bw']=vWe-vWp*vBw;
  if(isFinite(numVal)||isFinite(denVal)){steps.push({type:'substituted',label:'Computed',eq:Object.entries(breakdown).map(([k,val])=>`  ${k} = ${fmtN(val)}`).join('\n')+(isFinite(numVal)?`\n  Numerator = ${fmtN(numVal)} rb`:'')+(isFinite(denVal)?`\n  Denominator = ${fmtN(denVal)} rb/scf`:'')});}
  const uk=unknownKey(modes,GAS_PARAMS);let answer=null;
  if(uk==='G'&&isFinite(numVal)&&isFinite(denVal)&&denVal!==0)answer={key:'G',val:numVal/denVal,unit:'scf'};
  else if(uk==='Gp'&&isFinite(v.G)&&isFinite(denVal)&&isFinite(vBg)&&vBg!==0){let lhs=v.G*denVal;if(hasWater&&isFinite(vWe))lhs+=(vWe-vWp*vBw);answer={key:'Gp',val:lhs/vBg,unit:'scf'};}
  if(answer){steps.push({type:'rearranged',label:'Shift-Solve',eq:uk==='G'?`G = ${fmtN(numVal)} / ${fmtN(denVal)}`:`Gp = [G·Den + water] / Bg`});steps.push({type:'answer',label:`✓ Solved: ${fd(answer.key).lbl}`,eq:`${fd(answer.key).lbl} = ${fmtN(answer.val)} ${answer.unit}`});}
  else if(uk)steps.push({type:'rearranged',label:'Shift-Solve',eq:`Solving for ${uk}...\nCheck all inputs.`});
  return{steps,breakdown,answer};
}

function solveDrive(modes,values){
  const v=getV(modes,values);const steps=[];
  const hasGasCap=!ni(modes,'m')&&!ni(modes,'Bgi')&&!ni(modes,'Bg'),hasWater=!ni(modes,'We')&&!ni(modes,'Wp')&&!ni(modes,'Bw'),hasCompress=!ni(modes,'Cw')&&!ni(modes,'Cf')&&!ni(modes,'Swi')&&!ni(modes,'dp');
  steps.push({type:'original',label:'Drive Mechanism Formula',eq:'DDI+SDI+WDI+EDI = 1\nA = Np·(Bp + (Rp−Rsi)·Bg)\nDDI=N(Bt−Bti)/A   SDI=N·m·Bti(Bg/Bgi−1)/A\nWDI=(We−WpBw)/A   EDI=N·Bti(1+m)(SwiCw+Cf)/(1−Swi)·Δp/A'});
  const vN=v.N||0,vNp=v.Np||0,vBt=v.Bt||0,vBti=v.Bti||0,vBg=v.Bg||0,vBgi=v.Bgi||0,vRp=v.Rp||0,vRsi=v.Rsi||0,vm=v.m||0,vWe=v.We||0,vWp=v.Wp||0,vBw=v.Bw||1,vCw=v.Cw||0,vCf=v.Cf||0,vSwi=v.Swi||0,vdp=v.dp||0,vBp=v.Bo||v.Bt||0;
  const A=vNp*(vBp+(vRp-vRsi)*vBg),DDI=A!==0?vN*(vBt-vBti)/A:0,SDI=(A!==0&&hasGasCap)?vN*vm*vBti*(vBg/vBgi-1)/A:0,WDI=(A!==0&&hasWater)?(vWe-vWp*vBw)/A:0,EDI=(A!==0&&hasCompress)?vN*vBti*(1+vm)*((vSwi*vCw+vCf)/(1-vSwi))*vdp/A:0,total=DDI+SDI+WDI+EDI;
  steps.push({type:'breakdown',label:'Breakdown Components',eq:`A = Np·(Bp+(Rp−Rsi)·Bg) = ${fmtN(A)} rb\nDDI = ${fmtN(vN*(vBt-vBti))} / ${fmtN(A)} = ${fmtN(DDI)}\n`+(hasGasCap?`SDI = ${fmtN(vN*vm*vBti*(vBg/vBgi-1))} / ${fmtN(A)} = ${fmtN(SDI)}\n`:'')+(hasWater?`WDI = ${fmtN(vWe-vWp*vBw)} / ${fmtN(A)} = ${fmtN(WDI)}\n`:'')+(hasCompress?`EDI = ... / ${fmtN(A)} = ${fmtN(EDI)}\n`:'')+'Sum = '+fmtN(total)+' (should = 1.000)'});
  steps.push({type:'answer',label:'Drive Index Results',eq:`DDI = ${(DDI*100).toFixed(2)}%  |  SDI = ${(SDI*100).toFixed(2)}%\nWDI = ${(WDI*100).toFixed(2)}%  |  EDI = ${(EDI*100).toFixed(2)}%\nSum = ${(total*100).toFixed(2)}%`});
  return{steps,driveIndices:{DDI,SDI,WDI,EDI,total}};
}

function solveFGS(modes,values,method){
  const v=getV(modes,values);const steps=[];
  if(method==='rp'){
    steps.push({type:'original',label:'Free Gas Saturation (with Rp)',eq:'Sg = N·[(Rsi−Rs) − Np·(Rp−Rs)]·Bg / [(1−Sw)·N·Boi]'});
    const{N:vN,Np:vNp,Rsi:vRsi,Rs:vRs,Rp:vRp,Bg:vBg,Sw:vSw,Boi:vBoi}=v;
    const allPresent=[vN,vNp,vRsi,vRs,vRp,vBg,vSw,vBoi].every(isFinite);
    if(allPresent){const num=vN*((vRsi-vRs)-vNp*(vRp-vRs))*vBg,den=(1-vSw)*vN*vBoi;steps.push({type:'substituted',label:'Substituted Values',eq:`Numerator = ${fmtN(num)}\nDenominator = ${fmtN(den)}`});if(den!==0){const Sg=num/den;steps.push({type:'answer',label:'✓ Solved: Sg',eq:`Sg = ${fmtN(Sg)} frac  (${(Sg*100).toFixed(3)}%)`});return{steps,answer:{key:'Sg',val:Sg,unit:'frac'}};}}
    else steps.push({type:'rearranged',label:'Shift-Solve',eq:'Insufficient inputs.'});
  }else{
    steps.push({type:'original',label:'Free Gas Saturation (Oil Shrinkage)',eq:'Sg = 1 − (1−Np/N)·(Bo/Boi)·(1−Swc)'});
    const{N:vN,Np:vNp,Bo:vBo,Boi:vBoi,Swc:vSwc}=v;
    const allPresent=[vN,vNp,vBo,vBoi,vSwc].every(isFinite)&&vN!==0&&vBoi!==0;
    if(allPresent){const oilFraction=(1-vNp/vN)*(vBo/vBoi),waterFactor=1-vSwc,Sg=1-(oilFraction*waterFactor);steps.push({type:'substituted',label:'Substituted Values',eq:`Sg = 1 − ${fmtN(oilFraction)}·${fmtN(waterFactor)}\n   = ${fmtN(Sg)}`});steps.push({type:'answer',label:'✓ Solved: Sg',eq:`Sg = ${fmtN(Sg)} frac  (${(Sg*100).toFixed(3)}%)`});return{steps,answer:{key:'Sg',val:Sg,unit:'frac'}};}
    else steps.push({type:'rearranged',label:'Shift-Solve',eq:'Insufficient inputs.'});
  }
  return{steps,answer:null};
}

function solveRF(modes,values,rfType){
  const v=getV(modes,values);const steps=[];
  if(rfType==='us'){
    steps.push({type:'original',label:'RF — Undersaturated',eq:'RF = Np/N = Boi·Ce·ΔP / Bo\nCe=(Co·So+Cw·Swi+Cf)/(1−Swi)\nCo=(Bo−Boi)/(Boi·ΔP)  So=1−Swi'});
    const{Boi:vBoi,Bo:vBo,dp:vdp,Cw:vCw,Cf:vCf,Swi:vSwi,Co:vCo_input,Ce:vCe_input}=v;
    const allBasic=[vBoi,vBo,vdp].every(isFinite);
    if(!allBasic){steps.push({type:'rearranged',label:'Shift-Solve',eq:'Need: Boi, Bo, Δp.'});return{steps,answer:null};}
    const Co=isFinite(vCo_input)?vCo_input:(vBoi*vdp!==0?(vBo-vBoi)/(vBoi*vdp):0),So=isFinite(vSwi)?1-vSwi:null;
    let Ce=isFinite(vCe_input)?vCe_input:null;
    if(!Ce&&So!==null&&isFinite(vCw)&&isFinite(vCf)&&isFinite(vSwi))Ce=(1-vSwi!==0)?(Co*So+vCw*vSwi+vCf)/(1-vSwi):0;
    steps.push({type:'breakdown',label:'Intermediate Values',eq:`Co = ${fmtN(Co)} 1/psi\n`+(So!==null?`So = ${fmtN(So)} frac\n`:'')+(isFinite(Ce)?`Ce = ${fmtN(Ce)} 1/psi`:'Ce: insufficient data')});
    if(isFinite(Ce)&&vBo!==0){const RF=vBoi*Ce*vdp/vBo;steps.push({type:'substituted',label:'Substituted',eq:`RF = ${fmtN(vBoi)} × ${fmtN(Ce)} × ${fmtN(vdp)} / ${fmtN(vBo)}\n   = ${fmtN(RF)}`});steps.push({type:'answer',label:'✓ Recovery Factor',eq:`RF = ${fmtN(RF)} | ${(RF*100).toFixed(4)}%`});const uk=unknownKey(modes,RF_PARAMS_US);let extra=null;if(uk==='Np'&&isFinite(v.N))extra={key:'Np',val:RF*v.N,unit:'stb'};if(uk==='N'&&isFinite(v.Np))extra={key:'N',val:v.Np/RF,unit:'stb'};if(extra)steps.push({type:'answer',label:`✓ Solved: ${fd(extra.key).lbl}`,eq:`${fd(extra.key).lbl} = ${fmtN(extra.val)} ${extra.unit}`});return{steps,answer:{key:'RF',val:RF,unit:'frac'},extra};}
  }else{
    steps.push({type:'original',label:'RF — Saturated',eq:'RF = Numerator / Production_Denominator'});
    const hasWater=!ni(modes,'We')&&!ni(modes,'Wp')&&!ni(modes,'Bw'),hasGinj=!ni(modes,'Ginj')&&!ni(modes,'Bginj'),hasWinj=!ni(modes,'Winj')&&!ni(modes,'Bwi'),hasFreeGas=!ni(modes,'Rs')&&!ni(modes,'Rsi')&&!ni(modes,'Bg'),hasGasCap=!ni(modes,'m')&&!ni(modes,'Bgi'),hasCompress=!ni(modes,'Cw')&&!ni(modes,'Cf')&&!ni(modes,'Swi')&&!ni(modes,'dp');
    const vBo=v.Bo||0,vBoi=v.Boi||0,vRsi=v.Rsi||0,vRs=v.Rs||0,vBg=v.Bg||0,vBgi=v.Bgi||0,vm=v.m||0,vSwi=v.Swi||0,vCw=v.Cw||0,vCf=v.Cf||0,vdp=v.dp||0,vNp=v.Np||0,vRp=v.Rp||0,vWe=v.We||0,vWp=v.Wp||0,vBw=v.Bw||1,vGinj=v.Ginj||0,vBginj=v.Bginj||0,vWinj=v.Winj||0,vBwi=v.Bwi||0;
    let rfNum=(vBo-vBoi);if(hasFreeGas)rfNum+=(vRsi-vRs)*vBg;if(hasGasCap)rfNum+=vm*vBoi*(vBg/vBgi-1);if(hasCompress)rfNum+=vBoi*(1+vm)*((vSwi*vCw+vCf)/(1-vSwi))*vdp;
    let rfDen=vBo+(vRp-vRs)*vBg;if(hasWater&&vNp!==0)rfDen-=(vWe-vWp*vBw)/vNp;if(hasGinj&&vNp!==0)rfDen-=vGinj*vBginj/vNp;if(hasWinj&&vNp!==0)rfDen-=vWinj*vBwi/vNp;
    if(rfDen!==0){const RF=rfNum/rfDen;steps.push({type:'substituted',label:'Substituted Values',eq:`RF Numerator = ${fmtN(rfNum)}\nRF Denominator = ${fmtN(rfDen)}\nRF = ${fmtN(rfNum)} / ${fmtN(rfDen)}`});steps.push({type:'answer',label:'✓ Recovery Factor',eq:`RF = ${fmtN(RF)} = ${(RF*100).toFixed(4)}%`});const uk=unknownKey(modes,RF_PARAMS_S);let extra=null;if(uk==='Np'&&isFinite(v.N))extra={key:'Np',val:RF*v.N,unit:'stb'};if(uk==='N'&&isFinite(v.Np))extra={key:'N',val:v.Np/RF,unit:'stb'};if(extra)steps.push({type:'answer',label:`✓ Solved: ${fd(extra.key).lbl}`,eq:`${fd(extra.key).lbl} = ${fmtN(extra.val)} ${extra.unit}`});return{steps,answer:{key:'RF',val:RF,unit:'frac'},extra};}
  }
  return{steps,answer:null};
}

function Results({result}){
  if(!result)return null;
  return(
    <div className="results">
      {result.steps.map((s,i)=>(<div key={i} className={`rcard step ${s.type}`}><div className="slbl">{s.label}</div><pre className="seq">{s.eq}</pre></div>))}
      {result.driveIndices&&(
        <div className="rcard">
          <div className="rtitle">Drive Index Bars</div>
          <div className="dibars">
            {[['DDI','Depletion','var(--acc)'],['SDI','Gas Cap','var(--acc2)'],['WDI','Water','var(--grn)'],['EDI','Expansion','var(--pur)']].map(([k,lbl,c])=>{const val=result.driveIndices[k]||0;return(<div key={k} className="dicard"><div className="dilbl">{lbl}</div><div className="dival" style={{color:c}}>{(val*100).toFixed(2)}%</div><div className="dibar"><div className="difill" style={{width:`${Math.min(Math.abs(val)*100,100)}%`,background:c}}/></div></div>);})}
          </div>
          <div style={{marginTop:10,fontSize:11,color:'var(--mut)'}}>Sum = <span style={{color:'var(--wht)',fontWeight:600}}>{(result.driveIndices.total*100).toFixed(3)}%</span></div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   MAIN APP — original + showResultsPage state + See Results banner
══════════════════════════════════════════════════════════════ */
export default function App({ onBack }) {
  /* NEW: two extra state variables only */
  const [showResultsPage, setShowResultsPage] = useState(false);
  const [resultData, setResultData] = useState(null);

  const [tab, setTab] = useState('oil');
  const [subTab, setSubTab] = useState('std');
  const [gasSubTab, setGasSubTab] = useState('std');
  const [fgsMethod, setFgsMethod] = useState('rp');
  const [rfType, setRfType] = useState('us');
  const [modes, setModes] = useState({});
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null);

  const paramList = useMemo(() => {
    if(tab==='oil')return subTab==='bt'?OIL_BT:OIL_STD;
    if(tab==='gas')return GAS_PARAMS;
    if(tab==='drive')return DRIVE_PARAMS;
    if(tab==='fgs')return fgsMethod==='rp'?['N','Np','Rsi','Rs','Rp','Bg','Boi','Sw']:['N','Np','Bo','Boi','Swc'];
    if(tab==='rf')return rfType==='us'?RF_PARAMS_US:RF_PARAMS_S;
    return [];
  },[tab,subTab,fgsMethod,rfType]);

  const effectiveBanner = useMemo(() => {
    if(tab==='oil' && subTab==='graph') return null;
    if(tab==='oil') return subTab==='bt' ? 'oil_bt' : 'oil_std';
    if(tab==='gas') return gasSubTab==='std' ? 'gas' : gasSubTab==='pz' ? 'gas_pz' : gasSubTab==='bg' ? 'gas_bg' : 'gas_feg';
    if(tab==='drive') return 'drive';
    if(tab==='fgs') return fgsMethod==='rp' ? 'fgs_rp' : 'fgs_shrink';
    return rfType==='us' ? 'rf_us' : 'rf_s';
  },[tab,subTab,gasSubTab,fgsMethod,rfType]);

  const switchTab=t=>{setTab(t);setModes({});setValues({});setErrors({});setResult(null);setResultData(null);};
  const switchSub=s=>{setSubTab(s);setModes({});setValues({});setErrors({});setResult(null);setResultData(null);};
  const switchGasSub=s=>{setGasSubTab(s);setModes({});setValues({});setErrors({});setResult(null);setResultData(null);};
  const switchFgs=s=>{setFgsMethod(s);setModes({});setValues({});setErrors({});setResult(null);setResultData(null);};
  const switchRf=s=>{setRfType(s);setModes({});setValues({});setErrors({});setResult(null);setResultData(null);};

  const setMode=useCallback((k,m)=>setModes(p=>({...p,[k]:m})),[]);
  const setValue=useCallback((k,v)=>setValues(p=>({...p,[k]:v})),[]);
  const unknowns=paramList.filter(k=>modes[k]==='unknown');

  const validate=()=>{
    const errs={};
    paramList.forEach(k=>{const m=modes[k];if(!m){errs[k]=true;return;}if((m==='input'||m==='calculate')&&!isFinite(parseSci(values[k])))errs[k]=true;});
    setErrors(errs);return Object.keys(errs).length===0;
  };

  const handleSolve=()=>{
    if(!validate())return;
    if(!['fgs','rf','drive'].includes(tab)){if(unknowns.length===0){alert('Mark at least one parameter as Unknown Value.');return;}if(unknowns.length>1){alert('Mark only one parameter as Unknown Value.');return;}}
    let res;
    if(tab==='oil')res=solveOil(modes,values,subTab==='bt');
    else if(tab==='gas')res=solveGas(modes,values);
    else if(tab==='drive')res=solveDrive(modes,values);
    else if(tab==='fgs')res=solveFGS(modes,values,fgsMethod);
    else if(tab==='rf')res=solveRF(modes,values,rfType);
    setResult(res);
    /* NEW: build resultData for the Results page */
    const inputParams={};
    paramList.forEach(k=>{inputParams[k]={label:fd(k).lbl,hint:fd(k).hint,unit:fd(k).unit,mode:modes[k],value:values[k]||''};});
    const subTabForResults=tab==='rf'?rfType:tab==='fgs'?fgsMethod:subTab;
    setResultData({tab,subTab:subTabForResults,resType:null,inputParams,computedRows:[],solverResult:res,reg:null,N_result:null,We_result:null,G_result:null,sharedVals:{},sharedModes:{}});
  };

  /* NEW: handler for graphing tabs to pass data up */
  const handleGraphResult=useCallback((data)=>{setResultData(data);},[]);

  const isGasGraphTab = tab==='gas' && ['pz','bg','feg'].includes(gasSubTab);
  const isOilGraphTab = tab==='oil' && subTab==='graph';

  /* NEW: show Results page when requested */
  if(showResultsPage && resultData){
    return <ResultsPage rd={resultData} onBack={()=>setShowResultsPage(false)}/>;
  }

  return (
    <>
      <style>{css}</style>
      <div className="app">
        <h1>Reservoir MBE Calculator</h1>
        <p className="subtitle">Shift-Solve Engine · Step-by-step · Saturated &amp; Undersaturated · Scientific notation supported</p>

        <div className="tabs">
          {[['oil','Oil Reservoir'],['gas','Gas Reservoir'],['drive','Drive Mechanism'],['fgs','Free Gas Sat.'],['rf','Recovery Factor']].map(([k,lbl])=>(
            <button key={k} className={`tab ${k}${tab===k?' active':''}`} onClick={()=>switchTab(k)}>{lbl}</button>
          ))}
        </div>

        {tab==='oil'&&(
          <div className="subtabs">
            <button className={`subtab${subTab==='std'?' active':''}`} onClick={()=>switchSub('std')}>Standard (Bo / Boi)</button>
            <button className={`subtab${subTab==='bt'?' active':''}`} onClick={()=>switchSub('bt')}>Bt Given (two-phase FVF)</button>
            <button className={`subtab${subTab==='graph'?' active':''}`} onClick={()=>switchSub('graph')} style={{borderColor:subTab==='graph'?'var(--acc)':'',color:subTab==='graph'?'var(--acc)':'',background:subTab==='graph'?'rgba(240,165,0,.12)':''}}>📈 Graphing (F vs X)</button>
          </div>
        )}

        {tab==='gas'&&(
          <div className="subtabs">
            {[['std','Standard MBE'],['pz','P/Z Method'],['bg','Bg Method'],['feg','F/Eg Method']].map(([k,lbl])=>(
              <button key={k} className={`subtab${gasSubTab===k?' gas-active':''}`} onClick={()=>switchGasSub(k)}>{lbl}</button>
            ))}
          </div>
        )}

        {tab==='fgs'&&(
          <div className="subtabs">
            <button className={`subtab${fgsMethod==='rp'?' active':''}`} onClick={()=>switchFgs('rp')}>With Rp</button>
            <button className={`subtab${fgsMethod==='shrink'?' active':''}`} onClick={()=>switchFgs('shrink')}>Oil Shrinkage</button>
          </div>
        )}
        {tab==='rf'&&(
          <div className="subtabs">
            <button className={`subtab${rfType==='us'?' active':''}`} onClick={()=>switchRf('us')}>Undersaturated</button>
            <button className={`subtab${rfType==='s'?' active':''}`} onClick={()=>switchRf('s')}>Saturated</button>
          </div>
        )}

        {effectiveBanner && (
          <div className="fbanner">
            <div className="ftitle">General Formula</div>
            <pre className="feq">{FORMULA_BANNERS[effectiveBanner]}</pre>
          </div>
        )}

        {/* NEW: pass onGraphResult to graphing tabs */}
        {isGasGraphTab ? (
          <GasGraphTab mode={gasSubTab} onGraphResult={handleGraphResult} />
        ) : isOilGraphTab ? (
          <OilGraphTab onGraphResult={handleGraphResult} />
        ) : (
          <>
            <div className={`sec-title ${tab}`}>Enter Known Values</div>
            <p style={{fontSize:11,color:'var(--mut)',marginBottom:14,lineHeight:1.7}}>
              Set each parameter's status. Mark exactly one as <span style={{color:'var(--acc)'}}>Unknown Value</span> to Shift-Solve.
              Parameters marked <em>Not Included</em> are removed from the equation.
              <br/><span style={{color:'var(--grn)'}}>Scientific notation:</span> 1.5e-6 · 1.5E-6 · 1.5 x 10^-6
            </p>
            <div className="pgrid">
              {paramList.map(k=>(
                <ParamRow key={`${tab}-${subTab}-${k}`} pk={k}
                  mode={modes[k]||''} value={values[k]!==undefined?values[k]:''}
                  onMode={m=>setMode(k,m)} onValue={v=>setValue(k,v)} error={!!errors[k]} />
              ))}
            </div>
            {Object.keys(errors).length>0&&(
              <div className="valbox">⚠ {Object.keys(errors).length} field(s) need attention — each parameter must have a selection.</div>
            )}
            {unknowns.length>0&&(
              <div className="warnbox">⇧ Shift-Solve ready — solving for: <strong style={{color:'var(--acc)'}}>{unknowns.map(k=>fd(k).lbl).join(', ')}</strong></div>
            )}
            <div className="actions">
              {onBack&&(<button className="btn btn-ghost" onClick={onBack} style={{marginRight:'auto'}}>← Go Back</button>)}
              <button className="btn btn-ghost" onClick={()=>{setModes({});setValues({});setErrors({});setResult(null);setResultData(null);}}>Reset</button>
              <button className="btn btn-amber" onClick={handleSolve}>⇧ Shift-Solve →</button>
            </div>
            <Results result={result} />

            {/* NEW: See Results banner — appears after Shift-Solve completes */}
            {result && (
              <div className="see-results-banner">
                <div>
                  <div className="see-results-text">✓ Solution complete — Full Report ready</div>
                  <div className="see-results-sub">All inputs · step-by-step solution · formula reference · interpretation · PDF export</div>
                </div>
                <button className="btn-see-results" onClick={()=>setShowResultsPage(true)}>
                  See Results →
                </button>
              </div>
            )}
          </>
        )}

        {/* NEW: See Results banner for graphing tabs */}
        {(isOilGraphTab || isGasGraphTab) && resultData && (
          <div className="see-results-banner" style={{marginTop:16}}>
            <div>
              <div className="see-results-text">✓ Graphing computed — Full Report ready</div>
              <div className="see-results-sub">Computed table · regression · interpretation · PDF export</div>
            </div>
            <button className="btn-see-results" onClick={()=>setShowResultsPage(true)}>
              See Results →
            </button>
          </div>
        )}
      </div>
    </>
  );
}

