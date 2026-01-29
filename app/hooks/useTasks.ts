import { useState, useCallback, useEffect } from 'react';
import { Task, TaskStatus, User, USER_COLORS } from '@/types/task';

const STORAGE_KEY = 'project-tasks';

const generateId = () => Math.random().toString(36).substring(2, 11);

const loadTasksFromStorage = (): Task[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

const saveTasksToStorage = (tasks: Task[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error('Failed to save tasks to localStorage:', error);
  }
};

export const useTasks = () => {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasksFromStorage());

  useEffect(() => {
    saveTasksToStorage(tasks);
  }, [tasks]);

  const addTask = useCallback((task: Omit<Task, 'id' | 'createdAt'>) => {
    const newTask: Task = {
      ...task,
      id: generateId(),
      createdAt: new Date().toISOString(),
    };
    setTasks(prev => [...prev, newTask]);
    return newTask;
  }, []);

  const updateTask = useCallback((id: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(task => 
      task.id === id ? { ...task, ...updates } : task
    ));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks(prev => prev.filter(task => task.id !== id));
  }, []);

  const updateTaskStatus = useCallback((id: string, status: TaskStatus) => {
    updateTask(id, { status });
  }, [updateTask]);

  const addUserToTask = useCallback((taskId: string, userName: string) => {
    const newUser: User = {
      id: generateId(),
      name: userName,
      color: USER_COLORS[Math.floor(Math.random() * USER_COLORS.length)],
    };
    
    setTasks(prev => prev.map(task => 
      task.id === taskId 
        ? { ...task, users: [...task.users, newUser] }
        : task
    ));
  }, []);

  const removeUserFromTask = useCallback((taskId: string, userId: string) => {
    setTasks(prev => prev.map(task => 
      task.id === taskId 
        ? { ...task, users: task.users.filter(u => u.id !== userId) }
        : task
    ));
  }, []);

  const getTasksByDate = useCallback((date: string) => {
    return tasks.filter(task => task.date === date);
  }, [tasks]);

  const getUniqueDates = useCallback(() => {
    const dates = [...new Set(tasks.map(task => task.date))];
    return dates.sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
  }, [tasks]);

  return {
    tasks,
    addTask,
    updateTask,
    deleteTask,
    updateTaskStatus,
    addUserToTask,
    removeUserFromTask,
    getTasksByDate,
    getUniqueDates,
  };
};
