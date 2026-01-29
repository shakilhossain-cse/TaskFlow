import { Task, TaskStatus } from '@/types/task';
import { TaskCard } from './TaskCard';
import { ScheduledNotification } from '@/types/notification';
import { Column } from '@/types/column';
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Pencil, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface KanbanColumnProps {
  column: Column;
  tasks: Task[];
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  onAddUser: (taskId: string, name: string) => void;
  onRemoveUser: (taskId: string, userId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onEditTask: (taskId: string) => void;
  onUpdateTask: (taskId: string, updates: Partial<Task>) => void;
  onDrop: (taskId: string, status: TaskStatus) => void;
  notifications: ScheduledNotification[];
  onScheduleNotification: (taskId: string, taskTitle: string, date: Date) => Promise<boolean>;
  onCancelNotification: (taskId: string) => void;
  onUpdateColumn?: (columnId: string, updates: Partial<Column>) => void;
  onDeleteColumn?: (columnId: string) => void;
}

export const KanbanColumn = ({
  column,
  tasks,
  onStatusChange,
  onAddUser,
  onRemoveUser,
  onDeleteTask,
  onEditTask,
  onUpdateTask,
  onDrop,
  notifications,
  onScheduleNotification,
  onCancelNotification,
  onUpdateColumn,
  onDeleteColumn,
}: KanbanColumnProps) => {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [editedTitle, setEditedTitle] = useState(column.name);
  const [isConfirmDeleteOpen, setIsConfirmDeleteOpen] = useState(false);
  const status = column.status as TaskStatus;
  const columnTasks = tasks.filter(task => task.status === status);

  // Reset edited title when starting to edit
  const startEditing = () => {
    setEditedTitle(column.name);
    setIsEditingTitle(true);
  };

  const handleTitleSubmit = () => {
    if (editedTitle.trim() && onUpdateColumn && editedTitle !== column.name) {
      onUpdateColumn(column.id, {
        name: editedTitle.trim(),
        status: editedTitle.trim().toLowerCase().replace(/\s+/g, '-'),
      });
      setIsEditingTitle(false);
    } else {
      setIsEditingTitle(false);
      setEditedTitle(column.name);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.currentTarget.classList.add('bg-accent/50');
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.currentTarget.classList.remove('bg-accent/50');
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.currentTarget.classList.remove('bg-accent/50');
    const taskId = e.dataTransfer.getData('taskId');
    if (taskId) {
      onDrop(taskId, status);
    }
  };

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('taskId', taskId);
  };

  return (
    <div 
      className="flex-1 min-w-[280px] max-w-[400px] rounded-xl bg-secondary/30 p-4 transition-colors"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-4 group/header">
        <div className={cn("w-3 h-3 rounded-full", column.color)} />
        {isEditingTitle && onUpdateColumn ? (
          <Input
            value={editedTitle}
            onChange={(e) => setEditedTitle(e.target.value)}
            onBlur={handleTitleSubmit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleTitleSubmit();
              } else if (e.key === 'Escape') {
                setEditedTitle(column.name);
                setIsEditingTitle(false);
              }
            }}
            className="h-7 text-sm font-semibold flex-1"
            autoFocus
          />
        ) : (
          <>
            <h3 
              className="font-semibold text-foreground flex-1 cursor-pointer hover:text-primary transition-colors"
              onClick={() => onUpdateColumn && startEditing()}
            >
              {column.name}
            </h3>
            {onUpdateColumn && (
              <button
                onClick={startEditing}
                className="p-1 rounded text-muted-foreground hover:text-primary hover:bg-primary/10 opacity-0 group-hover/header:opacity-100 transition-all"
                title="Edit column name"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
            )}
            {onDeleteColumn && (
              <button
                onClick={() => setIsConfirmDeleteOpen(true)}
                className="p-1 rounded text-muted-foreground hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover/header:opacity-100 transition-all"
                title="Delete column"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </>
        )}
        <span className="text-sm text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">
          {columnTasks.length}
        </span>
      </div>

      {/* Tasks */}
      <div className="space-y-3 min-h-[200px]">
        {columnTasks.map(task => (
          <div
            key={task.id}
            draggable
            onDragStart={(e) => handleDragStart(e, task.id)}
          >
            <TaskCard
              task={task}
              onStatusChange={(status) => onStatusChange(task.id, status)}
              onAddUser={(name) => onAddUser(task.id, name)}
              onRemoveUser={(userId) => onRemoveUser(task.id, userId)}
              onDelete={() => onDeleteTask(task.id)}
              onEdit={() => onEditTask(task.id)}
              onUpdateTask={(updates) => onUpdateTask(task.id, updates)}
              scheduledNotification={notifications.find(n => n.task_id === task.id)}
              onScheduleNotification={onScheduleNotification}
              onCancelNotification={onCancelNotification}
            />
          </div>
        ))}
        
        {columnTasks.length === 0 && (
          <div className="flex items-center justify-center h-32 border-2 border-dashed border-border rounded-lg">
            <p className="text-sm text-muted-foreground">Drop tasks here</p>
          </div>
        )}
      </div>

      {/* Confirm delete column dialog */}
      {onDeleteColumn && (
        <Dialog open={isConfirmDeleteOpen} onOpenChange={setIsConfirmDeleteOpen}>
          <DialogContent className="sm:max-w-[400px]">
            <DialogHeader>
              <DialogTitle>Delete column &quot;{column.name}&quot;?</DialogTitle>
            </DialogHeader>
            <p className="text-sm text-muted-foreground mt-2">
              This will permanently delete this column and all tasks inside it across all dates. This action
              cannot be undone.
            </p>
            <div className="flex justify-end gap-2 mt-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsConfirmDeleteOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={() => {
                  onDeleteColumn(column.id);
                  setIsConfirmDeleteOpen(false);
                }}
              >
                Delete column & tasks
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};
