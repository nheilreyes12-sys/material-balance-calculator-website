import React from 'react';
import 'katex/dist/katex.min.css';
import { BlockMath, InlineMath } from 'react-katex';

const UNK_NAMES = {
  N:'Initial Oil In Place (N)', Np:'Cumulative Oil Produced (Np)',
  We:'Water Influx (We)', m:'Gas Cap Ratio (m)', DDI:'Drive Indices',
  Wp:'Cumulative Water Produced (Wp)', RF:'Recovery Factor (RF)',
  Sg:'Free Gas Saturation (Sg)', G:'Gas In Place (G)', Gp:'Cumulative Gas Produced (Gp)',
};
const UNK_UNITS = {
  N:'MMSTB', Np:'MMSTB', We:'MMBBL', m:'fraction', DDI:'',
  Wp:'MMSTB', RF:'fraction', Sg:'fraction', G:'MMscf', Gp:'MMscf',
};

function DriveBar({ label, value, color }) {
  const pct = Math.max(0, Math.min(100, (value || 0) * 100));
  return (
    <div className="di-row">
      <div className="di-lbl">{label}</div>
      <div className="di-track"><div className="di-fill" style={{ width: `${pct}%`, background: color }} /></div>
      <div className="di-pct">{pct.toFixed(1)}%</div>
    </div>
  );
}

function SolStep({ step }) {
  if (step.sec) return <div className="sol-sec">{step.sec}</div>;
  return (
    <div className="sol-step">
      {step.lbl && <div className="sol-lbl">{step.lbl}</div>}
      {step.math && (
        <div className="sol-math">
          <BlockMath math={step.math} />
        </div>
      )}
      {step.res && (
        <div className="sol-res">
          <InlineMath math={step.res} />
        </div>
      )}
    </div>
  );
}

function formatResult(unk, result) {
  if (unk === 'DDI' && result && typeof result === 'object') {
    return `DDI=${(result.DDI*100).toFixed(1)}% | SDI=${(result.SDI*100).toFixed(1)}% | WDI=${(result.WDI*100).toFixed(1)}% | EDI=${(result.EDI*100).toFixed(1)}%`;
  }
  if (result == null || !isFinite(result)) return '—';
  if (['RF','Sg'].includes(unk)) return `${(result * 100).toFixed(4)} %  (${result.toFixed(6)})`;
  const a = Math.abs(result);
  if (a < 0.0001) return result.toExponential(4);
  if (a >= 1000) return result.toFixed(2);
  return result.toFixed(4);
}

function getInterpretation(unk, result, setup) {
  if (!result) return null;
  if (unk === 'N') {
    const n = result;
    const size = n < 5 ? 'small' : n < 50 ? 'medium-sized' : n < 300 ? 'large' : 'supergiant';
    return `Computed OOIP of ${n.toFixed(2)} MMSTB classifies this as a ${size} reservoir. Primary recovery through material balance drive mechanisms.`;
  }
  if (unk === 'G') return `GIIP of ${result.toFixed(2)} MMscf computed from gas MBE. Verify with p/z plot for confirmation.`;
  if (unk === 'RF') return `Recovery Factor = ${(result*100).toFixed(2)}%. ${result < 0.1 ? 'Low — check if reservoir is early stage or highly undersaturated.' : result > 0.7 ? 'High — excellent recovery. Verify inputs.' : 'Within typical range.'}`;
  if (unk === 'Sg') return `Free gas saturation = ${(result*100).toFixed(2)}%. ${result < 0.01 ? 'Very low — reservoir is near bubble point.' : result > 0.5 ? 'High — significant free gas in reservoir.' : 'Moderate free gas saturation.'} Check: Sg + So + Swi = 1.`;
  if (unk === 'DDI' && typeof result === 'object') {
    const max = Object.entries({ DDI: result.DDI, SDI: result.SDI, WDI: result.WDI, EDI: result.EDI }).reduce((a,b) => b[1]>a[1]?b:a);
    const msgs = { DDI:'Solution-gas drive dominant. Expect GOR rise. Primary recovery ~15–30%.', SDI:'Gas cap drive dominant. Monitor GOR to prevent coning. Recovery 20–40%.', WDI:'Water drive dominant. Monitor WOR. Aquifer maintains pressure. Recovery 35–60%.', EDI:'Rock/liquid expansion dominant — typical undersaturated reservoir.' };
    const sum = result.check;
    return `Dominant: ${max[0]} (${(max[1]*100).toFixed(1)}%). ${msgs[max[0]]} Sum = ${sum.toFixed(4)}${Math.abs(sum-1)<0.01?' ✓':' ⚠ check inputs'}.`;
  }
  return null;
}

export default function Results({ calcResult, setup, onPlot, onReset, onBack }) {
  if (!calcResult) return null;
  const { result, unit, name, steps, driveIdx, error } = calcResult;
  const { unk } = setup;

  if (error) return (
    <div>
      <div className="alert-error" style={{ marginBottom: 20 }}><strong>Calculation Error:</strong> {error}</div>
      <div style={{ display: 'flex', gap: 10 }}>
        <button className="btn btn-ghost" onClick={onBack}>← Recalculate</button>
        <button className="btn btn-ghost" onClick={onReset}>↺ New Problem</button>
      </div>
    </div>
  );

  const displayName = name || UNK_NAMES[unk] || unk;
  const displayUnit = unit || UNK_UNITS[unk] || '';
  const interp = getInterpretation(unk, result, setup);

  return (
    <div>
      <div style={{ textAlign: 'center', paddingBottom: 20 }}>
        <h3 style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 'clamp(18px,3vw,28px)', color: 'var(--white)', marginBottom: 4 }}>Computation Results</h3>
        <p style={{ fontFamily: 'IBM Plex Mono', fontSize: 10, color: 'var(--muted)', letterSpacing: '.08em', textTransform: 'uppercase' }}>Material Balance Equation — Step-by-Step Solution</p>
      </div>

      <div className="two-col" style={{ alignItems: 'start' }}>
        {/* Left: steps */}
        <div className="card-dk" style={{ maxHeight: 620, overflowY: 'auto' }}>
          {steps && steps.map((step, i) => <SolStep key={i} step={step} />)}

          {result != null && (
            <div className="final-box">
              <div>
                <div className="final-lbl">Final Answer</div>
                <div className="final-name">{displayName}</div>
              </div>
              <div>
                <div className="final-val" style={{ fontSize: unk === 'DDI' ? 12 : 28 }}>
                  {formatResult(unk, result)}
                </div>
                {displayUnit && unk !== 'RF' && unk !== 'Sg' && (
                  <div className="final-unit">{displayUnit}</div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right: summary */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="card">
            <div style={{ fontFamily: 'Syne', fontWeight: 800, fontSize: 15, marginBottom: 4 }}>Summary</div>
            <p style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 14, fontStyle: 'italic' }}>Results, drive breakdown, and interpretation.</p>

            {result != null && (
              <div style={{ background: 'rgba(58,184,212,0.08)', border: '1px solid rgba(58,184,212,0.2)', borderRadius: 6, padding: '12px 14px', marginBottom: 14 }}>
                <div style={{ fontFamily: 'IBM Plex Mono', fontSize: 9, color: 'var(--accent2)', opacity: .7, marginBottom: 4, textTransform: 'uppercase', letterSpacing: '.1em' }}>{displayName}</div>
                <div style={{ fontFamily: 'Syne', fontSize: unk === 'DDI' ? 12 : 20, fontWeight: 800, color: 'var(--accent)' }}>
                  {formatResult(unk, result)} <span style={{ fontSize: 11, opacity: .7, fontFamily: 'IBM Plex Mono' }}>{displayUnit}</span>
                </div>
              </div>
            )}

            {/* Drive bars */}
            {driveIdx && (
              <>
                <div className="section-tag" style={{ margin: '14px 0 8px' }}>Drive Mechanism Breakdown</div>
                <DriveBar label="Depletion Drive (DDI)" value={driveIdx.DDI} color="#3ab8d4" />
                <DriveBar label="Gas Cap Drive (SDI)"   value={driveIdx.SDI} color="#3ec864" />
                <DriveBar label="Water Drive (WDI)"     value={driveIdx.WDI} color="#c084fc" />
                <DriveBar label="Rock/Liq. (EDI)"       value={driveIdx.EDI} color="#e8a020" />
              </>
            )}

            {/* Config summary */}
            <div className="section-tag" style={{ margin: '14px 0 8px' }}>Configuration</div>
            {[
              ['Type',           setup.resType === 'gas' ? 'Gas Reservoir' : 'Oil Reservoir'],
              ['Unknown',        displayName],
              ['Aquifer (We)',   setup.ex.noWater    ? 'Excluded' : 'Active'],
              ['Gas Cap (Eg)',   setup.ex.noGasCap   ? 'Excluded' : 'Present'],
              ['Compressibility',setup.ex.noCompress ? 'Neglected' : 'Included'],
              ['Saturation',     setup.ex.noFreeGas  ? 'Undersaturated' : 'Saturated'],
            ].map(([k, v]) => (
              <div key={k} className="cfg-row">
                <span className="cfg-key">{k}</span>
                <span className="cfg-val">{v}</span>
              </div>
            ))}
          </div>

          {interp && (
            <div className="interp-box">
              <strong>Interpretation</strong>
              {interp}
            </div>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 24, flexWrap: 'wrap' }}>
        <button className="btn btn-ghost" onClick={onBack}>← Recalculate</button>
        <button className="btn btn-teal" onClick={onPlot}>📊 Plot Data →</button>
        <button className="btn btn-ghost" onClick={onReset}>↺ New Problem</button>
      </div>
    </div>
  );
}
