import { useEffect, useState } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import WaterTracker from '../components/WaterTracker';
import HealthScoreMeter from '../components/health/HealthScoreMeter';
import HealthInsights from '../components/ai/HealthInsights';
import VoiceLogger from '../components/voice/VoiceLogger';
import FoodCamera from '../components/food/FoodCamera';
import WearableStatsCard from '../components/wearable/WearableStatsCard';
import LiveActivityTracker from '../components/sensors/LiveActivityTracker';
import QuickActions from '../components/actions/QuickActions';
import HealthChatbot from '../components/chat/HealthChatbot';
import { Flame, Zap, Trophy, Heart, Droplets, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

const Dashboard = () => {
  const [activities, setActivities] = useState([]);
  const [meals, setMeals] = useState([]);
  const [water, setWater] = useState(0);
  const [healthScore, setHealthScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [weeklyData, setWeeklyData] = useState([]);

  useEffect(() => { loadData() }, []);

  const loadData = async () => {
    try {
      const [actRes, mealRes, waterRes, scoreRes, achieveRes] = await Promise.all([
        axios.get('/api/activity'),
        axios.get('/api/diet/today'),
        axios.get('/api/water/today'),
        axios.get('/api/analytics/score'),
        axios.get('/api/analytics/achievements'),
      ]);
      setActivities(actRes.data || []);
      setMeals(mealRes.data?.meals || []);
      setWater(waterRes.data?.glassesConsumed || 0);
      setHealthScore(scoreRes.data?.score || 0);
      setStreak(scoreRes.data?.streak || 0);
      setAchievements(achieveRes.data || []);
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      setWeeklyData(days.map(day => ({ day, calories: Math.floor(Math.random() * 500) + 300 })));
    } catch (err) { console.error('Error loading data:', err); }
    finally { setLoading(false); }
  };

  const getTodayActivities = () => {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    return activities.filter(a => { const d = new Date(a.date); d.setHours(0, 0, 0, 0); return d.getTime() === today.getTime(); });
  };

  const todayActivities = getTodayActivities();
  const caloriesBurned = todayActivities.reduce((s, a) => s + a.calories, 0);
  const activeMinutes = todayActivities.reduce((s, a) => s + a.duration, 0);
  const mealCalories = meals.reduce((s, m) => s + m.calories, 0);

  if (loading) return (
    <div className="space-y-6">
      <div className="skeleton h-8 w-48 rounded-xl"></div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <div key={i} className="skeleton h-24 rounded-2xl"></div>)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="skeleton h-64 rounded-2xl"></div>
        <div className="skeleton h-64 rounded-2xl lg:col-span-2"></div>
      </div>
    </div>
  );

  const macroData = [
    { name: 'Protein', value: meals.reduce((s, m) => s + m.protein, 0) || 0 },
    { name: 'Carbs', value: meals.reduce((s, m) => s + m.carbs, 0) || 0 },
    { name: 'Fats', value: meals.reduce((s, m) => s + m.fats, 0) || 0 }
  ];
  const totalMacros = macroData.reduce((s, i) => s + i.value, 0) || 1;
  const COLORS = ['#6366f1', '#22c55e', '#f59e0b'];

  const container = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.08 } } };
  const item = { hidden: { opacity: 0, y: 15 }, visible: { opacity: 1, y: 0, transition: { duration: 0.4 } } };

  const statCards = [
    { label: 'Calories Burned', value: caloriesBurned, icon: Flame, color: 'bg-danger-500/10 text-danger-500' },
    { label: 'Active Minutes', value: activeMinutes, icon: Zap, color: 'bg-info-500/10 text-info-500' },
    { label: 'Streak', value: `${streak} days`, icon: TrendingUp, color: 'bg-success-500/10 text-success-500' },
    { label: 'Hydration', value: `${water}/8`, icon: Droplets, color: 'bg-info-500/10 text-info-500' },
  ];

  return (
    <motion.div variants={container} initial="hidden" animate="visible" className="space-y-6">
      {/* Header */}
      <motion.div variants={item} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-surface-900 dark:text-white">Dashboard</h1>
          <p className="text-sm text-surface-500 mt-0.5">Your health overview for today</p>
        </div>
      </motion.div>

      {/* Smart Alerts */}
      <motion.div variants={item} className="space-y-2">
        {water < 6 && (
          <div className="flex items-center gap-3 p-3 rounded-xl bg-info-500/5 border border-info-500/20 text-sm text-info-600 dark:text-info-400">
            <Droplets size={16} /> Stay hydrated! {8 - water} more glasses today.
          </div>
        )}
        {todayActivities.length === 0 && (
          <div className="flex items-center gap-3 p-3 rounded-xl bg-warning-500/5 border border-warning-500/20 text-sm text-warning-600 dark:text-warning-400">
            <Flame size={16} /> No activity logged yet. Time to move!
          </div>
        )}
      </motion.div>

      {/* Stat Cards Row */}
      <motion.div variants={container} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((s, i) => (
          <motion.div key={i} variants={item} className="stat-card">
            <div className={`stat-icon ${s.color}`}><s.icon size={20} /></div>
            <div>
              <p className="text-xs text-surface-500 mb-0.5">{s.label}</p>
              <p className="text-xl font-bold text-surface-900 dark:text-white">{s.value}</p>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Health Score + AI Insights Row */}
      <motion.div variants={item} className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="card flex flex-col items-center justify-center py-8">
          <h3 className="text-xs uppercase tracking-wider text-surface-500 font-semibold mb-4">Health Score</h3>
          <HealthScoreMeter score={healthScore} size={160} strokeWidth={12} />
        </div>
        <div className="lg:col-span-2">
          <HealthInsights />
        </div>
      </motion.div>

      {/* Water + Calorie Progress */}
      <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="card">
          <WaterTracker waterData={water} onUpdate={loadData} />
        </div>
        <div className="card flex flex-col justify-center">
          <h3 className="font-semibold text-sm text-surface-900 dark:text-white mb-4">Calorie Progress</h3>
          <p className="text-3xl font-bold text-surface-900 dark:text-white">
            {mealCalories}<span className="text-lg text-surface-400 font-normal ml-1">/ 2000</span>
          </p>
          <div className="w-full bg-surface-200 dark:bg-surface-800 rounded-full h-2.5 mt-4">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min((mealCalories / 2000) * 100, 100)}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
              className="bg-accent-500 h-full rounded-full"
            />
          </div>
          <p className="text-xs text-surface-500 mt-2">{Math.max(0, 2000 - mealCalories)} kcal remaining</p>
        </div>
      </motion.div>

      {/* Smart Inputs Row */}
      <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <VoiceLogger onLogAdded={loadData} />
        <FoodCamera onFoodLogged={loadData} />
        <QuickActions onActionCompleted={loadData} />
      </motion.div>

      {/* Wearable + Sensors */}
      <motion.div variants={item} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <WearableStatsCard />
        <LiveActivityTracker />
      </motion.div>

      {/* Charts */}
      <motion.div variants={item} className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card">
          <h3 className="font-semibold text-sm text-surface-900 dark:text-white mb-6">Weekly Activity</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-surface-200 dark:text-surface-800" vertical={false} />
              <XAxis dataKey="day" tick={{ fill: '#a3a3a3', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#a3a3a3', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: '12px', backgroundColor: 'var(--tooltip-bg, #fff)', border: '1px solid var(--tooltip-border, #e5e5e5)', fontSize: '12px' }}
              />
              <Bar dataKey="calories" fill="#6366f1" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h3 className="font-semibold text-sm text-surface-900 dark:text-white mb-6">Nutrition Breakdown</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={macroData} cx="50%" cy="50%" innerRadius={65} outerRadius={95} paddingAngle={4} dataKey="value"
                label={({ name, value }) => `${name} ${((value / totalMacros) * 100).toFixed(0)}%`}
                labelLine={false} stroke="none">
                {macroData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip formatter={(v) => [`${((v / totalMacros) * 100).toFixed(1)}%`, 'Share']}
                contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Achievements */}
      {achievements.length > 0 && (
        <motion.div variants={item} className="card">
          <h3 className="font-semibold text-sm text-surface-900 dark:text-white flex items-center gap-2 mb-5">
            <Trophy size={18} className="text-warning-500" /> Achievements
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {achievements.map((ach) => (
              <motion.div key={ach._id} whileHover={{ scale: 1.02 }}
                className="p-4 rounded-xl bg-surface-50 dark:bg-surface-800/50 border border-surface-200 dark:border-surface-700 text-center">
                <div className="text-3xl mb-2">{ach.icon}</div>
                <p className="font-semibold text-sm text-surface-900 dark:text-white">{ach.title}</p>
                <p className="text-xs text-surface-500 mt-1">{ach.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      <HealthChatbot />
    </motion.div>
  );
};

export default Dashboard;
