export const INITIAL_SUBS = [
  { id: 1,  name: 'Netflix',          category: 'Entertainment', amount: 649,  period: 'monthly', color: '#e50914', emoji: '🎬', status: 'active', renewDate: '2025-06-05' },
  { id: 2,  name: 'Spotify',          category: 'Music',         amount: 119,  period: 'monthly', color: '#1db954', emoji: '🎵', status: 'active', renewDate: '2025-06-01' },
  { id: 3,  name: 'Adobe CC',         category: 'Creative',      amount: 4999, period: 'monthly', color: '#ff6b35', emoji: '🎨', status: 'active', renewDate: '2025-06-15' },
  { id: 4,  name: 'GitHub Pro',       category: 'Dev Tools',     amount: 399,  period: 'monthly', color: '#6e40c9', emoji: '💻', status: 'active', renewDate: '2025-06-08' },
  { id: 5,  name: 'YouTube Premium',  category: 'Entertainment', amount: 189,  period: 'monthly', color: '#cc0000', emoji: '📺', status: 'active', renewDate: '2025-06-12' },
  { id: 6,  name: 'Notion',           category: 'Productivity',  amount: 0,    period: 'monthly', color: '#888888', emoji: '📝', status: 'trial',  renewDate: '2025-06-07' },
  { id: 7,  name: 'Figma Pro',        category: 'Design',        amount: 1499, period: 'monthly', color: '#f24e1e', emoji: '🖌️', status: 'active', renewDate: '2025-06-20' },
  { id: 8,  name: '1Password',        category: 'Security',      amount: 299,  period: 'monthly', color: '#1a8cff', emoji: '🔐', status: 'paused', renewDate: '2025-07-01' },
]

export const CATEGORIES = [
  'Entertainment', 'Music', 'Creative',
  'Dev Tools', 'Productivity', 'Design', 'Security',
]

export const CATEGORY_COLORS = {
  Entertainment: '#e50914',
  Music:         '#1db954',
  Creative:      '#ff6b35',
  'Dev Tools':   '#6e40c9',
  Productivity:  '#f5a623',
  Design:        '#f24e1e',
  Security:      '#1a8cff',
}

export const MONTHS_DATA = [
  { month: 'Jan', amount: 6200 },
  { month: 'Feb', amount: 6800 },
  { month: 'Mar', amount: 7100 },
  { month: 'Apr', amount: 7500 },
  { month: 'May', amount: 8053 },
  { month: 'Jun', amount: 8053 },
]
