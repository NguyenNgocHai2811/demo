import React, { useEffect } from 'react';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';
import { Notification } from '../types';

interface ToastProps {
  notifications: Notification[];
  removeNotification: (id: string) => void;
}

const Toast: React.FC<ToastProps> = ({ notifications, removeNotification }) => {
  return (
    <div className="fixed top-20 right-4 z-[60] flex flex-col gap-3 pointer-events-none">
      {notifications.map((note) => (
        <ToastItem key={note.id} notification={note} onRemove={() => removeNotification(note.id)} />
      ))}
    </div>
  );
};

const ToastItem: React.FC<{ notification: Notification; onRemove: () => void }> = ({ notification, onRemove }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onRemove();
    }, 5000);
    return () => clearTimeout(timer);
  }, [onRemove]);

  const bgColors = {
    success: 'bg-green-50 border-green-200 text-green-800',
    error: 'bg-red-50 border-red-200 text-red-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800',
  };

  const icons = {
    success: <CheckCircle className="h-5 w-5 text-green-500" />,
    error: <AlertCircle className="h-5 w-5 text-red-500" />,
    info: <Info className="h-5 w-5 text-blue-500" />,
  };

  return (
    <div className={`pointer-events-auto flex items-center p-4 mb-2 min-w-[300px] max-w-md rounded-lg border shadow-lg transform transition-all duration-300 animate-in slide-in-from-right-full ${bgColors[notification.type]}`}>
      <div className="flex-shrink-0 mr-3">
        {icons[notification.type]}
      </div>
      <div className="flex-1 text-sm font-medium">
        {notification.message}
      </div>
      <button onClick={onRemove} className="ml-3 text-gray-400 hover:text-gray-600">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};

export default Toast;