import { useState } from 'react';
import { Bell, BellOff, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScheduledNotification } from '@/types/notification';
import { format } from 'date-fns';

interface NotifyButtonProps {
  taskId: string;
  taskTitle: string;
  scheduledNotification?: ScheduledNotification;
  onSchedule: (taskId: string, taskTitle: string, date: Date) => Promise<boolean>;
  onCancel: (taskId: string) => void;
}

export const NotifyButton = ({
  taskId,
  taskTitle,
  scheduledNotification,
  onSchedule,
  onCancel,
}: NotifyButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedHour, setSelectedHour] = useState('09');
  const [selectedMinute, setSelectedMinute] = useState('00');

  const isScheduled = scheduledNotification && scheduledNotification.is_notified === 0;

  const handleSchedule = async () => {
    if (!selectedDate) return;

    const notificationDate = new Date(selectedDate);
    notificationDate.setHours(parseInt(selectedHour), parseInt(selectedMinute), 0, 0);

    const success = await onSchedule(taskId, taskTitle, notificationDate);
    if (success) {
      setIsOpen(false);
      setSelectedDate(undefined);
    }
  };

  const handleCancel = (e: React.MouseEvent) => {
    e.stopPropagation();
    onCancel(taskId);
  };

  const hours = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'));
  const minutes = ['00', '15', '30', '45'];

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant={isScheduled ? "secondary" : "ghost"}
          size="sm"
          className="h-7 px-2 gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          {isScheduled ? (
            <>
              <Bell className="w-3 h-3 text-primary" />
              <span className="text-xs">
                {format(new Date(scheduledNotification.notification_time), 'MMM d, HH:mm')}
              </span>
            </>
          ) : (
            <>
              <BellOff className="w-3 h-3" />
              <span className="text-xs">Notify</span>
            </>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-4" align="start" onClick={(e) => e.stopPropagation()}>
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-muted-foreground" />
            <span className="font-medium text-sm">Schedule Notification</span>
          </div>
          
          <CalendarComponent
            mode="single"
            selected={selectedDate}
            onSelect={setSelectedDate}
            disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
            className="rounded-md border"
          />

          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Time:</span>
            <Select value={selectedHour} onValueChange={setSelectedHour}>
              <SelectTrigger className="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {hours.map(h => (
                  <SelectItem key={h} value={h}>{h}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span>:</span>
            <Select value={selectedMinute} onValueChange={setSelectedMinute}>
              <SelectTrigger className="w-20">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {minutes.map(m => (
                  <SelectItem key={m} value={m}>{m}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={handleSchedule}
              disabled={!selectedDate}
              className="flex-1"
            >
              Schedule
            </Button>
            {isScheduled && (
              <Button
                size="sm"
                variant="destructive"
                onClick={handleCancel}
              >
                Cancel
              </Button>
            )}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};
