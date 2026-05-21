import React, { useState } from 'react';
import 'katex/dist/katex.min.css';
import { BlockMath } from 'react-katex';

// ── VARIABLES ────────────────────────────────────────────────────────────────
const VARS = [
  { sym:'N',     unit:'STB',             desc:'Initial oil in place (OOIP)' },
  { sym:'Np',    unit:'STB',             desc:'Cumulative produced oil' },
  { sym:'G',     unit:'scf',             desc:'Gas initially in place (GIIP) — for gas reservoir MBE' },
  { sym:'Gp',    unit:'scf',             desc:'Cumulative produced gas' },
  { sym:'Wp',    unit:'STB',             desc:'Cumulative produced water' },
  { sym:'We',    unit:'bbl',             desc:'Water influx — volume of water that entered the reservoir from an aquifer' },
  { sym:'Winj',  unit:'STB',             desc:'Volume of injected water' },
  { sym:'Ginj',  unit:'scf',             desc:'Volume of injected gas' },
  { sym:'F',     unit:'rb',              desc:'Total underground fluid withdrawal — oil + gas + water in reservoir barrels' },
  { sym:'Rp',    unit:'scf/STB',         desc:'Cumulative producing GOR — total gas produced ÷ cumulative oil (Rp = Gp/Np)' },
  { sym:'Rs',    unit:'scf/STB',         desc:'Solution GOR at current conditions — dissolved gas per STB of oil at reservoir pressure' },
  { sym:'Rsi',   unit:'scf/STB',         desc:'Initial solution GOR — dissolved gas per STB of oil at original reservoir pressure' },
  { sym:'Bo',    unit:'rb/STB',          desc:'Oil FVF — reservoir barrels per STB of oil at current conditions' },
  { sym:'Boi',   unit:'rb/STB',          desc:'Initial oil FVF — Bo at original reservoir pressure' },
  { sym:'Bg',    unit:'rb/scf or ft³/scf', desc:'Gas FVF — reservoir volume per scf of gas. Bg = 0.02827(zT/p) in ft³/scf' },
  { sym:'Bgi',   unit:'rb/scf',          desc:'Initial gas FVF — Bg at original reservoir pressure' },
  { sym:'Bga',   unit:'ft³/scf',         desc:'Gas FVF at abandonment pressure — used in volumetric gas calculations' },
  { sym:'Bginj', unit:'rb/scf',          desc:'FVF of injected gas' },
  { sym:'Bw',    unit:'rb/STB',          desc:'Water FVF — reservoir barrels per STB of produced water' },
  { sym:'Bwi', unit:'rb/STB',          desc:'FVF of injected water' },
  { sym:'Bt',    unit:'rb/STB',          desc:'Two-phase FVF = Bo + (Rsi−Rs)·Bg — total volume of oil + all gas liberated from solution' },
  { sym:'Bti',   unit:'rb/STB',          desc:'Initial two-phase FVF = Boi (at initial conditions, no gas yet liberated)' },
  { sym:'m',     unit:'fraction',        desc:'Gas cap ratio — Vgas cap / Voil zone at initial conditions' },
  { sym:'V',     unit:'acre-ft or ft³',  desc:'Bulk reservoir volume (oil volumetric: acre-ft; gas: ft³ for original gas volume)' },
  { sym:'A',     unit:'acres',           desc:'Reservoir drainage area — used in volumetric GIIP calculation' },
  { sym:'h',     unit:'ft',              desc:'Average net pay thickness of the reservoir' },
  { sym:'φ',    unit:'fraction',         desc:'Porosity — fraction of rock volume that is pore space' },
  { sym:'Swi',    unit:'fraction',       desc:'Initial (connate) water saturation — irreducible water fraction in pore space' },
  { sym:'Swc',    unit:'fraction',       desc:'Connate water saturation (same as Swi; used in free gas saturation formulas)' },
  { sym:'Sg',    unit:'fraction',        desc:'Free gas saturation — fraction of pore space occupied by liberated free gas.' },
  { sym:'So',    unit:'fraction',        desc:'Oil saturation = 1 − Sw' },
  { sym:'Cw',    unit:'psi⁻¹',           desc:'Water compressibility — change in water volume per unit pressure change' },
  { sym:'Cf',    unit:'psi⁻¹',           desc:'Formation (pore) compressibility — change in pore volume per unit pressure' },
  { sym:'Co',    unit:'psi⁻¹',           desc:'Oil compressibility = (Bo−Boi)/(Boi·Δp)' },
  { sym:'Ce',    unit:'psi⁻¹',           desc:'Effective compressibility = (co·So + cw·Sw + cf)/(1−Sw)' },
  { sym:'ΔP',    unit:'psi',             desc:'Pressure drop — initial reservoir pressure minus current pressure (Pi − P)' },
  { sym:'z',     unit:'dimensionless',   desc:'Gas deviation (compressibility) factor at current pressure p' },
  { sym:'zi',    unit:'dimensionless',   desc:'Gas deviation factor at initial pressure pi' },
  { sym:'p',     unit:'psia',            desc:'Current reservoir pressure' },
  { sym:'pi',    unit:'psia',           desc:'Initial reservoir pressure' },
  { sym:'p/z',   unit:'psia',            desc:'Pressure/z-factor ratio - used in gas reservoir p/z straight-line method.' },
  { sym:'T',     unit:'°R',              desc:'Reservoir temperature in Rankine (°R = °F + 459.67)' },
  { sym:'psc',   unit:'psia',            desc:'Standard condition pressure = 14.696 psia' },
  { sym:'Tsc',   unit:'°R',              desc:'Standard condition temperature = 520°R (60°F)' },
  { sym:'HCPV',  unit:'ft³ or bbl',      desc:'Hydrocarbon pore volume' },
  { sym:'Eo',     unit:'rb/STB',         desc:'Oil expansion term = (Boi−Bo)+(Rsi−Rs)Bg — oil + liberated gas expansion per STB.' },
  { sym:'Eg',     unit:'rb/STB (oil) or rb/scf (gas)',desc:'Gas cap expansion (oil: Boi[Bg/Bgi-1] or gas expansion (gas: Bg-Bgi)' },
  { sym:'Ef,w',  unit:'rb/STB',          desc:'Rock & connate water expansion = Boi(1+m)·[(SwiCw+Cf)/(1−Swi)]·Δp' },
  // { sym:'HCPV',  unit:'ft³ or bbl',      desc:'Hydrocarbon pore volume = A·h·φ·(1−Swi)·43560' },
  // { sym:'Eo',    unit:'rb/STB',          desc:'Oil expansion = (Boi−Bo)+(Rsi−Rs)Bg — positive below Pb. Correct MBE sign.' },
  // { sym:'Eg',    unit:'rb/STB or rb/scf',desc:'Oil: gas cap expansion = Boi·(Bg/Bgi−1). Gas: Bg−Bgi.' },
  // { sym:'Ef,w',  unit:'rb/STB',          desc:'Rock & connate water expansion = Boi(1+m)·[(SwiCw+Cf)/(1−Swi)]·Δp' },
  { sym:'DDI',   unit:'fraction',        desc:'Depletion drive index - solution-gas drive contribution to recovery' },
  { sym:'SDI',   unit:'fraction',        desc:'Segregation (gas cap) drive index - gas cap expansion contribution' },
  { sym:'WDI',   unit:'fraction',        desc:'Water drive index - water influx contribution to recovery' },
  { sym:'EDI',   unit:'fraction',        desc:'Expansion drive index - rock/water compressibility contribution' },
  { sym:'RF',   unit:'fraction',        desc:'Recovery Factor = Np/N - fraction of OOIP recovered. Ranges 0-1 (or 0-100%)' },
  { sym:'Sg',  unit:'fraction',          desc:'Free gas saturation in the reservoir pore space. Free gas = liberated gas below Pb' },
  { sym:'Swc',  unit:'fraction',             desc:'Connate (irreducible) water saturation - same as Swi. Used i Sg formulas' },
  { sym:'So',   unit:'fraction',             desc:'Oil Saturation = 1 - Sw' },
  { sym:'Co', unit:'psi⁻¹',             desc:'Oil compressibility = (Bo - Boi) / (Boi · Δp)' },
  { sym:'Ce', unit:'psi⁻¹',             desc:'Effective compressibility = (co·So + cw·Sw + cf)/(1−Sw). Used in simplified undersaturated RF.' },
  { sym:'F/Eg', unit:'scf',             desc:'Gas MBE linear plot Y-axis. F/Eg = G - We/Eg (slope = -1,y-interept = G). Divie ttal withdrawal F by gas expansion Eg.' },
  { sym:'We/Eg', unit:'scf',             desc:'Gas MBE linear plot X-axis (Havlena-Odeh for gas with aquifer). Dividing water influx We by gas expansion Eg. Line: F/Eg = G - We/Eg, slipe = -1' },
  { sym:'Bga', unit:'ft³/scf or rb/scf',             desc:'Gas FVF at abandonment pressure - used in Gp = HCPV-[1/Bgi - 1/Bga]' },
  { sym:'Pa', unit:'psia',             desc:'Abandonment pressure - minimum economical reservoir pressure' },
  { sym:'Pb', unit:'psia',             desc:'Bubble point pressure - pressure where first gas bubble forms from oil' },
];
// ── FORMULA CARD ─────────────────────────────────────────────────────────────
function FC({ label, tex, note, color = 'var(--accent2)' }) {
 return (
   <div className="fm-card" style={{ borderLeftColor: color }}>
     <div className="fm-label" style={{ color }}>{label}</div>
     <div className="fm-math">
       <BlockMath math={tex} />
     </div>
     {note && <div className="fm-note">{note}</div>}
   </div>
 );
}
 
function FS({ title, children }) {
 return (
   <div className="fm-section">
     <div className="fm-section-title">{title}</div>
     {children}
   </div>
 );
}
 
// ── FORMULAS PAGE ─────────────────────────────────────────────────────────────
function FormulasPage({ onBack }) {
 const [tab, setTab] = useState('oil');
 const tabs = [
   { k: 'oil',     label: 'Oil Reservoir' },
   { k: 'gas',     label: 'Gas Reservoir' },
   { k: 'linear',  label: 'Linear Functions' },
   { k: 'terms',   label: 'Component Terms' },
   { k: 'consider',label: 'Considerations' },
 ];
 
 return (
   <div className="page-content-sm">
     <div className="page-tag">02.2 — Formula Reference</div>
     <h2 className="page-title">Formula <span className="a2">Reference</span></h2>
     <div className="tab-row">{tabs.map(t => <button key={t.k} className={`tab-btn ${tab===t.k?'active':''}`} onClick={() => setTab(t.k)}>{t.label}</button>)}</div>
 
     {tab === 'oil' && (
       <div>
         <FS title="Volumetric OOIP">
          <FC label="Volumetric OOIP" tex="N = \frac{7758\,V\,\phi\,(1-S_{wi})}{B_{oi}}" />
         </FS>
         <FS title="Full MBE — Oil Reservoir">
           <FC label="General MBE — with injection (solving for N)" tex={String.raw`N = \frac{N_p[B_o+(R_p-R_s)B_g]-(W_e-W_pB_w)-(G_{inj}B_{ginj})-(W_{inj}B_{winj})}{(B_{oi}-B_o)+(R_{si}-R_s)B_g+mB_{oi}\left[\dfrac{B_g}{B_{gi}}-1\right]+B_{oi}(1+m)\left[\dfrac{S_{wi}c_w+c_f}{1-S_{wi}}\right]\Delta p}`} note="Eo = (Boi−Bo)+(Rsi−Rs)Bg uses Boi−Bo (positive expansion when oil shrinks). Verified: Big Butte → N=31.14 MMSTB ✓" />
           <FC label="Two-Phase FVF form (using Bt, Bti)" color="var(--accent)" tex={String.raw`N = \frac{N_p[B_t+(R_p-R_{si})B_g]-(W_e-W_pB_w)}{(B_t-B_{ti})+mB_{ti}\left[\dfrac{B_g}{B_{gi}}-1\right]+B_{ti}(1+m)\left[\dfrac{S_{wi}c_w+c_f}{1-S_{wi}}\right]\Delta p}`} note="Bt = Bo+(Rsi−Rs)Bg. Bti = Boi." />
         </FS>
         <FS title="Undersaturated Oil Cases (Pr > Pb — no free gas)">
           <FC label="No water, no Ef,w (simplest)" color="var(--green)" tex={String.raw`N = \frac{N_p B_o}{B_o-B_{oi}}`} />
           <FC label="With bottom water, no Ef,w" color="var(--green)" tex={String.raw`N = \frac{N_p B_o-(W_e-W_p B_w)}{B_o-B_{oi}}`} />
           <FC label="No water, with compressibility" color="var(--green)" tex={String.raw`N = \frac{N_p B_o}{(B_o-B_{oi})+B_{oi}\left[\dfrac{S_{wi}c_w+c_f}{1-S_{wi}}\right]\Delta p} = \frac{N_p B_o}{B_{oi}\,c_e\,\Delta p}`} />
           <FC label="With water + compressibility" color="var(--green)" tex={String.raw`N = \frac{N_p B_o-(W_e-W_p B_w)}{(B_o-B_{oi})+B_{oi}\left[\dfrac{S_{wi}c_w+c_f}{1-S_{wi}}\right]\Delta p}`} />
         </FS>
         <FS title="Saturated Oil Cases (Pr < Pb — free gas present)">
           <FC label="Solution-gas drive only (no gas cap, no water, no Ef,w)" color="var(--accent)" tex={String.raw`N = \frac{N_p[B_o+(R_p-R_s)B_g]}{(B_{oi}-B_o)+(R_{si}-R_s)B_g}`} />
           <FC label="With gas cap, no water (no Ef,w)" color="var(--accent)" tex={String.raw`N = \frac{N_p[B_o+(R_p-R_s)B_g]}{(B_{oi}-B_o)+(R_{si}-R_s)B_g+mB_{oi}\left[\dfrac{B_g}{B_{gi}}-1\right]}`} />
           <FC label="With water, no gas cap (no Ef,w)" color="var(--accent)" tex={String.raw`N = \frac{N_p[B_o+(R_p-R_s)B_g]-(W_e-W_p B_w)}{(B_{oi}-B_o)+(R_{si}-R_s)B_g}`} />
           <FC label="Combination Drive — gas cap + water (no Ef,w)" color="var(--accent)" tex={String.raw`N = \frac{N_p[B_o+(R_p-R_s)B_g]-(W_e-W_p B_w)}{(B_{oi}-B_o)+(R_{si}-R_s)B_g+mB_{oi}\left[\dfrac{B_g}{B_{gi}}-1\right]}`} />
         </FS>
         <FS title="Recovery Factor (RF)">
           <FC label="Definition" tex={String.raw`RF = \frac{N_p}{N}`} />
           <FC label="Saturated RF (m=0, no water, no Ef,w)" color="var(--accent)" tex={String.raw`RF = \frac{(B_o-B_{oi})+(R_{si}-R_s)B_g}{B_o+(R_p-R_s)B_g}`} note="Uses Bo−Boi here (numerator can be negative if Boi>Bo, but liberated gas term dominates → RF positive). Rp = Gp/Np." />
           <FC label="Undersaturated RF (simplified with Ce)" color="var(--green)" tex={String.raw`RF = \frac{B_{oi}\,c_e\,\Delta p}{B_o} \quad\text{where } c_e=\frac{c_o S_o+c_w S_w+c_f}{1-S_w},\; c_o=\frac{B_o-B_{oi}}{B_{oi}\,\Delta p}`} note="For undersaturated: Bo > Boi (oil expands), so co > 0. Verified: RF = 1.52% example ✓" />
         </FS>
         <FS title="Free Gas Saturation (Sg)">
           <FC label="Method 1 — With Rp (all parameters known)" tex={String.raw`S_g = \frac{[N R_{si}-N_p R_p-(N-N_p)R_s]\,B_g\,(1-S_{wc})}{N\,B_{oi}}`} note="Liberated gas (rb) = [N·Rsi − Np·Rp − (N−Np)·Rs]·Bg = [N(Rsi−Rs)−Np(Rp−Rs)]·Bg" />
           <FC label="Method 2 — Without Rp (simpler, use when Rp not given)" color="var(--green)" tex={String.raw`S_g = 1 - \left(1-\frac{N_p}{N}\right)\frac{B_o}{B_{oi}}(1-S_{wc})`} note="Liberated gas (rb) = N·Boi − (N−Np)·Bo. Use when Rp not available." />
         </FS>
         <FS title="Produced Gas — Two Equivalent Forms">
           <FC label="Form 1 — using Rp (cumulative GOR)" tex={String.raw`\text{Produced Gas (rb)} = N_p\,(R_p-R_s)\,B_g`} />
           <FC label="Form 2 — using Gp directly" color="var(--accent)" tex={String.raw`\text{Produced Gas (rb)} = G_p\,B_g`} note="Both are equivalent. F = NpBo + Gp·Bg + WpBw  OR  F = Np[Bo+(Rp−Rs)Bg] + WpBw — both correct." />
         </FS>
       </div>
     )}
 
     {tab === 'gas' && (
       <div>
         <FS title="Gas Volumetric GIIP">
           <FC label="Gas Initially In Place — Volumetric" tex={String.raw`G = \frac{HCPV}{B_g} = \frac{43560\,A\,h\,\phi\,(1-S_{wi})}{B_g}`} note="A in acres, h in ft, 43560 converts acre-ft to ft³. Bg in ft³/scf for this formula." />
           <FC label="Gas Formation Volume Factor" color="var(--green)" tex={String.raw`B_g = \frac{p_{sc}}{T_{sc}}\!\left(\frac{zT}{p}\right) = 0.02827\!\left(\frac{zT}{p}\right)\;(\text{ft}^3/\text{scf})`} note="p in psia, T in °R. Convert to rb/scf: Bg(rb/scf) = Bg(ft³/scf) ÷ 5.615. Gas expansion factor: Eg = 1/Bg = 35.37(p/zT)." />
           <FC label="Gas Produced (volumetric depletion)" tex={String.raw`G_p = 43560\,A\,h\,\phi(1-S_{wi})\!\left[\frac{1}{B_{gi}}-\frac{1}{B_{ga}}\right]`} note="Bgi = initial gas FVF. Bga = abandonment gas FVF." />
         </FS>
         <FS title="Gas MBE — Solving for G">
           <FC label="No water (volumetric depletion)" color="var(--green)" tex={String.raw`G = \frac{G_p B_g}{B_g-B_{gi}}`} />
           <FC label="With bottom water, no compressibility" color="var(--green)" tex={String.raw`G = \frac{G_p B_g-(W_e-W_p B_w)}{B_g-B_{gi}}`} />
           <FC label="Over-pressured — include Ef,w" color="var(--green)" tex={String.raw`G = \frac{G_p B_g-(W_e-W_p B_w)}{B_g-B_{gi}+B_{gi}\left[\dfrac{S_{wi}c_w+c_f}{1-S_{wi}}\right]\Delta p}`} />
         </FS>
         <FS title="p/z Method (Volumetric Gas)">
           <FC label="p/z straight-line" color="var(--accent)" tex={String.raw`\frac{p}{z} = \frac{p_i}{z_i} - \left(\frac{p_i}{z_i}\right)\frac{G_p}{G} = \frac{p_i}{z_i} - m'\,G_p`} note="Plot p/z (y) vs Gp (x). Y-intercept (Gp=0) = pi/zi. X-intercept (p/z=0) = G (GIIP). Slope m' = (pi/zi)/G is NEGATIVE." />
         </FS>
         <FS title="Gas Havlena-Odeh — F/Eg vs We/Eg">
           <FC label="Derivation: G·Eg = F − We → divide by Eg" color="var(--green)" tex={String.raw`\frac{F}{E_g} = G - \frac{W_e}{E_g} \quad\Longrightarrow\quad y = -x + G`} note="y = F/Eg, x = We/Eg. Slope = −1. Y-intercept (x=0, We=0) = G (GIIP in scf). Example: G = 4×10¹¹ scf from y-intercept." />
           <FC label="Without water: F/Eg = G (horizontal)" tex={String.raw`F = G\cdot E_g \quad\Rightarrow\quad \frac{F}{E_g} = G\;\text{(constant — horizontal line)}`} />
         </FS>
       </div>
     )}
 
     {tab === 'linear' && (
       <div>
         <FS title="Oil — Havlena-Odeh Linear Forms">
           <FC label="General: F = N(Eo+mEg+Ef,w) + We" color="var(--green)" tex={String.raw`F = N(E_o+mE_g+E_{f,w})+W_e \quad\Rightarrow\quad y = Nx + W_e`} note="Plot F (y) vs (Eo+mEg+Ef,w) (x). Slope = N. Y-intercept = We. Line through origin → We = 0." />
           <FC label="Undersaturated, no water, no Ef,w: F = NEo" tex={String.raw`F = N E_o \quad F=N_p B_o,\; E_o=B_o-B_{oi}`} />
           <FC label="Undersaturated + water: F = N(Eo) + We" tex={String.raw`F = N(E_o)+W_e \quad F=N_p B_o+W_p B_w`} />
           <FC label="Undersaturated + Ef,w: F = N(Eo+Ef,w)" tex={String.raw`F = N(E_o+E_{f,w})`} />
           <FC label="Saturated, solution-gas only: F = N(Eo)" color="var(--accent)" tex={String.raw`F = N(E_o) \quad F=N_p[B_o+(R_p-R_s)B_g],\; E_o=(B_{oi}-B_o)+(R_{si}-R_s)B_g`} />
           <FC label="Saturated + gas cap: F = N(Eo+mEg)" color="var(--accent)" tex={String.raw`F = N(E_o+m E_g)`} />
           <FC label="Saturated + water, no gas cap: F = N(Eo) + We" color="var(--accent)" tex={String.raw`F = N(E_o)+W_e`} />
           <FC label="Combination Drive: F = N(Eo+mEg) + We" color="var(--accent)" tex={String.raw`F = N(E_o+m E_g)+W_e`} />
         </FS>
         <FS title="Gas — Havlena-Odeh Linear Forms">
           <FC label="Volumetric (no water): F = G·Eg" color="var(--green)" tex={String.raw`F = G\cdot E_g \quad F=G_p B_g,\; E_g=B_g-B_{gi}`} />
           <FC label="With water: F/Eg = G − We/Eg (slope=−1)" color="var(--green)" tex={String.raw`\frac{F}{E_g} = G - \frac{W_e}{E_g} \quad F=G\cdot E_g+W_e`} />
           <FC label="Over-pressured + water: F = G(Eg+Ef,w) + We" color="var(--green)" tex={String.raw`F = G(E_g+E_{f,w})+W_e \quad E_{f,w}=B_{gi}\left[\dfrac{S_{wi}c_w+c_f}{1-S_{wi}}\right]\Delta p`} />
         </FS>
       </div>
     )}
 
     {tab === 'terms' && (
       <div>
         <FS title="Two-Phase FVF (Bt, Bti)">
           <FC label="Bt = Bo + (Rsi−Rs)·Bg" tex={String.raw`B_t = B_o + (R_{si}-R_s)\,B_g \quad B_{ti}=B_{oi}`} note="At initial conditions: Rsi−Rsi=0 → Bti=Boi." />
         </FS>
         <FS title="Withdrawal F">
           <FC label="Oil withdrawal — two equivalent forms" color="var(--green)" tex={String.raw`F = N_p[B_o+(R_p-R_s)B_g]+W_p B_w \;=\; N_p B_o+G_p B_g+W_p B_w`} />
           <FC label="Gas withdrawal" color="var(--green)" tex={String.raw`F = G_p B_g+W_p B_w`} />
           <FC label="Rp = Gp/Np (when not given)" tex={String.raw`R_p = \frac{G_p\;(\text{scf})}{N_p\;(\text{STB})} \quad\text{(MMscf} \div \text{MMSTB} = \text{scf/STB, prefixes cancel)}`} />
         </FS>
         <FS title="Expansion Terms">
           <FC label="Eo — Oil + liberated gas expansion (CORRECT sign for MBE)" color="var(--accent)" tex={String.raw`E_o = (B_{oi}-B_o)+(R_{si}-R_s)B_g`} note="Uses (Boi−Bo), positive when oil shrinks below Pb. This is the correct MBE convention (verified: Big Butte N=31.14 MMSTB ✓)." />
           <FC label="Eo — Two-phase FVF form" color="var(--accent)" tex={String.raw`E_o = B_t - B_{ti}`} />
           <FC label="Eg — Gas cap expansion (oil reservoir)" color="var(--accent)" tex={String.raw`E_g = B_{oi}\!\left[\frac{B_g}{B_{gi}}-1\right]`} />
           <FC label="Eg — Gas expansion (gas reservoir)" color="var(--accent)" tex={String.raw`E_g = B_g - B_{gi}`} />
           <FC label="Ef,w — Rock & connate water (oil)" tex={String.raw`E_{f,w} = B_{oi}(1+m)\!\left[\frac{S_{wi}c_w+c_f}{1-S_{wi}}\right]\!\Delta p`} />
           <FC label="Ef,w — Rock & connate water (gas)" tex={String.raw`E_{f,w} = B_{gi}\!\left[\frac{S_{wi}c_w+c_f}{1-S_{wi}}\right]\!\Delta p`} />
           <FC label="co — Oil compressibility" tex={String.raw`c_o = \frac{B_o-B_{oi}}{B_{oi}\,\Delta p}`} note="Positive for undersaturated (oil expands as pressure drops toward Pb → Bo>Boi)." />
           <FC label="Ce — Effective compressibility" tex={String.raw`c_e = \frac{c_o S_o+c_w S_w+c_f}{1-S_w}\quad S_o=1-S_w`} />
         </FS>
         <FS title="Drive Indices (DDI, SDI, WDI, EDI)">
           <FC label="Voidage denominator A" color="var(--green)" tex={String.raw`A = N_p\!\left[B_t+(R_p-R_{si})B_g\right]`} />
           <FC label="DDI — Depletion drive" tex={String.raw`DDI = \frac{N(B_t-B_{ti})}{A}`} />
           <FC label="SDI — Gas cap drive" tex={String.raw`SDI = \frac{N\,m\,B_{ti}(B_g/B_{gi}-1)}{A}`} />
           <FC label="WDI — Water drive" tex={String.raw`WDI = \frac{W_e-W_p B_w}{A}`} />
           <FC label="Constraint" color="var(--green)" tex={String.raw`DDI+SDI+WDI+EDI = 1`} />
         </FS>
       </div>
     )}
 
     {tab === 'consider' && (
       <div>
         {[
           { title: 'Undersaturated vs Saturated', items: [
             'Pr > Pb (Undersaturated): No free gas. (Rp−Rs)Bg = 0. Rs = Rsi. Use simplified RF = Boi·Ce·Δp/Bo.',
             'Pr ≈ Pb (At Bubble Point): Rp = Rsi. Gas just beginning to evolve — critical transition.',
             'Pr < Pb (Saturated): Free gas present. Use full MBE with (Rp−Rs)Bg terms. At saturated period: can produce oil AND gas simultaneously.',
           ]},
           { title: 'Eo Sign Convention (IMPORTANT)', items: [
             'CORRECT for MBE solver: Eo = (Boi−Bo) + (Rsi−Rs)Bg — positive when Boi>Bo (oil shrinks below Pb).',
             'RF formula uses (Bo−Boi) in numerator — this can be negative but gas term (Rsi−Rs)Bg dominates, so RF stays positive.',
             'Undersaturated co = (Bo−Boi)/(Boi·Δp) — here Bo>Boi (oil expands above Pb), so co > 0. ✓',
           ]},
           { title: 'When to Neglect Ef,w', items: [
             'Neglect when gas cap or water drive is dominant — Ef,w is negligible compared to Eg or We.',
             'Include for undersaturated (no other drive), over-pressured gas reservoirs, tight formations, high Swi.',
             'Note from lectures: "Negligible if asking for general oil in place."',
           ]},
           { title: 'Oil Reservoir Case Quick Reference', items: [
             'Undersaturated, no We, no Ef,w: F = NEo (simplest)',
             'Undersaturated + We: F = N(Eo) + We',
             'Undersaturated + Ef,w: F = N(Eo+Ef,w) → RF = Boi·Ce·Δp/Bo',
             'Saturated, solution-gas only: F = N(Eo), Eo includes gas terms',
             'Saturated + gas cap: F = N(Eo+mEg)',
             'Saturated + water: F = N(Eo) + We',
             'Combination Drive: F = N(Eo+mEg) + We',
           ]},
           { title: 'Gas Reservoir Case Quick Reference', items: [
             'Volumetric (no water): F = G·Eg — use p/z plot. X-intercept = G. Slope is NEGATIVE.',
             'Bottom water: F/Eg = G − We/Eg → slope=−1, y-int=G (Gas Havlena-Odeh)',
             'Over-pressured: F = G(Eg+Ef,w) + We — include Bgi·[(SwiCw+Cf)/(1−Swi)]·Δp',
             'Gas HO plot: F/Eg = −(We/Eg) + G. Y-axis=F/Eg, X-axis=We/Eg, slope=−1, y-int=G (GIIP).',
           ]},
           { title: 'Recovery Factor (RF) — Formula Selection', items: [
             'Undersaturated (Pr > Pb): RF = Boi·Ce·Δp/Bo. Compute co → So → Ce → RF.',
             'Saturated (Pr < Pb), m=0, no water: RF = [(Bo−Boi)+(Rsi−Rs)Bg]/[Bo+(Rp−Rs)Bg].',
             'RF at abandonment Pa: Substitute all PVT values at Pa into formula. Rp = Gp(total)/Np(total).',
             'Total RF = RF(initial→Pb) + RF(Pb→Pa). Sum both stages.',
             'RF expressed as function of Rp when Rp is unknown at abandonment.',
           ]},
           { title: 'Free Gas Saturation (Sg) — Method Selection', items: [
             'Method 1 (with Rp): Sg = [N(Rsi−Rs)−Np(Rp−Rs)]·Bg·(1−Swc)/(N·Boi). Use when all parameters known.',
             'Method 2 (no Rp): Sg = 1−(1−Np/N)·(Bo/Boi)·(1−Swc). Simpler — use when Rp not given.',
             'Free gas = liberated gas (gas that came out of solution below bubble point).',
             'Check: 0 ≤ Sg ≤ (1−Swi). Sg increases as pressure drops below Pb.',
           ]},
           { title: 'Produced Gas — Two Forms', items: [
             'Form 1 (use Rp): Produced gas (rb) = Np·(Rp−Rs)·Bg — when cumulative GOR Rp is given.',
             'Form 2 (use Gp): Produced gas (rb) = Gp·Bg — when cumulative gas Gp is directly given.',
             'F total: F = NpBo + GpBg + WpBw  OR  F = Np[Bo+(Rp−Rs)Bg] + WpBw — both correct.',
             'Gp = total gas produced from reservoir. Rp = Gp/Np (scf/STB).',
           ]},
           { title: 'Havlena-Odeh Graphing', items: [
             'Oil: Plot F (y) vs (Eo+mEg+Ef,w) (x). Slope=N, y-int=We. Line thru origin → We=0.',
             'Gas (no water): Plot p/z (y) vs Gp (x). Y-int=pi/zi, x-int=G. Slope is negative.',
             'Gas (with water): Plot F/Eg (y) vs We/Eg (x). Slope=−1, y-int=G. Equation: y=−x+G.',
             'Slope formula for any line: m=(y2−y1)/(x2−x1).',
           ]},
           { title: 'Units — Critical Reminders', items: [
             'Bg MUST be in rb/scf. Bg(ft³/scf) ÷ 5.615 = Bg(rb/scf). MOST COMMON ERROR: wrong Bg units → completely wrong N.',
             'rb = reservoir barrel | STB = stock-tank barrel | scf = standard cubic feet',
             '°R = °F + 459.67 | 1 bbl = 5.615 ft³ | 1 acre-ft = 7758 bbl',
             'Standard: psc=14.696 psia, Tsc=60°F=520°R',
             'Net water (rb) = We(bbl) − Wp(STB)·Bw(rb/STB) — units check out.',
           ]},
         ].map(block => (
           <div key={block.title} className="consider-block">
             <h4>{block.title}</h4>
             <ul>{block.items.map((item, i) => <li key={i}>{item}</li>)}</ul>
           </div>
         ))}
       </div>
     )}
 
     <button className="btn btn-ghost" onClick={onBack} style={{ marginTop: 24 }}>← Back to Concepts</button>
   </div>
 );
}





// ── VARIABLES PAGE ────────────────────────────────────────────────────────────
function VariablesPage({ onBack }) {
  return (
    <div className="page-content-sm">
      <div className="page-tag">02.3 — Variable Reference</div>
      <h2 className="page-title">Variable <span className="a2">Definitions</span></h2>
      <p className="page-sub">All symbols, units, and descriptions used in reservoir engineering MBE calculations.</p>
      
      <div className="card-dk" style={{ padding: 0, overflow: 'hidden', borderRadius: '8px' }}>
        <table className="var-table">
          <thead>
            <tr>
              <th style={{ width: 80 }}>Symbol</th>
              <th style={{ width: 180 }}>Units</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            {VARS.map(v => (
              <tr key={v.sym}>
                <td><span className="vsym">{v.sym}</span></td>
                <td><span className="vunit">{v.unit}</span></td>
                <td className="vdesc">{v.desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <button className="btn btn-ghost" onClick={onBack} style={{ marginTop: 20 }}>← Back</button>
    </div>
  );
}

// ── CONVERSIONS PAGE ──────────────────────────────────────────────────────────
const CONV_DATA = [
  {
    cat: 'Temperature',
    id: '1.1',
    list: [
      { f: '°F', t: '°C', fn: v => (v - 32) * 5/9, formula: '(°F - 32) × 5/9' },
      { f: '°C', t: '°F', fn: v => (v * 9/5) + 32, formula: '(°C × 9/5) + 32' },
      { f: '°F', t: '°R (Rankine)', fn: v => v + 459.67, formula: '°F + 459.67' },
      { f: '°C', t: 'K (Kelvin)', fn: v => v + 273.15, formula: '°C + 273.15' },
      { f: '°R', t: 'K', fn: v => v * 5/9, formula: '°R × 5/9' },
      { f: 'K', t: '°R', fn: v => v * 9/5, formula: 'K × 9/5' }
    ]
  },
  {
    cat: 'Length',
    id: '1.2',
    list: [
      { f: 'ft', t: 'm', fn: v => v * 0.3048, formula: '× 0.3048' },
      { f: 'ft', t: 'acres', fn: v => v / 43560, formula: '/ 43560' },
      { f: 'm', t: 'ft', fn: v => v * 3.28084, formula: '× 3.28084' },
      { f: 'in', t: 'cm', fn: v => v * 2.54, formula: '× 2.54' },
      { f: 'cm', t: 'in', fn: v => v * 0.3937, formula: '× 0.3937' },
      { f: 'miles', t: 'km', fn: v => v * 1.60934, formula: '× 1.60934' },
      { f: 'km', t: 'miles', fn: v => v * 0.62137, formula: '× 0.62137' }
    ]
  },
  {
    cat: 'Volume — STB (Stock Tank Barrel)',
    id: '1.3',
    note: '1 STB = 1 bbl at standard conditions (60°F, 14.696 psia). Used for N, Np, We, Winj, Bw.',
    list: [
      { f: 'STB', t: 'US gallons', fn: v => v * 42, formula: '× 42' },
      { f: 'STB', t: 'm³', fn: v => v * 0.158987, formula: '× 0.158987' },
      { f: 'STB', t: 'ft³', fn: v => v * 5.61458, formula: '× 5.61458' },
      { f: 'MSTB', t: 'STB', fn: v => v * 1000, formula: '× 1,000' },
      { f: 'MMSTB', t: 'STB', fn: v => v * 1000000, formula: '× 1,000,000' }
    ]
  },
  {
    cat: 'Volume — SCF (Standard Cubic Feet)',
    id: '1.4',
    note: 'Standard conditions = 60°F and 14.696 psia. Used for Gp, Ginj, Rs, Rsi, Rp, Bg.',
    list: [
      { f: 'scf', t: 'm³', fn: v => v * 0.028317, formula: '× 0.028317' },
      { f: 'Mscf', t: 'scf', fn: v => v * 1000, formula: '× 1,000' },
      { f: 'MMscf', t: 'scf', fn: v => v * 1000000, formula: '× 1,000,000' },
      { f: 'Bcf', t: 'MMscf', fn: v => v * 1000, formula: '× 1,000' }
    ]
  },
  {
    cat: 'Volume — BBL (Reservoir Barrel)',
    id: '1.5',
    note: 'Used for Bo, Boi, Bg (bbl/scf), Bw, Bwi, and m (bbl/bbl).',
    list: [
      { f: 'bbl', t: 'm³', fn: v => v * 0.158987, formula: '× 0.158987' },
      { f: 'bbl', t: 'ft³', fn: v => v * 5.61458, formula: '× 5.61458' },
      { f: 'Mbbl', t: 'bbl', fn: v => v * 1000, formula: '× 1,000' },
      { f: 'MMbbl', t: 'bbl', fn: v => v * 1000000, formula: '× 1,000,000' }
    ]
  },
  {
    cat: 'Compressibility — 1/psi',
    id: '1.6',
    note: 'Used for cf and cw. Typical range: cf = 3–10 × 10⁻⁶ 1/psi.',
    list: [
      { f: '1/psi', t: '1/kPa', fn: v => v * 0.14504, formula: '× 0.14504' },
      { f: '1/kPa', t: '1/psi', fn: v => v * 6.89476, formula: '× 6.89476' },
      { f: '1/psi', t: '1/bar', fn: v => v * 14.5038, formula: '× 14.5038' }
    ]
  },
  {
    cat: 'Pressure',
    id: '1.7',
    note: 'Standard atmospheric pressure = 14.696 psia.',
    list: [
      { f: 'psi', t: 'kPa', fn: v => v * 6.89476, formula: '× 6.89476' },
      { f: 'psi', t: 'MPa', fn: v => v * 0.006895, formula: '× 0.006895' },
      { f: 'psi', t: 'bar', fn: v => v * 0.068948, formula: '× 0.068948' },
      { f: 'atm', t: 'psi', fn: v => v * 14.6959, formula: '× 14.6959' },
      { f: 'psi', t: 'psia', fn: v => v + 14.7, formula: '+ 14.7' }
    ]
  }
];

function ConversionsPage({ onBack }) {
  const [input, setInput] = useState('80');
  const [selectedConv, setSelectedConv] = useState(CONV_DATA[0].list[2]); // Default to °F -> °R

  const n = parseFloat(input);
  const result = isFinite(n) ? selectedConv.fn(n) : null;
  const formattedResult = result !== null
    ? (Math.abs(result) < 0.0001 || Math.abs(result) >= 1e9 ? result.toExponential(6) : result.toFixed(2))
    : '';

  return (
    <div className="page-content" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Title & Description */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button className="btn btn-ghost" onClick={onBack}>← Back</button>
        <h2 className="page-title" style={{ fontSize: 40, fontWeight: 900, textTransform: 'uppercase', color: 'var(--accent)', letterSpacing: 2 }}>Conversions</h2>
        <div style={{ width: 60 }}></div> {/* spacer */}
      </div>
      <p style={{ maxWidth: 900, alignSelf: 'center', textAlign: 'center', fontSize: 13, color: 'var(--muted)', lineHeight: 1.6 }}>
        This section provides the standard unit conversions used in Material Balance Equation (MBE) calculations. These conversions ensure consistency among different measurement systems, particularly between field and laboratory units. Proper application of these conversion factors is essential for maintaining accuracy and reliability in reservoir analysis and engineering computations.
      </p>

      {/* Main Content: List & Calculator */}
      <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
        {/* Conversion List */}
        <div className="card-dk" style={{ flex: 1.5, padding: 0 }}>
          <div style={{ padding: '16px 20px', background: 'linear-gradient(180deg, rgba(13,38,72,1) 0%, rgba(8,23,43,1) 100%)', borderBottom: '1px solid #1a2f50' }}>
            <h4 style={{ textTransform: 'uppercase', color: '#59ccf0', fontSize: 11, letterSpacing: 1 }}>List of Conversions (Temperature, Pressure, Volume, Length, Etc.)</h4>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', color: 'var(--accent)', fontSize: 13, textTransform: 'uppercase' }}>
            <thead>
              <tr style={{ color: '#59ccf0', fontSize: 11 }}>
                <th style={{ textAlign: 'left', padding: '12px 20px', width: '25%' }}>From</th>
                <th style={{ width: '10%' }}></th>
                <th style={{ textAlign: 'left', padding: '12px 20px', width: '25%' }}>To</th>
                <th style={{ textAlign: 'left', padding: '12px 20px', width: '40%' }}>Formula / Factor</th>
              </tr>
            </thead>
            <tbody>
              {CONV_DATA.map(group => (
                <React.Fragment key={group.cat}>
                  {/* Category Header */}
                  <tr>
                    <td colSpan={4} style={{ padding: '12px 20px 8px 20px' }}>
                      <div style={{ color: '#dfb05a', fontSize: 13, fontWeight: 700 }}>{group.id} {group.cat}</div>
                    </td>
                  </tr>
                  {/* Category Rows */}
                  {group.list.map((c, i) => (
                    <tr key={i} className="clickable-row" onClick={() => setSelectedConv(c)} style={{ borderBottom: '1px solid #0a1b31', background: selectedConv === c ? '#0e2646' : 'transparent', cursor: 'pointer' }}>
                      <td style={{ padding: '12px 20px', letterSpacing: 0.5 }}>{c.f}</td>
                      <td style={{ textAlign: 'center' }}>→</td>
                      <td style={{ padding: '12px 20px', letterSpacing: 0.5 }}>{c.t}</td>
                      <td style={{ padding: '12px 20px', color: 'var(--muted)', letterSpacing: 0.5 }}>{c.formula}</td>
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
          <div style={{ height: 20 }}></div> {/* spacer */}
        </div>

        {/* Calculator Panel */}
        <div className="card-dk" style={{ flex: 1, padding: 0 }}>
          <div style={{ padding: '16px 20px', background: 'linear-gradient(180deg, rgba(13,38,72,1) 0%, rgba(8,23,43,1) 100%)', borderBottom: '1px solid #1a2f50' }}>
            <h4 style={{ textTransform: 'uppercase', color: '#59ccf0', fontSize: 11, letterSpacing: 1 }}>Choose Conversion</h4>
          </div>
          <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: 15 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ textTransform: 'uppercase', color: 'var(--muted)', fontSize: 10 }}>Conversion</div>
              <div style={{ padding: '12px', background: '#08172b', border: '1px solid #1a2f50', borderRadius: 4, color: 'var(--accent)', fontSize: 16 }}>{selectedConv.f} → {selectedConv.t}</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, position: 'relative' }}>
              <div style={{ textTransform: 'uppercase', color: 'var(--muted)', fontSize: 10 }}>Input</div>
              <div className="inp-wrap"><input type="number" step="any" value={input} onChange={e => setInput(e.target.value)} style={{ fontSize: 16 }} /></div>
              <div style={{ position: 'absolute', bottom: -12, left: '50%', transform: 'translateX(-50%)', width: 24, height: 24, background: '#0e69cb', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', zIndex: 1, border: '2px solid #0a1b31' }}>↑</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ textTransform: 'uppercase', color: 'var(--muted)', fontSize: 10 }}>Output</div>
              <div style={{ padding: '12px', background: '#08172b', border: '1px solid #1a2f50', borderRadius: 4, color: '#59ccf0', fontSize: 16 }}>{formattedResult} {selectedConv.t}</div>
            </div>
            <div style={{ fontSize: 11, color: 'var(--muted)', fontStyle: 'italic', marginLeft: 12 }}>Formula: x + 459.67</div>
          </div>
          <div style={{ textAlign: 'center', color: 'var(--muted)', padding: 10, fontSize: 12, fontStyle: 'italic', opacity: 0.5, letterSpacing: 0.5 }}>↑ Click any row in the table to auto-select it</div>
        </div>
      </div>
    </div>
  );
}
export function ConceptsPage({ onNavigate }) {
  const menuItems = [
    { 
      lbl: 'LIST OF CONVERSIONS', 
      icon: '📏', 
      sub: 'Interactive unit conversion tables for reservoir engineering calculations', 
      key: 'conversions' 
    },
    { 
      lbl: 'LIST OF FORMULAS & CONSIDERATIONS', 
      icon: '📐', 
      sub: 'All MBE formulas, expansion terms, drive indices, and notes.', 
      key: 'formulas' 
    },
    { 
      lbl: 'LIST OF VARIABLES', 
      icon: '⚙️', 
      sub: 'Symbols, units and descriptions for all MBE parameters.', 
      key: 'variables' 
    },
  ];

  const containerStyle = {
    width: '100%',
    maxWidth: '900px',
    margin: '0 auto',
    padding: '60px 20px',
    textAlign: 'left',
    color: '#FFFFFF'
  };

  const taglineStyle = {
    fontFamily: "'IBM Plex Mono', monospace",
    fontSize: '13px',
    letterSpacing: '0.25em',
    color: '#4DA9FF',
    marginBottom: '20px',
    textTransform: 'uppercase',
    fontWeight: '600'
  };

  const titleStyle = {
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    fontSize: 'clamp(36px, 6vw, 60px)',
    marginBottom: '12px',
    lineHeight: '1.1',
    letterSpacing: '-0.02em'
  };

  const subStyle = {
    fontFamily: "'IBM Plex Mono', monospace",
    fontSize: '16px',
    color: 'rgba(255,255,255,0.45)',
    marginBottom: '50px',
    maxWidth: '600px',
    lineHeight: '1.6'
  };

  const cardContainerStyle = {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  };

  return (
    <div style={containerStyle}>
      {/* Header Section */}
      <div style={taglineStyle}>02 — CONCEPTS & DEFINITIONS</div>
      <h1 style={titleStyle}>Reference Materials</h1>
      <p style={subStyle}>
        Select a technical category below to view specific Material Balance Equation references and standards.
      </p>

      {/* Navigation Cards */}
      <div style={cardContainerStyle}>
        {menuItems.map((item) => (
          <button 
            key={item.key} 
            onClick={() => onNavigate(item.key)}
            style={{ 
              background: 'linear-gradient(90deg, rgba(20,30,50,0.6) 0%, rgba(10,20,40,0.3) 100%)',
              border: '1px solid rgba(77, 169, 255, 0.15)',
              borderRadius: '12px',
              padding: '35px 40px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              textAlign: 'left',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              width: '100%',
              outline: 'none',
              position: 'relative'
            }}
            onMouseOver={e => {
              e.currentTarget.style.borderColor = 'rgba(77, 169, 255, 0.6)';
              e.currentTarget.style.backgroundColor = 'rgba(77, 169, 255, 0.05)';
              e.currentTarget.style.transform = 'translateX(8px)';
            }}
            onMouseOut={e => {
              e.currentTarget.style.borderColor = 'rgba(77, 169, 255, 0.15)';
              e.currentTarget.style.backgroundColor = 'rgba(20,30,50,0.6)';
              e.currentTarget.style.transform = 'translateX(0)';
            }}
          >
            {/* Icon */}
            <div style={{ 
              fontSize: '32px', 
              marginRight: '35px', 
              color: '#4DA9FF',
              width: '50px',
              textAlign: 'center'
            }}>
              {item.icon}
            </div>

            {/* Text Content */}
            <div style={{ flex: 1 }}>
              <div style={{ 
                fontFamily: "'Syne', sans-serif", 
                fontWeight: 700, 
                fontSize: '18px', 
                color: '#FFFFFF', 
                marginBottom: '6px',
                letterSpacing: '0.05em'
              }}>
                {item.lbl}
              </div>
              <div style={{ 
                fontSize: '14px', 
                color: 'rgba(255,255,255,0.4)', 
                lineHeight: '1.5',
                maxWidth: '500px'
              }}>
                {item.sub}
              </div>
            </div>

            {/* Visual Arrow */}
            <div style={{ color: '#4DA9FF', fontSize: '24px', marginLeft: '20px' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
            </div>
          </button>
        ))}
      </div>

      {/* Footer Navigation */}
      <div style={{ marginTop: '60px' }}>
        <button 
          onClick={() => onNavigate('home')}
          style={{ 
            background: 'transparent',
            border: 'none',
            color: 'rgba(255,255,255,0.3)',
            cursor: 'pointer',
            fontFamily: "'IBM Plex Mono', monospace",
            fontSize: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            transition: 'color 0.2s ease'
          }}
          onMouseOver={e => e.currentTarget.style.color = '#FFFFFF'}
          onMouseOut={e => e.currentTarget.style.color = 'rgba(255,255,255,0.3)'}
        >
          ← RETURN TO DASHBOARD
        </button>
      </div>
    </div>
  );
}
export function FormulasDetailPage({ onNavigate }) { return <FormulasPage onBack={() => onNavigate('concepts')} />; }
export function VariablesDetailPage({ onNavigate }) { return <VariablesPage onBack={() => onNavigate('concepts')} />; }
export function ConversionsDetailPage({ onNavigate }) { return <ConversionsPage onBack={() => onNavigate('concepts')} />; }
