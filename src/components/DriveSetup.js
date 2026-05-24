import React, { useState } from 'react';
import 'katex/dist/katex.min.css';
import { BlockMath, InlineMath } from 'react-katex';


// ─── OIL BREAKDOWN ITEMS ────────────────────────────────────────────────────
const OIL_BREAKDOWN_ITEMS = [
  {
    key: 'producedOilGas',
    label: 'Produced Oil and Gas',
    latex: String.raw`N_p\left(B_o + (R_p - R_s)B_g\right)`,
  },
  {
    key: 'producedOil',
    label: 'Produced Oil',
    latex: String.raw`N_p(B_o)`,
  },
  {
    key: 'producedGas',
    label: 'Produced Gas',
    latex: String.raw`G_p(B_g)`,
  },
  {
    key: 'producedWater',
    label: 'Produced Water',
    latex: String.raw`W_p(B_w)`,
  },
  {
    key: 'netWaterInflux',
    label: 'Net Water Influx',
    latex: String.raw`W_e - W_p B_w`,
  },
  {
    key: 'gasInjection',
    label: 'Gas Injection',
    latex: String.raw`G_{inj}\,B_{ginj}`,
  },
  {
    key: 'waterInjection',
    label: 'Water Injection',
    latex: String.raw`W_{inj}\,B_{winj}`,
  },
  {
    key: 'remainedOilLibGas',
    label: 'Remained Oil and Liberated Gas Expansion',
    latex: String.raw`(B_o - B_{oi}) + (R_{si} - R_s)B_g`,
  },
  {
    key: 'remainedOil',
    label: 'Remained Oil',
    latex: String.raw`(B_o - B_{oi})`,
  },
  {
    key: 'liberatedGas',
    label: 'Liberated Gas',
    latex: String.raw`(R_{si} - R_s)B_g`,
  },
  {
    key: 'gasCap',
    label: 'Gas Cap Expansion',
    latex: String.raw`m\,B_{oi}\!\left(\frac{B_g}{B_{gi}} - 1\right)`,
  },
  {
    key: 'rockLiquid',
    label: 'Rock and Liquid Expansion',
    latex: String.raw`B_{oi}(1+m)\left(\frac{S_{wi}C_w + C_f}{1 - S_{wi}}\right)\Delta p`,
  },
  {
    key: 'rp',
    label: 'Producing GOR',
    latex: String.raw`R_p = \frac{G_p}{N_p}`,
  },
  {
    key: 'm',
    label: 'Gas Cap Ratio (m)',
    latex: String.raw`m = \frac{\text{volume of gas cap initially}}{\text{volume of OIIP initially}}`,
  },
  {
    key: 'bg',
    label: 'Gas Formation Volume Factor',
    latex: String.raw`B_g = 0.02827\left(\frac{ZT}{P}\right)`,
  },
];


// ─── GAS BREAKDOWN ITEMS ─────────────────────────────────────────────────────
const GAS_BREAKDOWN_ITEMS = [
  {
    key: 'pzLinearCombined',
    label: 'P/Z Linear Equation',
    latex: String.raw`\frac{P}{z} = -mG_p + \left(\frac{P_i}{z_i}\right) \\[1.5em]
    \begin{aligned}
    &\text{\textbf{Where:}} \\
    &m = \left(\frac{P_i}{z_i}\right)\left(\frac{1}{G}\right)
    \end{aligned}`,
  },
{
    key: 'fEgAquifer',
    label: 'F/Eg Form (With Aquifer)',
    latex: String.raw`\frac{F}{E_g} = -\frac{W_e}{E_g} + G \\[1.5em]
\begin{aligned}
&\text{\textbf{Where:}} \\
&F = G_p B_g \\
&E_g = B_g - B_{gi}
\end{aligned}`,
  },
  // {
  //   key: 'fDef',
  //   label: 'Underground Withdrawal (F)',
  //   latex: String.raw`F = G_p\,B_g`,
  // },
  // {
  //   key: 'egDef',
  //   label: 'Gas Expansion (Eg)',
  //   latex: String.raw`E_g = B_g - B_{gi}`,
  // },
{
    key: 'gBgOnly',
    label: 'G in Terms of Bg Only',
    latex: String.raw`G = \frac{(G_p B_g)}{(B_g - B_{gi})} \\[1.5em]
\begin{aligned}
&\text{\textbf{In linear equation:}} \\
&F = GE_g + 0 \\[1em]
&\text{\textbf{Where:}} \\
&F = G_p B_g \\
&E_g = B_g - B_{gi}
\end{aligned}`,
  },
 {
    key: 'solveSg',
    label: 'FOR FREE GAS SATURATION',
    latex: String.raw`\begin{aligned}
&\text{\textbf{Two Ways to Solve for Sg:}} \\[1em]
&\text{\textbf{With given Rp:}} \\
&S_g = \frac{N[(R_{si} - R_s) - N_p(R_p - R_s)]B_g(1 - S_w)}{NB_{oi}} \\[1.5em]
&\text{\textbf{Oil Shrinkage (also with no Rp)}} \\
&S_g = 1 - \left(1 - \frac{N_p}{N}\right)\left(\frac{B_o}{B_{oi}}\right)(1 - S_{wc})
\end{aligned}`,
  },
];


// ─── DRIVE INDEX BREAKDOWN ITEMS ─────────────────────────────────────────────
const DDI_BREAKDOWN_ITEMS = [
  {
    key: 'area',
    label: 'Common Denominator (A)',
    latex: String.raw`A = N_p\left[B_t + (R_p - R_{si})B_g\right]`,
  },
  {
    key: 'ddi',
    label: 'Depletion Drive Index (DDI)',
    latex: String.raw`DDI = \frac{N(B_t - B_{ti})}{A}`,
  },
  {
    key: 'sdi',
    label: 'Segregation Drive Index (SDI)',
    latex: String.raw`SDI = \frac{N\,m\,B_{ti}(B_g - B_{gi})/B_{gi}}{A}`,
  },
  {
    key: 'wdi',
    label: 'Water Drive Index (WDI)',
    latex: String.raw`WDI = \frac{W_e - W_p B_w}{A}`,
  },
  {
    key: 'edi',
    label: 'Expansion Drive Index (EDI)',
    latex: String.raw`EDI = \frac{N\,B_{oi}(1+m)\left[\dfrac{C_w S_{wi}+C_f}{1-S_{wi}}\right](P_i-P)}{A}`,
  },
];

// Place this right after DDI_BREAKDOWN_ITEMS

// ─── RECOVERY FACTOR BREAKDOWN ITEMS ─────────────────────────────────────────
const RECOVERY_BREAKDOWN_ITEMS = [
  {
    key: 'rfFormula',
    label: 'Recovery Factor (RF)',
    latex: String.raw`RF = \frac{N_p}{N} = \frac{B_{oi} \cdot C_e \cdot \Delta P}{B_o}`,
  },
  {
    key: 'ceFormula',
    label: 'Effective Compressibility (Ce)',
    latex: String.raw`C_e = \frac{C_o S_o + C_w S_{wi} + C_f}{1 - S_{wi}}`,
  },
  {
    key: 'coFormula',
    label: 'Oil Compressibility (Co)',
    latex: String.raw`C_o = \frac{B_o - B_{oi}}{B_{oi} \cdot \Delta P}`,
  },
  {
    key: 'soFormula',
    label: 'Oil Saturation (So)',
    latex: String.raw`S_o = 1 - S_{wi}`,
  },
];

// ─── FREE GAS SATURATION BREAKDOWN ITEMS ─────────────────────────────────────
const SATURATION_BREAKDOWN_ITEMS = [
  {
    key: 'sgRp',
    label: 'Sg (With Producing GOR - Rp)',
    latex: String.raw`S_g = \frac{N \left[ (R_{si} - R_s) - N_p(R_p - R_s) \right] B_g (1 - S_{wi})}{N \cdot B_{oi}}`,
  },
  {
    key: 'sgShrinkage',
    label: 'Sg (Oil Shrinkage Method)',
    latex: String.raw`S_g = 1 - \left(1 - \frac{N_p}{N}\right) \left(\frac{B_o}{B_{oi}}\right) (1 - S_{wi})`,
  },
];

// ─── RECOVERY FACTOR GENERAL LATEX ───────────────────────────────────────────
const RECOVERY_GENERAL_LATEX = String.raw`\begin{aligned}
RF &= \frac{B_{oi} \cdot C_e \cdot \Delta P}{B_o} \\[1.2em]
C_e &= \frac{C_o S_o + C_w S_{wi} + C_f}{1 - S_{wi}}
\end{aligned}`;

// ─── FREE GAS SATURATION GENERAL LATEX ───────────────────────────────────────
const SATURATION_GENERAL_LATEX = String.raw`\begin{aligned}
&\text{\textbf{Method 1 (Using Producing GOR):}} \\
&S_g = \frac{\left[N(R_{si} - R_s) - N_p(R_p - R_s)\right] B_g (1 - S_{wi})}{N \cdot B_{oi}} \\[1.5em]
&\text{\textbf{Method 2 (Using Oil Shrinkage):}} \\
&S_g = 1 - \left(1 - \frac{N_p}{N}\right)\left(\frac{B_o}{B_{oi}}\right)(1 - S_{wi})
\end{aligned}`;

// ─── LEGACY DRIVE TOGGLE ITEMS (retained for internal toggle logic) ────────
const DRIVE_ITEMS = [
  { key: 'noFreeGas',  label: 'No Free Gas — Undersaturated', tag: 'Pr > Pb', desc: 'Removes (Rp−Rs)Bg gas terms. Use when Pr > Pb.', oilOnly: true },
  { key: 'noWater',    label: 'No Net Water Influx',           tag: 'We = 0',  desc: 'No active aquifer. Removes (We−WpBw) term.' },
  { key: 'noGasCap',   label: 'No Gas Cap (Eg = 0)',           tag: 'm = 0',   desc: 'No initial gas cap. Removes m·Boi·[Bg/Bgi−1].', oilOnly: true },
  { key: 'noCompress', label: 'No Rock/Liquid Compressibility', tag: 'Ef,w≈0', desc: 'Neglect Ef,w. Common when gas cap or water drive dominates.' },
  { key: 'noGinj',     label: 'No Gas Injection',              tag: 'Ginj=0',  desc: 'Removes Ginj·Bginj injection term.', oilOnly: true },
  { key: 'noWinj',     label: 'No Water Injection',            tag: 'Winj=0',  desc: 'No waterflood. Removes Winj·Bwi term.', oilOnly: true },
];


const GAS_UNKS = [
  { k: 'G',  lbl: 'Gas In Place (GIIP)',      sym: 'G',   unit: 'MMscf' },
  { k: 'Gp', lbl: 'Cumul. Gas Produced',      sym: 'G_p', unit: 'MMscf' },
];


// ─── GENERAL EQUATIONS ───────────────────────────────────────────────────────
const OIL_GENERAL_LATEX = String.raw`N = \frac{N_p\!\left[B_o+(R_p-R_s)B_g\right]-(W_e-W_pB_w)-(G_{inj}B_{ginj})-(W_{inj}B_{winj})}{(B_o-B_{oi})+(R_{si}-R_s)B_g+mB_{oi}\!\left(\frac{B_g}{B_{gi}}-1\right)+B_{oi}(1+m)\!\left(\frac{S_{wi}C_w+C_f}{1-S_{wi}}\right)\!\Delta p}`;


const GAS_GENERAL_LATEX = String.raw`G = \frac{G_p B_g-(W_e-W_pB_w)}{(B_g-B_{gi})+B_{gi}\!\left(\frac{C_w+C_f}{1-S_{wi}}\right)\!\Delta p} \\[1.5em]
\begin{aligned}
&\text{\textbf{Where:}} \\
&G_p = (R_p - R_{si}) \\
&B_g = 0.02827 \left(\frac{ZT}{P}\right)
\end{aligned}`;


const DDI_GENERAL_LATEX = String.raw`\frac{N(B_t-B_{ti})}{A}+\frac{NmB_{ti}(B_g-B_{gi})/B_{gi}}{A}+\frac{W_e-W_pB_w}{A}+\frac{NB_{oi}(1+m)\!\left[\frac{C_wS_{wi}+C_f}{1-S_{wi}}\right]\!(P_i-P)}{A}=1`;


// ─── REGIME HELPER ───────────────────────────────────────────────────────────
function getRegime(resType, gasCond, ex) {
  if (resType === 'drive') return { label: 'Drive Mechanism Analysis', color: '#c084fc' };
  if (resType === 'gas') {
    const map = {
      volumetric:   { label: 'Volumetric Gas',      color: '#3ec864' },
      water:        { label: 'Gas + Water Drive',   color: '#3ab8d4' },
      overpressured:{ label: 'Over-pressured Gas',  color: '#c084fc' },
    };
    return map[gasCond] || map.volumetric;
  }
  if (ex.noFreeGas) return { label: 'Undersaturated (Pr > Pb)', color: '#3ab8d4' };
  const noW = ex.noWater, noG = ex.noGasCap;
  if (noW && noG)  return { label: 'Solution-Gas Drive',    color: '#e8a020' };
  if (!noW && noG) return { label: 'Water Drive',           color: '#3ab8d4' };
  if (noW && !noG) return { label: 'Gas Cap + Depletion',   color: '#3ec864' };
  return { label: 'Combination Drive', color: '#c084fc' };
}


// ─── MAIN COMPONENT ──────────────────────────────────────────────────────────
export default function DriveSetup({ onProceed, onScan }) {
  const [resType,   setResType]   = useState('oil');
  const [oilCond,   setOilCond]   = useState('saturated');
  const [gasCond,   setGasCond]   = useState('volumetric');
  const [ex, setEx] = useState({
    noFreeGas: false, noWater: false, noGasCap: false,
    noCompress: false, noGinj: false, noWinj: false,
  });
  const [unk,           setUnk]           = useState(null);
  const [activeBreakdown, setActiveBreakdown] = useState(null);


  const toggle = key => setEx(p => ({ ...p, [key]: !p[key] }));


const switchResType = type => {
    setResType(type);
    setUnk(null);
    setActiveBreakdown(null);
    
    if (type === 'gas') {
      setEx({ noFreeGas: true, noWater: gasCond === 'volumetric', noGasCap: true, noCompress: gasCond !== 'overpressured', noGinj: true, noWinj: true });
    } else if (type === 'drive') {
      setEx({ noFreeGas: false, noWater: false, noGasCap: false, noCompress: false, noGinj: true, noWinj: true });
    } 
    // ─── ADDED THIS ELSE IF BLOCK HERE ───
    else if (type === 'recovery' || type === 'saturation') {
      setEx({ noFreeGas: false, noWater: true, noGasCap: true, noCompress: false, noGinj: true, noWinj: true });
    } 
    else {
      setEx({ noFreeGas: oilCond === 'undersaturated', noWater: false, noGasCap: oilCond === 'undersaturated', noCompress: false, noGinj: false, noWinj: false });
    }
  };

  const setOilCondition = cond => {
    setOilCond(cond);
    setEx(p => ({ ...p, noFreeGas: cond === 'undersaturated', noGasCap: cond === 'undersaturated' }));
    setActiveBreakdown(null);
  };


  const setGasCondition = cond => {
    setGasCond(cond);
    setEx(p => ({ ...p, noWater: cond === 'volumetric', noCompress: cond !== 'overpressured' }));
    setActiveBreakdown(null);
  };


  const regime = getRegime(resType, gasCond, ex);


  // Determine which breakdown list and general equation to show
  const breakdownItems =
    resType === 'oil'        ? OIL_BREAKDOWN_ITEMS :
    resType === 'gas'        ? GAS_BREAKDOWN_ITEMS :
    resType === 'drive'      ? DDI_BREAKDOWN_ITEMS :
    resType === 'recovery'   ? RECOVERY_BREAKDOWN_ITEMS :
    SATURATION_BREAKDOWN_ITEMS;


 const generalLatex =
    resType === 'oil'        ? OIL_GENERAL_LATEX :
    resType === 'gas'        ? GAS_GENERAL_LATEX :
    resType === 'drive'      ? DDI_GENERAL_LATEX :
    resType === 'recovery'   ? RECOVERY_GENERAL_LATEX :
    SATURATION_GENERAL_LATEX;


  // Active formula for right panel
  const activeItem = breakdownItems.find(i => i.key === activeBreakdown);


  // Gas unknowns (only for gas reservoir)
  const currentUnks = resType === 'gas' ? GAS_UNKS : [];


  const excludedMsgs = [
    ex.noFreeGas  && '(Rp−Rs)·Bg — no free gas (Pr > Pb)',
    ex.noWater    && '(We−WpBw) — no water influx',
    ex.noGasCap   && 'm·Boi·[Bg/Bgi−1] — no gas cap (m = 0)',
    ex.noCompress && 'Ef,w·Δp — compressibility neglected',
    ex.noGinj     && 'Ginj·Bginj — no gas injection',
    ex.noWinj     && 'Winj·Bwi — no water injection',
  ].filter(Boolean);


  // Section label for breakdown panel
const breakdownSectionLabel =
    resType === 'oil'        ? 'Oil Reservoir — Breakdown of Formulas' :
    resType === 'gas'        ? 'Gas Reservoir — Breakdown of Formulas' :
    resType === 'drive'      ? 'Drive Mechanism — Breakdown of Formulas' :
    resType === 'recovery'   ? 'Recovery Factor — Breakdown of Formulas' :
    'Free Gas Saturation — Breakdown of Formulas';


  return (
    <div>
      <div className="two-col">
        {/* ── LEFT: Configuration ── */}
        <div className="card-dk">
          <div className="card-title">Reservoir Drive Setup</div>
          <div className="card-sub">
            Select type, condition, then explore formula components.
          </div>


          {/* Reservoir type — now 3 options */}
          <div style={{ marginBottom: 14 }}>
            <div className="section-tag" style={{ marginBottom: 8 }}>Reservoir Type</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
              {[
                { k: 'oil',   icon: '🛢',  lbl: 'Oil Reservoir',   sub: 'Solve for N'      },
                { k: 'gas',   icon: '⛽',  lbl: 'Gas Reservoir',   sub: 'Solve for G'      },
                { k: 'drive', icon: '📊',  lbl: 'Drive Indices',   sub: 'DDI / SDI / WDI / EDI'  },
                { k: 'recovery', icon: '📐',  lbl: 'Recovery Factor',   sub: 'Solve for RF'  },
                { k: 'saturation', icon: '📚',  lbl: 'Free Gas Saturation',   sub: 'Solve for Sg'  },
              ].map(t => (
                <button
                  key={t.k}
                  onClick={() => switchResType(t.k)}
                  style={{
                    padding: '10px 8px',
                    borderRadius: 5,
                    border: `1px solid ${resType === t.k ? 'var(--accent2)' : 'rgba(58,184,212,0.18)'}`,
                    background: resType === t.k ? 'rgba(58,184,212,0.12)' : 'rgba(10,22,40,0.7)',
                    color: resType === t.k ? 'var(--accent2)' : 'var(--muted)',
                    cursor: 'pointer', textAlign: 'left', transition: 'all .2s',
                  }}
                >
                  <div style={{ fontSize: 18, marginBottom: 4 }}>{t.icon}</div>
                  <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 12 }}>{t.lbl}</div>
                  <div style={{ fontFamily: 'IBM Plex Mono', fontSize: 9, opacity: .7, marginTop: 2 }}>{t.sub}</div>
                </button>
              ))}
            </div>
          </div>


          {/* Oil condition */}
          {resType === 'oil' && (
            <div style={{ marginBottom: 14 }}>
              <div className="section-tag" style={{ marginBottom: 8 }}>Oil Condition</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                {[
                  { k: 'saturated',     lbl: 'Saturated',      sub: 'Pr ≤ Pb — free gas present' },
                  { k: 'undersaturated', lbl: 'Undersaturated', sub: 'Pr > Pb — no free gas' },
                ].map(c => (
                  <button
                    key={c.k}
                    onClick={() => setOilCondition(c.k)}
                    style={{
                      padding: '8px',
                      borderRadius: 4,
                      border: `1px solid ${oilCond === c.k ? 'var(--accent2)' : 'rgba(58,184,212,0.14)'}`,
                      background: oilCond === c.k ? 'rgba(58,184,212,0.1)' : 'rgba(10,22,40,0.6)',
                      color: oilCond === c.k ? 'var(--accent2)' : 'var(--muted)',
                      cursor: 'pointer', textAlign: 'left', fontSize: 11,
                    }}
                  >
                    <div style={{ fontWeight: 600, marginBottom: 2 }}>{c.lbl}</div>
                    <div style={{ fontSize: 9, opacity: .7, fontFamily: 'IBM Plex Mono' }}>{c.sub}</div>
                  </button>
                ))}
              </div>
            </div>
          )}


          {/* Gas condition */}
          {resType === 'gas' && (
            <div style={{ marginBottom: 14 }}>
              <div className="section-tag" style={{ marginBottom: 8, color: '#3ec864' }}>Gas Condition</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 5 }}>
                {[
                  // { k: 'volumetric',    lbl: 'Volumetric',    sub: 'No water, use p/z' },
                  { k: 'water',         lbl: 'Bottom Water',  sub: 'We active'          },
                  { k: 'overpressured', lbl: 'Over-pressured', sub: 'Include Ef,w'      },
                ].map(c => (
                  <button
                    key={c.k}
                    onClick={() => setGasCondition(c.k)}
                    style={{
                      padding: '8px 6px', borderRadius: 4,
                      border: `1px solid ${gasCond === c.k ? '#3ec864' : 'rgba(62,200,100,0.18)'}`,
                      background: gasCond === c.k ? 'rgba(62,200,100,0.1)' : 'rgba(10,22,40,0.6)',
                      color: gasCond === c.k ? '#3ec864' : 'var(--muted)',
                      cursor: 'pointer', textAlign: 'left', fontSize: 10,
                    }}
                  >
                    <div style={{ fontWeight: 600, marginBottom: 2 }}>{c.lbl}</div>
                    <div style={{ fontSize: 9, opacity: .7, fontFamily: 'IBM Plex Mono' }}>{c.sub}</div>
                  </button>
                ))}
              </div>
            </div>
          )}


          {/* ── Breakdown of Formulas (replaces "Exclude Drive Terms" for oil; universal for all types) ── */}
          <div style={{ borderTop: '1px solid rgba(58,184,212,0.1)', paddingTop: 12, marginBottom: 14 }}>
            <div className="section-tag" style={{ marginBottom: 8 }}>Breakdown of Formulas</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              {breakdownItems.map(item => {
                const selected = activeBreakdown === item.key;
                return (
                  <div
                    key={item.key}
                    onClick={() => setActiveBreakdown(selected ? null : item.key)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 10,
                      padding: '7px 10px', borderRadius: 5, cursor: 'pointer',
                      border: `1px solid ${selected ? 'var(--accent2)' : 'rgba(58,184,212,0.14)'}`,
                      background: selected ? 'rgba(58,184,212,0.1)' : 'rgba(10,22,40,0.5)',
                      transition: 'all .15s',
                    }}
                  >
                    <div style={{
                      width: 16, height: 16, borderRadius: 3, flexShrink: 0,
                      border: `1px solid ${selected ? 'var(--accent2)' : 'rgba(58,184,212,0.35)'}`,
                      background: selected ? 'var(--accent2)' : 'transparent',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      {selected && <span style={{ color: '#0a1628', fontSize: 10, fontWeight: 900 }}>✓</span>}
                    </div>
                    <div style={{
                      fontFamily: 'IBM Plex Mono', fontSize: 11,
                      color: selected ? 'var(--accent2)' : 'var(--muted)',
                    }}>
                      {item.label}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>


          {/* Gas unknown selector */}
          {resType === 'gas' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              {currentUnks.map(u => {
                const disabled = (u.k === 'We' && ex.noWater) || (u.k === 'm' && ex.noGasCap);
                return (
                  <button
                    key={u.k}
                    className={`unk-btn ${unk === u.k ? 'sel' : ''}`}
                    onClick={() => !disabled && setUnk(u.k)}
                    disabled={disabled}
                  >
                    {u.lbl}
                    <span className="unk-sym">{u.sym} — {u.unit}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>


        {/* ── RIGHT: Reservoir Assessment ── */}
        <div className="card">
          <div className="card-title">Reservoir Assessment</div>
          <div className="card-sub">Live preview updates as you configure.</div>


          {/* Regime badge */}
          <div className="badge" style={{
            background: regime.color + '22',
            border: `1px solid ${regime.color}44`,
            color: regime.color, marginBottom: 16,
          }}>
            {regime.label}
          </div>


          {/* Formula display */}
          {activeItem ? (
            /* Selected breakdown component */
            <div>
              <div className="section-tag" style={{ marginBottom: 8 }}>{breakdownSectionLabel}</div>
              <div style={{
                background: 'rgba(10,22,40,0.7)',
                border: '1px solid rgba(58,184,212,0.25)',
                borderLeft: '3px solid var(--accent2)',
                borderRadius: 6, padding: '14px 16px', marginBottom: 10, overflowX: 'auto',
              }}>
                <div style={{ fontSize: 11, color: 'var(--accent2)', marginBottom: 8, fontWeight: 700 }}>
                  {activeItem.label}
                </div>
                <BlockMath math={activeItem.latex} />
              </div>
              {/* General equation reminder */}
              <div style={{ borderTop: '1px solid rgba(58,184,212,0.1)', paddingTop: 10, marginTop: 4 }}>
                <div style={{ fontSize: 10, color: 'var(--muted)', marginBottom: 6, fontFamily: 'IBM Plex Mono' }}>
                  General Equation
                </div>
                <div style={{
                  background: 'rgba(10,22,40,0.5)',
                  border: '1px solid rgba(58,184,212,0.12)',
                  borderRadius: 5, padding: '10px 14px', overflowX: 'auto',
                  fontSize: '0.85em',
                }}>
                  <BlockMath math={generalLatex} />
                </div>
              </div>
            </div>
          ) : (
            /* Default: show full General Equation */
            <div>
              <div className="section-tag" style={{ marginBottom: 8 }}>General Equation</div>
              <div style={{
                background: 'rgba(10,22,40,0.7)',
                border: '1px solid rgba(58,184,212,0.2)',
                borderLeft: '3px solid var(--accent2)',
                borderRadius: 6, padding: '14px 16px', marginBottom: 14, overflowX: 'auto',
              }}>
                <BlockMath math={generalLatex} />
              </div>
              <div style={{
                background: 'rgba(58,184,212,0.05)',
                border: '1px solid rgba(58,184,212,0.12)',
                borderRadius: 5, padding: '10px 14px',
                fontSize: 12, color: 'var(--muted)', fontStyle: 'italic', textAlign: 'center',
              }}>
                Select a formula component on the left to explore its breakdown.
              </div>
            </div>
          )}


          {/* Drive Indices breakdown — special stacked view */}
          {resType === 'drive' && !activeItem && (
            <div style={{ marginTop: 12 }}>
              <div className="section-tag" style={{ marginBottom: 8 }}>Drive Index Summary</div>
              {DDI_BREAKDOWN_ITEMS.filter(i => ['ddi','sdi','wdi','edi'].includes(i.key)).map(item => (
                <div
                  key={item.key}
                  onClick={() => setActiveBreakdown(item.key)}
                  style={{
                    background: 'rgba(10,22,40,0.6)',
                    border: '1px solid rgba(192,132,252,0.2)',
                    borderRadius: 6, padding: '10px 14px', marginBottom: 8,
                    cursor: 'pointer', transition: 'transform .15s',
                  }}
                  onMouseOver={e => e.currentTarget.style.transform = 'scale(1.01)'}
                  onMouseOut={e  => e.currentTarget.style.transform = 'scale(1)'}
                >
                  <div style={{ fontSize: 10, color: '#c084fc', marginBottom: 4, fontWeight: 700 }}>
                    {item.label}
                  </div>
                  <BlockMath math={item.latex} />
                </div>
              ))}
            </div>
          )}




          {/* Excluded terms (only relevant for oil/gas with toggles) */}
          {excludedMsgs.length > 0 && resType !== 'drive' && (
            <div style={{ marginTop: 14 }}>
              <div className="section-tag" style={{ color: 'var(--accent)', marginBottom: 6 }}>Removed Terms</div>
              {excludedMsgs.map((msg, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 11, color: 'var(--muted)', padding: '2px 0' }}>
                  <div style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--accent)', flexShrink: 0 }} />
                  {msg}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>


      {/* Actions */}
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 20 }}>

        <button
          className="btn btn-teal"
          disabled={resType === 'gas' && !unk}
          onClick={() => onProceed({ unk: unk || resType, ex, resType })}
        >
          Proceed to Input Data →
        </button>
      </div>
    </div>
  );
}



