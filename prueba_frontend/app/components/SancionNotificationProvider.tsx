'use client';

import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import SancionNotification from './SancionNotification';

interface Notification {
  id: string;
  mensaje: string;
  tipo: 'sancion_activa' | 'limite_diario_alcanzado' | 'bloqueo_permanente' | 'busqueda_exitosa' | 'otros';
  tiempoRestante?: number;
  nivel?: number;
}

interface SancionNotificationContextType {
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, 'id'>) => void;
  removeNotification: (id: string) => void;
}

const SancionNotificationContext = createContext<SancionNotificationContextType | undefined>(undefined);

export const SancionNotificationProvider = ({ children }: { children: ReactNode }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const addNotification = (notificationData: Omit<Notification, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newNotification = { ...notificationData, id };
    
    setNotifications(prev => [...prev, newNotification]);
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(notification => notification.id !== id));
  };

  return (
    <SancionNotificationContext.Provider value={{ notifications, addNotification, removeNotification }}>
      {children}
      <div>
        {notifications.map(notification => (
          <SancionNotification
            key={notification.id}
            mensaje={notification.mensaje}
            tipo={notification.tipo}
            tiempoRestante={notification.tiempoRestante}
            nivel={notification.nivel}
            onClose={() => removeNotification(notification.id)}
          />
        ))}
      </div>
    </SancionNotificationContext.Provider>
  );
};

export const useSancionNotifications = () => {
  const context = useContext(SancionNotificationContext);
  if (context === undefined) {
    throw new Error('useSancionNotifications must be used within a SancionNotificationProvider');
  }
  return context;
};