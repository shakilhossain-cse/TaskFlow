export interface ScheduledNotification {
    task_id: string;
    task_title: string;
    notification_time: string; // ISO string
    is_notified: 0 | 1;
  }
  
  export const NOTIFICATION_STORAGE_KEY = 'scheduled-notifications';
  