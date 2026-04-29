import React, { useState } from 'react'
import { Field, Button, Result, Section, Card } from '../components/UI'
import { npv, irr, mirr, paybackPeriod, discountedPayback, fmt } from '../lib/finance'

export default function CashFlow() {
  const [cf0, setCf0] = useState('-1000')
  const [flows, setFlows] = useState([
    { cf: '300', freq: '1' },
    { cf: '400', freq: '1' },
    { cf: '500', freq: '1' }
  ])
  const [rate, setRate] = useState('10')
  const [financeRate, setFinanceRate] = useState('10')
  const [reinvestRate, setReinvestRate] = useState('10')
  const [result, setResult] = useState(null)

  function addFlow() {
    setFlows([...flows, { cf: '', freq: '1' }])
  }

  function removeFlow(i) {
    setFlows(flows.filter((_, idx) => idx !== i))
  }

  function updateFlow(i, field, value) {
    const next = [...flows]
    next[i] = { ...next[i], [field]: value }
    setFlows(next)
  }

  function expandFlows() {
    // BA II Plus allows freq (Fnn) — repeat each CF that many periods
    const expanded = [parseFloat(cf0) || 0]
    flows.forEach(f => {
      const v = parseFloat(f.cf) || 0
      const k = Math.max(1, Math.floor(parseFloat(f.freq) || 1))
      for (let j = 0; j < k; j++) expanded.push(v)
    })
    return expanded
  }

  function compute() {
    const cfs = expandFlows()
    const r = parseFloat(rate) / 100
    const fin = parseFloat(financeRate) / 100
    const rein = parseFloat(reinvestRate) / 100
    const NPV = npv(r, cfs)
    const IRR = irr(cfs)
    const MIRR = mirr(cfs, fin, rein)
    const PB = paybackPeriod(cfs)
    const DPB = discountedPayback(cfs, r)
    setResult({ NPV, IRR: IRR * 100, MIRR: MIRR * 100, PB, DPB, n: cfs.length - 1 })
  }

  return (
    <div className="space-y-5">
      <Card>
        <Section title="Cash Flow Analysis" subtitle="NPV · IRR · MIRR · Payback">
          <Field label="CF₀ — Initial outflow (negative)" value={cf0} onChange={setCf0} />

          <div className="space-y-2 mt-4">
            <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-600 dark:text-paper-200/60">
              Cash Flows
            </div>
            {flows.map((f, i) => (
              <div key={i} className="flex gap-2 items-end">
                <div className="flex-1">
                  <Field label={`CF${i + 1}`} value={f.cf} onChange={(v) => updateFlow(i, 'cf', v)} />
                </div>
                <div className="w-20">
                  <Field label="Freq" value={f.freq} onChange={(v) => updateFlow(i, 'freq', v)} />
                </div>
                <button
                  onClick={() => removeFlow(i)}
                  className="h-[46px] w-10 rounded-lg border border-paper-200 dark:border-ink-700 text-ink-600 dark:text-paper-200/50 hover:text-red-500"
                  aria-label="Remove"
                >
                  ×
                </button>
              </div>
            ))}
            <Button onClick={addFlow} variant="secondary" size="sm" className="mt-2">+ Add cash flow</Button>
          </div>

          <div className="grid grid-cols-1 gap-3 mt-5">
            <Field label="Discount Rate (for NPV / DPB)" value={rate} onChange={setRate} suffix="%" />
            <div className="grid grid-cols-2 gap-3">
              <Field label="Finance Rate (MIRR)" value={financeRate} onChange={setFinanceRate} suffix="%" />
              <Field label="Reinvest Rate (MIRR)" value={reinvestRate} onChange={setReinvestRate} suffix="%" />
            </div>
          </div>

          <Button onClick={compute} variant="primary" className="w-full mt-5">Compute</Button>
        </Section>
      </Card>

      {result && (
        <Card className="fade-in">
          <Section title="Results" subtitle={`${result.n} periods`}>
            <Result label="NPV" value={fmt(result.NPV, 4)} highlight />
            <Result label="IRR" value={fmt(result.IRR, 4) + ' %'} highlight />
            <Result label="MIRR" value={fmt(result.MIRR, 4) + ' %'} />
            <Result label="Payback Period" value={fmt(result.PB, 4)} />
            <Result label="Discounted Payback" value={fmt(result.DPB, 4)} />
          </Section>
        </Card>
      )}
    </div>
  )
}
