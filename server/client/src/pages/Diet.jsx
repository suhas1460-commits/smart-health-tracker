import { useState, useEffect } from 'react'
import axios from 'axios'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import { Apple, Trash2, Plus, Utensils } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

const Diet = () => {
  const [meals, setMeals] = useState([])
  const [totals, setTotals] = useState({ calories: 0, protein: 0, carbs: 0, fats: 0 })
  const [form, setForm] = useState({ mealType: 'Breakfast', food: '', calories: '', protein: '', carbs: '', fats: '' })
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => { loadMeals() }, [])

  const loadMeals = async () => {
    try {
      const res = await axios.get('/api/diet/today')
      setMeals(res.data?.meals || [])
      setTotals(res.data?.totals || { calories: 0, protein: 0, carbs: 0, fats: 0 })
    } catch (err) {} finally { setLoading(false) }
  }

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await axios.post('/api/diet', {
        mealType: form.mealType, food: form.food, calories: parseInt(form.calories),
        protein: form.protein ? parseInt(form.protein) : 0, carbs: form.carbs ? parseInt(form.carbs) : 0, fats: form.fats ? parseInt(form.fats) : 0
      })
      setForm({ mealType: 'Breakfast', food: '', calories: '', protein: '', carbs: '', fats: '' })
      await loadMeals()
    } catch (err) {} finally { setSubmitting(false) }
  }

  const handleDelete = async (id) => { try { await axios.delete(`/api/diet/${id}`); await loadMeals() } catch (err) {} }

  if (loading) return (
    <div className="space-y-6">
      <div className="skeleton h-8 w-48 rounded-xl"></div>
      <div className="grid grid-cols-3 gap-4">{[...Array(3)].map((_, i) => <div key={i} className="skeleton h-24 rounded-2xl"></div>)}</div>
    </div>
  )

  const macroData = [
    { name: 'Protein', value: totals.protein || 0 },
    { name: 'Carbs', value: totals.carbs || 0 },
    { name: 'Fats', value: totals.fats || 0 }
  ]
  const totalMacros = macroData.reduce((s, i) => s + i.value, 0) || 1
  const COLORS = ['#6366f1', '#22c55e', '#f59e0b']
  const remaining = Math.max(0, 2000 - totals.calories)

  const container = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.08 } } }
  const item = { hidden: { opacity: 0, y: 15 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } }

  return (
    <motion.div variants={container} initial="hidden" animate="visible" className="space-y-6">
      <motion.div variants={item}>
        <h1 className="text-2xl font-bold text-surface-900 dark:text-white">Nutrition Tracker</h1>
        <p className="text-sm text-surface-500 mt-0.5">Track your meals and macro intake</p>
      </motion.div>

      <motion.div variants={container} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Protein', value: `${totals.protein}g`, goal: '150g', color: 'bg-accent-500/10 text-accent-500' },
          { label: 'Carbs', value: `${totals.carbs}g`, goal: '200g', color: 'bg-success-500/10 text-success-500' },
          { label: 'Fats', value: `${totals.fats}g`, goal: '65g', color: 'bg-warning-500/10 text-warning-500' },
        ].map((s, i) => (
          <motion.div key={i} variants={item} className="stat-card">
            <div className={`stat-icon ${s.color}`}><Utensils size={18} /></div>
            <div>
              <p className="text-xs text-surface-500 mb-0.5">{s.label}</p>
              <p className="text-xl font-bold text-surface-900 dark:text-white">{s.value}</p>
              <p className="text-[10px] text-surface-400">Goal: {s.goal}</p>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Calorie Progress */}
      <motion.div variants={item} className="card">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-sm text-surface-900 dark:text-white">
            Calorie Intake: {totals.calories} / 2000 kcal
          </h3>
          <span className="text-xs text-surface-500">{remaining} remaining</span>
        </div>
        <div className="w-full bg-surface-200 dark:bg-surface-800 rounded-full h-2.5">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min((totals.calories / 2000) * 100, 100)}%` }}
            transition={{ duration: 1 }}
            className="bg-accent-500 h-full rounded-full"
          />
        </div>
      </motion.div>

      {/* Log Meal Form */}
      <motion.div variants={item} className="card">
        <h3 className="font-semibold text-sm text-surface-900 dark:text-white mb-4">Log Meal</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select name="mealType" value={form.mealType} onChange={handleChange} className="input">
              {['Breakfast', 'Lunch', 'Dinner', 'Snack'].map(t => <option key={t}>{t}</option>)}
            </select>
            <input type="text" name="food" value={form.food} onChange={handleChange} placeholder="Food name" className="input" required />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <input type="number" name="calories" value={form.calories} onChange={handleChange} placeholder="Calories" className="input" required />
            <input type="number" name="protein" value={form.protein} onChange={handleChange} placeholder="Protein (g)" className="input" />
            <input type="number" name="carbs" value={form.carbs} onChange={handleChange} placeholder="Carbs (g)" className="input" />
            <input type="number" name="fats" value={form.fats} onChange={handleChange} placeholder="Fats (g)" className="input" />
          </div>
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting ? 'Saving...' : <span className="flex items-center gap-2"><Plus size={16} /> Add Meal</span>}
          </button>
        </form>
      </motion.div>

      <motion.div variants={item} className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card">
          <h3 className="font-semibold text-sm text-surface-900 dark:text-white mb-6">Macro Distribution</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={macroData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value"
                label={({ name, value }) => `${name} ${((value / totalMacros) * 100).toFixed(0)}%`} labelLine={false} stroke="none">
                {macroData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip formatter={(v) => [`${((v / totalMacros) * 100).toFixed(1)}%`]} contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="font-semibold text-sm text-surface-900 dark:text-white mb-4">Today's Meals</h3>
          {meals.length === 0 ? (
            <div className="text-center py-12">
              <Apple size={40} className="mx-auto text-surface-300 dark:text-surface-600 mb-3" />
              <p className="text-surface-500 text-sm">No meals logged today</p>
              <p className="text-surface-400 text-xs mt-1">Log your first meal above!</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-72 overflow-y-auto">
              <AnimatePresence>
                {meals.map(meal => (
                  <motion.div key={meal._id} layout initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }}
                    className="flex justify-between items-center p-3 rounded-xl bg-surface-50 dark:bg-surface-800/50 border border-surface-200 dark:border-surface-700/50 transition-colors">
                    <div>
                      <p className="font-medium text-sm text-surface-900 dark:text-white">{meal.food}</p>
                      <p className="text-xs text-surface-500">{meal.mealType} · {meal.calories} kcal</p>
                    </div>
                    <button onClick={() => handleDelete(meal._id)} className="btn-danger p-2"><Trash2 size={14} /></button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}

export default Diet
