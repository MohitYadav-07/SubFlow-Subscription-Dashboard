import React from 'react'
import { useApp } from '../context/AppContext'
import PageHeader from '../components/PageHeader'

function SettingsRow({ title, desc, control }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '13px 0', borderBottom: '1px solid var(--border)' }}>
      <div>
        <div style={{ fontSize: 14, fontWeight: 500 }}>{title}</div>
        {desc && <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>{desc}</div>}
      </div>
      {control}
    </div>
  )
}

export default function Settings() {
  const {
    budget, setBudget,
    alertDays, setAlertDays,
    yearlyView, toggleYearly,
    subscriptions, activeSubs,
    monthlyTotal, displayBudget, resetData,
    currency, setCurrency,
    formatAmt,
  } = useApp()

  const budgetPct   = Math.min(Math.round((monthlyTotal / budget) * 100), 100)
  const budgetColor = monthlyTotal > budget ? 'var(--red)' : monthlyTotal > budget * 0.8 ? 'var(--amber)' : 'var(--green)'

  const sectionTitle = (text) => (
    <div style={{ fontSize: 11, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10, paddingBottom: 8, borderBottom: '1px solid var(--border)' }}>
      {text}
    </div>
  )

  return (
    <div>
      <PageHeader title="Settings" subtitle="Customize your SubTrack experience" />

      <div style={{ maxWidth: 580 }}>
        {/* Budget */}
        <div className="card" style={{ marginBottom: 16 }}>
          {sectionTitle('Budget')}
          <SettingsRow
            title="Monthly Budget (INR)"
            desc="Set your monthly subscription spending limit"
            control={
              <input className="form-input" type="number" style={{ width: 130 }}
                value={budget} onChange={e => setBudget(Number(e.target.value) || 1)} />
            }
          />
          {yearlyView && (
            <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 4, marginBottom: 4, padding: '8px 12px', background: 'var(--accent-dim)', borderRadius: 7 }}>
              Yearly equivalent: <strong style={{ color: 'var(--accent2)' }}>{formatAmt(budget * 12)}</strong> — shown across the app in yearly view
            </div>
          )}
          <div style={{ marginTop: 12 }}>
            <div className="budget-bar" style={{ height: 9 }}>
              <div className="budget-fill" style={{ width: `${budgetPct}%`, background: budgetColor }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 12, color: 'var(--text2)' }}>
              <span>Spent: {formatAmt(monthlyTotal)}</span>
              <span>Limit: {formatAmt(budget)}</span>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="card" style={{ marginBottom: 16 }}>
          {sectionTitle('Notifications')}
          <SettingsRow
            title="Renewal Alert Window"
            desc="How many days before renewal to alert you"
            control={
              <select className="form-select" style={{ width: 120 }}
                value={alertDays} onChange={e => setAlertDays(Number(e.target.value))}>
                {[3, 7, 14, 30].map(d => <option key={d} value={d}>{d} days</option>)}
              </select>
            }
          />
          <SettingsRow
            title="Default Cost View"
            desc="Show monthly or yearly amounts across the app"
            control={
              <div className="toggle-wrap">
                <span>Monthly</span>
                <button className={`toggle ${yearlyView ? 'on' : ''}`} onClick={toggleYearly}>
                  <div className="toggle-thumb" />
                </button>
                <span>Yearly</span>
              </div>
            }
          />
        </div>

        {/* Display */}
        <div className="card" style={{ marginBottom: 16 }}>
          {sectionTitle('Display')}
          <SettingsRow
            title="Currency"
            desc="Convert all amounts to a different currency"
            control={
              <select className="form-select" style={{ width: 130 }}
                value={currency} onChange={e => setCurrency(e.target.value)}>
                <option value="INR">INR ₹ (Indian Rupee)</option>
                <option value="USD">USD $ (US Dollar)</option>
                <option value="EUR">EUR € (Euro)</option>
                <option value="GBP">GBP £ (British Pound)</option>
              </select>
            }
          />
        </div>

        {/* Data */}
        <div className="card">
          {sectionTitle('Data')}
          <SettingsRow
            title={`${subscriptions.length} subscriptions tracked`}
            desc={`${activeSubs.length} active · ${subscriptions.filter(s => s.status === 'paused').length} paused · ${subscriptions.filter(s => s.status === 'trial').length} trial`}
            control={null}
          />
          <div style={{ padding: '13px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 500 }}>Reset all data</div>
              <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>Restore default subscriptions</div>
            </div>
            <button className="btn btn-danger" onClick={resetData}>Reset</button>
          </div>
        </div>
      </div>
    </div>
  )
}
