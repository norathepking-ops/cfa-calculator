import React, { useState } from 'react'
import { Field, Button, Result, Section, Card, Tabs, Select } from '../components/UI'
import { blackScholes, forwardRate, sharpeRatio, treynorRatio, jensensAlpha, infoRatio, capm, wacc, fmt } from '../lib/finance'

export default function Advanced() {
  const [tab, setTab] = useState('bs')
  return (
    <div className="space-y-5">
      <Tabs
        tabs={[
          { id: 'bs', label: 'Black-Scholes' },
          { id: 'fwd', label: 'Forward Rate' },
          { id: 'capm', label: 'CAPM' },
          { id: 'wacc', label: 'WACC' },
          { id: 'perf', label: 'Performance' }
        ]}
        active={tab}
        onChange={setTab}
      />
      {tab === 'bs' && <BS />}
      {tab === 'fwd' && <Forward />}
      {tab === 'capm' && <CAPM />}
      {tab === 'wacc' && <WACC />}
      {tab === 'perf' && <Performance />}
    </div>
  )
}

function BS() {
  const [S, setS] = useState('100')
  const [K, setK] = useState('100')
  const [r, setR] = useState('5')
  const [q, setQ] = useState('0')
  const [T, setT] = useState('1')
  const [sigma, setSigma] = useState('20')
  const [type, setType] = useState('call')
  const [result, setResult] = useState(null)

  function compute() {
    const out = blackScholes({
      S: parseFloat(S), K: parseFloat(K),
      r: parseFloat(r) / 100, q: parseFloat(q) / 100,
      T: parseFloat(T), sigma: parseFloat(sigma) / 100,
      type
    })
    setResult(out)
  }

  return (
    <Card>
      <Section title="Black-Scholes" subtitle="European option pricing with Greeks">
        <Tabs
          tabs={[{ id: 'call', label: 'Call' }, { id: 'put', label: 'Put' }]}
          active={type}
          onChange={setType}
        />
        <div className="grid grid-cols-2 gap-3 mt-4">
          <Field label="Spot (S)" value={S} onChange={setS} />
          <Field label="Strike (K)" value={K} onChange={setK} />
          <Field label="Risk-free Rate" value={r} onChange={setR} suffix="%" />
          <Field label="Dividend Yield" value={q} onChange={setQ} suffix="%" />
          <Field label="Time (T)" value={T} onChange={setT} suffix="yr" />
          <Field label="Volatility (σ)" value={sigma} onChange={setSigma} suffix="%" />
        </div>
        <Button onClick={compute} variant="primary" className="w-full mt-4">Compute</Button>
        {result && (
          <div className="mt-4 fade-in">
            <Result label="Option Price" value={fmt(result.price, 4)} highlight />
            <Result label="d₁" value={fmt(result.d1, 6)} />
            <Result label="d₂" value={fmt(result.d2, 6)} />
            <div className="my-2 border-t border-paper-200 dark:border-ink-700" />
            <Result label="Δ Delta" value={fmt(result.delta, 6)} />
            <Result label="Γ Gamma" value={fmt(result.gamma, 6)} />
            <Result label="ν Vega (per 1% σ)" value={fmt(result.vega, 6)} />
            <Result label="Θ Theta (per day)" value={fmt(result.theta, 6)} />
            <Result label="ρ Rho (per 1% r)" value={fmt(result.rho, 6)} />
          </div>
        )}
      </Section>
    </Card>
  )
}

function Forward() {
  const [longRate, setLongRate] = useState('5')
  const [longPeriod, setLongPeriod] = useState('2')
  const [shortRate, setShortRate] = useState('4')
  const [shortPeriod, setShortPeriod] = useState('1')
  const [result, setResult] = useState(null)

  function compute() {
    const f = forwardRate({
      longRate: parseFloat(longRate),
      longPeriod: parseFloat(longPeriod),
      shortRate: parseFloat(shortRate),
      shortPeriod: parseFloat(shortPeriod)
    })
    setResult(f)
  }

  return (
    <Card>
      <Section title="Forward Rate" subtitle="From spot rate curve">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Long Spot Rate" value={longRate} onChange={setLongRate} suffix="%" />
            <Field label="Long Period (yrs)" value={longPeriod} onChange={setLongPeriod} />
            <Field label="Short Spot Rate" value={shortRate} onChange={setShortRate} suffix="%" />
            <Field label="Short Period (yrs)" value={shortPeriod} onChange={setShortPeriod} />
          </div>
        </div>
        <Button onClick={compute} variant="primary" className="w-full mt-4">Compute</Button>
        {result !== null && (
          <div className="mt-4">
            <Result label={`Forward Rate (${shortPeriod}y → ${longPeriod}y)`} value={fmt(result, 6) + ' %'} highlight />
          </div>
        )}
      </Section>
    </Card>
  )
}

function CAPM() {
  const [rf, setRf] = useState('3')
  const [beta, setBeta] = useState('1.2')
  const [rm, setRm] = useState('10')
  const [result, setResult] = useState(null)

  function compute() {
    const er = capm(parseFloat(rf), parseFloat(beta), parseFloat(rm))
    setResult({ er, premium: parseFloat(rm) - parseFloat(rf) })
  }

  return (
    <Card>
      <Section title="CAPM" subtitle="E(R) = Rf + β(Rm − Rf)">
        <div className="space-y-3">
          <Field label="Risk-free Rate" value={rf} onChange={setRf} suffix="%" />
          <Field label="Beta (β)" value={beta} onChange={setBeta} />
          <Field label="Market Return" value={rm} onChange={setRm} suffix="%" />
        </div>
        <Button onClick={compute} variant="primary" className="w-full mt-4">Compute</Button>
        {result && (
          <div className="mt-4">
            <Result label="Expected Return" value={fmt(result.er, 4) + ' %'} highlight />
            <Result label="Market Risk Premium" value={fmt(result.premium, 4) + ' %'} />
          </div>
        )}
      </Section>
    </Card>
  )
}

function WACC() {
  const [wd, setWd] = useState('30')
  const [we, setWe] = useState('70')
  const [wp, setWp] = useState('0')
  const [kd, setKd] = useState('6')
  const [ke, setKe] = useState('12')
  const [kp, setKp] = useState('0')
  const [tax, setTax] = useState('25')
  const [result, setResult] = useState(null)

  function compute() {
    const w = wacc({
      wd: parseFloat(wd) / 100,
      wp: parseFloat(wp) / 100,
      we: parseFloat(we) / 100,
      kd: parseFloat(kd) / 100,
      kp: parseFloat(kp) / 100,
      ke: parseFloat(ke) / 100,
      taxRate: parseFloat(tax) / 100
    })
    setResult(w * 100)
  }

  return (
    <Card>
      <Section title="WACC" subtitle="Weighted Average Cost of Capital">
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2">
            <Field label="Wt Debt" value={wd} onChange={setWd} suffix="%" />
            <Field label="Wt Pref" value={wp} onChange={setWp} suffix="%" />
            <Field label="Wt Equity" value={we} onChange={setWe} suffix="%" />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <Field label="Cost Debt" value={kd} onChange={setKd} suffix="%" />
            <Field label="Cost Pref" value={kp} onChange={setKp} suffix="%" />
            <Field label="Cost Equity" value={ke} onChange={setKe} suffix="%" />
          </div>
          <Field label="Tax Rate" value={tax} onChange={setTax} suffix="%" />
        </div>
        <Button onClick={compute} variant="primary" className="w-full mt-4">Compute</Button>
        {result !== null && (
          <div className="mt-4">
            <Result label="WACC" value={fmt(result, 4) + ' %'} highlight />
          </div>
        )}
      </Section>
    </Card>
  )
}

function Performance() {
  const [rp, setRp] = useState('12')
  const [rf, setRf] = useState('3')
  const [sigma, setSigma] = useState('15')
  const [beta, setBeta] = useState('1.1')
  const [rm, setRm] = useState('10')
  const [rb, setRb] = useState('9')
  const [te, setTe] = useState('4')
  const [result, setResult] = useState(null)

  function compute() {
    const RP = parseFloat(rp), RF = parseFloat(rf)
    setResult({
      sharpe: sharpeRatio(RP, RF, parseFloat(sigma)),
      treynor: treynorRatio(RP, RF, parseFloat(beta)),
      jensen: jensensAlpha(RP, RF, parseFloat(beta), parseFloat(rm)),
      info: infoRatio(RP, parseFloat(rb), parseFloat(te))
    })
  }

  return (
    <Card>
      <Section title="Portfolio Performance" subtitle="Sharpe · Treynor · Jensen · IR">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Portfolio Return Rp" value={rp} onChange={setRp} suffix="%" />
          <Field label="Risk-free Rf" value={rf} onChange={setRf} suffix="%" />
          <Field label="σ (Total risk)" value={sigma} onChange={setSigma} suffix="%" />
          <Field label="Beta β" value={beta} onChange={setBeta} />
          <Field label="Market Rm" value={rm} onChange={setRm} suffix="%" />
          <Field label="Benchmark Rb" value={rb} onChange={setRb} suffix="%" />
          <Field label="Tracking Error" value={te} onChange={setTe} suffix="%" />
        </div>
        <Button onClick={compute} variant="primary" className="w-full mt-4">Compute</Button>
        {result && (
          <div className="mt-4">
            <Result label="Sharpe Ratio" value={fmt(result.sharpe, 4)} highlight />
            <Result label="Treynor Ratio" value={fmt(result.treynor, 4) + ' %'} />
            <Result label="Jensen's Alpha" value={fmt(result.jensen, 4) + ' %'} />
            <Result label="Information Ratio" value={fmt(result.info, 4)} />
          </div>
        )}
      </Section>
    </Card>
  )
}
