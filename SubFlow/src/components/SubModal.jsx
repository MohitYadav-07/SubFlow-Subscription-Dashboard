import React, { useState, useEffect } from 'react'
import { useApp } from '../context/AppContext'
import { CATEGORIES } from '../data/subscriptions'

const EMPTY_FORM = {
  name: '', category: 'Entertainment', amount: '',
  period: 'monthly', color: '#7c6af7', emoji: '📦',
  status: 'active', renewDate: '',
}

/**
 * SubModal – controlled by parent via `open`, `editItem`, `onClose`
 */
export default function SubModal({ open, editItem, onClose }) {
  const { addSub, updateSub } = useApp()
  const [form, setForm] = useState(EMPTY_FORM)

  useEffect(() => {
    if (editItem) {
      setForm({ ...editItem, amount: String(editItem.amount) })
    } else {
      setForm(EMPTY_FORM)
    }
  }, [editItem, open])

  if (!open) return null

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = () => {
    if (!form.name || form.amount === '') return
    const payload = { ...form, amount: Number(form.amount) }
    if (editItem) updateSub({ ...payload, id: editItem.id })
    else          addSub(payload)
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-title">{editItem ? 'Edit Subscription' : 'Add Subscription'}</div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Service Name</label>
            <input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Netflix" />
          </div>
          <div className="form-group">
            <label className="form-label">Emoji</label>
            <input className="form-input" value={form.emoji} onChange={e => set('emoji', e.target.value)} placeholder="🎬" />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Amount (₹)</label>
            <input className="form-input" type="number" value={form.amount} onChange={e => set('amount', e.target.value)} placeholder="649" />
          </div>
          <div className="form-group">
            <label className="form-label">Billing Period</label>
            <select className="form-select" value={form.period} onChange={e => set('period', e.target.value)}>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
              <option value="weekly">Weekly</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Category</label>
            <select className="form-select" value={form.category} onChange={e => set('category', e.target.value)}>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Status</label>
            <select className="form-select" value={form.status} onChange={e => set('status', e.target.value)}>
              <option value="active">Active</option>
              <option value="trial">Trial</option>
              <option value="paused">Paused</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Renewal Date</label>
          <input className="form-input" type="date" value={form.renewDate} onChange={e => set('renewDate', e.target.value)} />
        </div>

        <div className="form-group">
          <label className="form-label">Brand Color</label>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <input type="color" value={form.color} onChange={e => set('color', e.target.value)}
              style={{ width: 40, height: 36, border: '1px solid var(--border)', borderRadius: 6, background: 'none', cursor: 'pointer' }} />
            <input className="form-input" value={form.color} onChange={e => set('color', e.target.value)} style={{ flex: 1 }} />
          </div>
        </div>

        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave}>
            {editItem ? 'Save changes' : 'Add subscription'}
          </button>
        </div>
      </div>
    </div>
  )
}
