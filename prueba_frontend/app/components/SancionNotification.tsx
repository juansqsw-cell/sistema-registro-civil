'use client';

import { useState, useEffect } from 'react';

interface SancionNotificationProps {
  mensaje: string;
  tipo: 'sancion_activa' | 'limite_diario_alcanzado' | 'bloqueo_permanente' | 'busqueda_exitosa' | 'otros';
  tiempoRestante?: number; // En minutos
  nivel?: number;
  onClose?: () => void;
}

const SancionNotification = ({ 
  mensaje, 
  tipo, 
  tiempoRestante, 
  nivel,
  onClose 
}: SancionNotificationProps) => {
  const [isVisible, setIsVisible] = useState(true);
  const [tiempoRestanteLocal, setTiempoRestanteLocal] = useState(tiempoRestante || 0);

  // Colores y estilos según el tipo de notificación
  const getNotificationStyle = () => {
    switch (tipo) {
      case 'bloqueo_permanente':
        return 'bg-red-900/90 border-red-500 text-red-100';
      case 'sancion_activa':
        return 'bg-yellow-900/90 border-yellow-500 text-yellow-100';
      case 'limite_diario_alcanzado':
        return 'bg-orange-900/90 border-orange-500 text-orange-100';
      case 'busqueda_exitosa':
        return 'bg-green-900/90 border-green-500 text-green-100';
      default:
        return 'bg-slate-800/90 border-slate-600 text-slate-100';
    }
  };

  const getIcon = () => {
    switch (tipo) {
      case 'bloqueo_permanente':
        return '🔒';
      case 'sancion_activa':
        return '⚠️';
      case 'limite_diario_alcanzado':
        return '⏰';
      case 'busqueda_exitosa':
        return '✅';
      default:
        return 'ℹ️';
    }
  };

  // Efecto para el temporizador de sanción
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    
    if (tiempoRestanteLocal > 0) {
      interval = setInterval(() => {
        setTiempoRestanteLocal(prev => {
          if (prev <= 1) {
            if (interval) clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 60000); // Actualizar cada minuto
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [tiempoRestanteLocal]);

  const handleClose = () => {
    setIsVisible(false);
    if (onClose) onClose();
  };

  if (!isVisible) return null;

  return (
    <div className={`fixed top-4 right-4 z-50 max-w-md w-full p-4 rounded-xl border backdrop-blur-sm ${getNotificationStyle()}`}>
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3">
          <div className="text-2xl">{getIcon()}</div>
          <div className="flex-1">
            <p className="font-medium">{mensaje}</p>
            {tiempoRestanteLocal > 0 && nivel && (
              <p className="text-sm mt-1 opacity-90">
                Nivel de sanción: {nivel} | Tiempo restante: {tiempoRestanteLocal} min
              </p>
            )}
            {tipo === 'bloqueo_permanente' && (
              <p className="text-sm mt-1 opacity-90">
                Contacte al administrador: +51-xxxxxxxxx
              </p>
            )}
          </div>
        </div>
        <button 
          onClick={handleClose}
          className="text-xl ml-2 hover:opacity-70 transition-opacity"
        >
          ×
        </button>
      </div>
    </div>
  );
};

export default SancionNotification;