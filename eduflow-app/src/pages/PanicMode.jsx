import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { generatePanicPlan } from '../lib/gemini';
import { X, Clock, AlertTriangle, Target, Zap } from 'lucide-react';

const PanicMode = ({ onExit }) => {
  const { tasks } = useApp();
  const [panicPlan, setPanicPlan] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    generatePlan();
  }, []);

  const generatePlan = async () => {
    setIsGenerating(true);
    setError('');
    
    try {
      const plan = await generatePanicPlan(tasks);
      setPanicPlan(plan);
    } catch (err) {
      setError(`Failed to generate plan: ${err.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  // Pulsing red border animation
  const borderAnimation = {
    initial: { boxShadow: '0 0 0 0 rgba(239, 68, 68, 0.4)' },
    animate: {
      boxShadow: [
        '0 0 0 0 rgba(239, 68, 68, 0.4)',
        '0 0 0 10px rgba(239, 68, 68, 0)',
        '0 0 0 0 rgba(239, 68, 68, 0.4)'
      ],
    },
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: "easeInOut"
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-bg z-50 flex flex-col"
      style={{ backgroundColor: '#0a0f0d' }}
    >
      {/* Header with pulsing border */}
      <motion.div
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="relative"
      >
        <motion.div
          variants={borderAnimation}
          initial="initial"
          animate="animate"
          className="absolute inset-0 bg-red-500/10"
        />
        
        <div className="relative bg-surface border-4 border-red-500/50 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }}
              >
                <AlertTriangle className="text-red-500" size={32} />
              </motion.div>
              <div>
                <h1 className="text-2xl font-bold font-heading text-red-500">
                  PANIC MODE
                </h1>
                <p className="text-red-400 text-sm">
                  Military-grade battle plan activated
                </p>
              </div>
            </div>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onExit}
              className="p-3 bg-red-500/20 border border-red-500/30 rounded-lg text-red-400 hover:bg-red-500/30 transition-colors"
            >
              <X size={24} />
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="flex-1 p-6 overflow-y-auto">
        <div className="max-w-4xl mx-auto">
          {/* Urgent Tasks Summary */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-surface border border-red-500/30 rounded-xl p-6 mb-6"
          >
            <div className="flex items-center space-x-2 mb-4">
              <Clock className="text-red-500" size={20} />
              <h2 className="text-lg font-semibold font-heading text-red-500">
                Urgent Tasks (Next 48 Hours)
              </h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {tasks
                .filter(task => {
                  if (!task.dueDate) return false;
                  const dueDate = new Date(task.dueDate);
                  const now = new Date();
                  const timeDiff = dueDate - now;
                  return timeDiff <= 48 * 60 * 60 * 1000;
                })
                .map((task, index) => (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                    className="bg-bg border border-red-500/20 rounded-lg p-4"
                  >
                    <h3 className="font-semibold text-text-primary mb-1">
                      {task.title}
                    </h3>
                    <p className="text-text-primary/60 text-sm">
                      Due: {task.dueDate}
                    </p>
                    {task.priority === 'high' && (
                      <span className="inline-block mt-2 px-2 py-1 bg-red-500/20 text-red-400 text-xs rounded-full">
                        HIGH PRIORITY
                      </span>
                    )}
                  </motion.div>
                ))}
            </div>
            
            {tasks.filter(task => {
              if (!task.dueDate) return false;
              const dueDate = new Date(task.dueDate);
              const now = new Date();
              const timeDiff = dueDate - now;
              return timeDiff <= 48 * 60 * 60 * 1000;
            }).length === 0 && (
              <p className="text-text-primary/60 text-center py-4">
                No urgent tasks detected. You're in the clear!
              </p>
            )}
          </motion.div>

          {/* Battle Plan */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-surface border border-red-500/30 rounded-xl p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Target className="text-red-500" size={20} />
                <h2 className="text-lg font-semibold font-heading text-red-500">
                  BATTLE PLAN
                </h2>
              </div>
              
              {!isGenerating && !error && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={generatePlan}
                  className="px-4 py-2 bg-red-500/20 border border-red-500/30 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors flex items-center space-x-2"
                >
                  <Zap size={16} />
                  <span>Regenerate</span>
                </motion.button>
              )}
            </div>

            {isGenerating && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-12"
              >
                <div className="animate-spin w-12 h-12 border-4 border-red-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-red-400">Generating battle plan...</p>
              </motion.div>
            )}

            {error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-red-400"
              >
                <p>{error}</p>
              </motion.div>
            )}

            {panicPlan && !isGenerating && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-bg rounded-lg p-6 border border-red-500/20"
              >
                <pre className="text-text-primary whitespace-pre-wrap font-mono text-sm leading-relaxed">
                  {panicPlan}
                </pre>
              </motion.div>
            )}
          </motion.div>

          {/* Emergency Instructions */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-6 text-center"
          >
            <p className="text-text-primary/40 text-sm">
              Stay focused. Take breaks. You've got this.
            </p>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default PanicMode;
