import React, { useState } from 'react';
import { Droplets, Footprints, Apple, Dumbbell, Loader2, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const actionButtons = [
  {
    id: 'water', label: 'Log Water', icon: Droplets,
    color: 'text-info-500', bg: 'bg-info-500/10', border: 'border-info-500/20',
    action: async () => { await axios.post('/api/water/drink'); return 'Water logged! 💧'; }
  },
  {
    id: 'walk', label: 'Quick Walk', sublabel: '15 min', icon: Footprints,
    color: 'text-success-500', bg: 'bg-success-500/10', border: 'border-success-500/20',
    action: async () => { await axios.post('/api/activity', { type: 'Walking', duration: 15, calories: 60, date: new Date() }); return 'Walk logged! 🚶'; }
  },
  {
    id: 'snack', label: 'Log Snack', sublabel: '~200 kcal', icon: Apple,
    color: 'text-accent-500', bg: 'bg-accent-500/10', border: 'border-accent-500/20',
    action: async () => { await axios.post('/api/diet', { mealType: 'Snack', food: 'Quick Snack', calories: 200, protein: 5, carbs: 25, fats: 8 }); return 'Snack logged! 🍎'; }
  },
  {
    id: 'workout', label: 'Gym Session', sublabel: '30 min', icon: Dumbbell,
    color: 'text-danger-500', bg: 'bg-danger-500/10', border: 'border-danger-500/20',
    action: async () => { await axios.post('/api/activity', { type: 'Gym', duration: 30, calories: 250, date: new Date() }); return 'Workout logged! 💪'; }
  }
];

const QuickActions = ({ onActionCompleted }) => {
  const [loadingId, setLoadingId] = useState(null);
  const [successId, setSuccessId] = useState(null);
  const [toast, setToast] = useState('');

  const handleAction = async (btn) => {
    if (loadingId) return;
    setLoadingId(btn.id);
    try {
      const msg = await btn.action();
      setSuccessId(btn.id);
      setToast(msg);
      if (onActionCompleted) onActionCompleted();
      setTimeout(() => { setSuccessId(null); setToast(''); }, 2000);
    } catch (err) {
      setToast('Action failed.');
      setTimeout(() => setToast(''), 2000);
    } finally { setLoadingId(null); }
  };

  return (
    <div className="card p-5">
      <h3 className="font-semibold text-surface-900 dark:text-white text-sm mb-4">⚡ Quick Actions</h3>
      <div className="grid grid-cols-2 gap-2">
        {actionButtons.map((btn) => {
          const Icon = btn.icon;
          const isLoading = loadingId === btn.id;
          const isSuccess = successId === btn.id;
          return (
            <motion.button
              key={btn.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleAction(btn)}
              disabled={!!loadingId}
              className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border ${btn.border} ${btn.bg} transition-all duration-200 disabled:opacity-50`}
            >
              <div className={`p-1.5 rounded-lg ${btn.bg}`}>
                {isLoading ? <Loader2 size={18} className={`${btn.color} animate-spin`} /> :
                 isSuccess ? <Check size={18} className="text-success-500" /> :
                 <Icon size={18} className={btn.color} />}
              </div>
              <span className={`text-xs font-medium ${btn.color}`}>{btn.label}</span>
              {btn.sublabel && <span className="text-[10px] text-surface-400">{btn.sublabel}</span>}
            </motion.button>
          );
        })}
      </div>
      <AnimatePresence>
        {toast && (
          <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="mt-3 text-center text-xs text-success-500 font-medium">{toast}</motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default QuickActions;
