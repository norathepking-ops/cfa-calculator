import React, { useState } from 'react'
import { Field, Button, Result, Section, Card, Tabs } from '../components/UI'
import { nomToEff, effToNom, fmt, profitMargin, breakeven, daysBetween, crossRate } from '../lib/finance'

export default function MoreTools() {
  const [tab, setTab] = useState('iconv')

  return (
    <div className="space-y-5">
      <Tabs
        tabs={[
          { id: 'iconv', label: 'Interest Conv' },
          { id: 'bep', label: 'Breakeven' },
          { id: 'profit', label: 'Profit' },
          { id: 'date', label: 'Date' },
          { id: 'fx', label: 'FX Cross' }
        ]}
        active={tab}
        onChange={setTab}
      />
      {tab === 'iconv' && <InterestConv />}
      {tab === 'bep' && <Breakeven />}
      {tab === 'profit' && <ProfitMarginCalc />}
      {tab === 'date' && <DateCalc />}
      {tab === 'fx' && <FXCross />}
    </div>
  )
}

function InterestConv() {
  const [direction, setDirection] = useState('n2e')
  const [nom, setNom] = useState('12')
  const [eff, setEff] = useState('')
  const [c, setC] = useState('12')
  const [result, setResult] = useState(null)

  function compute() {
    const cy = parseFloat(c)
    if (direction === 'n2e') {
      const e = nomToEff(parseFloat(nom), cy)
      setEff(e.toFixed(6))
      setResult({ label: 'EFF', value: e })
    } else {
      const n = effToNom(parseFloat(eff), cy)
      setNom(n.toFixed(6))
      setResult({ label: 'NOM', value: n })
    }
  }

  return (
    <Card>
      <Section title="Interest Conversion" subtitle="NOM ↔ EFF (BA II Plus ICONV)">
        <Tabs
          tabs={[{ id: 'n2e', label: 'NOM → EFF' }, { id: 'e2n', label: 'EFF → NOM' }]}
          active={direction}
          onChange={setDirection}
        />
        <div className="space-y-3 mt-4">
          <Field label="Nominal Rate" value={nom} onChange={setNom} suffix="%" />
          <Field label="Effective Rate" value={eff} onChange={setEff} suffix="%" />
          <Field label="Compounding Periods / Year" value={c} onChange={setC} />
        </div>
        <Button onClick={compute} variant="primary" className="w-full mt-4">Convert</Button>
        {result && <div className="mt-4"><Result label={result.label} value={fmt(result.value, 6) + ' %'} highlight /></div>}
      </Section>
    </Card>
  )
}

function Breakeven() {
  const [fc, setFc] = useState('100000')
  const [pu, setPu] = useState('50')
  const [vc, setVc] = useState('30')
  const [result, setResult] = useState(null)

  function compute() {
    const units = breakeven({ fixedCost: parseFloat(fc), pricePerUnit: parseFloat(pu), varCostPerUnit: parseFloat(vc) })
    const cm = parseFloat(pu) - parseFloat(vc)
    const cmRatio = cm / parseFloat(pu) * 100
    setResult({ units, revenue: units * parseFloat(pu), cm, cmRatio })
  }

  return (
    <Card>
      <Section title="Breakeven Analysis">
        <div className="space-y-3">
          <Field label="Fixed Cost" value={fc} onChange={setFc} />
          <Field label="Price per Unit" value={pu} onChange={setPu} />
          <Field label="Variable Cost per Unit" value={vc} onChange={setVc} />
        </div>
        <Button onClick={compute} variant="primary" className="w-full mt-4">Compute</Button>
        {result && (
          <div className="mt-4">
            <Result label="Breakeven Units" value={fmt(result.units, 2)} highlight />
            <Result label="Breakeven Revenue" value={fmt(result.revenue, 2)} />
            <Result label="Contribution Margin" value={fmt(result.cm, 2)} />
            <Result label="CM Ratio" value={fmt(result.cmRatio, 2) + ' %'} />
          </div>
        )}
      </Section>
    </Card>
  )
}

function ProfitMarginCalc() {
  const [rev, setRev] = useState('')
  const [cost, setCost] = useState('')
  const [margin, setMargin] = useState('')

  function compute(field) {
    const R = parseFloat(rev), C = parseFloat(cost), M = parseFloat(margin)
    if (field === 'margin') {
      if (!R || !C) return
      setMargin(profitMargin({ revenue: R, cost: C }).toFixed(4))
    } else if (field === 'cost') {
      if (!R || !M) return
      setCost((R * (1 - M / 100)).toFixed(4))
    } else if (field === 'rev') {
      if (!C || !M) return
      setRev((C / (1 - M / 100)).toFixed(4))
    }
  }

  return (
    <Card>
      <Section title="Profit Margin">
        <div className="space-y-3">
          <Field label="Revenue" value={rev} onChange={setRev} />
          <Field label="Cost" value={cost} onChange={setCost} />
          <Field label="Margin %" value={margin} onChange={setMargin} suffix="%" />
        </div>
        <div className="grid grid-cols-3 gap-2 mt-4">
          <Button onClick={() => compute('rev')} variant="secondary" size="sm">Solve Rev</Button>
          <Button onClick={() => compute('cost')} variant="secondary" size="sm">Solve Cost</Button>
          <Button onClick={() => compute('margin')} variant="primary" size="sm">Solve %</Button>
        </div>
      </Section>
    </Card>
  )
}

function DateCalc() {
  const [d1, setD1] = useState('2024-01-01')
  const [d2, setD2] = useState('2025-06-15')
  const [basis, setBasis] = useState('ACT')
  const [result, setResult] = useState(null)

  function compute() {
    const days = daysBetween(new Date(d1), new Date(d2), basis)
    setResult({ days, years: days / (basis === '360' ? 360 : 365) })
  }

  return (
    <Card>
      <Section title="Date Calculator" subtitle="ACT/ACT or 30/360">
        <div className="space-y-3">
          <label className="block">
            <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-600 dark:text-paper-200/60 mb-1.5">Date 1 (DT1)</div>
            <input type="date" value={d1} onChange={e => setD1(e.target.value)}
              className="w-full bg-paper-100 dark:bg-ink-800 border border-paper-200 dark:border-ink-700 rounded-lg py-3 px-3 text-sm font-mono text-ink-900 dark:text-paper-50 focus:outline-none focus:ring-2 focus:ring-accent/40" />
          </label>
          <label className="block">
            <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-600 dark:text-paper-200/60 mb-1.5">Date 2 (DT2)</div>
            <input type="date" value={d2} onChange={e => setD2(e.target.value)}
              className="w-full bg-paper-100 dark:bg-ink-800 border border-paper-200 dark:border-ink-700 rounded-lg py-3 px-3 text-sm font-mono text-ink-900 dark:text-paper-50 focus:outline-none focus:ring-2 focus:ring-accent/40" />
          </label>
          <Tabs
            tabs={[{ id: 'ACT', label: 'ACT/ACT' }, { id: '360', label: '30/360' }]}
            active={basis}
            onChange={setBasis}
          />
        </div>
        <Button onClick={compute} variant="primary" className="w-full mt-4">Compute</Button>
        {result && (
          <div className="mt-4">
            <Result label="Days Between" value={fmt(result.days, 0)} highlight />
            <Result label="Years" value={fmt(result.years, 4)} />
          </div>
        )}
      </Section>
    </Card>
  )
}

function FXCross() {
  const [aPerB, setAPerB] = useState('1.0850')
  const [cPerB, setCPerB] = useState('157.20')
  const [labelA, setLabelA] = useState('USD')
  const [labelB, setLabelB] = useState('EUR')
  const [labelC, setLabelC] = useState('JPY')
  const [result, setResult] = useState(null)

  function compute() {
    // Given A/B and C/B → A/C
    const aPerC = crossRate({ aPerB: parseFloat(aPerB), cPerB: parseFloat(cPerB) })
    setResult({ aPerC, cPerA: 1 / aPerC })
  }

  return (
    <Card>
      <Section title="FX Cross Rate" subtitle="Compute A/C from A/B and C/B">
        <div className="grid grid-cols-3 gap-2">
          <Field label="Currency A" value={labelA} onChange={setLabelA} type="text" />
          <Field label="Currency B" value={labelB} onChange={setLabelB} type="text" />
          <Field label="Currency C" value={labelC} onChange={setLabelC} type="text" />
        </div>
        <div className="space-y-3 mt-3">
          <Field label={`${labelA}/${labelB}`} value={aPerB} onChange={setAPerB} />
          <Field label={`${labelC}/${labelB}`} value={cPerB} onChange={setCPerB} />
        </div>
        <Button onClick={compute} variant="primary" className="w-full mt-4">Compute</Button>
        {result && (
          <div className="mt-4">
            <Result label={`${labelA}/${labelC}`} value={fmt(result.aPerC, 6)} highlight />
            <Result label={`${labelC}/${labelA}`} value={fmt(result.cPerA, 6)} />
          </div>
        )}
      </Section>
    </Card>
  )
}
