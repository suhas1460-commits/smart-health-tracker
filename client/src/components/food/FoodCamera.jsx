import React, { useState, useRef } from 'react';
import { Camera, Upload, Loader2, Check, X, Utensils } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const FoodCamera = ({ onFoodLogged }) => {
  const [preview, setPreview] = useState(null);
  const [detecting, setDetecting] = useState(false);
  const [result, setResult] = useState(null);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setResult(null);
    setStatusMsg('');
    const reader = new FileReader();
    reader.onload = (ev) => setPreview(ev.target.result);
    reader.readAsDataURL(file);
    detectFood(file);
  };

  const detectFood = async (file) => {
    setDetecting(true);
    setStatusMsg('Analyzing food...');
    const formData = new FormData();
    formData.append('image', file);
    try {
      const { data } = await axios.post('/api/diet/photo-detect', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResult(data);
      setStatusMsg('');
    } catch (err) {
      setStatusMsg('Analysis failed.');
    } finally {
      setDetecting(false);
    }
  };

  const confirmAndLog = async () => {
    if (!result) return;
    setSaving(true);
    try {
      await axios.post('/api/diet', {
        mealType: result.mealType || 'Snack',
        food: result.food,
        calories: result.calories,
        protein: result.protein,
        carbs: result.carbs,
        fats: result.fats
      });
      setStatusMsg('✓ Meal logged!');
      if (onFoodLogged) onFoodLogged();
      setTimeout(() => { setPreview(null); setResult(null); setStatusMsg(''); }, 2000);
    } catch (err) {
      setStatusMsg('Failed to log.');
    } finally {
      setSaving(false);
    }
  };

  const reset = () => {
    setPreview(null); setResult(null); setStatusMsg('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="card p-5">
      <h3 className="font-semibold text-surface-900 dark:text-white text-sm flex items-center gap-2 mb-4">
        <Camera size={16} className="text-success-500" />
        Food Scanner
      </h3>
      <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={handleFileSelect} className="hidden" />

      {!preview ? (
        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          onClick={() => fileInputRef.current?.click()}
          className="w-full py-8 border-2 border-dashed border-surface-300 dark:border-surface-700 rounded-xl flex flex-col items-center gap-2 text-surface-400 hover:border-accent-500/40 hover:text-accent-500 transition-all duration-200"
        >
          <Upload size={28} />
          <span className="text-xs">Upload food photo</span>
        </motion.button>
      ) : (
        <div className="space-y-3">
          <div className="relative rounded-xl overflow-hidden">
            <img src={preview} alt="Food" className="w-full h-32 object-cover rounded-xl" />
            <button onClick={reset} className="absolute top-2 right-2 p-1 bg-black/50 rounded-full text-white hover:bg-black/70">
              <X size={14} />
            </button>
          </div>

          <AnimatePresence>
            {detecting && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex items-center justify-center gap-2 text-accent-500 py-2">
                <Loader2 className="animate-spin" size={16} />
                <span className="text-xs">{statusMsg}</span>
              </motion.div>
            )}
            {result && (
              <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                className="bg-surface-50 dark:bg-surface-800/50 rounded-xl p-3 border border-surface-200 dark:border-surface-700">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-sm text-surface-900 dark:text-white flex items-center gap-1.5">
                    <Utensils size={14} className="text-success-500" /> {result.food}
                  </h4>
                  {result.confidence > 0 && <span className="badge-success text-[10px]">{result.confidence}%</span>}
                </div>
                <div className="grid grid-cols-4 gap-1.5 text-center text-xs mb-3">
                  {[
                    { l: 'kcal', v: result.calories, c: 'text-danger-500' },
                    { l: 'Protein', v: `${result.protein}g`, c: 'text-info-500' },
                    { l: 'Carbs', v: `${result.carbs}g`, c: 'text-accent-500' },
                    { l: 'Fats', v: `${result.fats}g`, c: 'text-warning-500' },
                  ].map((m, i) => (
                    <div key={i} className="bg-white dark:bg-surface-800 rounded-lg p-1.5 border border-surface-200 dark:border-surface-700">
                      <div className={`font-bold text-sm ${m.c}`}>{m.v}</div>
                      <div className="text-surface-500 text-[10px]">{m.l}</div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button onClick={confirmAndLog} disabled={saving} className="btn-primary flex-1 text-xs py-2">
                    {saving ? <Loader2 className="animate-spin" size={14} /> : <Check size={14} />}
                    <span className="ml-1">Log Meal</span>
                  </button>
                  <button onClick={reset} className="btn-secondary text-xs px-3 py-2">Retry</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          {statusMsg && !detecting && (
            <p className={`text-xs text-center ${statusMsg.includes('✓') ? 'text-success-500' : 'text-danger-500'}`}>{statusMsg}</p>
          )}
        </div>
      )}
    </div>
  );
};

export default FoodCamera;
