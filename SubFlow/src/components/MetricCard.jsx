import React from 'react'
import styles from './MetricCard.module.css'

/**
 * MetricCard
 * @param {string}  accent  - 'purple' | 'green' | 'amber' | 'red'
 * @param {string}  label
 * @param {string}  value
 * @param {string}  sub
 * @param {string}  badge
 * @param {boolean} badgeUp  - green if true, red if false
 */
export default function MetricCard({ accent = 'purple', label, value, sub, badge, badgeUp }) {
  return (
    <div className={`${styles.card} ${styles[accent]}`}>
      <div className={styles.label}>{label}</div>
      <div className={`${styles.value} mono`}>{value}</div>
      {sub   && <div className={styles.sub}>{sub}</div>}
      {badge && (
        <div className={`${styles.badge} ${badgeUp ? styles.up : styles.dn}`}>
          {badge}
        </div>
      )}
    </div>
  )
}
