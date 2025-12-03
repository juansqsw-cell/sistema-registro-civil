'use client';

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';

interface ErrorDisplayProps {
  error: {
    message: string;
  };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorDisplayProps) {
  const searchParams = useSearchParams();
  const errorType = searchParams.get('error');
  
  useEffect(() => {
    console.error('Error frontend:', error);
  }, [error]);

  const getErrorMessage = () => {
    if (errorType === 'network') {
      return 'Error de conexión con el servidor. Por favor, verifique su conexión a internet.';
    }
    if (errorType === 'auth') {
      return 'Sesión expirada. Por favor, inicie sesión nuevamente.';
    }
    if (errorType === 'forbidden') {
      return 'Acceso denegado. No tiene permisos para acceder a esta sección.';
    }
    
    return error.message || 'Ha ocurrido un error inesperado. Por favor, inténtelo de nuevo.';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-8 text-center">
        <div className="w-16 h-16 bg-red-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-red-400/30">
          <span className="text-red-400 text-3xl">⚠️</span>
        </div>
        
        <h2 className="text-2xl font-bold text-white mb-4">
          Ha ocurrido un error
        </h2>
        
        <p className="text-slate-200 mb-8 text-sm leading-relaxed">
          {getErrorMessage()}
        </p>
        
        <button
          onClick={() => reset()}
          className="bg-gradient-to-r from-slate-600 to-slate-700 hover:from-slate-700 hover:to-slate-800 text-white font-bold py-3 px-6 rounded-xl transition-all duration-300 transform hover:scale-105"
        >
          Intentar de nuevo
        </button>
      </div>
    </div>
  );
}