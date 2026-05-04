import React from 'react'
import { useApp } from '../context/AppContext'
import PageHeader from '../components/PageHeader'

export default function Alerts() {
  const { subscriptions, renewingSoon, daysUntil, alertDays, setAlertDays, togglePause } = useApp()

  const all30 = subscriptions
    .filter(s => s.status !== 'paused' && daysUntil(s.renewDate) >= 0 && daysUntil(s.renewDate) <= 30)
    .sort((a, b) => daysUntil(a.renewDate) - daysUntil(b.renewDate))

  return (
    <div>
      <PageHeader
        title="Renewal Alerts"
        subtitle="Upcoming charges & reminders"
        actions={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 13, color: 'var(--text2)' }}>Alert window:</span>
            <select className="form-select" style={{ width: 110, padding: '7px 10px', fontSize: 13 }}
              value={alertDays} onChange={e => setAlertDays(Number(e.target.value))}>
              {[3, 7, 14, 30].map(d => <option key={d} value={d}>{d} days</option>)}
            </select>
          </div>
        }
      />

      {/* Urgent alerts */}
      {renewingSoon.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '56px 20px' }}>
          <div style={{ fontSize: 44, marginBottom: 14 }}>✓</div>
          <div style={{ fontSize: 18, fontWeight: 500, marginBottom: 8 }}>All clear!</div>
          <div style={{ color: 'var(--text2)', fontSize: 14 }}>No renewals within the next {alertDays} days.</div>
        </div>
      ) : (
        renewingSoon.map(s => {
          const d = daysUntil(s.renewDate)
          return (
            <div key={s.id} className={`alert-item ${d <= 2 ? 'urgent' : 'warn'}`} style={{ padding: '16px 20px' }}>
              <div className="alert-icon" style={{ width: 44, height: 44, background: d <= 2 ? 'rgba(240,96,96,0.15)' : 'rgba(245,166,35,0.15)', fontSize: 20 }}>
                {s.emoji}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 15, fontWeight: 500 }}>{s.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 3 }}>
                  ₹{s.amount.toLocaleString('en-IN')}/{s.period} · {s.category}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 2 }}>
                  {new Date(s.renewDate).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long' })}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className={d <= 2 ? 'days-red' : 'days-amb'} style={{ fontSize: 16, marginBottom: 8 }}>
                  {d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : `${d} days`}
                </div>
                <button className={`btn btn-sm ${d <= 2 ? 'btn-danger' : 'btn-ghost'}`} onClick={() => togglePause(s.id)}>
                  Cancel
                </button>
              </div>
            </div>
          )
        })
      )}

      {/* All 30-day upcoming */}
      <div className="card" style={{ marginTop: 20 }}>
        <div className="card-header"><div className="card-title">All upcoming renewals (30 days)</div></div>
        {all30.length === 0
          ? <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text2)', fontSize: 13 }}>No renewals in next 30 days</div>
          : all30.map(s => {
            const d = daysUntil(s.renewDate)
            return (
              <div key={s.id} className="sub-row">
                <div className="sub-logo" style={{ background: s.color + '22', color: s.color }}>{s.emoji}</div>
                <div className="sub-info">
                  <div className="sub-name">{s.name}</div>
                  <div className="sub-cat">{new Date(s.renewDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</div>
                </div>
                <div className={d <= 2 ? 'days-red' : d <= 7 ? 'days-amb' : ''} style={{ fontSize: 12 }}>
                  {d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : `In ${d}d`}
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div className="sub-amt">₹{s.amount.toLocaleString('en-IN')}</div>
                </div>
              </div>
            )
          })
        }
      </div>
    </div>
  )
}
