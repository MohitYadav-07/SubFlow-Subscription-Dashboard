import React, { createContext, useContext, useReducer, useEffect } from 'react'
import { INITIAL_SUBS } from '../data/subscriptions'

export const FX_RATES = { INR: 1, USD: 0.012, EUR: 0.011, GBP: 0.0095 }
export const CURRENCY_SYMBOLS = { INR: '₹', USD: '$', EUR: '€', GBP: '£' }

const initialState = {
  subscriptions: [...INITIAL_SUBS],
  budget:        10000,
  alertDays:     7,
  yearlyView:    false,
  currency:      'INR',
  sharedPlans:   [],
  darkMode:      false,
}

export const ACTIONS = {
  ADD_SUB:        'ADD_SUB',
  UPDATE_SUB:     'UPDATE_SUB',
  DELETE_SUB:     'DELETE_SUB',
  TOGGLE_PAUSE:   'TOGGLE_PAUSE',
  SET_BUDGET:     'SET_BUDGET',
  SET_ALERT_DAYS: 'SET_ALERT_DAYS',
  TOGGLE_YEARLY:  'TOGGLE_YEARLY',
  RESET_DATA:     'RESET_DATA',
  SET_CURRENCY:   'SET_CURRENCY',
  ADD_SHARED_PLAN:'ADD_SHARED_PLAN',
  UPDATE_SHARED:  'UPDATE_SHARED',
  DELETE_SHARED:  'DELETE_SHARED',
  IMPORT_SUBS:    'IMPORT_SUBS',
  TOGGLE_DARK:    'TOGGLE_DARK',
}

function appReducer(state, action) {
  switch (action.type) {
    case ACTIONS.ADD_SUB:        return { ...state, subscriptions: [...state.subscriptions, { ...action.payload, id: Date.now() }] }
    case ACTIONS.UPDATE_SUB:     return { ...state, subscriptions: state.subscriptions.map(s => s.id === action.payload.id ? { ...s, ...action.payload } : s) }
    case ACTIONS.DELETE_SUB:     return { ...state, subscriptions: state.subscriptions.filter(s => s.id !== action.payload) }
    case ACTIONS.TOGGLE_PAUSE:   return { ...state, subscriptions: state.subscriptions.map(s => s.id === action.payload ? { ...s, status: s.status === 'paused' ? 'active' : 'paused' } : s) }
    case ACTIONS.SET_BUDGET:     return { ...state, budget: action.payload }
    case ACTIONS.SET_ALERT_DAYS: return { ...state, alertDays: action.payload }
    case ACTIONS.TOGGLE_YEARLY:  return { ...state, yearlyView: !state.yearlyView }
    case ACTIONS.SET_CURRENCY:   return { ...state, currency: action.payload }
    case ACTIONS.ADD_SHARED_PLAN:return { ...state, sharedPlans: [...state.sharedPlans, { ...action.payload, id: Date.now() }] }
    case ACTIONS.UPDATE_SHARED:  return { ...state, sharedPlans: state.sharedPlans.map(p => p.id === action.payload.id ? { ...p, ...action.payload } : p) }
    case ACTIONS.DELETE_SHARED:  return { ...state, sharedPlans: state.sharedPlans.filter(p => p.id !== action.payload) }
    case ACTIONS.IMPORT_SUBS:    return { ...state, subscriptions: [...state.subscriptions, ...action.payload.map((s, i) => ({ ...s, id: Date.now() + i }))] }
    case ACTIONS.TOGGLE_DARK:    return { ...state, darkMode: !state.darkMode }
    case ACTIONS.RESET_DATA:     return { ...initialState, subscriptions: [...INITIAL_SUBS] }
    default:                     return state
  }
}

function generateInsights(subscriptions, monthlyTotal, budget) {
  const insights = []
  const active = subscriptions.filter(s => s.status !== 'paused')

  if (monthlyTotal > budget * 0.9)
    insights.push({ type: 'warning', icon: '⚠️', title: 'Approaching budget limit', desc: `You have used ${Math.round(monthlyTotal/budget*100)}% of your monthly budget across ${active.length} services.` })

  const catCount = active.reduce((acc, s) => { acc[s.category] = (acc[s.category]||0)+1; return acc }, {})
  Object.entries(catCount).filter(([,v]) => v >= 2).forEach(([cat]) => {
    const names = active.filter(s => s.category === cat).map(s => s.name).join(' & ')
    insights.push({ type: 'info', icon: '🔍', title: `Duplicate ${cat} services`, desc: `You have ${names}. Consider if you need both.` })
  })

  subscriptions.filter(s => s.status === 'trial').forEach(s => {
    const days = Math.ceil((new Date(s.renewDate) - new Date()) / 86400000)
    if (days >= 0 && days <= 10)
      insights.push({ type: 'urgent', icon: '⏰', title: `${s.name} trial ends in ${days}d`, desc: `Your free trial converts to paid on ${new Date(s.renewDate).toLocaleDateString('en-IN', { day:'numeric', month:'short' })}.` })
  })

  const sorted = [...active].sort((a,b) => b.amount - a.amount)
  if (sorted[0] && sorted[0].amount > monthlyTotal * 0.4)
    insights.push({ type: 'tip', icon: '💸', title: `${sorted[0].name} dominates your spend`, desc: `At ₹${sorted[0].amount.toLocaleString('en-IN')}/mo it is ${Math.round(sorted[0].amount/monthlyTotal*100)}% of your total — worth checking for a cheaper plan.` })

  const paused = subscriptions.filter(s => s.status === 'paused')
  if (paused.length > 0) {
    const savedAmt = paused.reduce((sum,s) => sum+s.amount, 0)
    insights.push({ type: 'success', icon: '✅', title: `Saving ₹${savedAmt.toLocaleString('en-IN')}/mo`, desc: `${paused.length} paused subscription${paused.length>1?'s':''} (${paused.map(s=>s.name).join(', ')}) keeping your costs down.` })
  }

  if (insights.length === 0)
    insights.push({ type: 'success', icon: '🎉', title: 'Everything looks great!', desc: 'Your subscriptions are well-managed and within budget.' })

  return insights
}

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState)

  const activeSubs    = state.subscriptions.filter(s => s.status !== 'paused')
  const monthlyTotal  = activeSubs.reduce((sum, s) => sum + s.amount, 0)
  const yearlyTotal   = activeSubs.reduce((sum, s) => sum + s.amount * 12, 0)
  const displayTotal  = state.yearlyView ? yearlyTotal : monthlyTotal
  const displayBudget = state.yearlyView ? state.budget * 12 : state.budget

  const fxRate     = FX_RATES[state.currency] || 1
  const symbol     = CURRENCY_SYMBOLS[state.currency] || '₹'
  const convertAmt = (inr) => {
    if (state.currency === 'INR') return inr
    return Math.round(inr * fxRate * 100) / 100
  }
  const formatAmt = (inr) => {
    const val = convertAmt(inr)
    if (state.currency === 'INR') return `${symbol}${val.toLocaleString('en-IN')}`
    return `${symbol}${val.toLocaleString('en-US', { maximumFractionDigits: 2 })}`
  }

  const daysUntil = (dateStr) => Math.ceil((new Date(dateStr) - new Date()) / 86400000)

  const renewingSoon = state.subscriptions
    .filter(s => s.status !== 'paused' && daysUntil(s.renewDate) >= 0 && daysUntil(s.renewDate) <= state.alertDays)
    .sort((a, b) => daysUntil(a.renewDate) - daysUntil(b.renewDate))

  const now = new Date()
  const forecastMonths = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1)
    const label = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' })
    const amount = Math.round(monthlyTotal * Math.pow(1.015, i))
    return { label, amount, isCurrent: i === 0 }
  })

  const aiInsights = generateInsights(state.subscriptions, monthlyTotal, state.budget)

  const getSharedPlan = (subId) => state.sharedPlans.find(p => p.subId === subId)
  const myShareOf = (subId) => {
    const plan = getSharedPlan(subId)
    const sub  = state.subscriptions.find(s => s.id === subId)
    if (!plan || !sub) return null
    const members = plan.members?.length || 1
    return Math.round(sub.amount / members)
  }

  const addSub        = (sub)  => dispatch({ type: ACTIONS.ADD_SUB,        payload: sub })
  const updateSub     = (sub)  => dispatch({ type: ACTIONS.UPDATE_SUB,     payload: sub })
  const deleteSub     = (id)   => dispatch({ type: ACTIONS.DELETE_SUB,     payload: id  })
  const togglePause   = (id)   => dispatch({ type: ACTIONS.TOGGLE_PAUSE,   payload: id  })
  const setBudget     = (val)  => dispatch({ type: ACTIONS.SET_BUDGET,     payload: val })
  const setAlertDays  = (val)  => dispatch({ type: ACTIONS.SET_ALERT_DAYS, payload: val })
  const toggleYearly  = ()     => dispatch({ type: ACTIONS.TOGGLE_YEARLY })
  const resetData     = ()     => dispatch({ type: ACTIONS.RESET_DATA })
  const setCurrency   = (cur)  => dispatch({ type: ACTIONS.SET_CURRENCY,   payload: cur })
  const addSharedPlan = (plan) => dispatch({ type: ACTIONS.ADD_SHARED_PLAN,payload: plan })
  const updateShared  = (plan) => dispatch({ type: ACTIONS.UPDATE_SHARED,  payload: plan })
  const deleteShared  = (id)   => dispatch({ type: ACTIONS.DELETE_SHARED,  payload: id  })
  const importSubs    = (subs) => dispatch({ type: ACTIONS.IMPORT_SUBS,    payload: subs })
  const toggleDark    = ()     => dispatch({ type: ACTIONS.TOGGLE_DARK })

  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.darkMode)
  }, [state.darkMode])

  return (
    <AppContext.Provider value={{
      ...state,
      activeSubs, monthlyTotal, yearlyTotal, displayTotal, displayBudget,
      renewingSoon, daysUntil,
      fxRate, symbol, convertAmt, formatAmt,
      forecastMonths,
      aiInsights,
      getSharedPlan, myShareOf,
      addSub, updateSub, deleteSub,
      togglePause, setBudget, setAlertDays,
      toggleYearly, resetData, setCurrency,
      addSharedPlan, updateShared, deleteShared,
      importSubs, toggleDark,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
