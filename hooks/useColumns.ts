import { useState, useCallback, useEffect } from 'react';
import { Column, DEFAULT_COLUMNS } from '@/types/column';

const STORAGE_KEY = 'project-columns';

const loadColumnsFromStorage = (): Column[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      // Ensure we have at least the default columns
      if (parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fall through to defaults
  }
  return [];
};

const saveColumnsToStorage = (columns: Column[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(columns));
  } catch (error) {
    console.error('Failed to save columns to localStorage:', error);
  }
};

const generateId = () => Math.random().toString(36).substring(2, 11);

export const useColumns = () => {
  const [columns, setColumns] = useState<Column[]>(() => loadColumnsFromStorage());

  useEffect(() => {
    saveColumnsToStorage(columns);
  }, [columns]);

  const addColumn = useCallback((name: string, color: string = 'bg-gray-500') => {
    const newColumn: Column = {
      id: generateId(),
      status: name.toLowerCase().replace(/\s+/g, '-'),
      name,
      color,
      order: columns.length,
    };
    setColumns(prev => [...prev, newColumn]);
    return newColumn;
  }, [columns.length]);

  const updateColumn = useCallback((id: string, updates: Partial<Column>) => {
    setColumns(prev => prev.map(col => 
      col.id === id ? { ...col, ...updates } : col
    ));
  }, []);

  const deleteColumn = useCallback((id: string) => {
    setColumns(prev => {
      const filtered = prev.filter(col => col.id !== id);
      // Reorder remaining columns
      return filtered.map((col, index) => ({ ...col, order: index }));
    });
  }, []);

  const reorderColumns = useCallback((newOrder: Column[]) => {
    const reordered = newOrder.map((col, index) => ({ ...col, order: index }));
    setColumns(reordered);
  }, []);

  const getColumnByStatus = useCallback((status: string) => {
    return columns.find(col => col.status === status);
  }, [columns]);

  return {
    columns: columns.sort((a, b) => a.order - b.order),
    addColumn,
    updateColumn,
    deleteColumn,
    reorderColumns,
    getColumnByStatus,
  };
};
