import React, { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import Sidebar from './components/Sidebar'
import styles from './App.module.css'

const Dashboard     = lazy(() => import('./pages/Dashboard'))
const Subscriptions = lazy(() => import('./pages/Subscriptions'))
const Analytics     = lazy(() => import('./pages/Analytics'))
const Alerts        = lazy(() => import('./pages/Alerts'))
const Settings      = lazy(() => import('./pages/Settings'))
const Forecast      = lazy(() => import('./pages/Forecast'))
const Insights      = lazy(() => import('./pages/Insights'))

function PageLoader() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', color: 'var(--text2)', fontSize: 14 }}>
      Loading…
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <div className={styles.layout}>
        <Sidebar />
        <main className={styles.main}>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/"              element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard"     element={<Dashboard />} />
              <Route path="/subscriptions" element={<Subscriptions />} />
              <Route path="/analytics"     element={<Analytics />} />
              <Route path="/forecast"      element={<Forecast />} />
              <Route path="/insights"      element={<Insights />} />
              <Route path="/alerts"        element={<Alerts />} />
              <Route path="/settings"      element={<Settings />} />
              <Route path="*"              element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </Suspense>
        </main>
      </div>
    </AppProvider>
  )
}
