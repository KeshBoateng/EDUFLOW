import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { generatePanicPlan } from '../lib/gemini';
import { X, Clock, AlertTriangle, Target, Zap, RotateCcw } from 'lucide-react';

const PanicMode = ({ onExit }) => {
  const { tasks } = useApp();
  const [panicPlan, setPanicPlan] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const [lastError, setLastError] = useState(null);
  const [retryCallback, setRetryCallback] = useState(null);

  useEffect(() => {
    // Auto-generate plan when component mounts
    if (tasks.length > 0) {
      generatePlan();
    }
  }, [tasks]);

  const generatePlan = async () => {
    setIsGenerating(true);
    setError('');
    setLastError(null);
    setRetryCallback(null);
    
    try {
      const plan = await generatePanicPlan(tasks);
      setPanicPlan(plan);
    } catch (err) {
      if (err.message.includes('taking a breather')) {
        setError(`Failed to generate plan: ${err.message}`);
        setLastError(err.message);
        setRetryCallback(() => generatePlan);
      } else {
        setError(`Failed to generate plan: ${err.message}`);
        setLastError(null);
        setRetryCallback(null);
      }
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

  // Filter urgent tasks (next 48 hours)
  const urgentTasks = tasks.filter(task => {
    if (!task.dueDate) return false;
    const dueDate = new Date(task.dueDate);
    const now = new Date();
    const timeDiff = dueDate - now;
    return timeDiff <= 48 * 60 * 60 * 1000;
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-bg z-50 flex flex-col"
      style={{ 
        backgroundColor: '#0a0f0d',
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0
      }}
    >
      {/* Pulsing border overlay */}
      <motion.div
        variants={borderAnimation}
        initial="initial"
        animate="animate"
        className="fixed inset-0 border-8 pointer-events-none"
        style={{ zIndex: 60 }}
      />

      {/* Dark overlay for urgency */}
      <div className="absolute inset-0 bg-black/20" style={{ zIndex: 50 }} />

      {/* Header */}
      <motion.div
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", damping: 20 }}
        className="relative z-40"
      >
        <div className="bg-surface/95 backdrop-blur-sm border-b border-red-500/50 p-6">
          <div className="flex items-center justify-between max-w-6xl mx-auto">
            <div className="flex items-center space-x-4">
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }}
              >
                <AlertTriangle className="text-red-500" size={32} />
              </motion.div>
              <div>
                <h1 className="text-3xl font-bold font-heading text-red-500">
                  PANIC MODE
                </h1>
                <p className="text-red-400 text-sm">
                  Military-grade battle plan activated
                </p>
              </div>
            </div>
            
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onExit}
              className="px-6 py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-lg transition-colors flex items-center space-x-2 shadow-lg"
            >
              <X size={20} />
              <span>EXIT PANIC</span>
            </motion.button>
          </div>
        </div>
      </motion.div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto relative z-40 p-6">
        <div className="max-w-6xl mx-auto space-y-8">
          {/* Urgent Tasks */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-surface/95 backdrop-blur-sm border border-red-500/30 rounded-xl p-6"
          >
            <div className="flex items-center space-x-3 mb-6">
              <Clock className="text-red-500" size={24} />
              <h2 className="text-2xl font-bold font-heading text-red-500">
                URGENT TASKS (Next 48 Hours)
              </h2>
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1, repeat: Infinity }}
              >
                <span className="px-3 py-1 bg-red-500 text-white text-sm font-bold rounded-full">
                  {urgentTasks.length}
                </span>
              </motion.div>
            </div>
            
            {urgentTasks.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {urgentTasks.map((task, index) => (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 + index * 0.1 }}
                    className="bg-bg/90 border border-red-500/20 rounded-lg p-4 border-l-4 border-l-red-500"
                  >
                    <h3 className="font-bold text-text-primary mb-2">
                      {task.title}
                    </h3>
                    <p className="text-text-primary/70 text-sm mb-3">
                      {task.description}
                    </p>
                    <div className="flex justify-between items-center">
                      <span className="text-red-400 text-sm font-medium">
                        Due: {task.dueDate}
                      </span>
                      {task.priority === 'high' && (
                        <motion.span
                          animate={{ scale: [1, 1.1, 1] }}
                          transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 1 }}
                          className="px-2 py-1 bg-red-500 text-white text-xs font-bold rounded-full"
                        >
                          HIGH PRIORITY
                        </motion.span>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-8"
              >
                <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Target className="text-green-400" size={32} />
                </div>
                <h3 className="text-xl font-semibold text-green-400 mb-2">
                  ALL CLEAR!
                </h3>
                <p className="text-text-primary/60">
                  No urgent tasks detected. You're in the clear!
                </p>
              </motion.div>
            )}
          </motion.div>

          {/* Battle Plan */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-surface/95 backdrop-blur-sm border border-red-500/30 rounded-xl p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <Target className="text-red-500" size={24} />
                <h2 className="text-2xl font-bold font-heading text-red-500">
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
                  <RotateCcw size={16} />
                  <span>Regenerate</span>
                </motion.button>
              )}
            </div>

            {isGenerating && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-12"
              >
                <div className="flex flex-col items-center space-y-4">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-16 h-16 border-4 border-red-500 border-t-transparent rounded-full"
                  ></motion.div>
                  <div className="space-y-2">
                    <p className="text-red-400 text-lg font-medium">Generating Battle Plan...</p>
                    <p className="text-text-primary/60">AI is analyzing your urgent tasks</p>
                  </div>
                </div>
              </motion.div>
            )}

            {error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-red-500/10 border border-red-500/30 rounded-lg p-6 text-center"
              >
                <AlertTriangle className="text-red-400 mx-auto mb-3" size={32} />
                <p className="text-red-400 font-medium">{error}</p>
                
                {/* Retry button for rate limit errors */}
                {lastError && retryCallback ? (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4 flex items-center justify-center space-x-3"
                  >
                    <span className="text-red-300 text-sm">{lastError}</span>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        retryCallback();
                        setLastError(null);
                        setRetryCallback(null);
                      }}
                      className="px-4 py-2 bg-red-500 text-white rounded-lg flex items-center space-x-2"
                    >
                      <RotateCcw size={16} />
                      <span>Retry</span>
                    </motion.button>
                  </motion.div>
                ) : (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={generatePlan}
                    className="mt-4 px-4 py-2 bg-red-500 text-white rounded-lg"
                  >
                    Try Again
                  </motion.button>
                )}
              </motion.div>
            )}

            {panicPlan && !isGenerating && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-bg/90 rounded-lg p-6 border border-red-500/20"
              >
                <div className="flex items-center space-x-2 mb-4">
                  <Zap className="text-red-500" size={20} />
                  <h3 className="text-lg font-bold text-red-500">Generated Battle Plan</h3>
                </div>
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
            transition={{ delay: 0.8 }}
            className="text-center py-4"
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
