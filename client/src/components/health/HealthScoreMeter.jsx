import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const HealthScoreMeter = ({ score = 0, size = 180, strokeWidth = 14 }) => {
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    const duration = 1500;
    const startTime = performance.now();
    const animate = (time) => {
      const elapsed = time - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 4);
      setAnimatedScore(Math.round(score * easeProgress));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [score]);

  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  let color = '#ef4444';
  if (animatedScore >= 80) color = '#22c55e';
  else if (animatedScore >= 60) color = '#6366f1';
  else if (animatedScore >= 40) color = '#f59e0b';

  let label = 'Poor';
  if (animatedScore >= 80) label = 'Excellent';
  else if (animatedScore >= 60) label = 'Good';
  else if (animatedScore >= 40) label = 'Fair';

  return (
    <div className="relative flex justify-center items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          stroke="currentColor" strokeWidth={strokeWidth} fill="transparent"
          className="text-surface-200 dark:text-surface-800"
        />
        <motion.circle
          cx={size / 2} cy={size / 2} r={radius}
          stroke={color} strokeWidth={strokeWidth} fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-300 ease-out"
        />
      </svg>
      <div className="absolute flex flex-col items-center justify-center">
        <span className="text-3xl font-bold text-surface-900 dark:text-white">{animatedScore}</span>
        <span className="text-xs font-medium text-surface-500 mt-0.5">{label}</span>
      </div>
    </div>
  );
};

export default HealthScoreMeter;
