import React, { useState, useRef } from 'react'
import { useApp } from '../context/AppContext'
import PageHeader from '../components/PageHeader'
import { CATEGORIES } from '../data/subscriptions'

const INSIGHT_COLORS = {
  warning: { bg: 'rgba(245,166,35,0.1)',  border: 'rgba(245,166,35,0.3)',  text: 'var(--amber)' },
  urgent:  { bg: 'rgba(240,96,96,0.1)',   border: 'rgba(240,96,96,0.3)',   text: 'var(--red)'   },
  info:    { bg: 'rgba(124,106,247,0.1)', border: 'rgba(124,106,247,0.3)', text: 'var(--accent)'},
  tip:     { bg: 'rgba(62,207,142,0.08)', border: 'rgba(62,207,142,0.25)', text: 'var(--green)' },
  success: { bg: 'rgba(62,207,142,0.08)', border: 'rgba(62,207,142,0.25)', text: 'var(--green)' },
}

// ─── CSV Import Parser ─────────────────────────────────────────────────────────
function parseCSV(text) {
  const lines = text.trim().split('\n').filter(Boolean)
  if (lines.length < 2) return []
  const headers = lines[0].split(',').map(h => h.trim().toLowerCase())
  return lines.slice(1).map(line => {
    const vals = line.split(',').map(v => v.trim().replace(/^"|"$/g,''))
    const obj = Object.fromEntries(headers.map((h,i) => [h, vals[i] || '']))
    return {
      name:     obj.name || obj.service || 'Unknown',
      category: obj.category || 'Entertainment',
      amount:   parseFloat(obj.amount || obj.price || 0),
      period:   obj.period || obj.billing || 'monthly',
      emoji:    obj.emoji || '📦',
      color:    obj.color || '#7c6af7',
      status:   obj.status || 'active',
      renewDate:obj.renewdate || obj.renew_date || obj['renew date'] || new Date(Date.now() + 30*86400000).toISOString().split('T')[0],
    }
  }).filter(s => s.name && s.amount > 0)
}

// ─── Shared Plans Manager ──────────────────────────────────────────────────────
function SharedPlansSection({ subscriptions, sharedPlans, myShareOf, getSharedPlan, addSharedPlan, updateShared, deleteShared, formatAmt }) {
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm]       = useState({ subId: '', members: ['You', ''] })

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const setMember = (i, v) => setForm(f => { const m = [...f.members]; m[i] = v; return { ...f, members: m } })
  const addMember = () => setForm(f => ({ ...f, members: [...f.members, ''] }))

  const handleSave = () => {
    if (!form.subId) return
    const members = form.members.filter(Boolean)
    addSharedPlan({ subId: Number(form.subId), members: members.map(name => ({ name })) })
    setShowAdd(false)
    setForm({ subId: '', members: ['You', ''] })
  }

  const activeSubs = subscriptions.filter(s => s.status !== 'paused' && !getSharedPlan(s.id))

  return (
    <div className="card" style={{ marginBottom: 18 }}>
      <div className="card-header">
        <div>
          <div className="card-title">Shared Plans</div>
          <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>Split family/team plans and see your cost per head</div>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={() => setShowAdd(s => !s)}>
          {showAdd ? 'Cancel' : '+ Add shared plan'}
        </button>
      </div>

      {showAdd && (
        <div style={{ background: 'var(--bg3)', borderRadius: 10, padding: 16, marginBottom: 16, border: '1px solid var(--border)' }}>
          <div className="form-group">
            <label className="form-label">Subscription</label>
            <select className="form-select" value={form.subId} onChange={e => set('subId', e.target.value)}>
              <option value="">Select a subscription…</option>
              {activeSubs.map(s => <option key={s.id} value={s.id}>{s.emoji} {s.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Members</label>
            {form.members.map((m, i) => (
              <input key={i} className="form-input" style={{ marginBottom: 8 }} placeholder={i === 0 ? 'Your name' : `Member ${i+1}`}
                value={m} onChange={e => setMember(i, e.target.value)} />
            ))}
            <button className="btn btn-ghost btn-sm" onClick={addMember} style={{ marginTop: 4 }}>+ Add member</button>
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button className="btn btn-primary btn-sm" onClick={handleSave}>Save plan</button>
          </div>
        </div>
      )}

      {sharedPlans.length === 0 && !showAdd && (
        <div style={{ textAlign: 'center', padding: '32px 20px', color: 'var(--text3)', fontSize: 13 }}>
          No shared plans yet. Add one to split costs with family or team.
        </div>
      )}

      {sharedPlans.map(plan => {
        const sub  = subscriptions.find(s => s.id === plan.subId)
        if (!sub) return null
        const perHead = myShareOf(sub.id)
        const members = plan.members || []
        return (
          <div key={plan.id} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '13px 0', borderBottom: '1px solid var(--border)' }}>
            <div className="sub-logo" style={{ background: sub.color + '22', color: sub.color }}>{sub.emoji}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 500 }}>{sub.name}</div>
              <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 2 }}>
                {members.map(m => m.name).join(' · ')} ({members.length} members)
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="mono" style={{ fontSize: 14, fontWeight: 700, color: 'var(--green)' }}>{formatAmt(perHead)}<span style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 400 }}>/mo your share</span></div>
              <div style={{ fontSize: 11, color: 'var(--text3)' }}>Full: {formatAmt(sub.amount)}/mo</div>
            </div>
            <button className="icon-btn del" onClick={() => deleteShared(plan.id)} style={{ fontSize: 11 }}>✕</button>
          </div>
        )
      })}
    </div>
  )
}

// ─── CSV Import Section ────────────────────────────────────────────────────────
function ImportSection({ importSubs }) {
  const fileRef = useRef()
  const [staged, setStaged]   = useState([])
  const [fileName, setFileName] = useState('')
  const [done, setDone]       = useState(false)

  const handleFile = (e) => {
    const file = e.target.files[0]
    if (!file) return
    setFileName(file.name)
    setDone(false)
    const reader = new FileReader()
    reader.onload = (ev) => {
      const parsed = parseCSV(ev.target.result)
      setStaged(parsed)
    }
    reader.readAsText(file)
  }

  const handleImport = () => {
    importSubs(staged)
    setStaged([])
    setFileName('')
    setDone(true)
  }

  // Sample CSV content for download
  const sampleCSV = `name,category,amount,period,emoji,renewdate\nNetflix Family,Entertainment,799,monthly,🎬,2025-07-01\nSpotify Duo,Music,179,monthly,🎵,2025-07-05`

  const downloadSample = () => {
    const blob = new Blob([sampleCSV], { type: 'text/csv' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href = url; a.download = 'sample_import.csv'; a.click()
  }

  return (
    <div className="card">
      <div className="card-header">
        <div>
          <div className="card-title">Import from CSV</div>
          <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>Upload a bank statement or subscription export</div>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={downloadSample}>↓ Sample CSV</button>
      </div>

      <div
        style={{ border: '2px dashed var(--border)', borderRadius: 10, padding: '28px 20px', textAlign: 'center', cursor: 'pointer', transition: 'border-color 0.15s' }}
        onClick={() => fileRef.current?.click()}
        onDragOver={e => e.preventDefault()}
        onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) { setFileName(f.name); const r = new FileReader(); r.onload = ev => setStaged(parseCSV(ev.target.result)); r.readAsText(f) } }}
      >
        <input ref={fileRef} type="file" accept=".csv" style={{ display: 'none' }} onChange={handleFile} />
        <div style={{ fontSize: 28, marginBottom: 10 }}>📂</div>
        <div style={{ fontSize: 13, color: 'var(--text2)' }}>{fileName || 'Drop a CSV file here or click to browse'}</div>
        <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 5 }}>Columns: name, category, amount, period, emoji, renewdate</div>
      </div>

      {done && (
        <div style={{ marginTop: 14, padding: '12px 14px', background: 'rgba(62,207,142,0.08)', border: '1px solid rgba(62,207,142,0.25)', borderRadius: 8, fontSize: 13, color: 'var(--green)' }}>
          ✅ Subscriptions imported successfully! Check your Subscriptions page.
        </div>
      )}

      {staged.length > 0 && (
        <div style={{ marginTop: 14 }}>
          <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 10 }}>Preview — {staged.length} subscription{staged.length>1?'s':''} found</div>
          {staged.map((s, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '9px 0', borderBottom: '1px solid var(--border)' }}>
              <div style={{ fontSize: 16 }}>{s.emoji}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{s.name}</div>
                <div style={{ fontSize: 11, color: 'var(--text3)' }}>{s.category} · {s.period}</div>
              </div>
              <div className="mono" style={{ fontSize: 13, fontWeight: 700 }}>₹{s.amount.toLocaleString('en-IN')}</div>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 14, gap: 8 }}>
            <button className="btn btn-ghost btn-sm" onClick={() => { setStaged([]); setFileName('') }}>Clear</button>
            <button className="btn btn-primary" onClick={handleImport}>Import {staged.length} subscription{staged.length>1?'s':''}</button>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function Insights() {
  const {
    aiInsights, subscriptions, sharedPlans, getSharedPlan, myShareOf,
    addSharedPlan, updateShared, deleteShared, importSubs, formatAmt,
    currency, setCurrency, symbol,
  } = useApp()

  return (
    <div>
      <PageHeader
        title="Insights & Tools"
        subtitle="AI nudges, shared plans, imports, and currency"
        actions={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 13, color: 'var(--text2)' }}>Currency:</span>
            <select className="form-select" style={{ width: 100, padding: '7px 10px', fontSize: 13 }}
              value={currency} onChange={e => setCurrency(e.target.value)}>
              {['INR','USD','EUR','GBP'].map(c => <option key={c} value={c}>{c} {c==='INR'?'₹':c==='USD'?'$':c==='EUR'?'€':'£'}</option>)}
            </select>
          </div>
        }
      />

      {/* AI Insights */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--text2)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 15 }}>🤖</span> AI Insights
          <span style={{ fontSize: 11, background: 'var(--accent-dim)', color: 'var(--accent2)', padding: '2px 8px', borderRadius: 20 }}>Auto-generated</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 12 }}>
          {aiInsights.map((insight, i) => {
            const c = INSIGHT_COLORS[insight.type] || INSIGHT_COLORS.info
            return (
              <div key={i} style={{ background: c.bg, border: `1px solid ${c.border}`, borderRadius: 'var(--radius)', padding: '14px 16px' }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <span style={{ fontSize: 18, flexShrink: 0 }}>{insight.icon}</span>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: c.text, marginBottom: 4 }}>{insight.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.5 }}>{insight.desc}</div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Shared Plans */}
      <SharedPlansSection
        subscriptions={subscriptions}
        sharedPlans={sharedPlans}
        myShareOf={myShareOf}
        getSharedPlan={getSharedPlan}
        addSharedPlan={addSharedPlan}
        updateShared={updateShared}
        deleteShared={deleteShared}
        formatAmt={formatAmt}
      />

      {/* Currency note */}
      {currency !== 'INR' && (
        <div style={{ marginBottom: 18, padding: '11px 16px', background: 'var(--bg3)', borderRadius: 'var(--radius)', border: '1px solid var(--border)', fontSize: 12, color: 'var(--text2)' }}>
          💱 All amounts shown in <strong style={{ color: 'var(--text)' }}>{currency} ({symbol})</strong> using approximate live rates. Subscriptions are stored in INR.
        </div>
      )}

      {/* Import */}
      <ImportSection importSubs={importSubs} />
    </div>
  )
}
