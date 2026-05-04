import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { CATEGORY_COLORS } from '../data/subscriptions'
import MetricCard from '../components/MetricCard'
import DonutChart from '../components/DonutChart'
import SubModal   from '../components/SubModal'
import PageHeader from '../components/PageHeader'
import styles from './Dashboard.module.css'

export default function Dashboard() {
  const navigate = useNavigate()
  const {
    subscriptions, activeSubs, monthlyTotal, yearlyTotal, displayTotal,
    renewingSoon, daysUntil, budget, displayBudget, alertDays, yearlyView, toggleYearly,
    formatAmt, aiInsights,
  } = useApp()

  const [modal,    setModal]    = useState(false)
  const [editItem, setEditItem] = useState(null)

  const budgetPct   = Math.min(Math.round((displayTotal / displayBudget) * 100), 100)
  const budgetColor = displayTotal > displayBudget ? 'var(--red)' : displayTotal > displayBudget * 0.8 ? 'var(--amber)' : 'var(--green)'

  const catData = Object.entries(
    activeSubs.reduce((acc, s) => {
      acc[s.category] = (acc[s.category] || 0) + s.amount
      return acc
    }, {})
  ).map(([name, value]) => ({ name, value, color: CATEGORY_COLORS[name] || '#888' }))

  const topInsight = aiInsights[0]

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Overview of all your subscriptions"
        actions={
          <>
            <div className="toggle-wrap">
              <span>Monthly</span>
              <button className={`toggle ${yearlyView ? 'on' : ''}`} onClick={toggleYearly}>
                <div className="toggle-thumb" />
              </button>
              <span>Yearly</span>
            </div>
            <button className="btn btn-primary" onClick={() => { setEditItem(null); setModal(true) }}>
              + Add Service
            </button>
          </>
        }
      />

      {/* Metric Cards */}
      <div className={styles.metricsGrid}>
        <MetricCard accent="purple" label={yearlyView ? 'Total Yearly' : 'Total Monthly'}  value={formatAmt(displayTotal)} sub={`${activeSubs.length} active services`} badge="↑ 7% vs last month" badgeUp={false} />
        <MetricCard accent="green"  label="Annual Spend"   value={formatAmt(yearlyTotal)}  sub={`${formatAmt(Math.round(yearlyTotal / 365))}/day`} badge="Projected" badgeUp={true} />
        <MetricCard accent="amber"  label="Renewals Soon"  value={String(renewingSoon.length)} sub={`Within ${alertDays} days`} badge={renewingSoon.length > 0 ? 'Action needed' : 'All clear'} badgeUp={renewingSoon.length === 0} />
        <MetricCard accent="red"    label="Budget Used"    value={`${budgetPct}%`} sub={`of ${formatAmt(displayBudget)} ${yearlyView ? '(yearly)' : '(monthly)'}`}
          badge={displayTotal > displayBudget ? `${formatAmt(displayTotal - displayBudget)} over` : `${formatAmt(displayBudget - displayTotal)} left`}
          badgeUp={displayTotal <= displayBudget}
        />
      </div>

      {/* AI Insight teaser */}
      {topInsight && (
        <div
          onClick={() => navigate('/insights')}
          style={{ marginBottom: 20, padding: '12px 16px', background: 'var(--accent-dim)', border: '1px solid rgba(124,106,247,0.25)', borderRadius: 'var(--radius)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 18 }}>{topInsight.icon}</span>
          <div style={{ flex: 1 }}>
            <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--accent2)' }}>{topInsight.title}</span>
            <span style={{ fontSize: 12, color: 'var(--text3)', marginLeft: 8 }}>{topInsight.desc.slice(0, 80)}{topInsight.desc.length > 80 ? '…' : ''}</span>
          </div>
          <span style={{ fontSize: 11, color: 'var(--accent2)', opacity: 0.7 }}>View all →</span>
        </div>
      )}

      {/* Renewal Alerts */}
      {renewingSoon.length > 0 && (
        <div style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--red)', marginBottom: 10 }}>⚠ Renewal Alerts</div>
          {renewingSoon.map(s => {
            const d = daysUntil(s.renewDate)
            return (
              <div key={s.id} className={`alert-item ${d <= 2 ? 'urgent' : 'warn'}`}>
                <div className="alert-icon" style={{ background: d <= 2 ? 'rgba(240,96,96,0.15)' : 'rgba(245,166,35,0.15)' }}>{s.emoji}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{s.name} renews {new Date(s.renewDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</div>
                  <div style={{ fontSize: 11, color: 'var(--text2)' }}>{formatAmt(s.amount)} · {s.category}</div>
                </div>
                <div className={d <= 2 ? 'days-red' : 'days-amb'}>{d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : `${d}d`}</div>
              </div>
            )
          })}
        </div>
      )}

      {/* Two-column layout */}
      <div className={styles.twoCol}>
        <div className="card">
          <div className="card-header">
            <div className="card-title">Active Subscriptions</div>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/subscriptions')}>View all →</button>
          </div>
          {activeSubs.slice(0, 5).map(s => (
            <div key={s.id} className="sub-row">
              <div className="sub-logo" style={{ background: s.color + '22', color: s.color }}>{s.emoji}</div>
              <div className="sub-info">
                <div className="sub-name">{s.name}</div>
                <div className="sub-cat">{s.category}</div>
              </div>
              <span className={`pill ${s.status === 'trial' ? 'pill-trial' : 'pill-active'}`}>{s.status}</span>
              <div style={{ textAlign: 'right' }}>
                <div className="sub-amt">{formatAmt(s.amount)}</div>
                <div className="sub-per">/{s.period}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="card-header"><div className="card-title">By Category</div></div>
          <DonutChart data={catData} />
        </div>
      </div>

      <SubModal open={modal} editItem={editItem} onClose={() => setModal(false)} />
    </div>
  )
}
