import React, { useState } from 'react'
import { Field, Button, Result, Section, Card, Tabs, Select } from '../components/UI'
import { bondPrice, bondYTM, bondAnalytics, fmt } from '../lib/finance'

export default function Bond() {
  const [mode, setMode] = useState('price')
  const [face, setFace] = useState('1000')
  const [coupon, setCoupon] = useState('5')
  const [ytm, setYtm] = useState('6')
  const [price, setPrice] = useState('950')
  const [years, setYears] = useState('10')
  const [freq, setFreq] = useState('2')
  const [result, setResult] = useState(null)

  function compute() {
    const F = parseFloat(face)
    const C = parseFloat(coupon)
    const Y = parseFloat(years)
    const fr = parseFloat(freq)
    const periods = Y * fr

    if (mode === 'price') {
      const p = bondPrice({ couponRate: C, ytm: parseFloat(ytm), periods, face: F, freq: fr })
      const a = bondAnalytics({ couponRate: C, ytm: parseFloat(ytm), periods, face: F, freq: fr })
      setResult({ price: p, ...a })
    } else {
      const y = bondYTM({ price: parseFloat(price), couponRate: C, periods, face: F, freq: fr })
      const a = bondAnalytics({ couponRate: C, ytm: y, periods, face: F, freq: fr })
      setResult({ ytm: y, ...a })
    }
  }

  return (
    <div className="space-y-5">
      <Card>
        <Section title="Bond Calculator" subtitle="Pricing · YTM · Duration · Convexity">
          <Tabs
            tabs={[{ id: 'price', label: 'Solve Price' }, { id: 'ytm', label: 'Solve YTM' }]}
            active={mode}
            onChange={setMode}
          />

          <div className="space-y-3 mt-4">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Face Value" value={face} onChange={setFace} />
              <Field label="Coupon Rate" value={coupon} onChange={setCoupon} suffix="%" />
            </div>

            {mode === 'price' ? (
              <Field label="Yield to Maturity" value={ytm} onChange={setYtm} suffix="%" />
            ) : (
              <Field label="Market Price" value={price} onChange={setPrice} />
            )}

            <div className="grid grid-cols-2 gap-3">
              <Field label="Years to Maturity" value={years} onChange={setYears} />
              <Select
                label="Coupons / Year"
                value={freq}
                onChange={setFreq}
                options={[
                  { value: '1', label: '1 (Annual)' },
                  { value: '2', label: '2 (Semi)' },
                  { value: '4', label: '4 (Quarterly)' },
                  { value: '12', label: '12 (Monthly)' }
                ]}
              />
            </div>
          </div>

          <Button onClick={compute} variant="primary" className="w-full mt-5">Compute</Button>
        </Section>
      </Card>

      {result && (
        <Card className="fade-in">
          <Section title="Results">
            {mode === 'price' && <Result label="Price" value={fmt(result.price, 4)} highlight />}
            {mode === 'ytm' && <Result label="YTM" value={fmt(result.ytm, 4) + ' %'} highlight />}
            <Result label="Macaulay Duration" value={fmt(result.macaulay, 4) + ' yrs'} />
            <Result label="Modified Duration" value={fmt(result.modified, 4)} />
            <Result label="Convexity" value={fmt(result.convexity, 4)} />
          </Section>
        </Card>
      )}
    </div>
  )
}
