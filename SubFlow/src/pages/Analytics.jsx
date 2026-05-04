import React from 'react'
import { useApp } from '../context/AppContext'
import { CATEGORY_COLORS } from '../data/subscriptions'
import MetricCard from '../components/MetricCard'
import DonutChart from '../components/DonutChart'
import PageHeader from '../components/PageHeader'

export default function Analytics() {
  const { activeSubs, monthlyTotal, yearlyTotal, displayTotal, yearlyView, formatAmt } = useApp()

  const sorted = [...activeSubs].sort((a, b) => b.amount - a.amount)
  const displayAmount = (amount) => yearlyView ? amount * 12 : amount

  const catMap = activeSubs.reduce((acc, s) => {
    acc[s.category] = (acc[s.category] || 0) + displayAmount(s.amount)
    return acc
  }, {})
  const catData = Object.entries(catMap)
    .map(([name, value]) => ({ name, value, color: CATEGORY_COLORS[name] || '#888' }))
    .sort((a, b) => b.value - a.value)

  const topCat = catData[0]

  // Simulated history (last 6 months)
  const historyData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date()
    d.setMonth(d.getMonth() - (5 - i))
    const label = d.toLocaleDateString('en-IN', { month: 'short' })
    const amt = Math.round(monthlyTotal * (0.82 + i * 0.038))
    return { label, amount: amt, isCurrent: i === 5 }
  })
  const maxBar = Math.max(...historyData.map(m => m.amount))

  return (
    <div>
      <PageHeader title="Analytics" subtitle="Spending trends & insights" />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14, marginBottom: 24 }}>
        <MetricCard accent="purple" label="Avg per service"
          value={formatAmt(activeSubs.length ? Math.round(displayTotal / activeSubs.length) : 0)}
          sub={`${activeSubs.length} services`} />
        <MetricCard accent="green" label="Most expensive"
          value={sorted[0]?.name || '—'}
          sub={`${formatAmt(displayAmount(sorted[0]?.amount || 0))}/${yearlyView ? 'yr' : 'mo'}`} />
        <MetricCard accent="amber" label="Top category"
          value={topCat?.name || '—'}
          sub={`${formatAmt(topCat?.value || 0)}/${yearlyView ? 'yr' : 'mo'}`} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 18, marginBottom: 18 }}>
        <div className="card">
          <div className="card-header"><div className="card-title">Spend over 6 months</div></div>
          {historyData.map((m, i) => {
            const pct = (m.amount / maxBar * 100).toFixed(0)
            const isCurrent = m.isCurrent
            return (
              <div key={m.label} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <div style={{ fontSize: 11, color: 'var(--text2)', width: 26, flexShrink: 0 }}>{m.label}</div>
                <div style={{ flex: 1, background: 'var(--bg3)', borderRadius: 4, height: 26, position: 'relative', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${pct}%`, borderRadius: 4, background: isCurrent ? 'var(--accent)' : 'var(--bg4)' }} />
                  <div style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', fontSize: 11, fontFamily: 'Space Mono, monospace', color: 'var(--text2)' }}>
                    {formatAmt(m.amount)}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
        <div className="card">
          <div className="card-header"><div className="card-title">Category breakdown</div></div>
          <DonutChart data={catData} />
        </div>
      </div>

      <div className="card">
        <div className="card-header"><div className="card-title">Services ranked by cost</div></div>
        {sorted.map((s, i) => {
          const pct = displayTotal > 0 ? (displayAmount(s.amount) / displayTotal * 100) : 0
          return (
            <div key={s.id} style={{ padding: '9px 0', borderBottom: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 5 }}>
                <div style={{ width: 18, fontSize: 10, color: 'var(--text3)', fontFamily: 'Space Mono, monospace' }}>{i + 1}</div>
                <div className="sub-logo" style={{ width: 28, height: 28, background: s.color + '22', color: s.color, fontSize: 13, borderRadius: 7 }}>{s.emoji}</div>
                <div style={{ flex: 1, fontSize: 13, fontWeight: 500 }}>{s.name}</div>
                <div style={{ fontSize: 11, color: 'var(--text2)', fontFamily: 'Space Mono, monospace' }}>{pct.toFixed(1)}%</div>
                <div style={{ fontSize: 13, fontFamily: 'Space Mono, monospace', fontWeight: 700, minWidth: 80, textAlign: 'right' }}>{formatAmt(displayAmount(s.amount))}</div>
              </div>
              <div style={{ marginLeft: 46, background: 'var(--bg3)', borderRadius: 3, height: 4, overflow: 'hidden' }}>
                <div style={{ height: '100%', background: s.color, width: `${pct.toFixed(0)}%`, borderRadius: 3 }} />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
