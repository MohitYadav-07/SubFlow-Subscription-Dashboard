import React from 'react'

export default function DonutChart({ data }) {
  const total = data.reduce((s, d) => s + d.value, 0)
  if (!total) return <p style={{ color: 'var(--text2)', fontSize: 13, textAlign: 'center', padding: 20 }}>No data</p>

  const r = 65, cx = 80, cy = 80, strokeW = 18
  const circumference = 2 * Math.PI * r
  let cumulative = 0

  const segments = data.map(d => {
    const pct  = d.value / total
    const dash = pct * circumference
    const gap  = circumference - dash
    const offset = circumference - cumulative * circumference
    cumulative += pct
    return { ...d, dash, gap, offset }
  })

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
      <svg width={160} height={160} style={{ flexShrink: 0 }}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="var(--bg3)" strokeWidth={strokeW} />
        {segments.map((s, i) => (
          <circle key={i} cx={cx} cy={cy} r={r}
            fill="none" stroke={s.color} strokeWidth={strokeW}
            strokeDasharray={`${s.dash} ${s.gap}`}
            strokeDashoffset={s.offset}
            style={{ transform: `rotate(-90deg)`, transformOrigin: `${cx}px ${cy}px`, transition: 'stroke-dasharray 0.8s ease' }}
          />
        ))}
        <text x={cx} y={cy - 7} textAnchor="middle" fill="var(--text)" fontSize={10} fontFamily="Space Mono">
          ₹{total.toLocaleString('en-IN')}
        </text>
        <text x={cx} y={cy + 10} textAnchor="middle" fill="var(--text2)" fontSize={9} fontFamily="DM Sans">
          monthly
        </text>
      </svg>

      <div style={{ flex: 1 }}>
        {data.map((d, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0' }}>
            <div style={{ width: 9, height: 9, borderRadius: '50%', background: d.color, flexShrink: 0 }} />
            <div style={{ flex: 1, fontSize: 12, color: 'var(--text)' }}>{d.name}</div>
            <div style={{ fontSize: 11, fontFamily: 'Space Mono, monospace', color: 'var(--text2)' }}>
              ₹{d.value.toLocaleString('en-IN')}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
