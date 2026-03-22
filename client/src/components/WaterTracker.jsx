import { useState, useEffect } from 'react'
import axios from 'axios'
import { Droplets, RotateCcw } from 'lucide-react'
import { motion } from 'framer-motion'

const WaterTracker = ({ onUpdate }) => {
  const [glasses, setGlasses] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadWater() }, [])

  const loadWater = async () => {
    try {
      const res = await axios.get('/api/water/today')
      setGlasses(res.data?.glassesConsumed || 0)
    } catch (err) {
      console.error('Error loading water:', err)
    } finally {
      setLoading(false)
    }
  }

  const updateWater = async (newGlasses) => {
    const clamped = Math.min(Math.max(newGlasses, 0), 12)
    setGlasses(clamped)
    try {
      await axios.put('/api/water/update', { glassesConsumed: clamped })
      if (onUpdate) onUpdate()
    } catch (err) { console.error('Error updating water:', err) }
  }

  if (loading) return <div className="card animate-pulse h-48"></div>

  const percent = Math.round((glasses / 8) * 100)

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2.5">
          <div className="stat-icon bg-info-500/10">
            <Droplets size={20} className="text-info-500" />
          </div>
          <div>
            <h3 className="font-semibold text-surface-900 dark:text-white text-sm">Hydration</h3>
            <p className="text-xs text-surface-500">{glasses} / 8 glasses</p>
          </div>
        </div>
        <button onClick={() => updateWater(0)} className="btn-ghost text-xs gap-1">
          <RotateCcw size={14} /> Reset
        </button>
      </div>

      <div className="grid grid-cols-8 gap-1.5">
        {Array.from({ length: 8 }).map((_, i) => (
          <motion.button
            key={i}
            whileTap={{ scale: 0.9 }}
            onClick={() => updateWater(i < glasses ? i : i + 1)}
            className={`aspect-square rounded-xl text-sm flex items-center justify-center transition-all duration-200 border
              ${i < glasses
                ? 'bg-info-500/15 border-info-500/30 text-info-500 dark:bg-info-500/20'
                : 'bg-surface-100 dark:bg-surface-800 border-surface-200 dark:border-surface-700 text-surface-400 hover:border-info-500/30'
              }`}
          >
            💧
          </motion.button>
        ))}
      </div>

      <div>
        <div className="flex justify-between text-xs text-surface-500 mb-1.5">
          <span>Progress</span>
          <span className="font-medium">{percent}%</span>
        </div>
        <div className="w-full bg-surface-200 dark:bg-surface-800 rounded-full h-2">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(percent, 100)}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="bg-info-500 h-full rounded-full"
          />
        </div>
      </div>
    </div>
  )
}

export default WaterTracker
