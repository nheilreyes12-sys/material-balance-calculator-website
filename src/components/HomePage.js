import React from 'react';

// const FEATURES = [
//   // { icon: '🔬', label: 'PVT Analyzer', desc: 'Classify reservoir conditions, compute Bt, Eo, Eg, co', color: 'var(--accent2)' },
//   // { icon: '⚙️', label: 'MBE Solver', desc: 'Full step-by-step oil & gas material balance equations', color: 'var(--accent)' },
//   // { icon: '📊', label: 'Havlena-Odeh Plot', desc: 'F vs expansion (oil) and F/Eg vs We/Eg (gas) plots', color: 'var(--green)' },
//   // { icon: '📋', label: 'Problem Scanner', desc: 'Auto-extract variables from problem text', color: 'var(--purple)' },
// ];

// const PILLS = [''];

export default function HomePage({ onNavigate }) {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 28px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>

      {/* Grid background */}
      <div style={{ position: 'fixed', inset: 0, backgroundImage: 'linear-gradient(rgba(58,184,212,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(58,184,212,0.03) 1px,transparent 1px)', backgroundSize: '40px 40px', pointerEvents: 'none', zIndex: 0 }} />

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 760 }}>
        {/* Badge */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(58,184,212,0.08)', border: '1px solid rgba(58,184,212,0.22)', borderRadius: 999, padding: '5px 18px', marginBottom: 30 }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent2)', display: 'inline-block' }} />
          <span style={{ fontFamily: 'IBM Plex Mono', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--accent2)' }}>
            Reservoir Engineering Simulation Platform
          </span>
        </div>

        {/* Title */}
        <h1 style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 'clamp(38px,7vw,76px)', lineHeight: 1.05, marginBottom: 20, letterSpacing: '-0.025em' }}>
          ABC's{' '}
          <span style={{ color: 'var(--accent2)' }}>ResSim</span>{' '}
          <span style={{ color: 'var(--accent)' }}>Lab</span>
        </h1>

        <p style={{ 
  fontFamily: 'Newsreader', 
  fontSize: 'clamp(14px,2vw,18px)', 
  color: 'var(--muted)', 
  lineHeight: 1.8, 
  marginBottom: 44, 
  maxWidth: 580, 
  margin: '0 auto 44px',
  fontStyle: 'italic' // This italicizes the text
}}>
  A guided Material Balance Equation simulation platform for students and reservoir engineers. 
</p>

        {/* Action cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 36 }}>
          {[
            { label: 'About the Simulation',     icon: '📖', sub: 'Learn what ReSim Lab is and how it works',        key: 'about',    color: 'var(--muted)',   border: 'rgba(138,154,176,0.2)' },
            { label: 'Concepts and Definitions',  icon: '📐', sub: 'Variables, Formulas, Conversions, and Considerations',      key: 'concepts', color: 'var(--accent2)', border: 'rgba(58,184,212,0.28)' },
            { label: 'Launch Simulation →',  icon: '🚀', sub: 'Run the MBE Simulation step by step',         key: 'launch',   color: 'var(--accent)',  border: 'rgba(232,160,32,0.35)' },
          ].map(c => (
            <button key={c.key} onClick={() => onNavigate(c.key)}
              style={{ background: `${c.color}09`, border: `1px solid ${c.border}`, borderRadius: 10, padding: '20px 14px', cursor: 'pointer', textAlign: 'left', color: 'var(--white)', transition: 'all .2s' }}
              onMouseOver={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = `0 12px 32px ${c.border}`; }}
              onMouseOut={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}>
              <div style={{ fontSize: 26, marginBottom: 10 }}>{c.icon}</div>
              <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 16, color: c.color, marginBottom: 4 }}>{c.label}</div>
              <div style={{ fontFamily: 'Newsreader', fontSize: 12, color: 'var(--muted)' }}>{c.sub}</div>
            </button>
          ))}
        </div>

        {/* Feature grid
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 32, textAlign: 'left' }}>
          {FEATURES.map(f => (
            <div key={f.label} style={{ background: 'rgba(16,30,56,0.7)', border: '1px solid rgba(58,184,212,0.12)', borderLeft: `3px solid ${f.color}`, borderRadius: 6, padding: '12px 14px' }}>
              <div style={{ fontSize: 18, marginBottom: 6 }}>{f.icon}</div>
              <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 13, color: f.color, marginBottom: 3 }}>{f.label}</div>
              <div style={{ fontSize: 11, color: 'var(--muted)', lineHeight: 1.55 }}>{f.desc}</div>
            </div>
          ))}
        </div>

        {/* Pills */}
        {/* <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', justifyContent: 'center' }}>
          {PILLS.map(p => (
            <span key={p} style={{ padding: '4px 12px', background: 'rgba(58,184,212,0.05)', border: '1px solid rgba(58,184,212,0.12)', borderRadius: 999, fontFamily: 'IBM Plex Mono', fontSize: 9, color: 'var(--muted)', letterSpacing: '.05em' }}>{p}</span>
          ))}
        </div> */} 
      </div>
    </div>
  );
}
