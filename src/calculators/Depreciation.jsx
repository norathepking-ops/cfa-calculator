import React, { useState } from 'react'
import { Field, Button, Result, Section, Card, Select } from '../components/UI'
import { straightLine, decliningBalance, sumOfYearsDigits, fmt } from '../lib/finance'

export default function Depreciation() {
  const [method, setMethod] = useState('SL')
  const [cost, setCost] = useState('100000')
  const [salvage, setSalvage] = useState('10000')
  const [life, setLife] = useState('5')
  const [factor, setFactor] = useState('2')
  const [schedule, setSchedule] = useState(null)

  function compute() {
    const opts = { cost: parseFloat(cost), salvage: parseFloat(salvage), life: parseInt(life) }
    let s
    if (method === 'SL') s = straightLine(opts)
    else if (method === 'DDB') s = decliningBalance({ ...opts, factor: parseFloat(factor) })
    else if (method === 'SYD') s = sumOfYearsDigits(opts)
    setSchedule(s)
  }

  return (
    <div className="space-y-5">
      <Card>
        <Section title="Depreciation" subtitle="Straight-Line · Declining Balance · SYD">
          <Select
            label="Method"
            value={method}
            onChange={setMethod}
            options={[
              { value: 'SL', label: 'Straight-Line' },
              { value: 'DDB', label: 'Declining Balance' },
              { value: 'SYD', label: 'Sum-of-Years-Digits' }
            ]}
          />

          <div className="grid grid-cols-2 gap-3 mt-4">
            <Field label="Cost" value={cost} onChange={setCost} />
            <Field label="Salvage" value={salvage} onChange={setSalvage} />
            <Field label="Useful Life (yrs)" value={life} onChange={setLife} />
            {method === 'DDB' && <Field label="Factor (e.g. 2 for DDB)" value={factor} onChange={setFactor} />}
          </div>

          <Button onClick={compute} variant="primary" className="w-full mt-5">Compute Schedule</Button>
        </Section>
      </Card>

      {schedule && (
        <Card className="fade-in">
          <Section title="Schedule">
            <div className="overflow-x-auto -mx-2">
              <table className="w-full text-xs font-mono tabular">
                <thead>
                  <tr className="text-[10px] uppercase tracking-wider text-ink-600 dark:text-paper-200/50 border-b border-paper-200 dark:border-ink-700">
                    <th className="text-left py-2 px-2">Yr</th>
                    <th className="text-right py-2 px-2">Depr</th>
                    <th className="text-right py-2 px-2">Accum</th>
                    <th className="text-right py-2 px-2">Book Val</th>
                  </tr>
                </thead>
                <tbody>
                  {schedule.map(row => (
                    <tr key={row.year} className="border-b border-paper-100 dark:border-ink-800">
                      <td className="py-2 px-2 text-ink-900 dark:text-paper-50">{row.year}</td>
                      <td className="py-2 px-2 text-right text-ink-900 dark:text-paper-50">{fmt(row.depreciation, 2)}</td>
                      <td className="py-2 px-2 text-right text-ink-600 dark:text-paper-200/60">{fmt(row.accumulated, 2)}</td>
                      <td className="py-2 px-2 text-right text-accent">{fmt(row.bookValue, 2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>
        </Card>
      )}
    </div>
  )
}
