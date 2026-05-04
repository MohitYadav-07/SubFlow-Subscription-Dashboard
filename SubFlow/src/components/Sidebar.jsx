import React from 'react'
import { NavLink } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import styles from './Sidebar.module.css'

const NAV_ITEMS = [
  { label: 'Dashboard',     path: '/dashboard',     icon: '◈' },
  { label: 'Subscriptions', path: '/subscriptions', icon: '⊞' },
  { label: 'Analytics',     path: '/analytics',     icon: '◉' },
  { label: 'Forecast',      path: '/forecast',      icon: '◌' },
  { label: 'Insights',      path: '/insights',      icon: '✦' },
  { label: 'Alerts',        path: '/alerts',        icon: '◎' },
  { label: 'Settings',      path: '/settings',      icon: '⚙' },
]

export default function Sidebar() {
  const { monthlyTotal, budget, aiInsights, symbol, convertAmt, darkMode, toggleDark } = useApp()
  const urgentCount = aiInsights.filter(i => i.type === 'urgent' || i.type === 'warning').length
  const pct    = Math.min(Math.round((monthlyTotal / budget) * 100), 100)
  const color  = monthlyTotal > budget ? 'var(--red)' : monthlyTotal > budget * 0.8 ? 'var(--amber)' : 'var(--green)'

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <div className={styles.logoIcon}>◈</div>
        <span className={styles.logoText}>SubFlow</span>
      </div>

      <nav className={styles.nav}>
        {NAV_ITEMS.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`}
          >
            <span className={styles.navIcon}>{item.icon}</span>
            {item.label}
            {item.label === 'Insights' && urgentCount > 0 && (
              <span style={{ marginLeft: 'auto', background: 'var(--red)', color: '#fff', fontSize: 10, fontWeight: 700, borderRadius: 10, padding: '1px 6px', minWidth: 18, textAlign: 'center' }}>
                {urgentCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className={styles.budgetWidget}>
        <div className={styles.budgetTitle}>Budget Health</div>
        <div className="budget-bar">
          <div className="budget-fill" style={{ width: `${pct}%`, background: color }} />
        </div>
        <div className={styles.budgetRow}>
          <span>{symbol}{convertAmt(monthlyTotal).toLocaleString()}</span>
          <span>{symbol}{convertAmt(budget).toLocaleString()}</span>
        </div>
      </div>

      <button
        onClick={toggleDark}
        className={styles.darkToggle}
        title={darkMode ? 'Switch to Warm Parchment' : 'Switch to Dark mode'}
      >
        <span className={styles.darkToggleIcon}>{darkMode ? '☀️' : '🌙'}</span>
        <span className={styles.darkToggleLabel}>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
        <div className={`toggle ${darkMode ? 'on' : ''}`} style={{ pointerEvents: 'none', marginLeft: 'auto' }}>
          <div className="toggle-thumb" />
        </div>
      </button>
    </aside>
  )
}
