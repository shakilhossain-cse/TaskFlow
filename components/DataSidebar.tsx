import { format, isToday, isTomorrow, isYesterday, parseISO } from 'date-fns';
import { CalendarDays, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface DateSidebarProps {
  dates: string[];
  selectedDate: string | null;
  onSelectDate: (date: string) => void;
  onCreateTask: () => void;
  canCreateTask: boolean;
  taskCountByDate: Record<string, number>;
}

const formatDateLabel = (dateStr: string) => {
  const date = parseISO(dateStr);
  
  if (isToday(date)) return 'Today';
  if (isTomorrow(date)) return 'Tomorrow';
  if (isYesterday(date)) return 'Yesterday';
  
  return format(date, 'EEE, MMM d');
};

export const DateSidebar = ({ 
  dates, 
  selectedDate, 
  onSelectDate, 
  onCreateTask,
  canCreateTask,
  taskCountByDate 
}: DateSidebarProps) => {
  const today = format(new Date(), 'yyyy-MM-dd');
  
  // Add today if not in dates
  const allDates = dates.includes(today) ? dates : [today, ...dates];

  return (
    <div className="w-64 bg-sidebar h-screen flex flex-col border-r border-sidebar-border">
      {/* Header */}
      <div className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-2 mb-4">
          <CalendarDays className="w-6 h-6 text-primary" />
          <h1 className="text-lg font-semibold text-sidebar-foreground">TaskFlow</h1>
        </div>
        
        <Button onClick={onCreateTask} className="w-full gap-2" disabled={!canCreateTask}>
          <Plus className="w-4 h-4" />
          Create Task
        </Button>
        {!canCreateTask && (
          <p className="text-xs text-muted-foreground mt-2">
            Add at least one column to create tasks.
          </p>
        )}
      </div>

      {/* Date List */}
      <div className="flex-1 overflow-y-auto scrollbar-thin p-2">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider px-3 py-2">
          Dates
        </p>
        
        <div className="space-y-1">
          {allDates.map((dateStr) => {
            const isSelected = selectedDate === dateStr;
            const count = taskCountByDate[dateStr] || 0;
            
            return (
              <button
                key={dateStr}
                onClick={() => onSelectDate(dateStr)}
                className={cn(
                  "w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left transition-all",
                  isSelected
                    ? "bg-sidebar-primary text-sidebar-primary-foreground"
                    : "text-sidebar-foreground hover:bg-sidebar-accent"
                )}
              >
                <span className="font-medium text-sm">{formatDateLabel(dateStr)}</span>
                {count > 0 && (
                  <span className={cn(
                    "text-xs px-2 py-0.5 rounded-full",
                    isSelected 
                      ? "bg-sidebar-primary-foreground/20 text-sidebar-primary-foreground" 
                      : "bg-secondary text-muted-foreground"
                  )}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        
        {allDates.length === 1 && (
          <p className="text-sm text-muted-foreground text-center py-8 px-4">
            Create tasks to see them organized by date
          </p>
        )}
      </div>
    </div>
  );
};
