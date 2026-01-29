import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type Peer from 'simple-peer';
import type { Column } from '@/types/column';
import type { Task, TaskPriority, TaskStatus, User } from '@/types/task';
import type { BoardOp, P2PMessage } from '@/types/p2p';

const TASKS_STORAGE_KEY = 'project-tasks';
const COLUMNS_STORAGE_KEY = 'project-columns';

const generateId = () => Math.random().toString(36).substring(2, 11);

const DEFAULT_PRIORITY: TaskPriority = 'medium';
const USER_COLORS = [
  'hsl(221, 83%, 53%)',
  'hsl(142, 71%, 45%)',
  'hsl(38, 92%, 50%)',
  'hsl(280, 67%, 55%)',
  'hsl(0, 84%, 60%)',
  'hsl(180, 70%, 45%)',
  'hsl(330, 80%, 55%)',
];

function normalizeTask(raw: Partial<Task> & { id?: string }): Task | null {
  if (!raw.id || !raw.title || !raw.status || !raw.date) return null;
  return {
    id: raw.id,
    title: raw.title,
    description: raw.description,
    status: raw.status,
    date: raw.date,
    deliveryDate: raw.deliveryDate,
    priority: raw.priority ?? DEFAULT_PRIORITY,
    users: Array.isArray(raw.users) ? raw.users : [],
    createdAt: raw.createdAt ?? new Date().toISOString(),
  };
}

function loadTasks(): Task[] {
  try {
    const stored = localStorage.getItem(TASKS_STORAGE_KEY);
    const parsed = stored ? (JSON.parse(stored) as unknown) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.map((t) => normalizeTask(t as Partial<Task>)).filter((t): t is Task => Boolean(t));
  } catch {
    return [];
  }
}

function loadColumns(): Column[] {
  try {
    const stored = localStorage.getItem(COLUMNS_STORAGE_KEY);
    const parsed = stored ? (JSON.parse(stored) as unknown) : [];
    return Array.isArray(parsed) ? (parsed as Column[]) : [];
  } catch {
    return [];
  }
}

function applyOp(state: { tasks: Task[]; columns: Column[] }, op: BoardOp) {
  switch (op.type) {
    case 'task:add':
      return { ...state, tasks: [...state.tasks, op.task] };
    case 'task:update':
      return {
        ...state,
        tasks: state.tasks.map((t) => (t.id === op.id ? { ...t, ...op.updates } : t)),
      };
    case 'task:delete':
      return { ...state, tasks: state.tasks.filter((t) => t.id !== op.id) };
    case 'column:add':
      return { ...state, columns: [...state.columns, op.column] };
    case 'column:update':
      return {
        ...state,
        columns: state.columns.map((c) => (c.id === op.id ? { ...c, ...op.updates } : c)),
      };
    case 'column:delete':
      return { ...state, columns: state.columns.filter((c) => c.id !== op.id) };
    default:
      return state;
  }
}

export function useCollaborativeBoard(opts: {
  role: 'host' | 'joiner';
  senderId: string;
  peer: Peer.Instance | null;
  authed: boolean;
  initialSelectedDate: string;
}) {
  const { role, senderId, peer, authed, initialSelectedDate } = opts;

  const [state, setState] = useState<{ tasks: Task[]; columns: Column[] }>(() => ({
    tasks: role === 'host' ? loadTasks() : [],
    columns: role === 'host' ? loadColumns() : [],
  }));
  const [selectedDate, setSelectedDate] = useState<string>(initialSelectedDate);

  const peerRef = useRef(peer);
  useEffect(() => {
    peerRef.current = peer;
  }, [peer]);

  // Persist only for host
  useEffect(() => {
    if (role !== 'host') return;
    try {
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(state.tasks));
    } catch {
      // ignore
    }
  }, [role, state.tasks]);

  useEffect(() => {
    if (role !== 'host') return;
    try {
      localStorage.setItem(COLUMNS_STORAGE_KEY, JSON.stringify(state.columns));
    } catch {
      // ignore
    }
  }, [role, state.columns]);

  const send = useCallback((msg: P2PMessage) => {
    if (!peerRef.current) return;
    try {
      peerRef.current.send(JSON.stringify(msg));
    } catch {
      // ignore
    }
  }, []);

  const emitOp = useCallback(
    (op: BoardOp) => {
      if (!authed) return;
      send({ type: 'op', senderId, op });
    },
    [authed, send, senderId],
  );

  const applyRemoteMessage = useCallback(
    (msg: P2PMessage) => {
      if (msg.senderId === senderId) return;
      if (msg.type === 'snapshot') {
        setState({ tasks: msg.tasks, columns: msg.columns });
        return;
      }
      if (msg.type === 'op') {
        setState((prev) => applyOp(prev, msg.op));
      }
    },
    [senderId],
  );

  const addTask = useCallback(
    (task: {
      title: string;
      description?: string;
      status: TaskStatus;
      date: string;
      priority: TaskPriority;
      deliveryDate?: string;
    }) => {
      const newTask: Task = {
        id: generateId(),
        createdAt: new Date().toISOString(),
        users: [],
        ...task,
      };
      setState((prev) => ({ ...prev, tasks: [...prev.tasks, newTask] }));
      emitOp({ type: 'task:add', task: newTask });
      return newTask;
    },
    [emitOp],
  );

  const updateTask = useCallback(
    (id: string, updates: Partial<Task>) => {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
      }));
      emitOp({ type: 'task:update', id, updates });
    },
    [emitOp],
  );

  const deleteTask = useCallback(
    (id: string) => {
      setState((prev) => ({ ...prev, tasks: prev.tasks.filter((t) => t.id !== id) }));
      emitOp({ type: 'task:delete', id });
    },
    [emitOp],
  );

  const updateTaskStatus = useCallback(
    (id: string, status: TaskStatus) => {
      updateTask(id, { status });
    },
    [updateTask],
  );

  const addUserToTask = useCallback(
    (taskId: string, userName: string) => {
      const newUser: User = {
        id: generateId(),
        name: userName,
        color: USER_COLORS[Math.floor(Math.random() * USER_COLORS.length)],
      };
      setState((prev) => {
        const nextTasks = prev.tasks.map((t) =>
          t.id === taskId ? { ...t, users: [...t.users, newUser] } : t,
        );
        const updated = nextTasks.find((t) => t.id === taskId);
        if (updated) emitOp({ type: 'task:update', id: taskId, updates: { users: updated.users } });
        return { ...prev, tasks: nextTasks };
      });
    },
    [emitOp],
  );

  const removeUserFromTask = useCallback(
    (taskId: string, userId: string) => {
      setState((prev) => {
        const nextTasks = prev.tasks.map((t) =>
          t.id === taskId ? { ...t, users: t.users.filter((u) => u.id !== userId) } : t,
        );
        const updated = nextTasks.find((t) => t.id === taskId);
        if (updated) emitOp({ type: 'task:update', id: taskId, updates: { users: updated.users } });
        return { ...prev, tasks: nextTasks };
      });
    },
    [emitOp],
  );

  const addColumn = useCallback(
    (name: string, color: string) => {
      const newColumn: Column = {
        id: generateId(),
        status: name.toLowerCase().replace(/\s+/g, '-'),
        name,
        color,
        order: state.columns.length,
      };
      setState((prev) => ({ ...prev, columns: [...prev.columns, newColumn] }));
      emitOp({ type: 'column:add', column: newColumn });
      return newColumn;
    },
    [emitOp, state.columns.length],
  );

  const updateColumn = useCallback(
    (id: string, updates: Partial<Column>) => {
      setState((prev) => ({
        ...prev,
        columns: prev.columns.map((c) => (c.id === id ? { ...c, ...updates } : c)),
      }));
      emitOp({ type: 'column:update', id, updates });
    },
    [emitOp],
  );

  const deleteColumn = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        columns: prev.columns
          .filter((c) => c.id !== id)
          .map((c, idx) => ({ ...c, order: idx })),
      }));
      emitOp({ type: 'column:delete', id });
    },
    [emitOp],
  );

  const getUniqueDates = useMemo(() => {
    const dates = [...new Set(state.tasks.map((t) => t.date))];
    return dates.sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
  }, [state.tasks]);

  const taskCountByDate = useMemo(() => {
    return state.tasks.reduce((acc, task) => {
      acc[task.date] = (acc[task.date] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }, [state.tasks]);

  return {
    tasks: state.tasks,
    columns: state.columns.sort((a, b) => a.order - b.order),
    selectedDate,
    setSelectedDate,
    getUniqueDates,
    taskCountByDate,
    addTask,
    updateTask,
    updateTaskStatus,
    addUserToTask,
    removeUserFromTask,
    deleteTask,
    addColumn,
    updateColumn,
    deleteColumn,
    applyRemoteMessage,
    send,
  };
}

