import React, { useState } from 'react'
import { Field, Button, Result, Section, Select, Card } from '../components/UI'
import { solveFV, solvePV, solvePMT, solveN, solveRate, fmt } from '../lib/finance'

const VARS = [
  { id: 'N', label: 'N (Periods)' },
  { id: 'IY', label: 'I/Y (% per year)' },
  { id: 'PV', label: 'PV' },
  { id: 'PMT', label: 'PMT' },
  { id: 'FV', label: 'FV' }
]

export default function TVM() {
  const [n, setN] = useState('')
  const [iy, setIy] = useState('')
  const [pv, setPv] = useState('')
  const [pmt, setPmt] = useState('')
  const [fv, setFv] = useState('')
  const [py, setPy] = useState('1')   // payments per year
  const [cy, setCy] = useState('1')   // compounding per year (BA II Plus: usually = P/Y)
  const [mode, setMode] = useState('END') // END or BEGIN
  const [solveFor, setSolveFor] = useState('FV')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const num = (v) => v === '' ? 0 : parseFloat(v)

  function compute() {
    setError('')
    try {
      const PY = parseFloat(py) || 1
      const CY = parseFloat(cy) || 1
      const totalN = num(n) // BA II Plus: N is total number of periods (not years)
      // Effective per-period rate: (1 + I/Y/CY)^(CY/PY) - 1
      const iyDec = num(iy) / 100
      const periodRate = Math.pow(1 + iyDec / CY, CY / PY) - 1
      const type = mode === 'BEGIN' ? 1 : 0

      let r = null
      switch (solveFor) {
        case 'FV':
          r = solveFV({ n: totalN, i: periodRate, pv: num(pv), pmt: num(pmt), type })
          setFv(r.toFixed(6))
          break
        case 'PV':
          r = solvePV({ n: totalN, i: periodRate, pmt: num(pmt), fv: num(fv), type })
          setPv(r.toFixed(6))
          break
        case 'PMT':
          r = solvePMT({ n: totalN, i: periodRate, pv: num(pv), fv: num(fv), type })
          setPmt(r.toFixed(6))
          break
        case 'N':
          r = solveN({ i: periodRate, pv: num(pv), pmt: num(pmt), fv: num(fv), type })
          if (Number.isNaN(r)) throw new Error('No real solution. Check signs (PV/FV must have opposite signs typically).')
          setN(r.toFixed(6))
          break
        case 'IY': {
          const i = solveRate({ n: totalN, pv: num(pv), pmt: num(pmt), fv: num(fv), type })
          // Convert period rate -> nominal annual rate compounded CY times per year
          const nominal = (Math.pow(1 + i, PY / CY) - 1) * CY * 100
          r = nominal
          setIy(nominal.toFixed(6))
          break
        }
      }
      setResult({ key: solveFor, value: r })
    } catch (e) {
      setError(e.message || 'Calculation failed')
      setResult(null)
    }
  }

  function clearAll() {
    setN(''); setIy(''); setPv(''); setPmt(''); setFv('')
    setResult(null); setError('')
  }

  return (
    <div className="space-y-5">
      <Card>
        <Section title="Time Value of Money" subtitle="Cash-flow sign convention: outflow negative">
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Solve For"
              value={solveFor}
              onChange={setSolveFor}
              options={VARS.map(v => ({ value: v.id, label: v.id }))}
            />
            <Select
              label="Mode"
              value={mode}
              onChange={setMode}
              options={[{ value: 'END', label: 'END (ordinary)' }, { value: 'BEGIN', label: 'BEGIN (annuity due)' }]}
            />
          </div>

          <div className="space-y-3 mt-4">
            <Field label="N — Number of periods" value={n} onChange={setN} hint={solveFor === 'N' ? 'will solve' : ''} />
            <Field label="I/Y — Annual rate" value={iy} onChange={setIy} suffix="%" hint={solveFor === 'IY' ? 'will solve' : ''} />
            <Field label="PV — Present value" value={pv} onChange={setPv} hint={solveFor === 'PV' ? 'will solve' : ''} />
            <Field label="PMT — Payment" value={pmt} onChange={setPmt} hint={solveFor === 'PMT' ? 'will solve' : ''} />
            <Field label="FV — Future value" value={fv} onChange={setFv} hint={solveFor === 'FV' ? 'will solve' : ''} />
          </div>

          <div className="grid grid-cols-2 gap-3 mt-4">
            <Field label="P/Y — Payments per year" value={py} onChange={setPy} />
            <Field label="C/Y — Compounding per year" value={cy} onChange={setCy} />
          </div>

          <div className="flex gap-2 mt-5">
            <Button onClick={compute} variant="primary" className="flex-1">Compute {solveFor}</Button>
            <Button onClick={clearAll} variant="secondary">Clear</Button>
          </div>

          {error && <div className="mt-3 text-xs text-red-600 dark:text-red-400">{error}</div>}
        </Section>
      </Card>

      {result && (
        <Card className="fade-in">
          <Section title="Result">
            <Result label={result.key} value={fmt(result.value, 6)} highlight />
          </Section>
        </Card>
      )}
    </div>
  )
}
