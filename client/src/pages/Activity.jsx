import { useState, useEffect } from 'react'
import axios from 'axios'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { Zap, Trash2, Plus, Clock, Flame, Activity as ActivityIcon } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

const Activity = () => {
  const [activities, setActivities] = useState([])
  const [form, setForm] = useState({ type: 'Running', duration: '', calories: '' })
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => { loadActivities() }, [])

  const loadActivities = async () => {
    try {
      const res = await axios.get('/api/activity')
      setActivities(res.data || [])
    } catch (err) {} finally { setLoading(false) }
  }

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await axios.post('/api/activity', { type: form.type, duration: parseInt(form.duration), calories: parseInt(form.calories) })
      setForm({ type: 'Running', duration: '', calories: '' })
      await loadActivities()
    } catch (err) {} finally { setSubmitting(false) }
  }

  const handleDelete = async (id) => {
    try { await axios.delete(`/api/activity/${id}`); await loadActivities() } catch (err) {}
  }

  if (loading) return (
    <div className="space-y-6">
      <div className="skeleton h-8 w-48 rounded-xl"></div>
      <div className="grid grid-cols-3 gap-4">{[...Array(3)].map((_, i) => <div key={i} className="skeleton h-24 rounded-2xl"></div>)}</div>
      <div className="skeleton h-48 rounded-2xl"></div>
    </div>
  )

  const totalDuration = activities.reduce((s, a) => s + a.duration, 0)
  const totalCalories = activities.reduce((s, a) => s + a.calories, 0)
  const typeDistribution = activities.reduce((acc, a) => {
    const existing = acc.find(x => x.name === a.type)
    if (existing) existing.value++; else acc.push({ name: a.type, value: 1 })
    return acc
  }, [])
  const COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#0ea5e9']

  const container = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.08 } } }
  const item = { hidden: { opacity: 0, y: 15 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } }

  return (
    <motion.div variants={container} initial="hidden" animate="visible" className="space-y-6">
      <motion.div variants={item}>
        <h1 className="text-2xl font-bold text-surface-900 dark:text-white">Activity Tracker</h1>
        <p className="text-sm text-surface-500 mt-0.5">Track your workouts and active minutes</p>
      </motion.div>

      <motion.div variants={container} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Duration', value: `${totalDuration} min`, icon: Clock, color: 'bg-accent-500/10 text-accent-500' },
          { label: 'Calories Burned', value: `${totalCalories} kcal`, icon: Flame, color: 'bg-danger-500/10 text-danger-500' },
          { label: 'Activities', value: activities.length, icon: ActivityIcon, color: 'bg-success-500/10 text-success-500' },
        ].map((s, i) => (
          <motion.div key={i} variants={item} className="stat-card">
            <div className={`stat-icon ${s.color}`}><s.icon size={20} /></div>
            <div>
              <p className="text-xs text-surface-500 mb-0.5">{s.label}</p>
              <p className="text-xl font-bold text-surface-900 dark:text-white">{s.value}</p>
            </div>
          </motion.div>
        ))}
      </motion.div>

      <motion.div variants={item} className="card">
        <h3 className="font-semibold text-sm text-surface-900 dark:text-white mb-4">Log Activity</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select name="type" value={form.type} onChange={handleChange} className="input">
              {['Running', 'Cycling', 'Gym', 'Walking', 'Sports'].map(t => <option key={t}>{t}</option>)}
            </select>
            <input type="number" name="duration" value={form.duration} onChange={handleChange} placeholder="Duration (min)" className="input" required />
            <input type="number" name="calories" value={form.calories} onChange={handleChange} placeholder="Calories burned" className="input" required />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? (
              <span className="flex items-center gap-2"><svg className="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg> Saving...</span>
            ) : <span className="flex items-center gap-2"><Plus size={16} /> Log Activity</span>}
          </button>
        </form>
      </motion.div>

      <motion.div variants={item} className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card">
          <h3 className="font-semibold text-sm text-surface-900 dark:text-white mb-6">Weekly Duration</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={[{ day: 'Mon', duration: 30 }, { day: 'Tue', duration: 45 }, { day: 'Wed', duration: 60 }, { day: 'Thu', duration: 40 }]}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-surface-200 dark:text-surface-800" vertical={false} />
              <XAxis dataKey="day" tick={{ fill: '#a3a3a3', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#a3a3a3', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
              <Bar dataKey="duration" fill="#22c55e" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3 className="font-semibold text-sm text-surface-900 dark:text-white mb-6">Activity Distribution</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={typeDistribution} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name }) => name} labelLine={false} stroke="none">
                {typeDistribution.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      <motion.div variants={item} className="card">
        <h3 className="font-semibold text-sm text-surface-900 dark:text-white mb-4">Recent Activities</h3>
        {activities.length === 0 ? (
          <div className="text-center py-12">
            <Zap size={40} className="mx-auto text-surface-300 dark:text-surface-600 mb-3" />
            <p className="text-surface-500 text-sm">No activities logged yet</p>
            <p className="text-surface-400 text-xs mt-1">Start by logging your first workout above!</p>
          </div>
        ) : (
          <div className="space-y-2">
            <AnimatePresence>
              {activities.slice(0, 10).map(a => (
                <motion.div key={a._id} layout initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }}
                  className="flex justify-between items-center p-3.5 rounded-xl bg-surface-50 dark:bg-surface-800/50 border border-surface-200 dark:border-surface-700/50 hover:border-surface-300 dark:hover:border-surface-600 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="stat-icon bg-success-500/10 text-success-500 w-10 h-10"><Zap size={16} /></div>
                    <div>
                      <p className="font-medium text-sm text-surface-900 dark:text-white">{a.type}</p>
                      <p className="text-xs text-surface-500">{a.duration} min · {a.calories} kcal</p>
                    </div>
                  </div>
                  <button onClick={() => handleDelete(a._id)} className="btn-danger p-2"><Trash2 size={14} /></button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}

export default Activity
