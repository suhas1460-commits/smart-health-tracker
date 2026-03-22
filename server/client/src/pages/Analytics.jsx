import { useEffect, useState } from 'react'
import axios from 'axios'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { BarChart3, Zap, Trophy, Droplets, Flame } from 'lucide-react'
import { motion } from 'framer-motion'

const Analytics = () => {
  const [summary, setSummary] = useState({ totalCalories: 0, activeMinutes: 0, activitiesCount: 0, mealsCount: 0, totalWater: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadAnalytics() }, [])

  const loadAnalytics = async () => {
    try {
      const res = await axios.get('/api/analytics/weekly')
      setSummary(res.data)
    } catch (err) {} finally { setLoading(false) }
  }

  if (loading) return (
    <div className="space-y-6">
      <div className="skeleton h-8 w-48 rounded-xl"></div>
      <div className="grid grid-cols-4 gap-4">{[...Array(4)].map((_, i) => <div key={i} className="skeleton h-24 rounded-2xl"></div>)}</div>
      <div className="grid grid-cols-2 gap-4">{[...Array(2)].map((_, i) => <div key={i} className="skeleton h-64 rounded-2xl"></div>)}</div>
    </div>
  )

  const progressData = [
    { week: 'W1', weight: 76 }, { week: 'W2', weight: 75.5 },
    { week: 'W3', weight: 74.8 }, { week: 'W4', weight: 73.5 }, { week: 'W5', weight: 72.8 }
  ]
  const summaryData = [
    { metric: 'Calories', value: summary.totalCalories },
    { metric: 'Active', value: summary.activeMinutes },
    { metric: 'Activities', value: summary.activitiesCount },
    { metric: 'Water', value: summary.totalWater }
  ]

  const container = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.08 } } }
  const item = { hidden: { opacity: 0, y: 15 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } }

  const stats = [
    { label: 'Weekly Calories', value: summary.totalCalories, icon: Flame, color: 'bg-danger-500/10 text-danger-500' },
    { label: 'Active Minutes', value: summary.activeMinutes, icon: Zap, color: 'bg-info-500/10 text-info-500' },
    { label: 'Activities', value: summary.activitiesCount, icon: BarChart3, color: 'bg-accent-500/10 text-accent-500' },
    { label: 'Water Intake', value: `${summary.totalWater}/56`, icon: Droplets, color: 'bg-info-500/10 text-info-500' },
  ]

  return (
    <motion.div variants={container} initial="hidden" animate="visible" className="space-y-6">
      <motion.div variants={item}>
        <h1 className="text-2xl font-bold text-surface-900 dark:text-white">Analytics</h1>
        <p className="text-sm text-surface-500 mt-0.5">Your weekly progress overview</p>
      </motion.div>

      <motion.div variants={container} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <motion.div key={i} variants={item} className="stat-card">
            <div className={`stat-icon ${s.color}`}><s.icon size={20} /></div>
            <div>
              <p className="text-xs text-surface-500 mb-0.5">{s.label}</p>
              <p className="text-xl font-bold text-surface-900 dark:text-white">{s.value}</p>
            </div>
          </motion.div>
        ))}
      </motion.div>

      <motion.div variants={item} className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card">
          <h3 className="font-semibold text-sm text-surface-900 dark:text-white mb-6">Weight Progress</h3>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={progressData}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-surface-200 dark:text-surface-800" vertical={false} />
              <XAxis dataKey="week" tick={{ fill: '#a3a3a3', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis domain={[70, 77]} tick={{ fill: '#a3a3a3', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
              <Line type="monotone" dataKey="weight" stroke="#6366f1" strokeWidth={2.5} dot={{ fill: '#6366f1', r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3 className="font-semibold text-sm text-surface-900 dark:text-white mb-6">Weekly Summary</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={summaryData}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-surface-200 dark:text-surface-800" vertical={false} />
              <XAxis dataKey="metric" tick={{ fill: '#a3a3a3', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#a3a3a3', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
              <Bar dataKey="value" fill="#6366f1" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      <motion.div variants={item} className="card">
        <h3 className="font-semibold text-sm text-surface-900 dark:text-white flex items-center gap-2 mb-5">
          <Trophy size={18} className="text-warning-500" /> Achievements
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { icon: '💧', title: 'Hydration Master', desc: '8+ glasses daily for 7 days' },
            { icon: '🔥', title: 'Active Week', desc: 'Exercised 5+ days in a week' },
            { icon: '⚡', title: 'Streak Master', desc: '10+ day activity streak' }
          ].map((ach, i) => (
            <motion.div key={i} whileHover={{ scale: 1.02 }}
              className="p-4 rounded-xl bg-surface-50 dark:bg-surface-800/50 border border-surface-200 dark:border-surface-700 text-center transition-all">
              <div className="text-3xl mb-2">{ach.icon}</div>
              <p className="font-semibold text-sm text-surface-900 dark:text-white">{ach.title}</p>
              <p className="text-xs text-surface-500 mt-1">{ach.desc}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  )
}

export default Analytics
