import React, { useState } from 'react';
import './index.css';

import HomePage from './components/HomePage';
import AboutPage from './components/AboutPage';
import { ConceptsPage, VariablesDetailPage, ConversionsDetailPage } from './components/ConceptsPages';
import PVTAnalyzer from './components/PVTAnalyzer';
import MBESolver from './components/MBESolver';
import ProblemScanner from './components/ProblemScanner';

// Inline FormulasDetailPage to avoid extra file
const FormulasDetailPage = ({ onNavigate }) => {
  const [tab, setTab] = useState('oil');

  const tabs = [
    { k: 'oil', label: 'Oil Reservoir' },
    { k: 'gas', label: 'Gas Reservoir' },
    { k: 'linear', label: 'Linear Functions' },
    { k: 'terms', label: 'Component Terms' },
    { k: 'consider', label: 'Considerations' },
  ];

  return (
    <div style={{ flex: 1, padding: '32px 28px 60px', maxWidth: 1000, margin: '0 auto', width: '100%' }}>
      <div className="section-tag">02.2 — Formula Reference</div>
      <h2 className="section-title">Formula <span className="accent">Reference</span></h2>
      <div className="tab-row">
        {tabs.map(t => (
          <button key={t.k} className={`tab-btn ${tab === t.k ? 'active' : ''}`} onClick={() => setTab(t.k)}>{t.label}</button>
        ))}
      </div>

      {tab === 'oil' && (
        <div>
          <FmSection title="Volumetric OOIP">
            <FmCard label="Oil Volumetric Calculation" tex={`N = \\frac{7758\\,V\\,\\phi\\,(1-S_{wi})}{B_{oi}}`} note="V in acre-ft. Factor 7758 converts acre-ft to barrels." />
          </FmSection>
          <FmSection title="Full MBE — Oil Reservoir">
            <FmCard label="General MBE with injection" tex={`N = \\frac{N_p[B_o+(R_p-R_s)B_g]-(W_e-W_pB_w)-(G_{inj}B_{ginj})-(W_{inj}B_{winj})}{(B_{oi}-B_o)+(R_{si}-R_s)B_g+mB_{oi}[\\frac{B_g}{B_{gi}}-1]+B_{oi}(1+m)[\\frac{S_{wi}c_w+c_f}{1-S_{wi}}]\\Delta p}`} />
            <FmCard label="Two-phase FVF form" amber tex={`N = \\frac{N_p[B_t+(R_p-R_{si})B_g]-(W_e-W_pB_w)}{(B_t-B_{ti})+mB_{ti}[\\frac{B_g}{B_{gi}}-1]+B_{ti}(1+m)[\\frac{S_{wi}c_w+c_f}{1-S_{wi}}]\\Delta p}`} note={`where B_t = B_o+(R_{si}-R_s)B_g and B_{ti}=B_{oi}`} />
          </FmSection>
          <FmSection title="Undersaturated Oil Cases">
            <FmCard label="No water, no Ef,w (simplest)" green tex={`N = \\frac{N_pB_o}{B_o-B_{oi}}`} />
            <FmCard label="With water, no Ef,w" green tex={`N = \\frac{N_pB_o-(W_e-W_pB_w)}{B_o-B_{oi}}`} />
            <FmCard label="No water, with Ef,w" green tex={`N = \\frac{N_pB_o}{(B_o-B_{oi})+B_{oi}[\\frac{S_{wi}c_w+c_f}{1-S_{wi}}]\\Delta p}`} />
          </FmSection>
          <FmSection title="Saturated Oil Cases">
            <FmCard label="Solution-gas drive only (no gas cap, no water)" amber tex={`N = \\frac{N_p[B_o+(R_p-R_s)B_g]}{(B_{oi}-B_o)+(R_{si}-R_s)B_g}`} />
            <FmCard label="With gas cap, no water" amber tex={`N = \\frac{N_p[B_o+(R_p-R_s)B_g]}{(B_{oi}-B_o)+(R_{si}-R_s)B_g+mB_{oi}[\\frac{B_g}{B_{gi}}-1]}`} />
            <FmCard label="Combination drive (gas cap + water, neglect Ef,w)" amber tex={`N = \\frac{N_p[B_o+(R_p-R_s)B_g]-(W_e-W_pB_w)}{(B_{oi}-B_o)+(R_{si}-R_s)B_g+mB_{oi}[\\frac{B_g}{B_{gi}}-1]}`} />
          </FmSection>
          <FmSection title="Free Gas Saturation">
            <FmCard label="Method 2 (simpler)" green tex={`S_g = 1 - (1-\\frac{N_p}{N})\\frac{B_o}{B_{oi}}(1-S_{wc})`} />
          </FmSection>
        </div>
      )}

      {tab === 'gas' && (
        <div>
          <FmSection title="Volumetric GIIP">
            <FmCard label="Gas Initially In Place" tex={`G = \\frac{43560\\,A\\,h\\,\\phi\\,(1-S_{wi})}{B_g}`} note="A in acres, h in ft" />
            <FmCard label="Gas Formation Volume Factor" green tex={`B_g = 0.02827\\,\\frac{zT}{p}\\;(\\text{ft}^3/\\text{scf})`} note="p in psia, T in °R. To convert to rb/scf: divide by 5.615" />
          </FmSection>
          <FmSection title="Gas MBE — Solving for G">
            <FmCard label="Volumetric (no water)" green tex={`G = \\frac{G_pB_g}{B_g-B_{gi}}`} />
            <FmCard label="With bottom water" green tex={`G = \\frac{G_pB_g-(W_e-W_pB_w)}{B_g-B_{gi}}`} />
            <FmCard label="Over-pressured (include Ef,w)" green tex={`G = \\frac{G_pB_g-(W_e-W_pB_w)}{B_g-B_{gi}+B_{gi}[\\frac{S_{wi}c_w+c_f}{1-S_{wi}}]\\Delta p}`} />
          </FmSection>
          <FmSection title="p/z Method">
            <FmCard label="p/z straight-line plot" amber tex={`\\frac{p}{z} = \\frac{p_i}{z_i} - \\frac{p_i}{z_i}\\cdot\\frac{G_p}{G}`} note="Plot p/z vs Gp. Y-intercept = pi/zi. X-intercept = G (GIIP)." />
          </FmSection>
        </div>
      )}

      {tab === 'linear' && (
        <div>
          <FmSection title="Oil — Havlena-Odeh Forms">
            <FmCard label="General" green tex={`F = N(E_o+mE_g+E_{f,w})+W_e`} />
            <FmCard label="Undersaturated, no water, no Ef,w" tex={`F = NE_o \\quad F=N_pB_o,\\;E_o=B_o-B_{oi}`} />
            <FmCard label="Saturated, gas cap, no water" amber tex={`F = N(E_o+mE_g)`} />
            <FmCard label="Combination drive" amber tex={`F = N(E_o+mE_g)+W_e`} />
          </FmSection>
          <FmSection title="Gas — Havlena-Odeh Forms">
            <FmCard label="No water" green tex={`F = G\\cdot E_g \\quad F=G_pB_g,\\;E_g=B_g-B_{gi}`} />
            <FmCard label="With water" green tex={`F = G\\cdot E_g+W_e`} />
            <FmCard label="Over-pressured" green tex={`F = G(E_g+E_{f,w})+W_e`} />
          </FmSection>
        </div>
      )}

      {tab === 'terms' && (
        <div>
          <FmSection title="Bt — Two-Phase FVF">
            <FmCard label="Bt" tex={`B_t = B_o+(R_{si}-R_s)B_g`} note="Bti = Boi at initial conditions" />
          </FmSection>
          <FmSection title="Withdrawal Terms">
            <FmCard label="F — oil reservoir" green tex={`F = N_p[B_o+(R_p-R_s)B_g]+W_pB_w`} />
            <FmCard label="F — gas reservoir" green tex={`F = G_pB_g+W_pB_w`} />
            <FmCard label="Rp (if not given)" tex={`R_p = \\frac{G_p(\\text{scf})}{N_p(\\text{STB})}`} />
          </FmSection>
          <FmSection title="Expansion Terms">
            <FmCard label="Eo — oil contraction + liberated gas" amber tex={`E_o = (B_{oi}-B_o)+(R_{si}-R_s)B_g`} note="Positive when oil shrinks below bubble point (Boi > Bo)" />
            <FmCard label="Eg — gas cap (oil reservoir)" amber tex={`E_g = B_{oi}[\\frac{B_g}{B_{gi}}-1]`} />
            <FmCard label="Eg — gas expansion (gas reservoir)" amber tex={`E_g = B_g-B_{gi}`} />
            <FmCard label="Ef,w — rock & connate water (oil)" tex={`E_{f,w} = B_{oi}(1+m)[\\frac{S_{wi}c_w+c_f}{1-S_{wi}}]\\Delta p`} />
            <FmCard label="Ef,w — rock & connate water (gas)" tex={`E_{f,w} = B_{gi}[\\frac{S_{wi}c_w+c_f}{1-S_{wi}}]\\Delta p`} />
          </FmSection>
          <FmSection title="Drive Indices">
            <FmCard label="A — voidage denominator" green tex={`A = N_p[B_t+(R_p-R_{si})B_g]`} />
            <FmCard label="DDI — depletion drive" tex={`DDI = \\frac{N(B_t-B_{ti})}{A}`} />
            <FmCard label="SDI — gas cap drive" tex={`SDI = \\frac{N\\,m\\,B_{ti}(B_g/B_{gi}-1)}{A}`} />
            <FmCard label="WDI — water drive" tex={`WDI = \\frac{W_e-W_pB_w}{A}`} />
            <FmCard label="Constraint" green tex={`DDI+SDI+WDI+EDI = 1`} />
          </FmSection>
        </div>
      )}

      {tab === 'consider' && (
        <div>
          {[
            { title: 'Undersaturated vs Saturated', items: [
              'Pr > Pb (Undersaturated): No free gas. Use Bo-only forms. (Rp−Rs)Bg = 0.',
              'Pr = Pb (At Bubble Point): Critical transition — gas begins evolving.',
              'Pr < Pb (Saturated): Free gas present. Full MBE with (Rp−Rs)Bg terms.',
            ]},
            { title: 'When to Neglect Ef,w', items: [
              'Neglect when gas cap or water drive is dominant — Ef,w is insignificant.',
              'Include for undersaturated reservoirs, over-pressured gas, tight formations, high Swi.',
            ]},
            { title: 'Oil Case Quick Reference', items: [
              'Undersaturated, no We, no Ef,w → F = NEo (simplest)',
              'Undersaturated + We → F = N(Eo) + We',
              'Saturated, solution-gas only → F = N(Eo) — Eo includes gas terms',
              'Saturated + gas cap → F = N(Eo + mEg)',
              'Combination drive → F = N(Eo + mEg) + We',
            ]},
            { title: 'Gas Case Quick Reference', items: [
              'Volumetric (no water): F = G·Eg — use p/z plot',
              'Bottom water: F = G·Eg + We',
              'Over-pressured: F = G(Eg + Ef,w) + We',
              'p/z method: X-intercept (p/z=0) = G (GIIP)',
            ]},
            { title: 'Havlena-Odeh Interpretation', items: [
              'Oil: Plot F vs (Eo+mEg+Ef,w) — slope = N, y-intercept = We',
              'Gas: Plot F vs Eg — slope = G, y-intercept = We',
              'Line through origin → no water drive',
              'Line NOT through origin → active water drive (We ≠ 0)',
            ]},
            { title: 'Units Reminder', items: [
              'rb = reservoir barrel | STB = stock-tank barrel | scf = standard cubic feet',
              'Bg must be in rb/scf. Bg(ft³/scf) ÷ 5.615 = Bg(rb/scf)',
              '°R = °F + 459.67 | 1 bbl = 5.615 ft³ | 1 acre-ft = 7758 bbl',
              'Standard: psc = 14.696 psia, Tsc = 60°F = 520°R',
            ]},
          ].map(block => (
            <div key={block.title} className="consider-block" style={{ marginBottom: 10 }}>
              <h4>{block.title}</h4>
              <ul>{block.items.map((item, i) => <li key={i}>{item}</li>)}</ul>
            </div>
          ))}
        </div>
      )}

      <button className="btn btn-ghost" onClick={() => onNavigate('concepts')} style={{ marginTop: 20 }}>← Back</button>
    </div>
  );
};

// Mini formula card component
const FmSection = ({ title, children }) => (
  <div style={{ marginBottom: 20 }}>
    <div style={{ fontFamily: 'IBM Plex Mono', fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--accent2)', borderBottom: '1px solid rgba(58,184,212,0.15)', paddingBottom: 5, marginBottom: 12 }}>{title}</div>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>{children}</div>
  </div>
);

const FmCard = ({ label, tex, note, amber, green }) => {
  const borderColor = amber ? 'var(--accent)' : green ? 'var(--green)' : 'var(--accent2)';
  const labelColor  = amber ? 'var(--accent)' : green ? 'var(--green)' : 'var(--accent2)';
  return (
    <div style={{ background: 'rgba(10,22,40,0.7)', border: `1px solid rgba(58,184,212,0.12)`, borderLeft: `3px solid ${borderColor}`, borderRadius: 5, padding: '12px 16px', overflowX: 'auto' }}>
      <div style={{ fontFamily: 'IBM Plex Mono', fontSize: 9, letterSpacing: '0.12em', textTransform: 'uppercase', color: labelColor, marginBottom: 8 }}>{label}</div>
      <div style={{ color: 'var(--white)', fontSize: 14 }}>
        {/* Use dangerouslySetInnerHTML for KaTeX */}
        <span style={{ fontFamily: 'serif' }}>{tex}</span>
      </div>
      {note && <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 6, fontStyle: 'italic' }}>{note}</div>}
    </div>
  );
};

// ══════════════════════════════════════════
// MAIN APP
// ══════════════════════════════════════════
export default function App() {
  const [page, setPage] = useState('home');
  const [mbeScannedValues, setMbeScannedValues] = useState(null);

  const navigate = (p) => setPage(p);

  const handleScanSend = ({ values, unk }) => {
    setMbeScannedValues({ values, unk });
    setPage('mbe');
  };

  const pageMap = {
    home:        <HomePage onNavigate={navigate} />,
    about:       <AboutPage onNavigate={navigate} />,
    concepts:    <ConceptsPage onNavigate={navigate} />,
    formulas:    <FormulasDetailPage onNavigate={navigate} />,
    variables:   <VariablesDetailPage onNavigate={navigate} />,
    conversions: <ConversionsDetailPage onNavigate={navigate} />,
    launch:      <PVTAnalyzer onNavigate={navigate} />,
    mbe:         <MBESolver onNavigate={navigate} scannedValues={mbeScannedValues} />,
    scan:        <ProblemScanner onSendToMBE={handleScanSend} onBack={() => navigate('mbe')} />,
  };

  const navLinks = [
    { k: 'home',    label: 'Home' },
    { k: 'about',   label: 'About' },
    { k: 'concepts',label: 'Concepts' },
    { k: 'launch',  label: 'PVT Analyzer' },
    { k: 'mbe',     label: 'MBE Solver' },
    { k: 'scan',    label: '📋 Scanner' },
  ];

  return (
    <div className="page-wrap">
      {/* Navigation */}
      <nav className="app-nav">
        <button onClick={() => navigate('home')} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
          <div className="nav-logo">ABC<span>'s</span> ResSim<span style={{ color: 'var(--accent)', marginLeft: 4, fontSize: 14 }}>Lab</span></div>
        </button>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {navLinks.map(link => (
            <button
              key={link.k}
              className={`nav-btn ${link.k === 'mbe' ? 'amber' : ''}`}
              onClick={() => navigate(link.k)}
              style={{ opacity: page === link.k ? 1 : 0.7, fontWeight: page === link.k ? 700 : 400 }}
            >
              {link.label}
            </button>
          ))}
        </div>
      </nav>

      {/* Page content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {pageMap[page] || pageMap['home']}
      </div>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid rgba(58,184,212,0.1)', padding: '16px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(10,22,40,0.5)' }}>
        <div style={{ fontFamily: 'IBM Plex Mono', fontSize: 10, color: 'var(--muted)', letterSpacing: '0.1em' }}>
          ABC's ResSim Lab — Reservoir Engineering Simulation Platform
        </div>
        <div style={{ fontFamily: 'IBM Plex Mono', fontSize: 10, color: 'rgba(138,154,176,0.5)' }}>
          Presented to Engr. Gabriel M. Malasique
        </div>
      </footer>
    </div>
  );
}

