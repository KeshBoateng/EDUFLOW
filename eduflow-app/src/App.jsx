import React, { useState } from 'react';
import { AppProvider } from './context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, BookOpen, Users, Settings, Menu, X, AlertTriangle } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import Resources from './pages/Resources';
import PanicMode from './pages/PanicMode';

const Sidebar = ({ isOpen, toggleSidebar, currentPage, navigateToPage }) => {
  return (
    <div className={`fixed lg:relative inset-y-0 left-0 z-50 w-64 bg-surface border-r border-accent/20 transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
      <div className="flex flex-col h-full">
        <div className="flex items-center justify-between p-6 border-b border-accent/20">
          <h1 className="text-2xl font-bold font-heading text-accent">EduFlow</h1>
          <button 
            onClick={toggleSidebar}
            className="lg:hidden text-text-primary hover:text-accent transition-colors"
          >
            <X size={24} />
          </button>
        </div>
        
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            <li>
              <button 
                onClick={() => navigateToPage('dashboard')}
                className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-all duration-200 ${
                  currentPage === 'dashboard' 
                    ? 'bg-accent/10 text-accent' 
                    : 'hover:bg-accent/10 text-text-primary hover:text-accent'
                }`}
              >
                <Home size={20} />
                <span>Dashboard</span>
              </button>
            </li>
            <li>
              <button 
                onClick={() => navigateToPage('resources')}
                className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-all duration-200 ${
                  currentPage === 'resources' 
                    ? 'bg-accent/10 text-accent' 
                    : 'hover:bg-accent/10 text-text-primary hover:text-accent'
                }`}
              >
                <BookOpen size={20} />
                <span>Resources</span>
              </button>
            </li>
            <li>
              <button 
                onClick={() => navigateToPage('community')}
                className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-all duration-200 ${
                  currentPage === 'community' 
                    ? 'bg-accent/10 text-accent' 
                    : 'hover:bg-accent/10 text-text-primary hover:text-accent'
                }`}
              >
                <Users size={20} />
                <span>Community</span>
              </button>
            </li>
            <li>
              <button 
                onClick={() => navigateToPage('settings')}
                className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-all duration-200 ${
                  currentPage === 'settings' 
                    ? 'bg-accent/10 text-accent' 
                    : 'hover:bg-accent/10 text-text-primary hover:text-accent'
                }`}
              >
                <Settings size={20} />
                <span>Settings</span>
              </button>
            </li>
            <li className="pt-4 border-t border-accent/20">
              <button 
                onClick={() => navigateToPage('panic')}
                className="w-full flex items-center space-x-3 p-3 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 hover:bg-red-500/30 transition-all duration-200"
              >
                <AlertTriangle size={20} />
                <span>Panic Mode</span>
              </button>
            </li>
          </ul>
        </nav>
        
        <div className="p-4 border-t border-accent/20">
          <div className="text-sm text-text-primary/60">
            <p>EduFlow Platform</p>
            <p className="text-xs mt-1">© 2024</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const Header = ({ toggleSidebar, currentPage, navigateToPage }) => {
  const getPageTitle = () => {
    switch (currentPage) {
      case 'dashboard': return 'Dashboard';
      case 'resources': return 'Resources';
      case 'community': return 'Community';
      case 'settings': return 'Settings';
      case 'panic': return 'Panic Mode';
      default: return 'Dashboard';
    }
  };

  return (
    <motion.header 
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="bg-surface border-b border-accent/20 px-6 py-4"
    >
      <div className="flex items-center justify-between">
        <button 
          onClick={toggleSidebar}
          className="lg:hidden text-text-primary hover:text-accent transition-colors"
        >
          <Menu size={24} />
        </button>
        <h2 className="text-xl font-semibold font-heading text-text-primary">
          {getPageTitle()}
        </h2>
        <div className="flex items-center space-x-4">
          <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center">
            <div className="w-4 h-4 rounded-full bg-accent"></div>
          </div>
        </div>
      </div>
    </motion.header>
  );
};

const PlaceholderPage = ({ title, icon: Icon }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    className="flex-1 flex items-center justify-center"
  >
    <div className="text-center max-w-md">
      <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
        <Icon className="text-accent" size={32} />
      </div>
      <h2 className="text-2xl font-bold font-heading text-text-primary mb-2">
        {title}
      </h2>
      <p className="text-text-primary/60">
        This page is coming soon. Stay tuned for updates!
      </p>
    </div>
  </motion.div>
);

function AppContent() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState('dashboard');
  
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const navigateToPage = (page) => {
    setCurrentPage(page);
    if (sidebarOpen) {
      setSidebarOpen(false);
    }
  };

  const navigateToPanicMode = () => {
    setCurrentPage('panic');
  };

  const exitPanicMode = () => {
    setCurrentPage('dashboard');
  };

  const renderMainContent = () => {
    if (currentPage === 'panic') {
      return <PanicMode onExit={exitPanicMode} />;
    }

    return (
      <div className="flex-1 flex flex-col min-h-screen bg-bg">
        <Header 
          toggleSidebar={toggleSidebar} 
          currentPage={currentPage} 
          navigateToPage={navigateToPage}
        />
        
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="flex-1"
          >
            {currentPage === 'dashboard' && (
              <Dashboard onNavigateToPanicMode={navigateToPanicMode} />
            )}
            {currentPage === 'resources' && (
              <Resources />
            )}
            {currentPage === 'community' && (
              <PlaceholderPage title="Community" icon={Users} />
            )}
            {currentPage === 'settings' && (
              <PlaceholderPage title="Settings" icon={Settings} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    );
  };

  return (
    <div className="flex h-screen bg-bg overflow-hidden">
      <Sidebar 
        isOpen={sidebarOpen} 
        toggleSidebar={toggleSidebar}
        currentPage={currentPage}
        navigateToPage={navigateToPage}
      />
      
      {renderMainContent()}
      
      {sidebarOpen && currentPage !== 'panic' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={toggleSidebar}
        />
      )}
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
