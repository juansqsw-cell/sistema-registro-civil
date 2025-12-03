'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

interface ModoSelectorProps {
  onModoChange?: (nuevoModo: string) => void;
}

export default function ModoSelector({ onModoChange }: ModoSelectorProps) {
  const [modoActual, setModoActual] = useState<string | null>(null);
  const [tipoUsuario, setTipoUsuario] = useState<string | null>(null);
  const [puedeSerAdmin, setPuedeSerAdmin] = useState<boolean>(false);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    cargarEstadoActual();
  }, []);

  const cargarEstadoActual = async () => {
    try {
      setCargando(true);
      setError(null);
      
      const response = await api.obtenerDatosUsuarioCompleto();
      
      if (response.success && response.user) {
        setModoActual(response.user.modo_activo);
        setTipoUsuario(response.user.tipo);
        setPuedeSerAdmin(response.user.puede_ser_admin);
      } else {
        setError('No se pudo obtener el estado actual');
      }
    } catch (err: any) {
      setError(err.message || 'Error al cargar estado del usuario');
    } finally {
      setCargando(false);
    }
  };

  const cambiarModo = async (nuevoModo: string) => {
    if (nuevoModo === modoActual) return;

    try {
      setCargando(true);
      setError(null);

      const response = await api.cambiarModo(nuevoModo);

      if (response.success) {
        const nuevoModo = response.nuevo_modo || 'ciudadano';
        setModoActual(nuevoModo);
        if (onModoChange) {
          onModoChange(nuevoModo);
        }
        // Redirigir al dashboard correspondiente según el modo
        if (nuevoModo === 'admin') {
          window.location.href = '/admin/dashboard';
        } else {
          window.location.href = '/user/dashboard';
        }
      } else {
        setError(response.mensaje || 'Error al cambiar de modo');
      }
    } catch (err: any) {
      setError(err.message || 'Error al cambiar de modo');
    } finally {
      setCargando(false);
    }
  };

  if (cargando) {
    return (
      <div className="flex items-center justify-center p-2">
        <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <span className="ml-2 text-sm text-gray-600">Cargando...</span>
      </div>
    );
  }

  if (!puedeSerAdmin) {
    // Si no puede ser admin, solo mostrar que está en modo ciudadano
    return (
      <div className="bg-green-100 border border-green-300 rounded-lg p-3 text-center">
        <span className="text-green-800 font-medium">Modo: Ciudadano</span>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-gray-300">Modo actual:</span>
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
          modoActual === 'admin'
            ? 'bg-red-600 text-white'
            : 'bg-emerald-600 text-white'
        }`}>
          {modoActual === 'admin' ? 'Administrativo' : 'Ciudadano'}
        </span>
      </div>

      {error && (
        <div className="mb-3 p-2 bg-red-900/50 border border-red-700 rounded text-red-200 text-sm">
          {error}
        </div>
      )}

      <div className="flex space-x-2">
        <button
          onClick={() => cambiarModo('ciudadano')}
          disabled={modoActual === 'ciudadano' || cargando}
          className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
            modoActual === 'ciudadano'
              ? 'bg-emerald-600 text-white cursor-not-allowed'
              : 'bg-gray-700 text-gray-200 hover:bg-gray-600'
          }`}
        >
          Ciudadano
        </button>

        <button
          onClick={() => cambiarModo('admin')}
          disabled={modoActual === 'admin' || cargando || !puedeSerAdmin}
          className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
            modoActual === 'admin'
              ? 'bg-red-600 text-white cursor-not-allowed'
              : !puedeSerAdmin
              ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
              : 'bg-gray-700 text-gray-200 hover:bg-gray-600'
          }`}
        >
          Administrativo
        </button>
      </div>

      <div className="mt-3 text-xs text-gray-400 text-center">
        {tipoUsuario === 'admin_principal' && 'Administrador Principal'}
        {tipoUsuario === 'admin_secundario' && 'Administrador Secundario'}
        {tipoUsuario === 'usuario' && 'Usuario Normal'}
      </div>
    </div>
  );
}