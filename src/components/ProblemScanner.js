import React, { useState } from 'react';

const PATTERNS = [
  { k:'N',     re:/\bN\s*=\s*([\d.e+\-]+)\s*MMSTB/i,         unit:'MMSTB' },
  { k:'Np',    re:/\bNp\s*=\s*([\d.e+\-]+)\s*MMSTB/i,        unit:'MMSTB' },
  { k:'G',     re:/\bG\s*=\s*([\d.e+\-]+)\s*MMscf/i,         unit:'MMscf' },
  { k:'Gp',    re:/\bGp\s*=\s*([\d.e+\-]+)\s*MMscf/i,        unit:'MMscf' },
  { k:'Bo',    re:/\bBo\s*=\s*([\d.e+\-]+)\s*(?:rb|bbl)\/STB/i, unit:'rb/STB' },
  { k:'Boi',   re:/\bBoi\s*=\s*([\d.e+\-]+)\s*(?:rb|bbl)\/STB/i, unit:'rb/STB' },
  { k:'Bg',    re:/\bBg\s*=\s*([\d.e+\-]+)\s*(?:rb|bbl)\/scf/i,  unit:'rb/scf' },
  { k:'Bgi',   re:/\bBgi\s*=\s*([\d.e+\-]+)\s*(?:rb|bbl)\/scf/i, unit:'rb/scf' },
  { k:'Rs',    re:/\bRs\s*=\s*([\d.e+\-]+)\s*scf\/STB/i,     unit:'scf/STB' },
  { k:'Rsi',   re:/\bRsi\s*=\s*([\d.e+\-]+)\s*scf\/STB/i,    unit:'scf/STB' },
  { k:'Rp',    re:/\bRp\s*=\s*([\d.e+\-]+)\s*scf\/STB/i,     unit:'scf/STB' },
  { k:'Bw',    re:/\bBw\s*=\s*([\d.e+\-]+)/i,                unit:'rb/STB' },
  { k:'We',    re:/\bWe\s*=\s*([\d.e+\-]+)\s*MMBBL/i,        unit:'MMBBL' },
  { k:'Wp',    re:/\bWp\s*=\s*([\d.e+\-]+)\s*MMSTB/i,        unit:'MMSTB' },
  { k:'m',     re:/\bm\s*=\s*([\d.e+\-]+)\s*(?:frac|fraction)?(?!\w)/i, unit:'frac' },
  { k:'Ginj',  re:/\bGinj\s*=\s*([\d.e+\-]+)\s*MMscf/i,     unit:'MMscf' },
  { k:'Winj',  re:/\bWinj\s*=\s*([\d.e+\-]+)\s*MMSTB/i,     unit:'MMSTB' },
  { k:'dp',    re:/(?:Δp|dp|ΔP|delta\s*p)\s*=\s*([\d.e+\-]+)\s*psi/i, unit:'psi' },
  { k:'Swi',   re:/\bSwi\s*=\s*([\d.e+\-]+)/i,              unit:'frac' },
  { k:'Cw',    re:/\bCw\s*=\s*([\d.e+\-]+)/i,               unit:'1/psi' },
  { k:'Cf',    re:/\bCf\s*=\s*([\d.e+\-]+)/i,               unit:'1/psi' },
];

// Fallback patterns (no units)
const FALLBACK = [
  { k:'Bo',  re:/\bBo\s*=\s*([\d.]+)/i  },
  { k:'Boi', re:/\bBoi\s*=\s*([\d.]+)/i },
  { k:'Bg',  re:/\bBg\s*=\s*([\d.]+)/i  },
  { k:'Bgi', re:/\bBgi\s*=\s*([\d.]+)/i },
  { k:'Rs',  re:/\bRs\s*=\s*([\d.]+)/i  },
  { k:'Rsi', re:/\bRsi\s*=\s*([\d.]+)/i },
  { k:'Rp',  re:/\bRp\s*=\s*([\d.]+)/i  },
];

const UNK_DETECT = [
  { k:'N',   re:/\bfind\s+N\b|\bN\s*=\s*\?|determine.*initial\s+oil|OOIP.*unknown/i },
  { k:'Np',  re:/\bfind\s+Np|\bNp\s*=\s*\?|cumul.*oil.*unknown/i },
  { k:'We',  re:/\bfind.*\bWe\b|\bWe\s*=\s*\?|water\s+influx.*unknown/i },
  { k:'m',   re:/\bfind.*\bm\b|\bm\s*=\s*\?|gas\s+cap.*unknown/i },
  { k:'DDI', re:/drive\s+ind|find.*DDI|find.*SDI/i },
  { k:'RF',  re:/find.*RF|recovery\s+factor.*unknown|RF\s*=\s*\?/i },
  { k:'Sg',  re:/find.*Sg|free\s+gas.*sat|Sg\s*=\s*\?/i },
  { k:'G',   re:/find.*\bG\b|GIIP.*unknown|gas\s+in\s+place.*unknown/i },
  { k:'Gp',  re:/find.*Gp|Gp\s*=\s*\?/i },
];

const UNK_NAMES = { N:'N — OOIP', Np:'Np — Cumulative Oil', We:'We — Water Influx', m:'m — Gas Cap Ratio', DDI:'DDI/SDI/WDI/EDI', RF:'RF — Recovery Factor', Sg:'Sg — Free Gas Saturation', G:'G — GIIP', Gp:'Gp — Cumulative Gas' };

export default function ProblemScanner({ onSendToMBE, onBack }) {
  const [text, setText] = useState('');
  const [found, setFound] = useState(null);
  const [detectedUnk, setDetectedUnk] = useState(null);

  const scan = () => {
    const detected = {}, seen = new Set();
    PATTERNS.forEach(p => { const m=text.match(p.re); if(m&&!seen.has(p.k)){detected[p.k]={val:m[1],unit:p.unit};seen.add(p.k);} });
    FALLBACK.forEach(p => { if(!seen.has(p.k)){const m=text.match(p.re);if(m){detected[p.k]={val:m[1],unit:'?'};seen.add(p.k);}} });
    let unk=null;
    for(const u of UNK_DETECT){if(u.re.test(text)){unk=u.k;break;}}
    setFound(detected);
    setDetectedUnk(unk);
  };

  const sendToMBE = () => {
    const values={};
    Object.entries(found).forEach(([k,{val}])=>{values[k]=parseFloat(val);});
    onSendToMBE({values,unk:detectedUnk});
  };

  const missing = found ? ['Bo','Boi','Rs','Rsi','Rp','Bg'].filter(k=>!found[k]) : [];

  return (
    <div className="page-content-sm">
      <div className="page-tag">Problem Scanner</div>
      <h2 className="page-title">📋 Problem <span className="a2">Scanner</span></h2>
      <p className="page-sub">Paste your reservoir engineering problem text. The system automatically detects all variables and identifies the unknown, then transfers everything to the MBE Solver.</p>

      <div className="alert-info" style={{ marginBottom: 16 }}>
        <strong>Format guide:</strong> Write values as <code style={{ fontFamily:'IBM Plex Mono', background:'rgba(58,184,212,0.1)', padding:'1px 5px', borderRadius:3, color:'var(--accent2)' }}>Bo = 1.33 rb/STB</code>,{' '}
        <code style={{ fontFamily:'IBM Plex Mono', background:'rgba(58,184,212,0.1)', padding:'1px 5px', borderRadius:3, color:'var(--accent2)' }}>Bg = 0.0015 rb/scf</code>,{' '}
        <code style={{ fontFamily:'IBM Plex Mono', background:'rgba(232,160,32,0.1)', padding:'1px 5px', borderRadius:3, color:'var(--accent)' }}>find N</code>.{' '}
        <strong style={{ color:'var(--accent)' }}>Bg must be in rb/scf (÷5.615 if ft³/scf).</strong>
      </div>

      <textarea value={text} onChange={e=>setText(e.target.value)}
        placeholder={`Example:\nThe Big Butte field is a combination-drive reservoir at 2500 psi.\nGiven: Np = 5 MMSTB, Bo = 1.33 rb/STB, Boi = 1.35 rb/STB, Rs = 500 scf/STB, Rsi = 600 scf/STB,\nBg = 0.0015 rb/scf, Bgi = 0.0011 rb/scf, Rp = 1100 scf/STB, We = 3 MMBBL, Wp = 0.2 MMSTB,\nBw = 1.00 rb/STB, m = 0.2\nFind N (initial oil in place).`}
        style={{ width:'100%', background:'rgba(10,22,40,0.85)', border:'1px solid rgba(58,184,212,0.22)', borderRadius:6, color:'var(--white)', fontFamily:'Newsreader,serif', fontSize:14, padding:'14px 16px', outline:'none', resize:'vertical', minHeight:160, lineHeight:1.75, marginBottom:12 }}
      />

      <div style={{ display:'flex', gap:10, marginBottom:20 }}>
        <button className="btn btn-teal" onClick={scan}>🔍 Analyze Problem</button>
        <button className="btn btn-ghost" onClick={()=>{setText('');setFound(null);setDetectedUnk(null);}}>✕ Clear</button>
      </div>

      {found && (
        <div style={{ background:'rgba(16,30,56,0.75)', border:'1px solid rgba(58,184,212,0.18)', borderRadius:8, padding:'20px 24px' }}>
          <div className="section-tag" style={{ marginBottom:12 }}>Detected Variables ({Object.keys(found).length} found)</div>

          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))', gap:8, marginBottom:14 }}>
            {Object.entries(found).map(([k,{val,unit}])=>(
              <div key={k} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', background:'rgba(58,184,212,0.07)', border:'1px solid rgba(58,184,212,0.25)', borderRadius:5, padding:'8px 12px' }}>
                <span style={{ fontFamily:'IBM Plex Mono', fontSize:12, color:'var(--accent2)', fontWeight:600 }}>{k}</span>
                <span><span style={{ fontFamily:'IBM Plex Mono', fontSize:12, color:'var(--white)' }}>{val}</span>
                  <span style={{ fontFamily:'IBM Plex Mono', fontSize:9, color:'var(--muted)', marginLeft:4 }}>{unit}</span></span>
              </div>
            ))}
          </div>

          {detectedUnk ? (
            <div style={{ display:'inline-flex', alignItems:'center', gap:8, background:'rgba(232,160,32,0.1)', border:'1px solid rgba(232,160,32,0.3)', borderRadius:5, padding:'8px 14px', fontFamily:'IBM Plex Mono', fontSize:12, color:'var(--accent)', marginBottom:12 }}>
              🎯 Unknown: <strong>{UNK_NAMES[detectedUnk] || detectedUnk}</strong>
            </div>
          ) : (
            <div style={{ fontSize:12, color:'var(--muted)', fontStyle:'italic', marginBottom:12 }}>No unknown detected — select one manually in the MBE Solver.</div>
          )}

          {missing.length > 0 && (
            <div style={{ fontSize:11, color:'var(--muted)', fontFamily:'IBM Plex Mono', marginBottom:12 }}>Not found: {missing.join(', ')}</div>
          )}
          {missing.length === 0 && found && Object.keys(found).length > 0 && (
            <div style={{ fontSize:11, color:'var(--green)', fontFamily:'IBM Plex Mono', marginBottom:12 }}>✓ All core PVT variables detected.</div>
          )}

          <div style={{ borderTop:'1px solid rgba(58,184,212,0.1)', paddingTop:14 }}>
            <div className="section-tag" style={{ marginBottom:8 }}>Transfer to MBE Solver</div>
            <button className="btn btn-amber" onClick={sendToMBE}>→ Send to MBE Solver</button>
          </div>
        </div>
      )}

      {found && Object.keys(found).length === 0 && (
        <div className="alert-warn">No standard variables detected. Try including units like <code style={{ fontFamily:'IBM Plex Mono' }}>Bo = 1.33 rb/STB</code>.</div>
      )}

      <button className="btn btn-ghost" onClick={onBack} style={{ marginTop:20 }}>← Back to MBE</button>
    </div>
  );
}
