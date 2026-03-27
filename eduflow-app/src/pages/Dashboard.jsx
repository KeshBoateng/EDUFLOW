import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { auditSchedule, callGemini } from '../lib/gemini';
import { Plus, Calendar, AlertCircle, Brain, X, Clock, Award, Zap, RotateCcw } from 'lucide-react';

const Dashboard = ({ onNavigateToPanicMode }) => {
  const { tasks, addTask } = useApp();
  const [taskInput, setTaskInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [auditResult, setAuditResult] = useState('');
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [motivationalQuote, setMotivationalQuote] = useState('');
  const [lastError, setLastError] = useState(null);
  const [retryCallback, setRetryCallback] = useState(null);

  useEffect(() => {
    if (tasks.length === 0) {
      getMotivationalQuote();
    }
  }, [tasks.length]);

  const getMotivationalQuote = async () => {
    try {
      const quote = await callGemini(
        "Generate a short, powerful motivational quote for a student starting their academic journey. Make it encouraging and inspiring."
      );
      setMotivationalQuote(quote);
      setLastError(null);
      setRetryCallback(null);
    } catch (error) {
      if (error.message.includes('taking a breather')) {
        setLastError(error.message);
        setRetryCallback(() => getMotivationalQuote);
      } else {
        setMotivationalQuote("Every great achievement begins with a single step. Start today!");
        setLastError(null);
        setRetryCallback(null);
      }
    }
  };

  const extractTaskFromText = async (text) => {
    const systemInstruction = "You are a task extraction expert. Extract task details from the user's message and return a JSON object with: title (string), dueDate (YYYY-MM-DD format), priority (low/medium/high), gradeWeight (number as percentage), description (string). If information is missing, make reasonable assumptions.";
    
    try {
      const response = await callGemini(text, systemInstruction);
      
      // Try to parse JSON from response
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      // Fallback: create task from text
      return {
        title: text.split(' ').slice(0, 5).join(' '),
        dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Tomorrow
        priority: 'medium',
        gradeWeight: 10,
        description: text
      };
    } catch (error) {
      console.error('Error extracting task:', error);
      // Fallback task
      return {
        title: text.split(' ').slice(0, 5).join(' '),
        dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
        priority: 'medium',
        gradeWeight: 10,
        description: text
      };
    }
  };

  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    if (!taskInput.trim()) return;

    setIsProcessing(true);
    try {
      const extractedTask = await extractTaskFromText(taskInput);
      addTask(extractedTask);
      setTaskInput('');
    } catch (error) {
      console.error('Error adding task:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAuditSchedule = async () => {
    setIsProcessing(true);
    try {
      const result = await auditSchedule(tasks);
      setAuditResult(result);
      setShowAuditModal(true);
      setLastError(null);
      setRetryCallback(null);
    } catch (error) {
      if (error.message.includes('taking a breather')) {
        setAuditResult(`Error: ${error.message}`);
        setShowAuditModal(true);
        setLastError(error.message);
        setRetryCallback(() => handleAuditSchedule);
      } else {
        setAuditResult(`Error: ${error.message}`);
        setShowAuditModal(true);
        setLastError(null);
        setRetryCallback(null);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleLoadDemo = () => {
    if (window.loadHackathonDemo) {
      window.loadHackathonDemo();
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'high': return 'text-red-400 bg-red-400/10 border-red-400/30';
      case 'medium': return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30';
      case 'low': return 'text-green-400 bg-green-400/10 border-green-400/30';
      default: return 'text-accent bg-accent/10 border-accent/30';
    }
  };

  const TaskCard = ({ task, index }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3, delay: index * 0.1 }}
      className="bg-surface p-6 rounded-xl border border-accent/20 hover:border-accent/40 transition-all duration-300"
    >
      <div className="flex items-start justify-between mb-4">
        <h3 className="font-bold font-heading text-text-primary">
          {task.title || 'Untitled Task'}
        </h3>
        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getPriorityColor(task.priority)}`}>
          {task.priority || 'Medium'}
        </span>
      </div>
      
      {task.description && (
        <p className="text-text-primary/70 mb-4 text-sm">
          {task.description}
        </p>
      )}
      
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center space-x-4 text-text-primary/60">
          <div className="flex items-center space-x-1">
            <Calendar size={14} />
            <span>{task.dueDate || 'No due date'}</span>
          </div>
          {task.gradeWeight && (
            <div className="flex items-center space-x-1">
              <Award size={14} />
              <span>{task.gradeWeight}%</span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="flex-1 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold font-heading text-text-primary mb-2">
                Dashboard
              </h1>
              <p className="text-text-primary/60">
                Manage your academic tasks with AI-powered assistance
              </p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleLoadDemo}
              className="px-3 py-2 bg-accent/20 border border-accent/30 text-accent text-sm font-medium rounded-lg hover:bg-accent/30 transition-colors flex items-center space-x-2"
            >
              <Zap size={14} />
              <span>Load Demo</span>
            </motion.button>
          </div>
        </motion.div>

        {/* Smart Task Entry */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-surface p-6 rounded-xl border border-accent/20 mb-8"
        >
          <div className="flex items-center space-x-2 mb-4">
            <Brain className="text-accent" size={20} />
            <h2 className="text-lg font-semibold font-heading text-text-primary">
              Smart Task Entry
            </h2>
          </div>
          
          <form onSubmit={handleTaskSubmit} className="space-y-4">
            <div className="relative">
              <input
                type="text"
                value={taskInput}
                onChange={(e) => setTaskInput(e.target.value)}
                placeholder="Enter your task naturally... (e.g., 'Submit lab report tmr worth 30%')"
                className="w-full px-4 py-3 bg-surface border border-accent/20 rounded-lg text-text-primary placeholder-text-primary/60 focus:outline-none focus:border-accent focus:bg-accent/5 transition-all duration-200"
                disabled={isProcessing}
              />
              {isProcessing && (
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <div className="w-4 h-4 border-2 border-accent border-t-transparent rounded-full animate-spin"></div>
                </div>
              )}
            </div>
            
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isProcessing || !taskInput.trim()}
              className="w-full px-4 py-3 bg-accent text-bg font-medium rounded-lg hover:bg-accent/90 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              <Plus size={16} />
              <span>Add Task</span>
            </motion.button>
          </form>
        </motion.div>

        {/* Tasks Display */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold font-heading text-text-primary">
              Your Tasks ({tasks.length})
            </h2>
            <div className="flex space-x-3">
              {tasks.length > 0 && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleAuditSchedule}
                  disabled={isProcessing}
                  className="px-4 py-2 bg-accent/20 border border-accent/30 text-accent font-medium rounded-lg hover:bg-accent/30 transition-colors flex items-center space-x-2"
                >
                  <AlertCircle size={16} />
                  <span>Audit My Day</span>
                </motion.button>
              )}
              {tasks.length > 0 && (
                <button
                  onClick={onNavigateToPanicMode}
                  className="px-4 py-2 bg-red-500/20 border border-red-500/30 text-red-400 font-medium rounded-lg hover:bg-red-500/30 transition-colors flex items-center space-x-2"
                >
                  <Clock size={16} />
                  <span>Panic Mode</span>
                </button>
              )}
            </div>
          </div>

          {tasks.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-surface p-12 rounded-xl border border-accent/20 text-center"
            >
              <div className="max-w-md mx-auto">
                <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Brain className="text-accent" size={32} />
                </div>
                <h3 className="text-xl font-semibold font-heading text-text-primary mb-2">
                  No tasks yet
                </h3>
                <p className="text-text-primary/60 mb-4">
                  Start by adding your first task using the smart entry above
                </p>
                {motivationalQuote && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="bg-surface rounded-lg p-4 border border-accent/10"
                  >
                    <p className="text-text-primary italic">
                      "{motivationalQuote}"
                    </p>
                  </motion.div>
                )}
              </div>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence>
                {tasks.map((task, index) => (
                  <TaskCard key={task.id} task={task} index={index} />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Audit Modal */}
        <AnimatePresence>
          {showAuditModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
              onClick={() => setShowAuditModal(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-surface p-6 rounded-xl border border-accent/20 max-w-2xl w-full max-h-[80vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-xl font-semibold font-heading text-text-primary">
                    Schedule Audit
                  </h3>
                  <button
                    onClick={() => setShowAuditModal(false)}
                    className="text-text-primary/60 hover:text-text-primary transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>
                
                <div className="bg-bg p-4 rounded-lg border border-accent/10">
                  <pre className="text-text-primary/80 whitespace-pre-wrap font-sans text-sm">
                    {auditResult}
                  </pre>
                  
                  {/* Retry button for rate limit errors */}
                  {lastError && retryCallback && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-4 flex items-center justify-between"
                    >
                      <span className="text-accent text-sm">{lastError}</span>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                          retryCallback();
                          setLastError(null);
                          setRetryCallback(null);
                        }}
                        className="px-4 py-2 bg-accent text-bg font-medium rounded-lg hover:bg-accent/90 transition-colors flex items-center space-x-2"
                      >
                        <RotateCcw size={16} />
                        <span>Retry</span>
                      </motion.button>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Dashboard;
