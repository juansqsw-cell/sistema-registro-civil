'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

interface DniPendiente {
  id: number;
  dni: string;
  nombre: string;
  email: string;
  telefono: string;
  fecha_solicitud: string;
  tiempo_restante: string;
  estado: string;
  motivo_rechazo?: string;
  requiere_foto_dni?: boolean;
}

export default function DnisPendientes() {
  const [pendientes, setPendientes] = useState<DniPendiente[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedItem, setSelectedItem] = useState<DniPendiente | null>(null);
  const [viewDetailsItem, setViewDetailsItem] = useState<DniPendiente | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  useEffect(() => {
    cargarPendientes();
  }, []);

  const cargarPendientes = async () => {
    try {
      const response = await api.get('/admin/dnis-pendientes');
      if (response.success) {
        setPendientes(response.pendientes || response.data);
      }
    } catch (error) {
      console.error('Error al cargar pendientes:', error);
      setError('Error al cargar la lista de DNIs pendientes');
    } finally {
      setLoading(false);
    }
  };

  const handleAprobar = async (id: number) => {
    if (!confirm('¿Está seguro de aprobar este usuario? Se le enviará un correo para establecer su contraseña.')) return;

    try {
      const response = await api.post(`/admin/dnis-pendientes/${id}/aprobar`);
      if (response.success) {
        alert('Usuario aprobado exitosamente. Se ha enviado el correo de bienvenida.');
        cargarPendientes();
        if (showDetailsModal) setShowDetailsModal(false);
      }
    } catch (error) {
      console.error('Error al aprobar:', error);
      alert('Error al aprobar el usuario');
    }
  };

  const countWords = (str: string) => {
    return str.trim().split(/\s+/).filter(word => word.length > 0).length;
  };

  const handleRechazar = async () => {
    if (!rejectReason.trim()) {
      alert('Por favor ingrese un motivo de rechazo');
      return;
    }

    const wordCount = countWords(rejectReason);
    if (wordCount < 50) {
      alert(`El motivo debe tener al menos 50 palabras. Actualmente tiene: ${wordCount}`);
      return;
    }

    if (!selectedItem) return;

    try {
      const response = await api.post(`/admin/dnis-pendientes/${selectedItem.id}/rechazar`, {
        motivo: rejectReason
      });
      if (response.success) {
        alert('Solicitud rechazada exitosamente. Se ha notificado al usuario.');
        setShowRejectModal(false);
        setRejectReason('');
        setSelectedItem(null);
        cargarPendientes();
      }
    } catch (error) {
      console.error('Error al rechazar:', error);
      alert('Error al rechazar la solicitud');
    }
  };

  const openRejectModal = (item: DniPendiente) => {
    setSelectedItem(item);
    setRejectReason('');
    setShowRejectModal(true);
  };

  const openDetailsModal = async (item: DniPendiente) => {
    try {
        // Obtener detalles completos si es necesario
        const response = await api.get(`/admin/dnis-pendientes/${item.id}`);
        if (response.success && response.detalles) {
            setViewDetailsItem({...item, ...response.detalles});
        } else {
            setViewDetailsItem(item);
        }
        setShowDetailsModal(true);
    } catch (error) {
        console.error("Error al cargar detalles", error);
        alert("No se pudieron cargar los detalles completos");
    }
  };

  const getEstadoBadge = (estado: string) => {
    const colors = {
      pendiente: 'bg-yellow-100 text-yellow-800',
      pendiente_aprobacion: 'bg-orange-100 text-orange-800',
      en_revision: 'bg-blue-100 text-blue-800',
      aprobado: 'bg-green-100 text-green-800',
      rechazado: 'bg-red-100 text-red-800',
      expirado: 'bg-gray-100 text-gray-800'
    };

    const labels = {
        pendiente: 'PENDIENTE',
        pendiente_aprobacion: 'POR APROBAR',
        en_revision: 'EN REVISIÓN',
        aprobado: 'APROBADO',
        rechazado: 'RECHAZADO',
        expirado: 'EXPIRADO'
    };

    const key = estado as keyof typeof colors;
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors[key] || colors.pendiente}`}>
        {labels[key as keyof typeof labels] || estado.toUpperCase()}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando usuarios pendientes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Usuarios Pendientes</h1>
                <p className="mt-1 text-sm text-gray-600">
                  Gestione las solicitudes de registro que requieren aprobación manual.
                </p>
              </div>
              <button
                onClick={cargarPendientes}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 flex items-center"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Actualizar
              </button>
            </div>
          </div>

          {error && (
            <div className="px-4 py-3 bg-red-50 border-l-4 border-red-400">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Nombre Completo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    DNI
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Fecha Solicitud
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Estado
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {pendientes.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                      No hay usuarios pendientes de aprobación
                    </td>
                  </tr>
                ) : (
                  pendientes.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {item.nombre || 'Usuario'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.dni}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.fecha_solicitud}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getEstadoBadge(item.estado)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                        <button
                            onClick={() => openDetailsModal(item)}
                            className="text-blue-600 hover:text-blue-900 font-medium"
                        >
                            Ver Detalles
                        </button>
                        {(item.estado === 'pendiente' || item.estado === 'en_revision' || item.estado === 'pendiente_aprobacion') && (
                          <>
                            <span className="text-gray-300">|</span>
                            <button
                              onClick={() => handleAprobar(item.id)}
                              className="text-green-600 hover:text-green-900 font-medium"
                            >
                              Validar
                            </button>
                            <span className="text-gray-300">|</span>
                            <button
                              onClick={() => openRejectModal(item)}
                              className="text-red-600 hover:text-red-900 font-medium"
                            >
                              Rechazar
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal de Detalles */}
      {showDetailsModal && viewDetailsItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center px-4 z-50">
            <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xl font-bold text-gray-900">Detalles de la Solicitud</h3>
                    <button onClick={() => setShowDetailsModal(false)} className="text-gray-400 hover:text-gray-500">
                        <span className="text-2xl">×</span>
                    </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div className="p-3 bg-gray-50 rounded-md">
                        <span className="text-xs text-gray-500 uppercase block mb-1">Nombre Completo</span>
                        <span className="font-medium text-gray-900">{viewDetailsItem.nombre}</span>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-md">
                        <span className="text-xs text-gray-500 uppercase block mb-1">DNI</span>
                        <span className="font-medium text-gray-900">{viewDetailsItem.dni}</span>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-md">
                        <span className="text-xs text-gray-500 uppercase block mb-1">Email</span>
                        <span className="font-medium text-gray-900">{viewDetailsItem.email}</span>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-md">
                        <span className="text-xs text-gray-500 uppercase block mb-1">Teléfono</span>
                        <span className="font-medium text-gray-900">{viewDetailsItem.telefono}</span>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-md">
                        <span className="text-xs text-gray-500 uppercase block mb-1">Fecha Solicitud</span>
                        <span className="font-medium text-gray-900">{viewDetailsItem.fecha_solicitud}</span>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-md">
                        <span className="text-xs text-gray-500 uppercase block mb-1">Estado</span>
                        <span className="font-medium text-gray-900">{getEstadoBadge(viewDetailsItem.estado)}</span>
                    </div>
                </div>

                <div className="border-t pt-4 flex justify-end space-x-3">
                    <button
                        onClick={() => setShowDetailsModal(false)}
                        className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                    >
                        Cerrar
                    </button>
                    {(viewDetailsItem.estado === 'pendiente' || viewDetailsItem.estado === 'pendiente_aprobacion') && (
                        <>
                            <button
                                onClick={() => {
                                    openRejectModal(viewDetailsItem);
                                }}
                                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                            >
                                Rechazar
                            </button>
                            <button
                                onClick={() => handleAprobar(viewDetailsItem.id)}
                                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                            >
                                Validar Solicitud
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
      )}

      {/* Modal de Rechazo */}
      {showRejectModal && selectedItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center px-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Rechazar Solicitud
            </h3>
            
            <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded text-sm text-yellow-800">
              <p>Esta acción eliminará la solicitud y notificará al usuario por correo. Debe proveer un motivo detallado.</p>
            </div>

            <div className="mb-6">
              <label htmlFor="motivo" className="block text-sm font-medium text-gray-700 mb-2">
                Observaciones (Obligatorio)
              </label>
              <textarea
                id="motivo"
                rows={6}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Explique detalladamente por qué se rechaza la solicitud (Mínimo 50 palabras)..."
              />
              <div className="mt-1 flex justify-between text-xs">
                <span className={countWords(rejectReason) < 50 ? "text-red-500 font-bold" : "text-green-600"}>
                  {countWords(rejectReason)} / 50 palabras mínimas
                </span>
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectReason('');
                  setSelectedItem(null);
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                Cancelar
              </button>
              <button
                onClick={handleRechazar}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={countWords(rejectReason) < 50}
              >
                Rechazar y Enviar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
