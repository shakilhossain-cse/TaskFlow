import { Task, TaskPriority, TaskStatus } from '@/types/task';
import { UserChip } from './UserChip';
import { NotifyButton } from './NotifyButton';
import { DescriptionViewer } from './DescriptionViewer';
import { useState, type KeyboardEvent } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Plus, Trash2, GripVertical, Pencil, Calendar as CalendarIcon } from 'lucide-react';
import { ScheduledNotification } from '@/types/notification';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format, parseISO } from 'date-fns';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface TaskCardProps {
  task: Task;
  onStatusChange: (status: TaskStatus) => void;
  onAddUser: (name: string) => void;
  onRemoveUser: (userId: string) => void;
  onDelete: () => void;
  onEdit: () => void;
  onUpdateTask: (updates: Partial<Task>) => void;
  scheduledNotification?: ScheduledNotification;
  onScheduleNotification: (taskId: string, taskTitle: string, date: Date) => Promise<boolean>;
  onCancelNotification: (taskId: string) => void;
}

const MAX_DESCRIPTION_LENGTH = 100;

export const TaskCard = ({ 
  task, 
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  onStatusChange, 
  onAddUser, 
  onRemoveUser, 
  onDelete,
  onEdit,
  onUpdateTask,
  scheduledNotification,
  onScheduleNotification,
  onCancelNotification,
}: TaskCardProps) => {
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [isDescriptionOpen, setIsDescriptionOpen] = useState(false);

  const shouldTruncate = task.description && task.description.length > MAX_DESCRIPTION_LENGTH;
  const truncatedDescription = shouldTruncate
    ? task.description!.substring(0, MAX_DESCRIPTION_LENGTH) + '...'
    : task.description;

  const priority = task.priority ?? 'medium';
  const priorityBadgeVariant =
    priority === 'high' ? 'destructive' : priority === 'medium' ? 'secondary' : 'outline';

  const handleAddUser = () => {
    if (newUserName.trim()) {
      onAddUser(newUserName.trim());
      setNewUserName('');
      setIsAddingUser(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddUser();
    } else if (e.key === 'Escape') {
      setIsAddingUser(false);
      setNewUserName('');
    }
  };

  return (
    <div className="group bg-card rounded-xl p-4 shadow-task hover:shadow-task-hover transition-all duration-200 animate-scale-in border border-border/50">
      <div className="flex items-start gap-2">
        <GripVertical className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity mt-0.5 cursor-grab" />
        
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4 className="font-semibold text-foreground leading-snug truncate">{task.title}</h4>
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all shrink-0">
              <button
                onClick={onEdit}
                className="p-1 rounded-md text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all"
                title="Edit task"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                onClick={onDelete}
                className="p-1 rounded-md text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
                title="Delete task"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="mt-2 flex items-center gap-2 flex-wrap">
            <Select value={priority} onValueChange={(v) => onUpdateTask({ priority: v as TaskPriority })}>
              <SelectTrigger className="h-7 w-auto px-2 text-xs gap-2 rounded-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
              </SelectContent>
            </Select>

            <Badge variant={priorityBadgeVariant} className="h-7 px-2 text-xs capitalize rounded-full">
              Priority: {priority}
            </Badge>

            {task.deliveryDate && (
              <Badge variant="outline" className="h-7 px-2 text-xs rounded-full flex items-center gap-1">
                <CalendarIcon className="w-3.5 h-3.5" />
                {format(parseISO(task.deliveryDate), 'MMM d, yyyy')}
              </Badge>
            )}
          </div>

          {task.description && (
            <div className="mt-1">
              <div className="text-sm text-muted-foreground">
                <DescriptionViewer content={truncatedDescription || ''} />
              </div>
              {shouldTruncate && (
                <button
                  onClick={() => setIsDescriptionOpen(true)}
                  className="text-xs text-primary hover:underline mt-1 font-medium"
                >
                  See more
                </button>
              )}
            </div>
          )}

          {/* Users */}
          <div className="flex items-center gap-1.5 mt-3 flex-wrap">
            {task.users.map(user => (
              <UserChip 
                key={user.id} 
                user={user} 
                showRemove 
                onRemove={() => onRemoveUser(user.id)}
              />
            ))}
            
            {isAddingUser ? (
              <div className="flex items-center gap-1">
                <Input
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Name..."
                  className="h-7 w-24 text-xs"
                  autoFocus
                />
                <Button size="sm" variant="ghost" className="h-7 px-2" onClick={handleAddUser}>
                  <Plus className="w-3 h-3" />
                </Button>
              </div>
            ) : (
              <button
                onClick={() => setIsAddingUser(true)}
                className="w-6 h-6 rounded-full border-2 border-dashed border-muted-foreground/30 flex items-center justify-center text-muted-foreground hover:border-primary hover:text-primary transition-colors"
              >
                <Plus className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Notify Button */}
          <div className="mt-3">
            <NotifyButton
              taskId={task.id}
              taskTitle={task.title}
              scheduledNotification={scheduledNotification}
              onSchedule={onScheduleNotification}
              onCancel={onCancelNotification}
            />
          </div>
        </div>

        {/* Actions moved into header for better UX */}
      </div>

      {/* Description Dialog */}
      <Dialog open={isDescriptionOpen} onOpenChange={setIsDescriptionOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{task.title}</DialogTitle>
          </DialogHeader>
          <div className="mt-4">
            <DescriptionViewer content={task.description || ''} />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
