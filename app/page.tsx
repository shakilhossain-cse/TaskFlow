"use client";

import { useState, useMemo } from 'react';
import { DateSidebar } from '@/components/DataSidebar';
import { KanbanBoard } from '@/components/KanbanBoard';
import { CreateTaskModal } from '@/components/CreateTaskModal';
import { useRouter } from 'next/navigation';
import { useTasks } from '@/hooks/useTasks';
import { useColumns } from '@/hooks/useColumns';
import { useNotifications } from '@/hooks/useNotifications';
import { format } from 'date-fns';
import { TaskPriority, TaskStatus } from '@/types/task';
import { toast } from '@/components/ui/sonner';

const Home = () => {
  const router = useRouter();
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>(format(new Date(), 'yyyy-MM-dd'));
  
  const {
    tasks,
    addTask,
    updateTask,
    updateTaskStatus,
    addUserToTask,
    removeUserFromTask,
    deleteTask,
    deleteTasksByStatus,
    getUniqueDates,
  } = useTasks();

  const {
    columns,
    addColumn,
    updateColumn,
    deleteColumn,
  } = useColumns();

  const {
    notifications,
    scheduleNotification,
    cancelNotification,
  } = useNotifications();

  const uniqueDates = getUniqueDates();
  
  const taskCountByDate = useMemo(() => {
    return tasks.reduce((acc, task) => {
      acc[task.date] = (acc[task.date] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }, [tasks]);

  const handleCreateTask = (taskData: {
    title: string;
    description?: string;
    status: TaskStatus;
    date: string;
    priority: TaskPriority;
    deliveryDate?: string;
  }) => {
    // Ensure the status exists in columns, default to first column if not
    const statusExists = columns.some(col => col.status === taskData.status);
    const defaultStatus = columns.length > 0 ? (columns[0].status as TaskStatus) : 'pending';
    
    addTask({
      ...taskData,
      status: statusExists ? taskData.status : defaultStatus,
      users: [],
    });
    // Select the date of the created task
    setSelectedDate(taskData.date);
  };

  const handleUpdateColumn = (columnId: string, updates: { name?: string; color?: string }) => {
    updateColumn(columnId, updates);
  };

  const handleDeleteColumn = (columnId: string) => {
    const column = columns.find(col => col.id === columnId);
    if (column) {
      // Delete all tasks that belong to this column/status
      deleteTasksByStatus(column.status as TaskStatus);
    }
    deleteColumn(columnId);
  };

  const handleOpenCreateTask = () => {
    if (columns.length === 0) {
      toast.error('Create a column first', {
        description: 'Add at least one column (e.g. “To Do”) before creating tasks.',
      });
      return;
    }
    setIsCreateModalOpen(true);
  };

  const handleShareRoom = () => {
    if (columns.length === 0) {
      toast.error('Create a column first', {
        description: 'Add at least one column before creating a shared room.',
      });
      return;
    }

    const roomId = Math.random().toString(36).slice(2, 10);
    const password = Math.random().toString(36).slice(2, 10).toUpperCase();

    try {
      sessionStorage.setItem(
        `taskflow-room:${roomId}`,
        JSON.stringify({ password, createdAt: Date.now() }),
      );
    } catch {
      // ignore
    }

    router.push(`/room/${roomId}?host=1&date=${encodeURIComponent(selectedDate)}`);
  };

  return (
    <div className="flex min-h-screen bg-background">
      <DateSidebar
        dates={uniqueDates}
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
        onCreateTask={handleOpenCreateTask}
        canCreateTask={columns.length > 0}
        taskCountByDate={taskCountByDate}
      />
      
      <KanbanBoard
        tasks={tasks}
        selectedDate={selectedDate}
        columns={columns}
        onStatusChange={updateTaskStatus}
        onAddUser={addUserToTask}
        onRemoveUser={removeUserFromTask}
        onDeleteTask={deleteTask}
        onUpdateTask={updateTask}
        onAddColumn={addColumn}
        onUpdateColumn={handleUpdateColumn}
        onDeleteColumn={handleDeleteColumn}
        notifications={notifications}
        onScheduleNotification={scheduleNotification}
        onCancelNotification={cancelNotification}
        onShare={handleShareRoom}
        shareDisabled={columns.length === 0}
      />

      <CreateTaskModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreateTask={handleCreateTask}
        defaultDate={new Date(selectedDate)}
        availableStatuses={columns.map(c => c.status as TaskStatus)}
      />
    </div>
  );
};

export default Home;
