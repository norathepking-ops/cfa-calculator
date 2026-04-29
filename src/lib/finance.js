// ============================================================
// Core Financial Math — mirrors BA II Plus behavior
// All TVM uses cash-flow sign convention: outflow = negative
// ============================================================

// ---- TVM ----
// Solves: PV*(1+i)^N + PMT*((1+i)^N - 1)/i*(1 + i*type) + FV = 0
// where i = I/Y / (100 * P/Y) per period, N is number of periods
// type: 0 = END, 1 = BEGIN

const EPS = 1e-10
const MAX_ITER = 200

function fvFactor(i, n) {
  return Math.pow(1 + i, n)
}

function annuityPV(i, n, type = 0) {
  if (Math.abs(i) < EPS) return n
  return ((1 - Math.pow(1 + i, -n)) / i) * (1 + i * type)
}

function annuityFV(i, n, type = 0) {
  if (Math.abs(i) < EPS) return n
  return ((Math.pow(1 + i, n) - 1) / i) * (1 + i * type)
}

// Solve for FV given N, I, PV, PMT
export function solveFV({ n, i, pv, pmt, type = 0 }) {
  if (Math.abs(i) < EPS) return -(pv + pmt * n)
  const f = fvFactor(i, n)
  return -(pv * f + pmt * (1 + i * type) * (f - 1) / i)
}

// Solve for PV
export function solvePV({ n, i, pmt, fv, type = 0 }) {
  if (Math.abs(i) < EPS) return -(fv + pmt * n)
  const f = fvFactor(i, n)
  return -(fv + pmt * (1 + i * type) * (f - 1) / i) / f
}

// Solve for PMT
export function solvePMT({ n, i, pv, fv, type = 0 }) {
  if (Math.abs(i) < EPS) return -(pv + fv) / n
  const f = fvFactor(i, n)
  return -(pv * f + fv) / ((1 + i * type) * (f - 1) / i)
}

// Solve for N
export function solveN({ i, pv, pmt, fv, type = 0 }) {
  if (Math.abs(i) < EPS) {
    if (Math.abs(pmt) < EPS) return NaN
    return -(pv + fv) / pmt
  }
  const a = pmt * (1 + i * type) / i
  const num = a - fv
  const den = pv + a
  if (num / den <= 0) return NaN
  return Math.log(num / den) / Math.log(1 + i)
}

// Solve for I (per period rate) using Newton-Raphson
export function solveRate({ n, pv, pmt, fv, type = 0, guess = 0.01 }) {
  let i = guess
  for (let k = 0; k < MAX_ITER; k++) {
    const f = fvFactor(i, n)
    const tvmEq = pv * f + pmt * (1 + i * type) * (f - 1) / i + fv
    // Numerical derivative
    const di = i * 1e-6 + 1e-10
    const f2 = fvFactor(i + di, n)
    const tvmEq2 = pv * f2 + pmt * (1 + (i + di) * type) * (f2 - 1) / (i + di) + fv
    const deriv = (tvmEq2 - tvmEq) / di
    if (Math.abs(deriv) < EPS) break
    const next = i - tvmEq / deriv
    if (Math.abs(next - i) < 1e-12) return next
    i = next
    if (i <= -1) i = -0.999999
  }
  return i
}

// ---- NPV / IRR ----
export function npv(rate, cashFlows) {
  // cashFlows[0] = CF0, cashFlows[1] = CF1, ...
  let v = 0
  for (let t = 0; t < cashFlows.length; t++) {
    v += cashFlows[t] / Math.pow(1 + rate, t)
  }
  return v
}

export function irr(cashFlows, guess = 0.1) {
  // Use Newton-Raphson
  let r = guess
  for (let k = 0; k < MAX_ITER; k++) {
    let f = 0, df = 0
    for (let t = 0; t < cashFlows.length; t++) {
      const denom = Math.pow(1 + r, t)
      f += cashFlows[t] / denom
      if (t > 0) df -= t * cashFlows[t] / Math.pow(1 + r, t + 1)
    }
    if (Math.abs(df) < EPS) break
    const next = r - f / df
    if (Math.abs(next - r) < 1e-10) return next
    r = next
    if (r <= -1) r = -0.999
  }
  return r
}

export function mirr(cashFlows, financeRate, reinvestRate) {
  const n = cashFlows.length - 1
  let pvNeg = 0, fvPos = 0
  for (let t = 0; t < cashFlows.length; t++) {
    if (cashFlows[t] < 0) pvNeg += cashFlows[t] / Math.pow(1 + financeRate, t)
    else if (cashFlows[t] > 0) fvPos += cashFlows[t] * Math.pow(1 + reinvestRate, n - t)
  }
  if (pvNeg === 0 || fvPos === 0) return NaN
  return Math.pow(fvPos / -pvNeg, 1 / n) - 1
}

// Discounted payback period
export function discountedPayback(cashFlows, rate) {
  let cum = 0
  for (let t = 0; t < cashFlows.length; t++) {
    const dcf = cashFlows[t] / Math.pow(1 + rate, t)
    const prev = cum
    cum += dcf
    if (cum >= 0 && prev < 0) {
      return (t - 1) + (-prev / dcf)
    }
  }
  return NaN
}

export function paybackPeriod(cashFlows) {
  let cum = 0
  for (let t = 0; t < cashFlows.length; t++) {
    const prev = cum
    cum += cashFlows[t]
    if (cum >= 0 && prev < 0) {
      return (t - 1) + (-prev / cashFlows[t])
    }
  }
  return NaN
}

// ---- Bond ----
// Price a bond given coupon rate (%), YTM (%), N periods, face value, coupons per year
// Conforms to CFA convention
export function bondPrice({ couponRate, ytm, periods, face = 100, freq = 2 }) {
  const c = (couponRate / 100) * face / freq
  const y = (ytm / 100) / freq
  if (Math.abs(y) < EPS) return c * periods + face
  const pvCoupons = c * (1 - Math.pow(1 + y, -periods)) / y
  const pvFace = face / Math.pow(1 + y, periods)
  return pvCoupons + pvFace
}

// Solve for YTM given price
export function bondYTM({ price, couponRate, periods, face = 100, freq = 2, guess = 0.05 }) {
  let y = guess / freq
  for (let k = 0; k < MAX_ITER; k++) {
    const c = (couponRate / 100) * face / freq
    const f = (1 + y)
    const pv = c * (1 - Math.pow(f, -periods)) / y + face / Math.pow(f, periods)
    // derivative
    const dy = y * 1e-6 + 1e-10
    const y2 = y + dy
    const pv2 = c * (1 - Math.pow(1 + y2, -periods)) / y2 + face / Math.pow(1 + y2, periods)
    const deriv = (pv2 - pv) / dy
    if (Math.abs(deriv) < EPS) break
    const next = y - (pv - price) / deriv
    if (Math.abs(next - y) < 1e-12) return next * freq * 100
    y = next
    if (y <= -1) y = -0.999
  }
  return y * freq * 100
}

// Macaulay & Modified Duration, Convexity
export function bondAnalytics({ couponRate, ytm, periods, face = 100, freq = 2 }) {
  const c = (couponRate / 100) * face / freq
  const y = (ytm / 100) / freq
  let price = 0, weightedT = 0, convexSum = 0
  for (let t = 1; t <= periods; t++) {
    const cf = t === periods ? c + face : c
    const pvcf = cf / Math.pow(1 + y, t)
    price += pvcf
    weightedT += t * pvcf
    convexSum += t * (t + 1) * pvcf
  }
  const macaulay = (weightedT / price) / freq // in years
  const modified = macaulay / (1 + y)
  const convexity = (convexSum / price) / Math.pow(1 + y, 2) / (freq * freq)
  return { price, macaulay, modified, convexity }
}

// ---- Depreciation ----
export function straightLine({ cost, salvage, life }) {
  const annual = (cost - salvage) / life
  const schedule = []
  let bv = cost
  for (let y = 1; y <= life; y++) {
    bv -= annual
    schedule.push({ year: y, depreciation: annual, accumulated: annual * y, bookValue: bv })
  }
  return schedule
}

export function decliningBalance({ cost, salvage, life, factor = 2 }) {
  const rate = factor / life
  const schedule = []
  let bv = cost
  let acc = 0
  for (let y = 1; y <= life; y++) {
    let dep = bv * rate
    if (bv - dep < salvage) dep = bv - salvage
    if (dep < 0) dep = 0
    acc += dep
    bv -= dep
    schedule.push({ year: y, depreciation: dep, accumulated: acc, bookValue: bv })
  }
  return schedule
}

export function sumOfYearsDigits({ cost, salvage, life }) {
  const sumDigits = (life * (life + 1)) / 2
  const schedule = []
  let acc = 0, bv = cost
  for (let y = 1; y <= life; y++) {
    const dep = ((life - y + 1) / sumDigits) * (cost - salvage)
    acc += dep
    bv -= dep
    schedule.push({ year: y, depreciation: dep, accumulated: acc, bookValue: bv })
  }
  return schedule
}

// ---- Interest Conversion ----
export function nomToEff(nom, c) {
  return (Math.pow(1 + nom / 100 / c, c) - 1) * 100
}
export function effToNom(eff, c) {
  return (Math.pow(1 + eff / 100, 1 / c) - 1) * c * 100
}

// ---- Statistics ----
export function descriptiveStats(data) {
  if (!data.length) return null
  const n = data.length
  const sum = data.reduce((a, b) => a + b, 0)
  const mean = sum / n
  const variance = data.reduce((a, b) => a + (b - mean) ** 2, 0) / n
  const sampleVar = n > 1 ? data.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1) : 0
  const sorted = [...data].sort((a, b) => a - b)
  const median = n % 2 === 0 ? (sorted[n / 2 - 1] + sorted[n / 2]) / 2 : sorted[Math.floor(n / 2)]
  return {
    n, sum, mean, median,
    min: sorted[0], max: sorted[n - 1],
    variance, stdDev: Math.sqrt(variance),
    sampleVariance: sampleVar, sampleStdDev: Math.sqrt(sampleVar)
  }
}

// Simple linear regression y = a + b*x
export function linearRegression(x, y) {
  const n = x.length
  if (n < 2 || y.length !== n) return null
  const sumX = x.reduce((a, b) => a + b, 0)
  const sumY = y.reduce((a, b) => a + b, 0)
  const meanX = sumX / n, meanY = sumY / n
  let sxx = 0, sxy = 0, syy = 0
  for (let i = 0; i < n; i++) {
    sxx += (x[i] - meanX) ** 2
    syy += (y[i] - meanY) ** 2
    sxy += (x[i] - meanX) * (y[i] - meanY)
  }
  const slope = sxy / sxx
  const intercept = meanY - slope * meanX
  const r = sxy / Math.sqrt(sxx * syy)
  const r2 = r * r
  return { slope, intercept, r, r2, n }
}

// ---- Black-Scholes (CFA L2 derivatives) ----
function normCDF(x) {
  // Abramowitz & Stegun approximation
  const a1 = 0.254829592, a2 = -0.284496736, a3 = 1.421413741
  const a4 = -1.453152027, a5 = 1.061405429, p = 0.3275911
  const sign = x < 0 ? -1 : 1
  const ax = Math.abs(x) / Math.sqrt(2)
  const t = 1.0 / (1.0 + p * ax)
  const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-ax * ax)
  return 0.5 * (1.0 + sign * y)
}

export function blackScholes({ S, K, r, q, T, sigma, type = 'call' }) {
  // S: spot, K: strike, r: rf rate (decimal), q: dividend yield, T: time in years, sigma: vol
  if (T <= 0 || sigma <= 0) {
    const intrinsic = type === 'call' ? Math.max(S - K, 0) : Math.max(K - S, 0)
    return { price: intrinsic, d1: NaN, d2: NaN, delta: NaN, gamma: NaN, vega: NaN, theta: NaN, rho: NaN }
  }
  const d1 = (Math.log(S / K) + (r - q + 0.5 * sigma * sigma) * T) / (sigma * Math.sqrt(T))
  const d2 = d1 - sigma * Math.sqrt(T)
  const Nd1 = normCDF(d1), Nd2 = normCDF(d2)
  const nd1 = Math.exp(-d1 * d1 / 2) / Math.sqrt(2 * Math.PI)

  let price, delta, theta, rho
  if (type === 'call') {
    price = S * Math.exp(-q * T) * Nd1 - K * Math.exp(-r * T) * Nd2
    delta = Math.exp(-q * T) * Nd1
    theta = (-S * nd1 * sigma * Math.exp(-q * T) / (2 * Math.sqrt(T))
             - r * K * Math.exp(-r * T) * Nd2 + q * S * Math.exp(-q * T) * Nd1)
    rho = K * T * Math.exp(-r * T) * Nd2
  } else {
    price = K * Math.exp(-r * T) * normCDF(-d2) - S * Math.exp(-q * T) * normCDF(-d1)
    delta = -Math.exp(-q * T) * normCDF(-d1)
    theta = (-S * nd1 * sigma * Math.exp(-q * T) / (2 * Math.sqrt(T))
             + r * K * Math.exp(-r * T) * normCDF(-d2) - q * S * Math.exp(-q * T) * normCDF(-d1))
    rho = -K * T * Math.exp(-r * T) * normCDF(-d2)
  }
  const gamma = Math.exp(-q * T) * nd1 / (S * sigma * Math.sqrt(T))
  const vega = S * Math.exp(-q * T) * nd1 * Math.sqrt(T)
  return { price, d1, d2, delta, gamma, vega: vega / 100, theta: theta / 365, rho: rho / 100 }
}

// ---- Forward Rate ----
export function forwardRate({ longRate, longPeriod, shortRate, shortPeriod }) {
  // f = ((1+R_long)^t_long / (1+R_short)^t_short)^(1/(t_long-t_short)) - 1
  const num = Math.pow(1 + longRate / 100, longPeriod)
  const den = Math.pow(1 + shortRate / 100, shortPeriod)
  return (Math.pow(num / den, 1 / (longPeriod - shortPeriod)) - 1) * 100
}

// ---- Performance metrics ----
export function sharpeRatio(rp, rf, sigma) { return (rp - rf) / sigma }
export function treynorRatio(rp, rf, beta) { return (rp - rf) / beta }
export function jensensAlpha(rp, rf, beta, rm) { return rp - (rf + beta * (rm - rf)) }
export function infoRatio(rp, rb, te) { return (rp - rb) / te }

// ---- CAPM ----
export function capm(rf, beta, rm) { return rf + beta * (rm - rf) }

// ---- WACC ----
export function wacc({ wd, wp, we, kd, kp, ke, taxRate }) {
  return wd * kd * (1 - taxRate) + wp * kp + we * ke
}

// ---- Date utilities (BA II Plus DATE worksheet) ----
// ACT/ACT (actual days / 365) and 30/360
export function daysBetween(d1, d2, basis = 'ACT') {
  if (basis === '360') {
    let y1 = d1.getFullYear(), m1 = d1.getMonth() + 1, day1 = d1.getDate()
    let y2 = d2.getFullYear(), m2 = d2.getMonth() + 1, day2 = d2.getDate()
    if (day1 === 31) day1 = 30
    if (day2 === 31 && day1 === 30) day2 = 30
    return 360 * (y2 - y1) + 30 * (m2 - m1) + (day2 - day1)
  }
  return Math.round((d2 - d1) / (1000 * 60 * 60 * 24))
}

// ---- Currency cross rate ----
export function crossRate({ aPerB, cPerB }) {
  // returns A per C
  return aPerB / cPerB
}

// ---- Profit margin / breakeven ----
export function profitMargin({ revenue, cost }) {
  return ((revenue - cost) / revenue) * 100
}
export function breakeven({ fixedCost, pricePerUnit, varCostPerUnit }) {
  const cm = pricePerUnit - varCostPerUnit
  if (cm <= 0) return NaN
  return fixedCost / cm
}

// ---- Format helpers ----
export function fmt(n, decimals = 4) {
  if (n === null || n === undefined || Number.isNaN(n) || !Number.isFinite(n)) return '—'
  return Number(n).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  })
}

export function fmtCompact(n) {
  if (n === null || n === undefined || Number.isNaN(n) || !Number.isFinite(n)) return '—'
  if (Math.abs(n) >= 1e9) return (n / 1e9).toFixed(2) + 'B'
  if (Math.abs(n) >= 1e6) return (n / 1e6).toFixed(2) + 'M'
  if (Math.abs(n) >= 1e3) return (n / 1e3).toFixed(2) + 'K'
  return n.toFixed(2)
}
