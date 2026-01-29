import { useState } from 'react';
import { Task, TaskStatus } from '@/types/task';
import { KanbanColumn } from './KanbanColumn';
import { ColumnManager } from './ColumnManager';
import { EditTaskModal } from './EditTaskModal';
import { Column } from '@/types/column';
import { format, parseISO } from 'date-fns';
import { ScheduledNotification } from '@/types/notification';

interface KanbanBoardProps {
  tasks: Task[];
  selectedDate: string;
  columns: Column[];
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  onAddUser: (taskId: string, name: string) => void;
  onRemoveUser: (taskId: string, userId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onUpdateTask: (taskId: string, updates: Partial<Task>) => void;
  onAddColumn: (name: string, color: string) => void;
  onUpdateColumn: (id: string, updates: Partial<Column>) => void;
  onDeleteColumn: (id: string) => void;
  notifications: ScheduledNotification[];
  onScheduleNotification: (taskId: string, taskTitle: string, date: Date) => Promise<boolean>;
  onCancelNotification: (taskId: string) => void;
  onShare?: () => void;
  shareDisabled?: boolean;
}

export const KanbanBoard = ({
  tasks,
  selectedDate,
  columns,
  onStatusChange,
  onAddUser,
  onRemoveUser,
  onDeleteTask,
  onUpdateTask,
  onAddColumn,
  onUpdateColumn,
  onDeleteColumn,
  notifications,
  onScheduleNotification,
  onCancelNotification,
  onShare,
  shareDisabled = false,
}: KanbanBoardProps) => {
  const filteredTasks = tasks.filter(task => task.date === selectedDate);
  const formattedDate = format(parseISO(selectedDate), 'EEEE, MMMM d, yyyy');
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

  const handleEditTask = (taskId: string) => {
    setEditingTaskId(taskId);
  };

  return (
    <div className="flex-1 flex flex-col h-screen overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-border bg-card/50 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">{formattedDate}</h2>
          <p className="text-muted-foreground mt-1">
            {filteredTasks.length} task{filteredTasks.length !== 1 ? 's' : ''} for this day
          </p>
        </div>
        <ColumnManager
          onAddColumn={onAddColumn}
          onUpdateColumn={onUpdateColumn}
          onDeleteColumn={onDeleteColumn}
          onShare={onShare}
          shareDisabled={shareDisabled}
        />
      </div>

      {/* Kanban Columns */}
      <div className="flex-1 overflow-x-auto p-6">
        {columns.length === 0 ? (
          <div className="h-full min-h-[60vh] flex items-center justify-center">
            <div className="max-w-md text-center bg-card border border-border rounded-xl p-8">
              <h3 className="text-lg font-semibold text-foreground">No columns yet</h3>
              <p className="text-sm text-muted-foreground mt-2">
                Add a column (like “To Do”, “In Progress”, “Done”) to start organizing tasks.
              </p>
              <div className="mt-5 flex justify-center">
                <ColumnManager
                  onAddColumn={onAddColumn}
                  onUpdateColumn={onUpdateColumn}
                  onDeleteColumn={onDeleteColumn}
                  onShare={onShare}
                  shareDisabled={shareDisabled}
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="flex gap-6 min-h-full">
            {columns.map((column) => (
              <KanbanColumn
                key={column.id}
                column={column}
                tasks={filteredTasks}
                onStatusChange={onStatusChange}
                onAddUser={onAddUser}
                onRemoveUser={onRemoveUser}
                onDeleteTask={onDeleteTask}
                onEditTask={handleEditTask}
                onUpdateTask={onUpdateTask}
                onDrop={onStatusChange}
                onUpdateColumn={onUpdateColumn}
                onDeleteColumn={onDeleteColumn}
                notifications={notifications}
                onScheduleNotification={onScheduleNotification}
                onCancelNotification={onCancelNotification}
              />
            ))}
          </div>
        )}
      </div>

      {/* Edit Task Modal */}
      {editingTaskId && (
        <EditTaskModal
          key={editingTaskId}
          isOpen={!!editingTaskId}
          onClose={() => setEditingTaskId(null)}
          task={tasks.find(t => t.id === editingTaskId) || null}
          onUpdateTask={(taskId, updates) => {
            onUpdateTask(taskId, updates);
            setEditingTaskId(null);
          }}
          availableStatuses={columns.map(c => c.status as TaskStatus)}
        />
      )}
    </div>
  );
};
