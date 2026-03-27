import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export const AppProvider = ({ children }) => {
  const [tasks, setTasks] = useState(() => {
    const savedTasks = localStorage.getItem('tasks');
    return savedTasks ? JSON.parse(savedTasks) : [];
  });

  const [resources, setResources] = useState(() => {
    const savedResources = localStorage.getItem('resources');
    return savedResources ? JSON.parse(savedResources) : [];
  });

  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('resources', JSON.stringify(resources));
  }, [resources]);

  const addTask = (task) => {
    setTasks(prev => [...prev, { ...task, id: Date.now() }]);
  };

  const removeTask = (taskId) => {
    setTasks(prev => prev.filter(task => task.id !== taskId));
  };

  const updateTask = (taskId, updatedTask) => {
    setTasks(prev => prev.map(task => 
      task.id === taskId ? { ...task, ...updatedTask } : task
    ));
  };

  const addResource = (resource) => {
    setResources(prev => [...prev, { ...resource, id: Date.now() }]);
  };

  const removeResource = (resourceId) => {
    setResources(prev => prev.filter(resource => resource.id !== resourceId));
  };

  const updateResource = (resourceId, updatedResource) => {
    setResources(prev => prev.map(resource => 
      resource.id === resourceId ? { ...resource, ...updatedResource } : resource
    ));
  };

  const value = {
    tasks,
    resources,
    addTask,
    removeTask,
    updateTask,
    addResource,
    removeResource,
    updateResource,
    setTasks,
    setResources
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};
