import React, { useState, useEffect } from 'react';
import { Heart, Footprints, Moon, Wind, Thermometer, Activity, Watch } from 'lucide-react';
import { motion } from 'framer-motion';
import axios from 'axios';

const StatItem = ({ icon: Icon, label, value, unit, color, status }) => (
  <div className="flex items-center gap-2.5 bg-surface-50 dark:bg-surface-800/50 rounded-xl p-2.5 border border-surface-200 dark:border-surface-700/50">
    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
      <Icon size={14} />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-[10px] text-surface-500 truncate">{label}</p>
      <p className="text-sm font-bold text-surface-900 dark:text-white">{value}<span className="text-[10px] text-surface-400 ml-0.5">{unit}</span></p>
    </div>
    {status && <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
      status === 'Normal' || status === 'Good' || status === 'Relaxed' ? 'badge-success' : status === 'Fair' ? 'badge-warning' : 'badge-danger'
    }`}>{status}</span>}
  </div>
);

const WearableStatsCard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const { data: stats } = await axios.get('/api/health/wearable');
      setData(stats);
    } catch (err) {} finally { setLoading(false); }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  if (loading) return <div className="card animate-pulse h-64"></div>;
  if (!data) return null;

  const stepsPercent = Math.min((data.steps.count / data.steps.goal) * 100, 100);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card p-5">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-surface-900 dark:text-white text-sm flex items-center gap-2">
          <Watch size={16} className="text-danger-500" />
          {data.deviceName}
        </h3>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 bg-success-500 rounded-full animate-pulse"></span>
          <span className="text-[10px] text-surface-500">Live</span>
        </div>
      </div>

      <div className="mb-4 bg-surface-50 dark:bg-surface-800/50 rounded-xl p-3 border border-surface-200 dark:border-surface-700/50">
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center gap-1.5">
            <Footprints size={14} className="text-accent-500" />
            <span className="text-xs text-surface-500">Steps</span>
          </div>
          <span className="text-xs font-semibold text-surface-900 dark:text-white">
            {data.steps.count.toLocaleString()} / {data.steps.goal.toLocaleString()}
          </span>
        </div>
        <div className="w-full bg-surface-200 dark:bg-surface-700 rounded-full h-1.5">
          <motion.div initial={{ width: 0 }} animate={{ width: `${stepsPercent}%` }}
            transition={{ duration: 1 }} className="bg-accent-500 h-full rounded-full" />
        </div>
        <p className="text-[10px] text-surface-500 mt-1">{data.steps.distance} km</p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <StatItem icon={Heart} label="Heart Rate" value={data.heartRate.current} unit="bpm" color="bg-danger-500/10 text-danger-500" status={data.heartRate.current > 100 ? 'High' : 'Normal'} />
        <StatItem icon={Wind} label="SpO2" value={data.bloodOxygen.value} unit="%" color="bg-info-500/10 text-info-500" status={data.bloodOxygen.status} />
        <StatItem icon={Moon} label="Sleep" value={data.sleep.hours} unit="hrs" color="bg-accent-500/10 text-accent-500" status={data.sleep.quality} />
        <StatItem icon={Activity} label="Stress" value={data.stress.level} unit="/100" color="bg-success-500/10 text-success-500" status={data.stress.status} />
        <StatItem icon={Thermometer} label="Temp" value={data.bodyTemperature.value} unit="°C" color="bg-warning-500/10 text-warning-500" status={data.bodyTemperature.status} />
        <StatItem icon={Footprints} label="Active Cal" value={data.activeCalories} unit="kcal" color="bg-accent-500/10 text-accent-500" />
      </div>
    </motion.div>
  );
};

export default WearableStatsCard;
