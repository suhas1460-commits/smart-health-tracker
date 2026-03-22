import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Sparkles, TrendingUp, TrendingDown, Minus, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';

const HealthInsights = () => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchInsights() }, []);

  const fetchInsights = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/api/health/report');
      setReport(data);
    } catch (error) {
      console.error('Error fetching health insights:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTrendIcon = (trend) => {
    switch (trend?.toLowerCase()) {
      case 'positive': return <TrendingUp className="text-success-500" size={18} />;
      case 'negative': return <TrendingDown className="text-danger-500" size={18} />;
      default: return <Minus className="text-info-500" size={18} />;
    }
  };

  if (loading) {
    return (
      <div className="card flex flex-col items-center justify-center p-8 h-full min-h-[250px]">
        <div className="w-8 h-8 border-2 border-accent-500/30 border-t-accent-500 rounded-full animate-spin mb-4"></div>
        <p className="text-sm text-surface-500 font-medium animate-pulse-soft">Analyzing your health data...</p>
      </div>
    );
  }

  if (!report) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="card h-full"
    >
      <div className="flex justify-between items-start mb-5">
        <h3 className="font-semibold text-surface-900 dark:text-white flex items-center gap-2">
          <Sparkles size={18} className="text-accent-500" />
          AI Insights
        </h3>
        <button onClick={fetchInsights} className="btn-ghost p-1.5" title="Refresh">
          <RefreshCw size={14} />
        </button>
      </div>

      <p className="text-sm text-surface-600 dark:text-surface-300 leading-relaxed mb-5 p-3 bg-surface-50 dark:bg-surface-800/50 rounded-xl">
        {report.summary}
      </p>

      <div className="mb-5">
        <h4 className="text-xs uppercase tracking-wider text-surface-500 font-semibold mb-3">Recommendations</h4>
        <ul className="space-y-2">
          {report.recommendations?.map((rec, index) => (
            <motion.li
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              key={index}
              className="flex items-start text-sm text-surface-700 dark:text-surface-300"
            >
              <span className="text-accent-500 mr-2 mt-0.5 shrink-0">•</span>
              <span className="leading-snug">{rec}</span>
            </motion.li>
          ))}
        </ul>
      </div>

      <div className="flex items-center gap-2 pt-4 border-t border-surface-200 dark:border-surface-800">
        <span className="text-xs text-surface-500">Trend:</span>
        {getTrendIcon(report.trendPrediction)}
        <span className={`text-xs font-semibold capitalize ${
          report.trendPrediction?.toLowerCase() === 'positive' ? 'text-success-500' :
          report.trendPrediction?.toLowerCase() === 'negative' ? 'text-danger-500' : 'text-info-500'
        }`}>
          {report.trendPrediction || 'Neutral'}
        </span>
      </div>
    </motion.div>
  );
};

export default HealthInsights;
