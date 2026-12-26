import React, { createContext, useContext, useState } from 'react';
import toast, { Toaster, Toast } from 'react-hot-toast';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';

export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
  duration?: number;
}

interface NotificationContextType {
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, 'id'>) => void;
  removeNotification: (id: string) => void;
}

const NotificationContext = createContext<NotificationContextType>({
  notifications: [],
  addNotification: () => {},
  removeNotification: () => {},
});

export const useNotification = () => useContext(NotificationContext);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const addNotification = (notification: Omit<Notification, 'id'>) => {
    const id = `notification-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    const newNotification = { ...notification, id };

    // Show toast notification
    toast.custom(
      (t: Toast) => (
        <div
          role={notification.type === 'error' ? 'alert' : 'status'}
          className={`${
            t.visible ? 'animate-enter' : 'animate-leave'
          } pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border border-base-300 bg-base-100 py-3 pl-4 pr-2 shadow-lift`}
        >
          <span className="mt-1 shrink-0">
            {notification.type === 'success' && <CheckCircle className="h-5 w-5 text-success" />}
            {notification.type === 'error' && <XCircle className="h-5 w-5 text-error" />}
            {notification.type === 'warning' && <AlertTriangle className="h-5 w-5 text-warning" />}
            {notification.type === 'info' && <Info className="h-5 w-5 text-info" />}
          </span>
          <p className="flex-1 py-1 text-sm font-medium">{notification.message}</p>
          <button
            type="button"
            onClick={() => {
              toast.dismiss(t.id);
              removeNotification(id);
            }}
            className="btn btn-circle btn-ghost btn-sm"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ),
      { duration: notification.duration || 5000 }
    );

    setNotifications(prev => [...prev, newNotification]);
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        addNotification,
        removeNotification,
      }}
    >
      {children}
      {/* The offset clears the mobile tab bar. */}
      <Toaster position="bottom-right" containerStyle={{ zIndex: 60 }} containerClassName="max-lg:!bottom-20" />
    </NotificationContext.Provider>
  );
};