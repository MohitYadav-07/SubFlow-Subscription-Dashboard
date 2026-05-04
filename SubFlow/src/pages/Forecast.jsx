import React, { useState } from 'react'
import { useApp } from '../context/AppContext'
import { CATEGORY_COLORS } from '../data/subscriptions'
import PageHeader from '../components/PageHeader'

export default function Forecast() {
  const { subscriptions, activeSubs, monthlyTotal, yearlyTotal, forecastMonths, formatAmt, yearlyView, toggleYearly } = useApp()
  const [hoveredIdx, setHoveredIdx] = useState(null)

  const maxAmt   = Math.max(...forecastMonths.map(m => m.amount))
  const totalForecast = forecastMonths.reduce((s, m) => s + m.amount, 0)
  const avgMonthly    = Math.round(totalForecast / 12)
  const growth        = forecastMonths[11].amount - forecastMonths[0].amount

  // Category breakdown for pie-like bars
  const catBreakdown = Object.entries(
    activeSubs.reduce((acc, s) => { acc[s.category] = (acc[s.category]||0) + s.amount; return acc }, {})
  ).sort((a,b) => b[1]-a[1])

  return (
    <div>
      <PageHeader
        title="Spend Forecast"
        subtitle="12-month projection based on current subscriptions"
        actions={
          <div className="toggle-wrap">
            <span>Monthly</span>
            <button className={`toggle ${yearlyView ? 'on' : ''}`} onClick={toggleYearly}>
              <div className="toggle-thumb" />
            </button>
            <span>Yearly</span>
          </div>
        }
      />

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 24 }}>
        {[
          { label: 'Current Monthly',  value: formatAmt(monthlyTotal),  sub: `${activeSubs.length} active subs`,        accent: 'var(--accent)' },
          { label: 'Projected Yearly', value: formatAmt(yearlyTotal),   sub: 'Based on current rates',                   accent: 'var(--green)' },
          { label: '12-mo Forecast',   value: formatAmt(totalForecast), sub: 'With 1.5% monthly growth',                 accent: 'var(--amber)' },
          { label: 'Spend Growth',     value: `+${formatAmt(growth)}`,  sub: 'vs today after 12 months',                 accent: 'var(--red)' },
        ].map(c => (
          <div key={c.label} className="card" style={{ borderTop: `3px solid ${c.accent}`, paddingTop: 16 }}>
            <div style={{ fontSize: 11, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>{c.label}</div>
            <div className="mono" style={{ fontSize: 22, fontWeight: 700, color: c.accent }}>{c.value}</div>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 4 }}>{c.sub}</div>
          </div>
        ))}
      </div>

      {/* Forecast bar chart */}
      <div className="card" style={{ marginBottom: 18 }}>
        <div className="card-header">
          <div className="card-title">Monthly spend projection</div>
          <div style={{ fontSize: 12, color: 'var(--text2)' }}>Avg {formatAmt(avgMonthly)}/mo over 12 months</div>
        </div>
        <div style={{ display: 'flex', align: 'flex-end', gap: 6, height: 180, alignItems: 'flex-end', padding: '0 4px' }}>
          {forecastMonths.map((m, i) => {
            const hPct = (m.amount / maxAmt) * 100
            const isHovered = hoveredIdx === i
            const color = m.isCurrent ? 'var(--accent)' : `rgba(124,106,247,${0.25 + (i/11)*0.55})`
            return (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, cursor: 'default' }}
                onMouseEnter={() => setHoveredIdx(i)} onMouseLeave={() => setHoveredIdx(null)}>
                {isHovered && (
                  <div style={{ fontSize: 10, color: 'var(--text)', background: 'var(--bg4)', borderRadius: 5, padding: '3px 6px', whiteSpace: 'nowrap', fontFamily: 'Space Mono, monospace' }}>
                    {formatAmt(m.amount)}
                  </div>
                )}
                <div style={{ width: '100%', background: color, borderRadius: '4px 4px 0 0', height: `${hPct}%`, minHeight: 4, transition: 'opacity 0.15s', opacity: isHovered ? 1 : 0.85 }} />
                <div style={{ fontSize: 9, color: 'var(--text3)', whiteSpace: 'nowrap' }}>{m.label}</div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Category contribution */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18 }}>
        <div className="card">
          <div className="card-header"><div className="card-title">Cost by category</div></div>
          {catBreakdown.map(([cat, amt]) => {
            const pct = monthlyTotal > 0 ? (amt / monthlyTotal * 100) : 0
            const color = CATEGORY_COLORS[cat] || '#888'
            return (
              <div key={cat} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                  <span style={{ color: 'var(--text)', fontWeight: 500 }}>{cat}</span>
                  <span style={{ fontFamily: 'Space Mono, monospace', color: 'var(--text2)' }}>{formatAmt(amt)} · {pct.toFixed(1)}%</span>
                </div>
                <div style={{ background: 'var(--bg3)', borderRadius: 3, height: 6, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 3 }} />
                </div>
              </div>
            )
          })}
        </div>

        <div className="card">
          <div className="card-header"><div className="card-title">Yearly milestones</div></div>
          {[3, 6, 9, 12].map(mo => {
            const m = forecastMonths[mo - 1]
            const cumulative = forecastMonths.slice(0, mo).reduce((s, x) => s + x.amount, 0)
            return (
              <div key={mo} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ width: 36, height: 36, borderRadius: 9, background: 'var(--accent-dim)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: 'var(--accent)' }}>
                  Q{mo/3}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{m.label} monthly rate</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>Cumulative: {formatAmt(cumulative)}</div>
                </div>
                <div className="mono" style={{ fontSize: 14, fontWeight: 700, color: 'var(--accent2)' }}>{formatAmt(m.amount)}/mo</div>
              </div>
            )
          })}
          <div style={{ marginTop: 14, padding: '12px', background: 'var(--accent-dim)', borderRadius: 8, border: '1px solid rgba(124,106,247,0.2)' }}>
            <div style={{ fontSize: 11, color: 'var(--accent2)', marginBottom: 4 }}>12-month total outflow</div>
            <div className="mono" style={{ fontSize: 20, fontWeight: 700, color: 'var(--accent)' }}>{formatAmt(totalForecast)}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
