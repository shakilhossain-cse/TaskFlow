import { useState, useEffect, useCallback } from 'react';
import { ScheduledNotification, NOTIFICATION_STORAGE_KEY } from '@/types/notification';
import { toast } from '@/hooks/use-toast';

const loadNotificationsFromStorage = (): ScheduledNotification[] => {
  try {
    const stored = localStorage.getItem(NOTIFICATION_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

const saveNotificationsToStorage = (notifications: ScheduledNotification[]) => {
  try {
    localStorage.setItem(NOTIFICATION_STORAGE_KEY, JSON.stringify(notifications));
  } catch (error) {
    console.error('Failed to save notifications to localStorage:', error);
  }
};

export const useNotifications = () => {
  const [notifications, setNotifications] = useState<ScheduledNotification[]>(() => 
    loadNotificationsFromStorage()
  );
  const [permission, setPermission] = useState<NotificationPermission>(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'default';
    }
    return Notification.permission;
  });

  // Request notification permission
  const requestPermission = useCallback(async () => {
    if (!('Notification' in window)) {
      toast({
        title: 'Notifications not supported',
        description: 'Your browser does not support notifications',
        variant: 'destructive',
      });
      return false;
    }

    const result = await Notification.requestPermission();
    setPermission(result);
    return result === 'granted';
  }, []);

  // Send browser notification
  const sendNotification = useCallback((title: string, body: string) => {
    if (permission === 'granted') {
      new Notification(title, {
        body,
        icon: '/favicon.ico',
      });
    }
  }, [permission]);

  // Schedule a notification
  const scheduleNotification = useCallback(async (
    taskId: string,
    taskTitle: string,
    notificationTime: Date
  ) => {
    const hasPermission = await requestPermission();
    if (!hasPermission) {
      toast({
        title: 'Permission denied',
        description: 'Please allow notifications to use this feature',
        variant: 'destructive',
      });
      return false;
    }

    const newNotification: ScheduledNotification = {
      task_id: taskId,
      task_title: taskTitle,
      notification_time: notificationTime.toISOString(),
      is_notified: 0,
    };

    setNotifications(prev => {
      // Remove existing notification for this task
      const filtered = prev.filter(n => n.task_id !== taskId);
      return [...filtered, newNotification];
    });

    toast({
      title: 'Notification scheduled',
      description: `You'll be notified on ${notificationTime.toLocaleString()}`,
    });

    return true;
  }, [requestPermission]);

  // Cancel a notification
  const cancelNotification = useCallback((taskId: string) => {
    setNotifications(prev => prev.filter(n => n.task_id !== taskId));
  }, []);

  // Get notification for a task
  const getNotificationForTask = useCallback((taskId: string) => {
    return notifications.find(n => n.task_id === taskId);
  }, [notifications]);

  // Check and send pending notifications
  const checkPendingNotifications = useCallback(() => {
    const now = new Date();
    let hasChanges = false;

    const updatedNotifications = notifications.map(notification => {
      if (notification.is_notified === 0) {
        const notifyTime = new Date(notification.notification_time);
        if (notifyTime <= now) {
          sendNotification(
            'Task Reminder',
            `Don't forget: ${notification.task_title}`
          );
          hasChanges = true;
          return { ...notification, is_notified: 1 as const };
        }
      }
      return notification;
    });

    if (hasChanges) {
      setNotifications(updatedNotifications);
    }
  }, [notifications, sendNotification]);

  // Sync to localStorage
  useEffect(() => {
    saveNotificationsToStorage(notifications);
  }, [notifications]);

  // Check pending notifications periodically
  useEffect(() => {
    const interval = setInterval(checkPendingNotifications, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [checkPendingNotifications]);

  return {
    notifications,
    permission,
    scheduleNotification,
    cancelNotification,
    getNotificationForTask,
    requestPermission,
  };
};
