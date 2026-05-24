import React, { useState } from 'react';
import DriveSetup from './DriveSetup';
import InputData from './InputData';
import Results from './Results';
import PlotData from './PlotData';
import Interpretation from './Interpretation';
import { solveOil, solveGas } from '../utils/mbeEngine';

const STEPS = [
  { n: 1, label: 'Drive Setup' },
  { n: 2, label: 'Input Data' },
  { n: 3, label: 'Results' },
];

export default function MBESolver({ onNavigate, prefilled }) {
  const [step, setStep] = useState(1);
  const [setup, setSetup] = useState(null);
  const [calcResult, setCalcResult] = useState(null);
  const [plotReg, setPlotReg] = useState(null);
  const [plotPoints, setPlotPoints] = useState([]);
  const [plotType, setPlotType] = useState('oil-ho');

  const handleProceed = s => { setSetup(s); setStep(2); };

  const handleCalculate = inputs => {
    try {
      const result = setup.resType === 'gas'
        ? solveGas({ unk: setup.unk, inputs, ex: setup.ex })
        : solveOil({ unk: setup.unk, inputs, ex: setup.ex });
      setCalcResult(result);
    } catch (e) {
      setCalcResult({ error: e.message });
    }
    setStep(3);
  };

  const handleInterpret = (reg, pts, pType) => {
    setPlotReg(reg); setPlotPoints(pts); setPlotType(pType); setStep(5);
  };

  const reset = () => { setStep(1); setSetup(null); setCalcResult(null); setPlotReg(null); setPlotPoints([]); };

  return (
    <div className="page-content">
      {/* Header */}
      <div style={{ marginBottom: 26, paddingBottom: 20, borderBottom: '1px solid rgba(58,184,212,0.12)' }}>
        <div className="page-tag">03.2 — MBE Computation</div>
        <h2 className="page-title">
          MBE <span className="a2">Computation</span>{' '}
          <span className="a1">Solver</span>
        </h2>
        <p className="page-sub" style={{ marginBottom: 0 }}>
          Configure reservoir drive setup, enter known values, and compute with full step-by-step MBE solutions including RF, Sg, and drive indices.{' '}
          {/* <button onClick={() => onNavigate('scan')} style={{ background: 'none', border: 'none', color: 'var(--accent2)', fontFamily: 'IBM Plex Mono', fontSize: 12, cursor: 'pointer', textDecoration: 'underline', padding: 0 }}>
            📋 Use Problem Scanner
          </button> */}
        </p>
      </div>

      {/* Progress (steps 1-3) */}
      {step <= 3 && (
        <div className="prog-bar" style={{ marginBottom: 32 }}>
          {STEPS.map(s => (
            <div key={s.n} className={`prog-node ${step === s.n ? 'active' : step > s.n ? 'done' : ''}`}>
              <div className="prog-circle">{step > s.n ? '✓' : `0${s.n}`}</div>
              <div className="prog-label">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {step === 4 && (
        <div className="badge" style={{ background: 'rgba(58,184,212,0.12)', border: '1px solid rgba(58,184,212,0.3)', color: 'var(--accent2)', marginBottom: 24 }}>
          04 — Graphical Plot
        </div>
      )}
      {step === 5 && (
        <div className="badge" style={{ background: 'rgba(232,160,32,0.12)', border: '1px solid rgba(232,160,32,0.3)', color: 'var(--accent)', marginBottom: 24 }}>
          05 — Interpretation
        </div>
      )}

      {step === 1 && <DriveSetup onProceed={handleProceed} onScan={() => onNavigate('scan')} />}
      {step === 2 && setup && <InputData setup={setup} onCalculate={handleCalculate} onBack={() => setStep(1)} prefilled={prefilled?.values} />}
      {step === 3 && <Results calcResult={calcResult} setup={setup} onPlot={() => setStep(4)} onReset={reset} onBack={() => setStep(2)} />}
      {step === 4 && <PlotData setup={setup} onInterpret={handleInterpret} onBack={() => setStep(3)} />}
      {step === 5 && <Interpretation regression={plotReg} points={plotPoints} plotType={plotType} onExport={() => {}} onBack={() => setStep(4)} onReset={reset} />}
    </div>
  );
}
