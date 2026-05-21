import React, { useState } from 'react';

// ── Classification logic ─────────────────────────────────────────────────────
function classifyPoint(Pr, Pb, manualState = null) {
  const prNum = Number(Pr);
  const pbNum = Number(Pb);
  // If manual selection exists, override numeric logic
  if (manualState === 'Saturated') {
    return {
      regime: 'Saturated (Two-Phase)',
      short: 'Condition: Saturated',
      color: '#f87171',
      bg: 'rgba(248,113,113,0.10)',
      border: 'rgba(248,113,113,0.35)',
      description: `The system detected a saturated reservoir because the reservoir pressure is at or below the bubble point pressure, causing free gas to separate from the oil inside the reservoir.`,
      notes: [
        'Free gas present in reservoir — two-phase flow',
        'Rs decreases as pressure drops further below Pb',
        'Use saturated MBE with (Rp−Rs)·Bg gas terms',
        'RF = [(Bo−Boi)+(Rsi−Rs)Bg] / [Bo+(Rp−Rs)Bg]',
        'Free gas saturation Sg can be computed',
        'Monitor GOR rise indicates increasing Sg',
      ],
   
    };
  }

  if (manualState === 'Undersaturated') {
    return {
      regime: 'Undersaturated',
      short: 'Condition: Undersaturated',
      color: '#3ab8d4',
      bg: 'rgba(58,184,212,0.10)',
      border: 'rgba(58,184,212,0.35)',
      description: `The system detected an undersaturated reservoir because the reservoir pressure is above the bubble point pressure, keeping all gas dissolved within the oil phase.`,
      notes: [
        'No free gas — only dissolved gas in oil',
        'Rs constant at Rsi — no gas liberation',
        'Use undersaturated MBE forms (no Bg terms required)',
        'RF formula: RF = Boi · Ce · Δp / Bo',
        'Rock and liquid compressibility (Ef,w) is significant here',
        'Eo = (Boi−Bo) + (Rsi−Rs)Bg ≈ (Boi−Bo) only',
      ],
   
    };
  }

  // Standard numeric logic
  if (isNaN(prNum) || isNaN(pbNum) || pbNum <= 0 || Pr === '' || Pb === '') return null;

 if (prNum > pbNum + 0.5) {
    return {
      regime: 'Undersaturated',
      short: 'Pr > Pb',
      color: '#3ab8d4',
      bg: 'rgba(58,184,212,0.10)',
      border: 'rgba(58,184,212,0.35)',
      description: `Reservoir pressure (${prNum.toFixed(0)} psia) is ABOVE the bubble point (${pbNum.toFixed(0)} psia). Oil is single-phase — no free gas.`,
      notes: ['No free gas', 'Rs constant at Rsi', 'Rock/Liquid compressibility significant'],
      mbeHint: 'Simplified MBE: N = NpBo / [(Bo−Boi) + Boi·Ce·Δp].',
    };
  }

  if (Math.abs(Pr - Pb) <= 0.5) {
    return {
      regime: 'At Bubble Point',
      short: 'Pr ≈ Pb',
      color: '#f59e0b',
      bg: 'rgba(245,158,11,0.10)',
      border: 'rgba(245,158,11,0.35)',
      description: `Reservoir pressure (${Pr.toFixed(0)} psia) is at the bubble point (${Pb.toFixed(0)} psia). First gas bubble is forming.`,
      notes: ['Critical transition point', 'Rp ≈ Rsi', 'GOR will begin rising'],
      mbeHint: 'At transition use full saturated MBE.',
    };
  }

  return {
    regime: 'Saturated (Two-Phase)',
    short: 'Pr < Pb',
    color: '#f87171',
    bg: 'rgba(248,113,113,0.10)',
    border: 'rgba(248,113,113,0.35)',
    description: `Reservoir pressure (${Pr.toFixed(0)} psia) is BELOW the bubble point (${Pb.toFixed(0)} psia). Free gas has evolved.`,
    notes: ['Free gas present', 'Two-phase flow', 'Rs decreases as pressure drops'],
    mbeHint: 'Full saturated MBE: N = Np[Bo+(Rp−Rs)Bg] / [(Boi−Bo)+(Rsi−Rs)Bg + ...]',
  };
}

// ── Pressure bar ─────────────────────────────────────────────────────────────
function PressureBar({ Pr, Pb }) {
  if (!isFinite(Pr) || !isFinite(Pb)) return null;
  const diff = Pr - Pb;
  const isAbove = diff > 0;
  const pct = Math.min(100, (Math.abs(diff) / Math.max(Pr, Pb, 1)) * 100);

  return (
    <div style={{ marginTop: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'IBM Plex Mono', fontSize: 9, color: 'rgba(138,154,176,0.6)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '.1em' }}>
        <span>Pr − Pb</span>
        <span style={{ color: isAbove ? '#3ab8d4' : '#f87171', fontWeight: 700 }}>
          {isAbove ? '+' : ''}{diff.toFixed(0)} psi
        </span>
      </div>
      <div style={{ height: 4, background: 'rgba(58,184,212,0.08)', borderRadius: 2, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: pct + '%', borderRadius: 2, float: isAbove ? 'left' : 'right', background: isAbove ? 'linear-gradient(90deg,#3ab8d4,#3ec864)' : 'linear-gradient(90deg,#f87171,#e8a020)', transition: 'width .35s ease' }} />
      </div>
    </div>
  );
}

// ── Single column card ────────────────────────────────────────────────────────
function ColumnCard({ col, index, onUpdate, onRemove, showRemove }) {
  const result = (col.manualState || (isFinite(col.Pr) && isFinite(col.Pb))) 
    ? classifyPoint(col.Pr, col.Pb, col.manualState) 
    : null;

  const btnStyle = (active, color) => ({
    flex: 1,
    padding: '8px 5px',
    fontSize: '9px',
    fontFamily: 'IBM Plex Mono',
    fontWeight: 700,
    cursor: 'pointer',
    borderRadius: '4px',
    border: `1px solid ${active ? color : 'rgba(138,154,176,0.2)'}`,
    background: active ? `${color}15` : 'rgba(10,22,40,0.4)',
    color: active ? color : 'rgba(138,154,176,0.6)',
    transition: 'all 0.2s',
    textTransform: 'uppercase'
  });

  return (
    <div style={{
      background: result ? result.bg : 'rgba(16,30,56,0.72)',
      border: '1px solid ' + (result ? result.border : 'rgba(58,184,212,0.18)'),
      borderRadius: 9,
      padding: '18px 16px',
      display: 'flex',
      flexDirection: 'column',
      transition: 'all .25s',
      position: 'relative',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14 }}>
        <div>
          <div style={{ fontFamily: 'IBM Plex Mono', fontSize: 9, letterSpacing: '.16em', textTransform: 'uppercase', color: 'rgba(138,154,176,0.5)', marginBottom: 3 }}>
            Reservoir {index + 1}
          </div>
          <div style={{ fontFamily: 'Syne', fontWeight: 700, fontSize: 14, color: 'white' }}>
            {col.label || 'Sample ' + (index + 1)}
          </div>
        </div>
      </div>

      {/* Manual Selection Trigger */}
      <div style={{ marginBottom: 15 }}>
        <div style={{ fontFamily: 'IBM Plex Mono', fontSize: 8, color: 'rgba(58,184,212,0.7)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '.05em' }}>
          Select condition if already known:
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button 
            onClick={() => onUpdate({ ...col, manualState: 'Saturated', Pr: '', Pb: '' })}
            style={btnStyle(col.manualState === 'Saturated', '#f87171')}
          >Saturated</button>
          <button 
            onClick={() => onUpdate({ ...col, manualState: 'Undersaturated', Pr: '', Pb: '' })}
            style={btnStyle(col.manualState === 'Undersaturated', '#3ab8d4')}
          >Undersaturated</button>
        </div>
      </div>

      {/* Label */}
      <div style={{ marginBottom: 12 }}>
        <div style={{ fontFamily: 'IBM Plex Mono', fontSize: 9, color: 'rgba(138,154,176,0.55)', marginBottom: 4, textTransform: 'uppercase' }}>Label</div>
        <input 
          type="text" 
          value={col.label} 
          onChange={e => onUpdate({ ...col, label: e.target.value })} 
          placeholder="e.g. Reservoir A" 
          style={{ width: '100%', background: 'rgba(10,22,40,0.6)', border: '1px solid rgba(58,184,212,0.14)', borderRadius: 5, padding: '8px 10px', color: 'white', fontFamily: 'IBM Plex Mono', fontSize: 11, outline: 'none' }} 
        />
      </div>

      {/* Inputs */}
      <div style={{ opacity: col.manualState ? 0.4 : 1, pointerEvents: col.manualState ? 'none' : 'auto' }}>
        <div style={{ marginBottom: 10 }}>
          <div style={{ fontFamily: 'IBM Plex Mono', fontSize: 9, color: '#3ab8d4', marginBottom: 5, textTransform: 'uppercase' }}>Pr Pressure</div>
          <input 
            type="number" 
            value={col.Pr} 
            onChange={e => onUpdate({ ...col, Pr: e.target.value === '' ? '' : parseFloat(e.target.value) })} 
            style={{ width: '100%', background: 'rgba(10,22,40,0.82)', border: '1px solid rgba(58,184,212,0.2)', borderRadius: 5, padding: '10px', color: 'white', fontFamily: 'IBM Plex Mono' }} 
            placeholder="Pr psia"
          />
        </div>
        <div style={{ marginBottom: 12 }}>
          <div style={{ fontFamily: 'IBM Plex Mono', fontSize: 9, color: '#e8a020', marginBottom: 5, textTransform: 'uppercase' }}>Pb Bubble Point</div>
          <input 
            type="number" 
            value={col.Pb} 
            onChange={e => onUpdate({ ...col, Pb: e.target.value === '' ? '' : parseFloat(e.target.value) })} 
            style={{ width: '100%', background: 'rgba(10,22,40,0.82)', border: '1px solid rgba(232,160,32,0.2)', borderRadius: 5, padding: '10px', color: 'white', fontFamily: 'IBM Plex Mono' }} 
            placeholder="Pb psia"
          />
        </div>
      </div>

      {/* Analysis Output */}
      {result ? (
        <div style={{ marginTop: 16, borderTop: '1px solid ' + result.border, paddingTop: 14 }}>
          <div style={{ display: 'inline-block', padding: '4px 12px', borderRadius: 999, background: result.bg, border: '1px solid ' + result.border, marginBottom: 9, fontFamily: 'IBM Plex Mono', fontSize: 10, fontWeight: 700, color: result.color }}>
            {result.regime}
          </div>
          <p style={{ fontSize: 12, color: 'rgba(240,235,224,0.78)', lineHeight: 1.6, marginBottom: 11, fontFamily: 'Newsreader, serif', fontStyle: 'italic' }}>
            {result.description}
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginBottom: 11 }}>
            {result.notes.map((note, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, fontSize: 11, color: 'rgba(138,154,176,0.88)' }}>
                <span style={{ color: result.color }}>•</span> {note}
              </div>
            ))}
          </div>
          <div >  
          </div>
        </div>
      ) : (
        <div style={{ marginTop: 16, textAlign: 'center', color: 'rgba(138,154,176,0.4)', fontSize: 11, fontStyle: 'italic' }}>
          Select condition or enter Pr/Pb
        </div>
      )}

      {showRemove && (
        <button onClick={onRemove} style={{ position: 'absolute', top: 14, right: 14, background: 'rgba(248,113,113,0.1)', border: 'none', color: '#f87171', fontSize: 10, cursor: 'pointer', padding: '4px 8px', borderRadius: 4 }}>Clear</button>
      )}
    </div>
  );
}

// ── Summary Panel ───────────────────────────────────────────────────────────
function SummaryPanel({ columns }) {
  const valid = columns.filter(c => c.manualState || (isFinite(c.Pr) && isFinite(c.Pb) && c.Pb > 0));
  if (valid.length === 0) return null;

  return (
    <div style={{ background: 'rgba(16,30,56,0.75)', border: '1px solid rgba(58,184,212,0.18)', borderRadius: 9, padding: '20px', marginTop: 24 }}>
      <div style={{ fontFamily: 'IBM Plex Mono', fontSize: 9, textTransform: 'uppercase', color: '#3ab8d4', marginBottom: 14 }}>Classification Summary</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {valid.map((col, i) => {
          const r = classifyPoint(col.Pr, col.Pb, col.manualState);
          return (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: 8 }}>
              <span style={{ fontSize: 12, color: 'white' }}>{col.label || `Reservoir ${i+1}`}</span>
              <span style={{ fontSize: 11, color: r.color, fontWeight: 700 }}>{r.regime}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── MAIN EXPORT ──────────────────────────────────────────────────────────────
export default function PVTAnalyzer({ onNavigate }) {
  const [columns, setColumns] = useState([
    { label: '', Pr: '', Pb: '', manualState: null },
    { label: '', Pr: '', Pb: '', manualState: null }
  ]);

  const update = (i, col) => setColumns(prev => prev.map((c, idx) => idx === i ? col : c));
  const add = () => setColumns(prev => [...prev, { label: '', Pr: '', Pb: '', manualState: null }]);
  const remove = i => setColumns(prev => prev.filter((_, idx) => idx !== i));
  const clear = () => setColumns([{ label: '', Pr: '', Pb: '', manualState: null }, { label: '', Pr: '', Pb: '', manualState: null }]);

  // Proceed if any reservoir is classified (either via inputs or manual click)
  const anyReady = columns.some(c => c.manualState || (isFinite(c.Pr) && isFinite(c.Pb) && c.Pb > 0));

  return (
    <div style={{ flex: 1, padding: '32px 28px 60px', maxWidth: 1100, margin: '0 auto', width: '100%', color: 'white' }}>
      <div style={{ marginBottom: 26 }}>
        <div style={{ fontFamily: 'IBM Plex Mono', fontSize: 10, letterSpacing: '.2em', textTransform: 'uppercase', color: '#3ab8d4', marginBottom: 8 }}>PVT Analysis</div>
        <h2 style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: '32px', marginBottom: 10 }}>Reservoir <span style={{ color: '#3ab8d4' }}>PVT</span> Analyzer</h2>
        <p style={{ fontSize: 14, color: 'rgba(138,154,176,0.85)', maxWidth: 600 }}>
          Specify the reservoir condition by clicking the buttons or entering pressure data to unlock the Material Balance Solver.
        </p>
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
        <button onClick={add} style={{ padding: '8px 18px', borderRadius: 999, border: '1px solid rgba(58,184,212,0.3)', background: 'rgba(58,184,212,0.1)', color: '#3ab8d4', cursor: 'pointer', fontFamily: 'IBM Plex Mono', fontSize: 11 }}>+ Add Reservoir</button>
        <button onClick={clear} style={{ padding: '8px 18px', borderRadius: 999, border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(255,255,255,0.05)', color: 'rgba(138,154,176,0.7)', cursor: 'pointer', fontFamily: 'IBM Plex Mono', fontSize: 11 }}>Clear All</button>
        {anyReady && (
          <button onClick={() => onNavigate('mbe')} style={{ marginLeft: 'auto', padding: '10px 24px', borderRadius: 999, border: 'none', background: '#e8a020', color: '#0a1628', fontWeight: 800, cursor: 'pointer', textTransform: 'uppercase' }}>
            Proceed to MBE Solver →
          </button>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 14 }}>
        {columns.map((col, i) => (
          <ColumnCard key={i} col={col} index={i} onUpdate={updated => update(i, updated)} onRemove={() => remove(i)} showRemove={columns.length > 1} />
        ))}
      </div>

      <SummaryPanel columns={columns} />
    </div>
  );
}