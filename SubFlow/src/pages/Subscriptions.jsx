import React, { useState, useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { CATEGORIES } from '../data/subscriptions'
import SubModal   from '../components/SubModal'
import PageHeader from '../components/PageHeader'

export default function Subscriptions() {
  const { subscriptions, monthlyTotal, yearlyTotal, activeSubs, togglePause, deleteSub } = useApp()

  const [modal,     setModal]     = useState(false)
  const [editItem,  setEditItem]  = useState(null)
  const [filterCat, setFilterCat] = useState('All')
  const [search,    setSearch]    = useState('')

  const filtered = useMemo(() => subscriptions.filter(s => {
    const catOk    = filterCat === 'All' || s.category === filterCat
    const searchOk = !search || s.name.toLowerCase().includes(search.toLowerCase()) || s.category.toLowerCase().includes(search.toLowerCase())
    return catOk && searchOk
  }), [subscriptions, filterCat, search])

  const openEdit = (item) => { setEditItem(item); setModal(true) }
  const openAdd  = ()     => { setEditItem(null);  setModal(true) }

  return (
    <div>
      <PageHeader title="Subscriptions" subtitle="Manage all your services" actions={
        <button className="btn btn-primary" onClick={openAdd}>+ Add Service</button>
      } />

      {/* Summary bar */}
      <div style={{ background: 'linear-gradient(135deg, var(--accent-dim), var(--bg3))', border: '1px solid var(--accent)', borderRadius: 'var(--radius)', padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 10, color: 'var(--accent2)', textTransform: 'uppercase', letterSpacing: 1 }}>Monthly Total</div>
          <div className="mono" style={{ fontSize: 26, fontWeight: 700 }}>₹{monthlyTotal.toLocaleString('en-IN')}</div>
          <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>
            {activeSubs.length} active · {subscriptions.filter(s => s.status === 'paused').length} paused · {subscriptions.filter(s => s.status === 'trial').length} trial
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 11, color: 'var(--text2)', marginBottom: 3 }}>Yearly projection</div>
          <div className="mono" style={{ fontSize: 22, fontWeight: 700, color: 'var(--accent2)' }}>₹{yearlyTotal.toLocaleString('en-IN')}</div>
        </div>
      </div>

      {/* Search */}
      <div className="search-bar">
        <span style={{ fontSize: 15, color: 'var(--text3)' }}>⌕</span>
        <input placeholder="Search subscriptions..." value={search} onChange={e => setSearch(e.target.value)} />
        {search && <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text3)', fontSize: 13 }} onClick={() => setSearch('')}>✕</button>}
      </div>

      {/* Category chips */}
      <div className="chips">
        {['All', ...CATEGORIES].map(c => (
          <div key={c} className={`chip ${filterCat === c ? 'active' : ''}`} onClick={() => setFilterCat(c)}>{c}</div>
        ))}
      </div>

      {/* Table */}
      <div className="card">
        {filtered.length === 0
          ? <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text2)' }}>No subscriptions found</div>
          : filtered.map(s => (
            <div key={s.id} className="sub-row" style={{ opacity: s.status === 'paused' ? 0.55 : 1 }}>
              <div className="sub-logo" style={{ background: s.color + '22', color: s.color }}>{s.emoji}</div>
              <div className="sub-info">
                <div className="sub-name">{s.name}</div>
                <div className="sub-cat">{s.category} · Renews {new Date(s.renewDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</div>
              </div>
              <span className={`pill ${s.status === 'trial' ? 'pill-trial' : s.status === 'paused' ? 'pill-paused' : 'pill-active'}`}>{s.status}</span>
              <div style={{ textAlign: 'right', marginRight: 8 }}>
                <div className="sub-amt">₹{s.amount.toLocaleString('en-IN')}</div>
                <div className="sub-per">/{s.period}</div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <div className="icon-btn" title={s.status === 'paused' ? 'Resume' : 'Pause'} onClick={() => togglePause(s.id)}>
                  {s.status === 'paused' ? '▶' : '⏸'}
                </div>
                <div className="icon-btn" onClick={() => openEdit(s)}>✎</div>
                <div className="icon-btn del" onClick={() => deleteSub(s.id)}>✕</div>
              </div>
            </div>
          ))
        }
      </div>

      <SubModal open={modal} editItem={editItem} onClose={() => setModal(false)} />
    </div>
  )
}
