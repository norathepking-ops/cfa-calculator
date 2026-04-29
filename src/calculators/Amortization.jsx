import React, { useState, useMemo } from 'react'
import { Field, Button, Result, Section, Card, Select } from '../components/UI'
import { solvePMT, fmt } from '../lib/finance'

export default function Amortization() {
  const [loan, setLoan] = useState('200000')
  const [rate, setRate] = useState('5.5')
  const [years, setYears] = useState('30')
  const [freq, setFreq] = useState('12')
  const [computed, setComputed] = useState(null)

  const schedule = useMemo(() => {
    if (!computed) return null
    const { pmt, periodRate, periods, principal } = computed
    let balance = principal
    const rows = []
    for (let p = 1; p <= periods; p++) {
      const interest = balance * periodRate
      const principalPaid = pmt - interest
      balance -= principalPaid
      rows.push({ period: p, payment: pmt, interest, principal: principalPaid, balance: Math.max(0, balance) })
    }
    return rows
  }, [computed])

  function compute() {
    const L = parseFloat(loan)
    const periodRate = (parseFloat(rate) / 100) / parseFloat(freq)
    const periods = parseFloat(years) * parseFloat(freq)
    // Loan: PV = L (positive), FV = 0, solve for PMT (will be negative)
    const pmt = -solvePMT({ n: periods, i: periodRate, pv: L, fv: 0, type: 0 })
    const totalInterest = pmt * periods - L
    setComputed({ pmt, periodRate, periods, principal: L, totalInterest })
  }

  return (
    <div className="space-y-5">
      <Card>
        <Section title="Amortization" subtitle="Loan payment schedule">
          <div className="space-y-3">
            <Field label="Loan Amount" value={loan} onChange={setLoan} />
            <Field label="Annual Rate" value={rate} onChange={setRate} suffix="%" />
            <div className="grid grid-cols-2 gap-3">
              <Field label="Term (years)" value={years} onChange={setYears} />
              <Select
                label="Payments / Year"
                value={freq}
                onChange={setFreq}
                options={[
                  { value: '12', label: '12 (Monthly)' },
                  { value: '4', label: '4 (Quarterly)' },
                  { value: '2', label: '2 (Semi)' },
                  { value: '1', label: '1 (Annual)' }
                ]}
              />
            </div>
          </div>
          <Button onClick={compute} variant="primary" className="w-full mt-4">Build Schedule</Button>
        </Section>
      </Card>

      {computed && (
        <Card className="fade-in">
          <Section title="Summary">
            <Result label="Periodic Payment" value={fmt(computed.pmt, 2)} highlight />
            <Result label="Total Payments" value={fmt(computed.pmt * computed.periods, 2)} />
            <Result label="Total Interest" value={fmt(computed.totalInterest, 2)} />
            <Result label="Periods" value={computed.periods} mono={false} />
          </Section>
        </Card>
      )}

      {schedule && (
        <Card className="fade-in">
          <Section title="Schedule" subtitle={`${schedule.length} periods`}>
            <div className="overflow-x-auto -mx-2 max-h-96 overflow-y-auto">
              <table className="w-full text-[11px] font-mono tabular">
                <thead className="sticky top-0 bg-paper-50 dark:bg-ink-900">
                  <tr className="text-[10px] uppercase tracking-wider text-ink-600 dark:text-paper-200/50 border-b border-paper-200 dark:border-ink-700">
                    <th className="text-left py-2 px-2">#</th>
                    <th className="text-right py-2 px-2">Pmt</th>
                    <th className="text-right py-2 px-2">Int</th>
                    <th className="text-right py-2 px-2">Princ</th>
                    <th className="text-right py-2 px-2">Bal</th>
                  </tr>
                </thead>
                <tbody>
                  {schedule.map(row => (
                    <tr key={row.period} className="border-b border-paper-100 dark:border-ink-800/50">
                      <td className="py-1.5 px-2 text-ink-600 dark:text-paper-200/50">{row.period}</td>
                      <td className="py-1.5 px-2 text-right text-ink-900 dark:text-paper-50">{fmt(row.payment, 2)}</td>
                      <td className="py-1.5 px-2 text-right text-ink-600 dark:text-paper-200/60">{fmt(row.interest, 2)}</td>
                      <td className="py-1.5 px-2 text-right text-ink-600 dark:text-paper-200/60">{fmt(row.principal, 2)}</td>
                      <td className="py-1.5 px-2 text-right text-accent">{fmt(row.balance, 2)}</td>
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
