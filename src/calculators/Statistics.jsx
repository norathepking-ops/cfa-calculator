import React, { useState } from 'react'
import { Field, Button, Result, Section, Card, Tabs } from '../components/UI'
import { descriptiveStats, linearRegression, fmt } from '../lib/finance'

export default function Statistics() {
  const [mode, setMode] = useState('desc')
  const [xData, setXData] = useState('1, 2, 3, 4, 5')
  const [yData, setYData] = useState('2.1, 4.0, 6.1, 7.9, 10.2')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  function parse(str) {
    return str.split(/[\s,;\n]+/).filter(Boolean).map(Number).filter(n => !Number.isNaN(n))
  }

  function compute() {
    setError('')
    try {
      if (mode === 'desc') {
        const data = parse(xData)
        if (!data.length) throw new Error('Enter at least one number')
        setResult({ type: 'desc', data: descriptiveStats(data) })
      } else {
        const x = parse(xData), y = parse(yData)
        if (x.length !== y.length) throw new Error('X and Y must have the same length')
        if (x.length < 2) throw new Error('Need at least 2 pairs')
        setResult({ type: 'reg', data: linearRegression(x, y) })
      }
    } catch (e) {
      setError(e.message)
      setResult(null)
    }
  }

  return (
    <div className="space-y-5">
      <Card>
        <Section title="Statistics" subtitle="Descriptive · Linear Regression">
          <Tabs
            tabs={[{ id: 'desc', label: 'Descriptive' }, { id: 'reg', label: 'Regression' }]}
            active={mode}
            onChange={setMode}
          />

          <div className="space-y-3 mt-4">
            <label className="block">
              <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-600 dark:text-paper-200/60 mb-1.5">
                {mode === 'desc' ? 'Data (comma or newline separated)' : 'X values'}
              </div>
              <textarea
                value={xData}
                onChange={(e) => setXData(e.target.value)}
                rows={3}
                className="w-full bg-paper-100 dark:bg-ink-800 border border-paper-200 dark:border-ink-700
                           rounded-lg p-3 text-sm font-mono text-ink-900 dark:text-paper-50
                           focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
              />
            </label>

            {mode === 'reg' && (
              <label className="block">
                <div className="text-[11px] font-medium uppercase tracking-[0.12em] text-ink-600 dark:text-paper-200/60 mb-1.5">
                  Y values
                </div>
                <textarea
                  value={yData}
                  onChange={(e) => setYData(e.target.value)}
                  rows={3}
                  className="w-full bg-paper-100 dark:bg-ink-800 border border-paper-200 dark:border-ink-700
                             rounded-lg p-3 text-sm font-mono text-ink-900 dark:text-paper-50
                             focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent"
                />
              </label>
            )}
          </div>

          <Button onClick={compute} variant="primary" className="w-full mt-5">Compute</Button>
          {error && <div className="mt-3 text-xs text-red-600 dark:text-red-400">{error}</div>}
        </Section>
      </Card>

      {result?.type === 'desc' && result.data && (
        <Card className="fade-in">
          <Section title="Descriptive Statistics" subtitle={`n = ${result.data.n}`}>
            <Result label="Mean" value={fmt(result.data.mean, 6)} highlight />
            <Result label="Median" value={fmt(result.data.median, 6)} />
            <Result label="Sum" value={fmt(result.data.sum, 6)} />
            <Result label="Min / Max" value={`${fmt(result.data.min, 4)} / ${fmt(result.data.max, 4)}`} />
            <Result label="Std Dev (population, σ)" value={fmt(result.data.stdDev, 6)} />
            <Result label="Std Dev (sample, s)" value={fmt(result.data.sampleStdDev, 6)} />
            <Result label="Variance (population)" value={fmt(result.data.variance, 6)} />
            <Result label="Variance (sample)" value={fmt(result.data.sampleVariance, 6)} />
          </Section>
        </Card>
      )}

      {result?.type === 'reg' && result.data && (
        <Card className="fade-in">
          <Section title="Linear Regression" subtitle={`y = a + bx`}>
            <Result label="Slope (b)" value={fmt(result.data.slope, 6)} highlight />
            <Result label="Intercept (a)" value={fmt(result.data.intercept, 6)} highlight />
            <Result label="r (correlation)" value={fmt(result.data.r, 6)} />
            <Result label="R²" value={fmt(result.data.r2, 6)} />
            <Result label="n" value={result.data.n} mono={false} />
          </Section>
        </Card>
      )}
    </div>
  )
}
