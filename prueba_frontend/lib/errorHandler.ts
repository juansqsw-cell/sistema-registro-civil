// lib/errorHandler.ts
import { useSancionNotifications } from '@/app/components/SancionNotificationProvider';

export interface ErrorType {
  type: 'validation' | 'network' | 'auth' | 'server' | 'unknown';
  message: string;
  details?: any;
}

export class AppError extends Error {
  type: ErrorType['type'];
  details?: any;

  constructor(type: ErrorType['type'], message: string, details?: any) {
    super(message);
    this.name = 'AppError';
    this.type = type;
    this.details = details;
  }
}

export const handleApiError = (error: any): AppError => {
  if (error instanceof AppError) {
    return error;
  }

  // Error de red
  if (error instanceof TypeError || error.message?.includes('fetch')) {
    return new AppError('network', 'Error de conexión. Verifique su internet.', error);
  }

  // Error de autenticación
  if (error.status === 401 || error.message?.includes('No autenticado')) {
    return new AppError('auth', 'Sesión expirada. Por favor inicie sesión nuevamente.', error);
  }

  // Error de validación
  if (error.status === 422 || error.message?.includes('validación')) {
    return new AppError('validation', error.details?.message || 'Datos inválidos', error.details);
  }

  // Error del servidor
  if (error.status >= 500) {
    return new AppError('server', 'Error del servidor. Intente nuevamente más tarde.', error);
  }

  // Error desconocido
  return new AppError('unknown', error.message || 'Ocurrió un error inesperado', error);
};

export const showErrorNotification = (error: AppError) => {
  const { addNotification } = useSancionNotifications();
  
  const notificationType = {
    validation: 'otros',
    network: 'otros',
    auth: 'sancion_activa',
    server: 'bloqueo_permanente',
    unknown: 'otros'
  }[error.type];

  addNotification({
    mensaje: error.message,
    tipo: notificationType as any,
    nivel: error.type === 'server' ? 3 : error.type === 'auth' ? 2 : 1
  });
};

// Hook personalizado para manejo de errores
export const useErrorHandler = () => {
  const { addNotification } = useSancionNotifications();

  const handleError = (error: any) => {
    const appError = handleApiError(error);
    
    const notificationType = {
      validation: 'otros',
      network: 'otros',
      auth: 'sancion_activa',
      server: 'bloqueo_permanente',
      unknown: 'otros'
    }[appError.type];

    addNotification({
      mensaje: appError.message,
      tipo: notificationType as any,
      nivel: appError.type === 'server' ? 3 : appError.type === 'auth' ? 2 : 1
    });

    // Para debugging en desarrollo
    if (process.env.NODE_ENV === 'development') {
      console.error('Error handled:', appError);
    }

    return appError;
  };

  return { handleError };
};