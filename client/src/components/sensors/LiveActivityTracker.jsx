import React, { useEffect } from 'react';
import { Activity, Footprints, Smartphone, Waves } from 'lucide-react';
import { motion } from 'framer-motion';
import useSensors from '../../hooks/useSensors';

const LiveActivityTracker = () => {
  const { motionData, steps, activityState, isSupported, permissionGranted, requestPermission } = useSensors();
  useEffect(() => { if (!permissionGranted) requestPermission(); }, []);

  const stateConfig = {
    still:   { label: 'Still',   color: 'text-surface-400', bg: 'bg-surface-100 dark:bg-surface-800', icon: '🧘' },
    walking: { label: 'Walking', color: 'text-info-500',    bg: 'bg-info-500/10', icon: '🚶' },
    running: { label: 'Running', color: 'text-success-500', bg: 'bg-success-500/10', icon: '🏃' }
  };
  const current = stateConfig[activityState] || stateConfig.still;
  const magnitude = Math.sqrt(motionData.acceleration.x ** 2 + motionData.acceleration.y ** 2 + motionData.acceleration.z ** 2).toFixed(1);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card p-5">
      <h3 className="font-semibold text-surface-900 dark:text-white text-sm flex items-center gap-2 mb-4">
        <Smartphone size={16} className="text-info-500" />
        Motion Tracker
        {!isSupported && <span className="text-[10px] text-surface-400 ml-1">(Simulated)</span>}
      </h3>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{current.icon}</span>
            <div>
              <p className={`font-semibold text-sm ${current.color}`}>{current.label}</p>
              <p className="text-[10px] text-surface-500">Current activity</p>
            </div>
          </div>
          <motion.div
            animate={{ scale: activityState !== 'still' ? [1, 1.15, 1] : 1 }}
            transition={{ repeat: Infinity, duration: 1 }}
            className={`p-2.5 rounded-xl ${current.bg}`}
          >
            <Activity size={20} className={current.color} />
          </motion.div>
        </div>

        <div className="bg-surface-50 dark:bg-surface-800/50 rounded-xl p-3 border border-surface-200 dark:border-surface-700/50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Footprints size={16} className="text-accent-500" />
            <span className="text-xs text-surface-500">Session Steps</span>
          </div>
          <span className="text-xl font-bold text-surface-900 dark:text-white">{steps}</span>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {['X', 'Y', 'Z'].map((axis, i) => (
            <div key={axis} className="bg-surface-50 dark:bg-surface-800/50 rounded-lg p-2 text-center border border-surface-200 dark:border-surface-700/50">
              <p className="text-[10px] text-surface-500 mb-0.5">Accel {axis}</p>
              <p className="text-xs font-mono font-medium text-surface-700 dark:text-surface-300">
                {[motionData.acceleration.x, motionData.acceleration.y, motionData.acceleration.z][i]}
              </p>
            </div>
          ))}
        </div>

        <div>
          <div className="flex justify-between text-[10px] text-surface-500 mb-1">
            <span className="flex items-center gap-1"><Waves size={10} /> Intensity</span>
            <span>{magnitude} m/s²</span>
          </div>
          <div className="w-full bg-surface-200 dark:bg-surface-800 rounded-full h-1.5">
            <motion.div
              animate={{ width: `${Math.min((parseFloat(magnitude) / 20) * 100, 100)}%` }}
              className="h-full rounded-full bg-accent-500"
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default LiveActivityTracker;
