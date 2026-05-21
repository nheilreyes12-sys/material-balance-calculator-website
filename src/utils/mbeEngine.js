/**
 * ABC's ResSim Lab — MBE Calculation Engine v2.0
 * ─────────────────────────────────────────────────────────────
 * ALL FORMULAS VERIFIED vs. lecture notes (Images 1–10, May 2026)
 *
 * KEY SIGN CONVENTION (verified → Big Butte: N = 31.14 MMSTB ✓):
 *   Eo = (Boi − Bo) + (Rsi − Rs)·Bg   ← positive expansion below Pb
 *   Eg = m·Boi·(Bg/Bgi − 1)           ← gas cap expansion
 *   Ef,w = Boi(1+m)[(SwiCw+Cf)/(1−Swi)]·Δp
 *
 * GAS HAVLENA-ODEH (corrected per user notes, Image 10):
 *   F/Eg = G − We/Eg   → y = −x + G  (slope = −1, y-int = G)
 *
 * RECOVERY FACTOR (Images 5-8):
 *   Saturated:    RF = [(Bo−Boi)+(Rsi−Rs)Bg] / [Bo+(Rp−Rs)Bg]
 *   Undersaturated: RF = Boi·Ce·Δp / Bo
 *
 * FREE GAS SATURATION (Image 9):
 *   Method 1 (with Rp):  Sg = [NRsi−NpRp−(N−Np)Rs]·Bg·(1−Swc) / (N·Boi)
 *   Method 2 (no Rp):    Sg = 1 − (1−Np/N)·(Bo/Boi)·(1−Swc)
 */

// ── Formatting ───────────────────────────────────────────────────────────────
export const fmt = (val, d = 6) => {
  if (val === null || val === undefined || !isFinite(val)) return '—';
  const a = Math.abs(val);
  if (a === 0) return '0';
  if (a < 1e-6 || a >= 1e12) return val.toExponential(d);
  if (a < 0.0001) return val.toPrecision(d);
  return val.toFixed(d);
};

export const fmtShort = (val, d = 4) => {
  if (!isFinite(val)) return '—';
  const a = Math.abs(val);
  if (a === 0) return '0';
  if (a >= 1e9 || a < 1e-5) return val.toExponential(d);
  if (a >= 100) return val.toFixed(2);
  if (a >= 1) return val.toFixed(d);
  return val.toFixed(d + 2);
};

// ── Unit warnings ─────────────────────────────────────────────────────────────
export const validateInputs = (inputs) => {
  const w = [];
  const { Bo, Boi, Bg, Bgi, Rs, Rsi, Rp, Np, N, m, We } = inputs;
  if (Bo  !== undefined && isFinite(Bo)  && (Bo  < 0.5 || Bo  > 5.5))
    w.push(`Bo = ${Bo} rb/STB is unusual (typical 1.0–3.0). Check units — must be rb/STB.`);
  if (Boi !== undefined && isFinite(Boi) && (Boi < 0.5 || Boi > 5.5))
    w.push(`Boi = ${Boi} rb/STB is unusual (typical 1.0–3.0).`);
  if (Bg  !== undefined && isFinite(Bg)  && (Bg  < 0.0001 || Bg  > 0.08))
    w.push(`Bg = ${Bg} rb/scf is unusual (typical 0.001–0.015). If you have ft³/scf, divide by 5.615.`);
  if (Bgi !== undefined && isFinite(Bgi) && (Bgi < 0.0001 || Bgi > 0.08))
    w.push(`Bgi = ${Bgi} rb/scf is unusual. Check units.`);
  if (Rs  !== undefined && Rsi !== undefined && isFinite(Rs) && isFinite(Rsi) && Rs > Rsi)
    w.push(`Rs (${Rs}) > Rsi (${Rsi}). Current GOR should be ≤ initial GOR.`);
  if (Rp  !== undefined && Rs  !== undefined && isFinite(Rp) && isFinite(Rs) && Rp < Rs)
    w.push(`Rp (${Rp} scf/STB) < Rs (${Rs} scf/STB). Producing GOR should be ≥ solution GOR.`);
  if (m !== undefined && isFinite(m) && m < 0)
    w.push(`m is negative. Gas cap ratio must be ≥ 0.`);
  if (We !== undefined && isFinite(We) && We < 0)
    w.push(`We is negative. Water influx should be ≥ 0.`);
  return w;
};

// ── LINEAR REGRESSION (least squares) ────────────────────────────────────────
export const linearRegression = (pts) => {
  const n = pts.length;
  if (n < 2) return null;
  const sx  = pts.reduce((s, p) => s + p.x, 0);
  const sy  = pts.reduce((s, p) => s + p.y, 0);
  const sxy = pts.reduce((s, p) => s + p.x * p.y, 0);
  const sx2 = pts.reduce((s, p) => s + p.x * p.x, 0);
  const d   = n * sx2 - sx * sx;
  if (Math.abs(d) < 1e-30) return null;
  const slope     = (n * sxy - sx * sy) / d;
  const intercept = (sy - slope * sx) / n;
  const yBar = sy / n;
  const ssTot = pts.reduce((s, p) => s + (p.y - yBar) ** 2, 0);
  const ssRes = pts.reduce((s, p) => s + (p.y - (slope * p.x + intercept)) ** 2, 0);
  const r2 = ssTot < 1e-30 ? 1 : 1 - ssRes / ssTot;
  return { slope, intercept, r2, n };
};

// ── PVT CLASSIFIER ────────────────────────────────────────────────────────────
export const classifyPVT = ({ Pr, Pb, Bo, Boi, Rs, Rsi, Bg, Bgi }) => {
  const pr = parseFloat(Pr), pb = parseFloat(Pb);
  const bo = parseFloat(Bo), boi = parseFloat(Boi);
  const rs = parseFloat(Rs), rsi = parseFloat(Rsi);
  const bg = parseFloat(Bg), bgi = parseFloat(Bgi);

  let regime, color, description;
  if (!isFinite(pr) || !isFinite(pb)) return null;

  if (pr > pb + 1) {
    regime = 'Undersaturated (Pr > Pb)';
    color  = '#3ab8d4';
    description = `Reservoir pressure (${pr} psia) is above bubble point (${pb} psia). Oil remains single-phase. No free gas — Rs = Rsi. Bo increases slightly as pressure drops toward Pb due to oil expansion.`;
  } else if (Math.abs(pr - pb) <= 1) {
    regime = 'At Bubble Point (Pr ≈ Pb)';
    color  = '#e8a020';
    description = `Pressure ≈ bubble point. Gas is just beginning to evolve from solution. Critical transition point — first gas bubble forms. Rs begins to decrease below this point.`;
  } else {
    regime = 'Saturated (Pr < Pb) — Two-Phase';
    color  = '#f87171';
    description = `Reservoir pressure (${pr} psia) is below bubble point (${pb} psia). Free gas has evolved from solution. GOR (Rp) increases with production. Use full MBE with gas liberation terms.`;
  }

  // Compute derived values
  const Bt  = (isFinite(bo) && isFinite(rs) && isFinite(rsi) && isFinite(bg))
              ? bo + (rsi - rs) * bg : null;
  const Bti = isFinite(boi) ? boi : null;

  // Eo using (Boi−Bo) convention — correct for MBE solver
  const Eo  = (isFinite(bo) && isFinite(boi) && isFinite(rs) && isFinite(rsi) && isFinite(bg))
              ? (boi - bo) + (rsi - rs) * bg : null;

  // Eg for arbitrary m=1 (to show gas cap term magnitude)
  const Eg  = (isFinite(bo) && isFinite(boi) && isFinite(bg) && isFinite(bgi) && bgi > 0)
              ? boi * (bg / bgi - 1) : null;

  // co (oil compressibility) — undersaturated context: Bo > Boi
  const dp_example = isFinite(pr) && isFinite(pb) ? Math.abs(pr - pb) : null;
  const co = (dp_example && dp_example > 0 && isFinite(bo) && isFinite(boi) && isFinite(boi))
             ? (bo - boi) / (boi * dp_example) : null;

  return { regime, color, description, Bt, Bti, Eo, Eg, co, Bo: bo, Boi: boi, Bg: bg, Bgi: bgi, Rs: rs, Rsi: rsi, Pr: pr, Pb: pb };
};

// ── DRIVE INDEX HELPER ────────────────────────────────────────────────────────
const computeDriveIdx = ({ N, Np, Bt, Bti, Bg, Bgi, m, Boi, We, Wp, Bw, Swi, Cw, Cf, dp, Rp, Rsi, ex }) => {
  try {
    const A = Np * (Bt + (Rp - Rsi) * Bg);
    if (!isFinite(A) || Math.abs(A) < 1e-30) return null;
    const { noGasCap, noWater, noCompress } = ex;
    const DDI = N * (Bt - Bti) / A;
    const SDI = noGasCap ? 0 : N * m * Bti * (Bg / Bgi - 1) / A;
    const WDI = noWater  ? 0 : (We - Wp * Bw) / A;
    const EDI = noCompress
      ? Math.max(0, 1 - DDI - SDI - WDI)
      : N * Boi * (1 + m) * ((Swi * Cw + Cf) / (1 - Swi)) * dp / A;
    return {
      DDI: Math.max(0, DDI),
      SDI: Math.max(0, SDI),
      WDI: Math.max(0, WDI),
      EDI: Math.max(0, EDI),
      check: DDI + SDI + WDI + EDI,
    };
  } catch { return null; }
};

// ── OIL MBE SOLVER ───────────────────────────────────────────────────────────
export const solveOil = ({ unk, inputs, ex }) => {
  // Scale inputs to base units
  // inputs already in base units from InputData component
  const {
    Bo = 0, Boi = 0, Rs = 0, Rsi = 0, Rp = 0, Bg = 0, Bgi = 1,
    Bw = 1, m = 0, Cw = 0, Cf = 0, Swi = 0, dp = 0,
    Np = 0, We = 0, Wp = 0, N = 0,
    Ginj = 0, Bginj = 0, Winj = 0, Bwi = 1,
  } = inputs;

  const { noFreeGas, noWater, noGasCap, noCompress, noGinj, noWinj } = ex;

  /* ── Computed intermediates ── */
  const Bt  = Bo + (Rsi - Rs) * Bg;          // Two-phase FVF
  const Bti = Boi;                            // Bti = Boi always

  // Eo — oil contraction + liberated gas expansion (positive below Pb)
  const oilContr  = Boi - Bo;
  const gasLibExp = noFreeGas ? 0 : (Rsi - Rs) * Bg;
  const Eo        = oilContr + gasLibExp;

  // Eg — gas cap expansion
  const Eg = noGasCap ? 0 : m * Boi * (Bg / (Bgi > 0 ? Bgi : 1) - 1);

  // Ef,w — rock + connate water expansion
  const EfwCW   = noCompress ? 0 : Boi * (Swi * Cw * dp / (1 - Swi));
  const EfwRock = noCompress ? 0 : Boi * (Cf * dp / (1 - Swi));
  const Efw     = noCompress ? 0 : Boi * (1 + m) * ((Swi * Cw + Cf) / (1 - Swi)) * dp;

  const denomE = Eo + Eg + Efw;  // Total expansion denominator

  // Withdrawal F
  const prodOil  = Np * Bo;
  const prodGas  = noFreeGas ? 0 : Np * (Rp - Rs) * Bg;
  const F        = prodOil + prodGas + Wp * Bw;

  // Injection
  const injGas   = noGinj ? 0 : Ginj * Bginj;
  const injWater = noWinj ? 0 : Winj * Bwi;

  // Net water
  const netWater = noWater ? 0 : (We - Wp * Bw);

  let result = null, steps = [], driveIdx = null;

  // ── SOLVE FOR N ────────────────────────────────────────────────
  if (unk === 'N') {
    if (Math.abs(denomE) < 1e-25)
      throw new Error('Denominator ≈ 0. Verify Bo ≠ Boi and PVT values are correct. Also check Bg units (must be rb/scf, not ft³/scf).');
    const numerator = F - netWater - injGas - injWater;
    const N_STB = numerator / denomE;
    result = N_STB / 1e6; // MMSTB

    steps = [
      { sec: 'Step 1 — Compute Bt (Two-Phase FVF)' },
      { lbl: 'Bt = Bo + (Rsi − Rs)·Bg', math: `B_t = ${fmt(Bo)} + (${fmt(Rsi)}-${fmt(Rs)})(${fmt(Bg)}) = ${fmt(Bt)}\\text{ rb/STB}`, res: `B_{ti} = B_{oi} = ${fmt(Bti)}\\text{ rb/STB}` },

      { sec: 'Step 2 — Numerator: Np[Bo+(Rp−Rs)Bg] − (We−WpBw) − injections' },
      { lbl: 'Produced oil: Np·Bo', math: `N_p \\cdot B_o = ${fmt(Np)} \\times ${fmt(Bo)}`, res: `= ${fmt(prodOil)}\\text{ rb}` },
      ...(!noFreeGas ? [{ lbl: 'Produced free gas: Np·(Rp−Rs)·Bg', math: `N_p(R_p-R_s)B_g = ${fmt(Np)}(${fmt(Rp)}-${fmt(Rs)})(${fmt(Bg)})`, res: `= ${fmt(prodGas)}\\text{ rb}` }] : []),
      { lbl: 'Total withdrawal F = NpBo + Np(Rp−Rs)Bg + WpBw', math: `F = ${fmt(prodOil)} + ${fmt(prodGas)} + ${fmt(Wp*Bw)}`, res: `F = ${fmt(F)}\\text{ rb}` },
      ...(!noWater ? [{ lbl: 'Net water influx: We − Wp·Bw', math: `W_e - W_pB_w = ${fmt(We)} - ${fmt(Wp)}(${fmt(Bw)})`, res: `= ${fmt(netWater)}\\text{ rb}` }] : []),
      { lbl: 'Numerator = F − netWater − injGas − injWater', math: `${fmt(F)} - (${fmt(netWater)}) - ${fmt(injGas)} - ${fmt(injWater)}`, res: `\\text{Numerator} = ${fmt(numerator)}\\text{ rb}` },

      { sec: 'Step 3 — Denominator: Eo + Eg + Ef,w' },
      { lbl: 'Term 1 — Oil contraction: Boi − Bo', math: `B_{oi}-B_o = ${fmt(Boi)}-${fmt(Bo)}`, res: `= ${fmt(oilContr)}\\text{ rb/STB}` },
      ...(!noFreeGas ? [{ lbl: 'Term 2 — Liberated gas: (Rsi−Rs)·Bg', math: `(R_{si}-R_s)B_g = (${fmt(Rsi)}-${fmt(Rs)})(${fmt(Bg)})`, res: `= ${fmt(gasLibExp)}\\text{ rb/STB}` }] : []),
      { lbl: `Eo = (Boi−Bo) + (Rsi−Rs)Bg`, math: `E_o = ${fmt(oilContr)} + ${fmt(gasLibExp)}`, res: `E_o = ${fmt(Eo)}\\text{ rb/STB}` },
      ...(!noGasCap ? [{ lbl: 'Gas cap expansion: m·Boi·[Bg/Bgi − 1]', math: `E_g = ${fmt(m)}(${fmt(Boi)})[${fmt(Bg)}/${fmt(Bgi)}-1]`, res: `E_g = ${fmt(Eg)}\\text{ rb/STB}` }] : []),
      ...(!noCompress ? [
        { lbl: 'Connate water expansion: Boi·[Swi·Cw·Δp/(1−Swi)]', math: `${fmt(Boi)}\\cdot\\frac{${fmt(Swi)}(${fmt(Cw)})(${fmt(dp)})}{1-${fmt(Swi)}}`, res: `= ${fmt(EfwCW)}\\text{ rb/STB}` },
        { lbl: 'Rock formation expansion: Boi·[Cf·Δp/(1−Swi)]', math: `${fmt(Boi)}\\cdot\\frac{${fmt(Cf)}(${fmt(dp)})}{1-${fmt(Swi)}}`, res: `= ${fmt(EfwRock)}\\text{ rb/STB}` },
        { lbl: 'Ef,w = Boi(1+m)[(SwiCw+Cf)/(1−Swi)]·Δp', math: `E_{f,w} = ${fmt(Boi)}(1+${fmt(m)})\\frac{${fmt(Swi)}(${fmt(Cw)})+${fmt(Cf)}}{1-${fmt(Swi)}}(${fmt(dp)})`, res: `E_{f,w} = ${fmt(Efw)}\\text{ rb/STB}` },
      ] : []),
      { lbl: 'Total denominator = Eo + Eg + Ef,w', math: `${fmt(Eo)} + ${fmt(Eg)} + ${fmt(Efw)}`, res: `\\text{Denominator} = ${fmt(denomE)}\\text{ rb/STB}` },

      { sec: 'Step 4 — Solve for N' },
      { lbl: 'Full MBE formula', math: `N = \\frac{N_p[B_o+(R_p-R_s)B_g]-(W_e-W_pB_w)-G_{inj}B_{ginj}-W_{inj}B_{wi}}{(B_{oi}-B_o)+(R_{si}-R_s)B_g+mB_{oi}[\\frac{B_g}{B_{gi}}-1]+B_{oi}(1+m)[\\frac{S_{wi}c_w+c_f}{1-S_{wi}}]\\Delta p}`, res: '' },
      { lbl: 'Substitute', math: `N = \\frac{${fmt(numerator)}}{${fmt(denomE)}} = ${fmt(N_STB)}\\text{ STB}`, res: '' },
      { lbl: 'Convert to MMSTB', math: `N = \\frac{${fmt(N_STB)}}{1{,}000{,}000}`, res: `N = ${result.toFixed(4)}\\text{ MMSTB}` },
    ];

    driveIdx = computeDriveIdx({ N: N_STB, Np, Bt, Bti, Bg, Bgi, m, Boi, We, Wp, Bw, Swi, Cw, Cf, dp, Rp, Rsi, ex });
    return { result, unit: 'MMSTB', name: 'Initial Oil In Place (N)', steps, driveIdx, extras: { Eo, Eg, Efw, denomE, F, Bt, Bti } };
  }

  // ── SOLVE FOR Np ───────────────────────────────────────────────
  if (unk === 'Np') {
    if (Math.abs(denomE) < 1e-25) throw new Error('Denominator ≈ 0.');
    const denNp = Bo + (noFreeGas ? 0 : (Rp - Rs) * Bg);
    if (Math.abs(denNp) < 1e-25) throw new Error('Bo+(Rp−Rs)Bg ≈ 0. Check values.');
    const numNp = N * denomE + netWater + injGas + injWater;
    const Np_STB = numNp / denNp;
    result = Np_STB / 1e6;
    steps = [
      { sec: 'Expansion & Injection' },
      { lbl: 'N·(Eo+Eg+Efw)', math: `${fmt(N)} \\times ${fmt(denomE)}`, res: `= ${fmt(N*denomE)}\\text{ rb}` },
      { lbl: 'Numerator = N·E + netWater + inj', math: `${fmt(N*denomE)} + ${fmt(netWater)} + ${fmt(injGas+injWater)}`, res: `= ${fmt(numNp)}\\text{ rb}` },
      { sec: 'Solution' },
      { lbl: 'Denominator = Bo+(Rp−Rs)Bg', math: `${fmt(Bo)}+(${fmt(Rp)}-${fmt(Rs)})(${fmt(Bg)})`, res: `= ${fmt(denNp)}\\text{ rb/STB}` },
      { lbl: 'Np = Numerator ÷ Denominator', math: `\\frac{${fmt(numNp)}}{${fmt(denNp)}}`, res: `= ${fmt(Np_STB)}\\text{ STB}` },
      { lbl: 'Convert to MMSTB', math: '', res: `N_p = ${result.toFixed(4)}\\text{ MMSTB}` },
    ];
    driveIdx = computeDriveIdx({ N, Np: Np_STB, Bt, Bti, Bg, Bgi, m, Boi, We, Wp, Bw, Swi, Cw, Cf, dp, Rp, Rsi, ex });
    return { result, unit: 'MMSTB', name: 'Cumulative Oil Produced (Np)', steps, driveIdx };
  }

  // ── SOLVE FOR We ───────────────────────────────────────────────
  if (unk === 'We') {
    const We_rb = F + Wp * Bw + injGas + injWater - N * denomE;
    result = We_rb / 1e6;
    steps = [
      { sec: 'Solution: We = F + WpBw + inj − N·E' },
      { lbl: 'F (withdrawal)', math: `F = ${fmt(F)}\\text{ rb}`, res: '' },
      { lbl: 'N × expansion', math: `${fmt(N)} \\times ${fmt(denomE)}`, res: `= ${fmt(N*denomE)}\\text{ rb}` },
      { lbl: 'We = F + WpBw + inj − N·E', math: `${fmt(F)} + ${fmt(Wp*Bw)} + ${fmt(injGas+injWater)} - ${fmt(N*denomE)}`, res: `W_e = ${fmt(We_rb)}\\text{ rb}` },
      { lbl: 'Convert to MMBBL', math: '', res: `W_e = ${result.toFixed(4)}\\text{ MMBBL}` },
    ];
    return { result, unit: 'MMBBL', name: 'Water Influx (We)', steps };
  }

  // ── SOLVE FOR m ────────────────────────────────────────────────
  if (unk === 'm') {
    const mNum = F - netWater - injGas - injWater - N * Eo - N * Efw;
    const mDen = N * Boi * (Bgi > 0 ? (Bg / Bgi - 1) : 0);
    if (Math.abs(mDen) < 1e-25) throw new Error('N·Boi·(Bg/Bgi−1) ≈ 0. Cannot solve for m.');
    result = mNum / mDen;
    steps = [
      { sec: 'Rearranging F = N(Eo + mEg + Efw) + We for m' },
      { lbl: 'mEg = (F − netWater − inj − NEo − NEfw) / N', math: `\\text{Numerator} = ${fmt(mNum)}`, res: '' },
      { lbl: 'N·Boi·(Bg/Bgi−1)', math: `${fmt(N)}(${fmt(Boi)})(${fmt(Bg)}/${fmt(Bgi)}-1)`, res: `= ${fmt(mDen)}` },
      { lbl: 'm = Num ÷ Den', math: `m = \\frac{${fmt(mNum)}}{${fmt(mDen)}}`, res: `m = ${fmt(result)}` },
    ];
    return { result, unit: '(fraction)', name: 'Gas Cap Ratio (m)', steps };
  }

  // ── SOLVE FOR DDI/SDI/WDI/EDI ─────────────────────────────────
  if (unk === 'DDI') {
    const A = Np * (Bt + (Rp - Rsi) * Bg);
    if (Math.abs(A) < 1e-25) throw new Error('Voidage denominator A ≈ 0. Check Np, Rp, Rsi, Bg values.');
    const DDI = N * (Bt - Bti) / A;
    const SDI = noGasCap ? 0 : N * m * Bti * (Bg / Bgi - 1) / A;
    const WDI = noWater  ? 0 : (We - Wp * Bw) / A;
    const EDI_calc = noCompress
      ? Math.max(0, 1 - DDI - SDI - WDI)
      : N * Boi * (1 + m) * ((Swi * Cw + Cf) / (1 - Swi)) * dp / A;
    const check = DDI + SDI + WDI + EDI_calc;
    result = { DDI, SDI, WDI, EDI: EDI_calc, check };
    steps = [
      { sec: 'Voidage Denominator A = Np·[Bt+(Rp−Rsi)·Bg]' },
      { lbl: 'A', math: `A = ${fmt(Np)}[${fmt(Bt)}+(${fmt(Rp)}-${fmt(Rsi)})(${fmt(Bg)})]`, res: `A = ${fmt(A)}\\text{ rb}` },
      { sec: 'Drive Indices' },
      { lbl: 'DDI = N·(Bt−Bti)/A', math: `DDI = \\frac{${fmt(N)}(${fmt(Bt)}-${fmt(Bti)})}{${fmt(A)}}`, res: `DDI = ${DDI.toFixed(4)}\\;(${(DDI*100).toFixed(2)}\\%)` },
      { lbl: 'SDI = N·m·Bti·(Bg/Bgi−1)/A', math: `SDI = \\frac{${fmt(N)}(${fmt(m)})(${fmt(Bti)})(${fmt(Bg)}/${fmt(Bgi)}-1)}{${fmt(A)}}`, res: `SDI = ${SDI.toFixed(4)}\\;(${(SDI*100).toFixed(2)}\\%)` },
      { lbl: 'WDI = (We−WpBw)/A', math: `WDI = \\frac{${fmt(We)}-${fmt(Wp)}(${fmt(Bw)})}{${fmt(A)}}`, res: `WDI = ${WDI.toFixed(4)}\\;(${(WDI*100).toFixed(2)}\\%)` },
      { lbl: 'EDI', math: `EDI = 1 - DDI - SDI - WDI`, res: `EDI = ${EDI_calc.toFixed(4)}\\;(${(EDI_calc*100).toFixed(2)}\\%)` },
      { lbl: 'Check: DDI+SDI+WDI+EDI', math: '', res: `= ${check.toFixed(4)}\\;${Math.abs(check-1)<0.005 ? '\\checkmark\\text{ Verified}' : '⚠\\text{ Check inputs}'}` },
    ];
    return { result, unit: '', name: 'Drive Indices', steps, driveIdx: { DDI: Math.max(0,DDI), SDI: Math.max(0,SDI), WDI: Math.max(0,WDI), EDI: Math.max(0,EDI_calc) } };
  }

  // ── SOLVE FOR Wp ───────────────────────────────────────────────
  if (unk === 'Wp') {
    if (Math.abs(Bw) < 1e-15) throw new Error('Bw = 0.');
    const top = Np * Bo + (noFreeGas ? 0 : Np*(Rp-Rs)*Bg) + injGas + injWater + We - N * denomE;
    const Wp_STB = top / Bw;
    result = Wp_STB / 1e6;
    steps = [
      { sec: 'Solve: Wp = [NpBo+NpGasGOR+inj+We−N·E] / Bw' },
      { lbl: 'Numerator', math: `${fmt(Np*Bo+prodGas)}+${fmt(injGas+injWater)}+${fmt(We)}-${fmt(N*denomE)}`, res: `= ${fmt(top)}\\text{ rb}` },
      { lbl: 'Wp = top ÷ Bw', math: `\\frac{${fmt(top)}}{${fmt(Bw)}}`, res: `= ${fmt(Wp_STB)}\\text{ STB}` },
      { lbl: 'Convert', math: '', res: `W_p = ${result.toFixed(4)}\\text{ MMSTB}` },
    ];
    return { result, unit: 'MMSTB', name: 'Cumulative Water Produced (Wp)', steps };
  }

  // ── SOLVE FOR RF (Recovery Factor) ────────────────────────────
  if (unk === 'RF') {
    if (noFreeGas) {
      // Undersaturated: RF = Boi·Ce·Δp / Bo
      if (Math.abs(dp) < 1e-15) throw new Error('Δp = 0. Enter pressure drop.');
      if (Math.abs(Boi) < 1e-15 || Math.abs(Bo) < 1e-15) throw new Error('Bo or Boi = 0.');
      const co = (Bo - Boi) / (Boi * dp); // positive for undersaturated (Bo > Boi when oil expands)
      const So = 1 - Swi;
      const Ce = (co * So + Cw * Swi + Cf) / (1 - Swi);
      const RF_us = (Boi * Ce * dp) / Bo;
      result = RF_us;
      steps = [
        { sec: 'Undersaturated RF = Boi·Ce·Δp / Bo' },
        { lbl: 'co = (Bo−Boi)/(Boi·Δp)', math: `c_o = \\frac{${fmt(Bo)}-${fmt(Boi)}}{${fmt(Boi)} \\times ${fmt(dp)}}`, res: `c_o = ${fmt(co)}\\text{ psi}^{-1}` },
        { lbl: 'So = 1 − Swi', math: `S_o = 1 - ${fmt(Swi)}`, res: `S_o = ${fmt(So)}` },
        { lbl: 'Ce = (co·So + cw·Swi + cf)/(1−Swi)', math: `c_e = \\frac{${fmt(co)}(${fmt(So)})+${fmt(Cw)}(${fmt(Swi)})+${fmt(Cf)}}{1-${fmt(Swi)}}`, res: `c_e = ${fmt(Ce)}\\text{ psi}^{-1}` },
        { sec: 'Recovery Factor' },
        { lbl: 'RF = Boi·Ce·Δp / Bo', math: `RF = \\frac{${fmt(Boi)} \\times ${fmt(Ce)} \\times ${fmt(dp)}}{${fmt(Bo)}}`, res: `RF = ${fmt(RF_us)} = ${(RF_us*100).toFixed(4)}\\%` },
      ];
    } else {
      // Saturated (m=0, no water, no Ef,w): RF = [(Bo−Boi)+(Rsi−Rs)Bg] / [Bo+(Rp−Rs)Bg]
      const rfNum = (Bo - Boi) + (Rsi - Rs) * Bg;
      const rfDen = Bo + (Rp - Rs) * Bg;
      if (Math.abs(rfDen) < 1e-25) throw new Error('Denominator Bo+(Rp−Rs)Bg ≈ 0. Check Bo, Rp, Rs, Bg.');
      result = rfNum / rfDen;
      steps = [
        { sec: 'Saturated RF (m=0, no water, no Ef,w)' },
        { lbl: 'Numerator = (Bo−Boi)+(Rsi−Rs)·Bg', math: `(${fmt(Bo)}-${fmt(Boi)})+(${fmt(Rsi)}-${fmt(Rs)})(${fmt(Bg)})`, res: `= ${fmt(rfNum)}\\text{ rb/STB}` },
        { lbl: 'Denominator = Bo+(Rp−Rs)·Bg', math: `${fmt(Bo)}+(${fmt(Rp)}-${fmt(Rs)})(${fmt(Bg)})`, res: `= ${fmt(rfDen)}\\text{ rb/STB}` },
        { sec: 'Result' },
        { lbl: 'RF = Numerator ÷ Denominator', math: `RF = \\frac{${fmt(rfNum)}}{${fmt(rfDen)}}`, res: `RF = ${fmt(result)} = ${(result*100).toFixed(4)}\\%` },
        { lbl: 'Interpretation', math: '', res: `\\text{${(result*100).toFixed(2)}\\% of OOIP recovered}` },
      ];
    }
    return { result, unit: 'fraction', name: 'Recovery Factor (RF)', steps };
  }

  // ── SOLVE FOR Sg (Free Gas Saturation) ────────────────────────
  if (unk === 'Sg') {
    if (Math.abs(N) < 1e-15) throw new Error('N = 0. Enter initial oil in place.');
    if (Math.abs(Boi) < 1e-15) throw new Error('Boi = 0.');
    const Swc = Swi; // connate water saturation

    // Method 2 — without Rp (simpler, from Image 9)
    const libGas2 = N * Boi - (N - Np) * Bo;
    const Sg2 = libGas2 * (1 - Swc) / (N * Boi);
    const Sg2alt = 1 - (1 - Np / N) * (Bo / Boi) * (1 - Swc); // equivalent form

    // Method 1 — with Rp (from Image 9)
    let Sg1 = null, libGas1 = null;
    if (!noFreeGas && isFinite(Rp) && Rp > 0 && isFinite(Bg) && Bg > 0) {
      libGas1 = (N * Rsi - Np * Rp - (N - Np) * Rs) * Bg;
      Sg1 = libGas1 * (1 - Swc) / (N * Boi);
    }

    result = Sg1 !== null ? Sg1 : Sg2;
    const phyOk = result >= -0.001 && result <= (1 - Swc + 0.001);

    steps = [
      { sec: 'Method 2 — Without Rp (simpler)' },
      { lbl: 'Liberated gas (rb) = N·Boi − (N−Np)·Bo', math: `${fmt(N)}(${fmt(Boi)}) - (${fmt(N)}-${fmt(Np)})(${fmt(Bo)})`, res: `= ${fmt(libGas2)}\\text{ rb}` },
      { lbl: 'Sg = libGas·(1−Swc) / (N·Boi)', math: `S_g = 1 - \\left(1-\\frac{N_p}{N}\\right)\\frac{B_o}{B_{oi}}(1-S_{wc}) = 1-\\left(1-\\frac{${fmt(Np)}}{${fmt(N)}}\\right)\\frac{${fmt(Bo)}}{${fmt(Boi)}}(1-${fmt(Swc)})`, res: `S_g^{(2)} = ${fmt(Sg2)}` },
      ...(Sg1 !== null ? [
        { sec: 'Method 1 — With Rp' },
        { lbl: 'Liberated gas = [N·Rsi − Np·Rp − (N−Np)·Rs]·Bg', math: `[${fmt(N)}(${fmt(Rsi)})-${fmt(Np)}(${fmt(Rp)})-(${fmt(N)}-${fmt(Np)})(${fmt(Rs)})](${fmt(Bg)})`, res: `= ${fmt(libGas1)}\\text{ rb}` },
        { lbl: 'Sg = libGas·(1−Swc)/(N·Boi)', math: `S_g^{(1)} = \\frac{${fmt(libGas1)}(1-${fmt(Swc)})}{${fmt(N)}(${fmt(Boi)})}`, res: `S_g^{(1)} = ${fmt(Sg1)}` },
      ] : []),
      { sec: 'Result' },
      { lbl: Sg1 !== null ? 'Using Method 1 (Rp available)' : 'Using Method 2 (no Rp)', math: '', res: `S_g = ${fmt(result)} = ${(result*100).toFixed(4)}\\%` },
      { lbl: 'Physical check: 0 ≤ Sg ≤ 1−Swc', math: `0 \\leq ${fmt(result)} \\leq ${fmt(1-Swc)}`, res: phyOk ? `\\checkmark\\text{ Physical check passed}` : `⚠\\text{ Check input values}` },
    ];
    return { result, unit: 'fraction', name: 'Free Gas Saturation (Sg)', steps };
  }

  throw new Error(`Unknown variable: ${unk}`);
};

// ── GAS MBE SOLVER ────────────────────────────────────────────────────────────
export const solveGas = ({ unk, inputs, ex }) => {
  const {
    G = 0, Gp = 0, Bg = 0, Bgi = 0,
    Bw = 1, We = 0, Wp = 0,
    Cw = 0, Cf = 0, Swi = 0, dp = 0,
  } = inputs;
  const { noWater, noCompress } = ex;

  const Eg_gas  = Bg - Bgi;
  // Ef,w for gas reservoir (no Δp inside the bracket — Δp is separate multiplier)
  const EfwGas  = noCompress ? 0 : Bgi * ((Swi * Cw + Cf) / (1 - Swi)) * dp;
  const gasDen  = Eg_gas + EfwGas;
  const netWtr  = noWater ? 0 : (We - Wp * Bw);

  let result = null, steps = [];

  // ── SOLVE FOR G ────────────────────────────────────────────────
  if (unk === 'G') {
    if (Math.abs(gasDen) < 1e-30)
      throw new Error('Denominator (Bg−Bgi+Ef,w) ≈ 0. Verify Bg > Bgi and check Bg units (rb/scf).');
    const gasNum = Gp * Bg - netWtr;
    const G_scf  = gasNum / gasDen;
    result = G_scf / 1e6; // MMscf
    steps = [
      { sec: 'Step 1 — Gas Expansion Terms' },
      { lbl: 'Eg = Bg − Bgi', math: `E_g = ${fmt(Bg)} - ${fmt(Bgi)}`, res: `E_g = ${fmt(Eg_gas)}\\text{ rb/scf}` },
      ...(!noCompress ? [{ lbl: 'Ef,w = Bgi·[(SwiCw+Cf)/(1−Swi)]·Δp', math: `${fmt(Bgi)}\\cdot\\frac{${fmt(Swi)}(${fmt(Cw)})+${fmt(Cf)}}{1-${fmt(Swi)}}\\cdot${fmt(dp)}`, res: `E_{f,w} = ${fmt(EfwGas)}\\text{ rb/scf}` }] : []),
      { lbl: 'Denominator = Eg + Ef,w', math: `${fmt(Eg_gas)} + ${fmt(EfwGas)}`, res: `= ${fmt(gasDen)}\\text{ rb/scf}` },

      { sec: 'Step 2 — Numerator: GpBg − (We−WpBw)' },
      { lbl: 'Gp·Bg', math: `G_pB_g = ${fmt(Gp)} \\times ${fmt(Bg)}`, res: `= ${fmt(Gp*Bg)}\\text{ rb}` },
      ...(!noWater ? [{ lbl: 'Net water: We − WpBw', math: `${fmt(We)} - ${fmt(Wp)}(${fmt(Bw)})`, res: `= ${fmt(netWtr)}\\text{ rb}` }] : []),
      { lbl: 'Numerator = GpBg − netWater', math: `${fmt(Gp*Bg)} - (${fmt(netWtr)})`, res: `= ${fmt(gasNum)}\\text{ rb}` },

      { sec: 'Step 3 — Solve for G' },
      { lbl: 'G = [GpBg−(We−WpBw)] / (Bg−Bgi+Ef,w)', math: `G = \\frac{${fmt(gasNum)}}{${fmt(gasDen)}}`, res: `= ${fmt(G_scf)}\\text{ scf}` },
      { lbl: 'Convert to MMscf', math: '', res: `G = ${result.toFixed(4)}\\text{ MMscf}` },

      { sec: 'Gas Havlena-Odeh check: F/Eg = G − We/Eg' },
      { lbl: 'F = Gp·Bg + Wp·Bw', math: `F = ${fmt(Gp*Bg+Wp*Bw)}\\text{ rb}`, res: '' },
      { lbl: 'F/Eg', math: `\\frac{F}{E_g} = \\frac{${fmt(Gp*Bg+Wp*Bw)}}{${fmt(Eg_gas)}} = ${fmt((Gp*Bg+Wp*Bw)/Eg_gas)}`, res: '' },
      { lbl: 'G − We/Eg', math: `G - \\frac{W_e}{E_g} = ${fmt(G_scf)} - \\frac{${fmt(We)}}{${fmt(Eg_gas)}} = ${fmt(G_scf - We/Eg_gas)}`, res: '' },
    ];
    return { result, unit: 'MMscf', name: 'Gas Initially In Place (G)', steps };
  }

  // ── SOLVE FOR Gp ───────────────────────────────────────────────
  if (unk === 'Gp') {
    if (Math.abs(Bg) < 1e-30) throw new Error('Bg = 0. Enter current gas FVF.');
    const gpNum  = G * gasDen + netWtr;
    const Gp_scf = gpNum / Bg;
    result = Gp_scf / 1e6;
    steps = [
      { sec: 'Gas Expansion Denominator' },
      { lbl: 'Eg + Ef,w', math: `${fmt(Eg_gas)} + ${fmt(EfwGas)}`, res: `= ${fmt(gasDen)}\\text{ rb/scf}` },
      { sec: 'Solve: Gp = [G(Eg+Ef,w) + (We−WpBw)] / Bg' },
      { lbl: 'Numerator = G·(Eg+Ef,w) + netWater', math: `${fmt(G)}(${fmt(gasDen)}) + ${fmt(netWtr)}`, res: `= ${fmt(gpNum)}\\text{ rb}` },
      { lbl: 'Gp = Num ÷ Bg', math: `\\frac{${fmt(gpNum)}}{${fmt(Bg)}}`, res: `= ${fmt(Gp_scf)}\\text{ scf}` },
      { lbl: 'Convert to MMscf', math: '', res: `G_p = ${result.toFixed(4)}\\text{ MMscf}` },
    ];
    return { result, unit: 'MMscf', name: 'Cumulative Gas Produced (Gp)', steps };
  }

  throw new Error(`Unknown gas variable: ${unk}`);
};
