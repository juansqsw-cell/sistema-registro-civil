'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

interface PDFViewerProps {
  url: string;
}

const PDFViewer: React.FC<PDFViewerProps> = ({ url }) => {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPDF = async () => {
      try {
        setLoading(true);
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error('Error al descargar el PDF');
        }
        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);
        setBlobUrl(objectUrl);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching PDF:', err);
        setError('Error al cargar el PDF');
        setLoading(false);
      }
    };

    fetchPDF();

    // Cleanup
    return () => {
      if (blobUrl) {
        URL.revokeObjectURL(blobUrl);
      }
    };
  }, [url]);

  if (error) {
    return (
      <div className="flex items-center justify-center h-full text-red-400">
        <div className="text-center">
          <p>{error}</p>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-400 hover:underline mt-2 inline-block"
          >
            Abrir en nueva pestaña
          </a>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full text-white">
        Cargando PDF...
      </div>
    );
  }

  return (
    <iframe
      src={blobUrl || undefined}
      className="w-full h-full rounded"
      title="Documento PDF"
    />
  );
};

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
  documentos?: {
    pdf?: string;
    frontal?: string;
    reverso?: string;
  };
}

interface UsuarioCompletado {
  id: number;
  dni: string;
  email: string;
  tipo: string;
  verificado: boolean;
  ultimo_login: string;
  creado: string;
}

export default function DnisPendientesList() {
  const [pendientes, setPendientes] = useState<DniPendiente[]>([]);
  const [completados, setCompletados] = useState<UsuarioCompletado[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingCompletados, setLoadingCompletados] = useState(true);
  const [error, setError] = useState('');
  const [selectedItem, setSelectedItem] = useState<DniPendiente | null>(null);
  const [viewDetailsItem, setViewDetailsItem] = useState<DniPendiente | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  useEffect(() => {
    cargarPendientes();
    cargarCompletados();
  }, []);

  const cargarPendientes = async () => {
    try {
      const response = await api.get('/admin/dnis-pendientes');
      if (response.success) {
        setPendientes(response.pendientes || response.data);
      }
    } catch (error) {
      console.error('Error al cargar pendientes:', error);
      setError('Error al cargar la lista de usuarios pendientes');
    } finally {
      setLoading(false);
    }
  };

  const cargarCompletados = async () => {
    try {
      const response = await api.get('/admin/usuarios-completados');
      if (response.success) {
        setCompletados(response.users || []);
      }
    } catch (error) {
      console.error('Error al cargar completados:', error);
    } finally {
      setLoadingCompletados(false);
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
    console.log('Opening details for ID:', item.id);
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
      pendiente: 'bg-yellow-900 text-yellow-200 border border-yellow-700',
      pendiente_aprobacion: 'bg-orange-900 text-orange-200 border border-orange-700',
      en_revision: 'bg-blue-900 text-blue-200 border border-blue-700',
      aprobado: 'bg-green-900 text-green-200 border border-green-700',
      rechazado: 'bg-red-900 text-red-200 border border-red-700',
      expirado: 'bg-gray-700 text-gray-300 border border-gray-600'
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
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500 mx-auto mb-4"></div>
          <p className="text-slate-400">Cargando usuarios pendientes...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-white">Usuarios Pendientes de Aprobación</h3>
        <button
          onClick={() => {
            cargarPendientes();
            cargarCompletados();
          }}
          className="px-4 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 flex items-center text-sm"
        >
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Actualizar Listas
        </button>
      </div>

      {error && (
        <div className="px-4 py-3 bg-red-900/50 border border-red-700 rounded-lg mb-6">
          <p className="text-sm text-red-200">{error}</p>
        </div>
      )}

      <div className="bg-slate-700 rounded-lg overflow-hidden border border-slate-600">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-600">
            <thead className="bg-slate-800">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                  Nombre Completo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                  DNI
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                  Fecha Solicitud
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-slate-700 divide-y divide-slate-600">
              {pendientes.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    No hay usuarios pendientes de aprobación
                  </td>
                </tr>
              ) : (
                pendientes.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-600/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                      {item.nombre || 'Usuario'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                      {item.dni}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                      {item.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                      {item.fecha_solicitud}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getEstadoBadge(item.estado)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      <button
                          onClick={() => openDetailsModal(item)}
                          className="text-blue-400 hover:text-blue-300 transition-colors"
                      >
                          Ver Detalles
                      </button>
                      {(item.estado === 'pendiente' || item.estado === 'en_revision' || item.estado === 'pendiente_aprobacion') && (
                        <>
                          <span className="text-slate-500">|</span>
                          <button
                            onClick={() => handleAprobar(item.id)}
                            className="text-emerald-400 hover:text-emerald-300 transition-colors"
                          >
                            Validar
                          </button>
                          <span className="text-slate-500">|</span>
                          <button
                            onClick={() => openRejectModal(item)}
                            className="text-red-400 hover:text-red-300 transition-colors"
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

      {/* Sección de Usuarios Completados */}
      <div className="mt-8">
        <h3 className="text-lg font-bold text-white mb-4">Usuarios con Registro Completado</h3>

        {loadingCompletados ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500 mx-auto mb-4"></div>
              <p className="text-slate-400">Cargando usuarios completados...</p>
            </div>
          </div>
        ) : (
          <div className="bg-slate-700 rounded-lg overflow-hidden border border-slate-600">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-600">
                <thead className="bg-slate-800">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                      DNI
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                      Email
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                      Verificado
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                      Último Login
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                      Fecha Registro
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-slate-700 divide-y divide-slate-600">
                  {completados.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                        No hay usuarios con registro completado
                      </td>
                    </tr>
                  ) : (
                    completados.map((user) => (
                      <tr key={user.id} className="hover:bg-slate-600/50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                          {user.dni}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                          {user.email}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            user.verificado
                              ? 'bg-green-900 text-green-200 border border-green-700'
                              : 'bg-yellow-900 text-yellow-200 border border-yellow-700'
                          }`}>
                            {user.verificado ? 'VERIFICADO' : 'PENDIENTE'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                          {user.ultimo_login || 'Nunca'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                          {user.creado}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Modal de Detalles - Usando colores claros ya que es un modal sobrepuesto */}
      {showDetailsModal && viewDetailsItem && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center px-4 z-50">
            <div className="bg-slate-800 rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-600 shadow-2xl">
                <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xl font-bold text-white">Detalles de la Solicitud</h3>
                    <button onClick={() => setShowDetailsModal(false)} className="text-slate-400 hover:text-white transition-colors">
                        <span className="text-2xl">×</span>
                    </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div className="p-3 bg-slate-700 rounded-md border border-slate-600">
                        <span className="text-xs text-slate-400 uppercase block mb-1">Nombre Completo</span>
                        <span className="font-medium text-white">{viewDetailsItem.nombre}</span>
                    </div>
                    <div className="p-3 bg-slate-700 rounded-md border border-slate-600">
                        <span className="text-xs text-slate-400 uppercase block mb-1">DNI</span>
                        <span className="font-medium text-white">{viewDetailsItem.dni}</span>
                    </div>
                    <div className="p-3 bg-slate-700 rounded-md border border-slate-600">
                        <span className="text-xs text-slate-400 uppercase block mb-1">Email</span>
                        <span className="font-medium text-white">{viewDetailsItem.email}</span>
                    </div>
                    <div className="p-3 bg-slate-700 rounded-md border border-slate-600">
                        <span className="text-xs text-slate-400 uppercase block mb-1">Teléfono</span>
                        <span className="font-medium text-white">{viewDetailsItem.telefono}</span>
                    </div>
                    <div className="p-3 bg-slate-700 rounded-md border border-slate-600">
                        <span className="text-xs text-slate-400 uppercase block mb-1">Fecha Solicitud</span>
                        <span className="font-medium text-white">{viewDetailsItem.fecha_solicitud}</span>
                    </div>
                    <div className="p-3 bg-slate-700 rounded-md border border-slate-600">
                        <span className="text-xs text-slate-400 uppercase block mb-1">Estado</span>
                        <span className="font-medium text-white">{getEstadoBadge(viewDetailsItem.estado)}</span>
                    </div>
                </div>

                {/* Sección de Documentos */}
                <div className="mb-6">
                    <h4 className="text-sm font-bold text-slate-300 uppercase mb-3 border-b border-slate-600 pb-2">Documentos Adjuntos</h4>
                    
                    {viewDetailsItem.documentos ? (
                        <div className="space-y-4">
                            {viewDetailsItem.documentos.pdf ? (
                                <div>
                                    <p className="text-sm text-slate-400 mb-2">Documento PDF:</p>
                                    <div className="bg-slate-900 rounded border border-slate-600 p-1 h-96">
                                        <PDFViewer url={viewDetailsItem.documentos.pdf} />
                                    </div>
                                    <div className="mt-2 text-right">
                                        <a 
                                            href={viewDetailsItem.documentos.pdf} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="text-sm text-emerald-400 hover:underline"
                                        >
                                            Abrir PDF en nueva pestaña ↗
                                        </a>
                                    </div>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {viewDetailsItem.documentos.frontal && (
                                        <div>
                                            <p className="text-sm text-slate-400 mb-2">Frontal:</p>
                                            <div className="bg-slate-900 rounded border border-slate-600 p-1">
                                                <img 
                                                    src={viewDetailsItem.documentos.frontal} 
                                                    alt="DNI Frontal" 
                                                    className="w-full h-auto rounded" 
                                                />
                                            </div>
                                            <div className="mt-1 text-right">
                                                <a 
                                                    href={viewDetailsItem.documentos.frontal} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer"
                                                    className="text-xs text-emerald-400 hover:underline"
                                                >
                                                    Ver tamaño completo ↗
                                                </a>
                                            </div>
                                        </div>
                                    )}
                                    {viewDetailsItem.documentos.reverso && (
                                        <div>
                                            <p className="text-sm text-slate-400 mb-2">Reverso:</p>
                                            <div className="bg-slate-900 rounded border border-slate-600 p-1">
                                                <img 
                                                    src={viewDetailsItem.documentos.reverso} 
                                                    alt="DNI Reverso" 
                                                    className="w-full h-auto rounded" 
                                                />
                                            </div>
                                             <div className="mt-1 text-right">
                                                <a 
                                                    href={viewDetailsItem.documentos.reverso} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer"
                                                    className="text-xs text-emerald-400 hover:underline"
                                                >
                                                    Ver tamaño completo ↗
                                                </a>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                            
                            {!viewDetailsItem.documentos.pdf && !viewDetailsItem.documentos.frontal && !viewDetailsItem.documentos.reverso && (
                                <p className="text-slate-400 italic">No se encontraron documentos adjuntos.</p>
                            )}
                        </div>
                    ) : (
                        <p className="text-slate-400 italic">Cargando documentos...</p>
                    )}
                </div>

                <div className="border-t border-slate-700 pt-4 flex justify-end space-x-3">
                    <button
                        onClick={() => setShowDetailsModal(false)}
                        className="px-4 py-2 border border-slate-600 rounded-md text-slate-300 hover:bg-slate-700 transition-colors"
                    >
                        Cerrar
                    </button>
                    {(viewDetailsItem.estado === 'pendiente' || viewDetailsItem.estado === 'pendiente_aprobacion') && (
                        <>
                            <button
                                onClick={() => {
                                    openRejectModal(viewDetailsItem);
                                }}
                                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                            >
                                Rechazar
                            </button>
                            <button
                                onClick={() => handleAprobar(viewDetailsItem.id)}
                                className="px-4 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700 transition-colors"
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
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center px-4 z-50">
          <div className="bg-slate-800 rounded-lg p-6 max-w-md w-full border border-slate-600 shadow-2xl">
            <h3 className="text-lg font-semibold text-white mb-4">
              Rechazar Solicitud
            </h3>
            
            <div className="mb-4 p-3 bg-yellow-900/30 border border-yellow-700/50 rounded text-sm text-yellow-200">
              <p>Esta acción eliminará la solicitud y notificará al usuario por correo. Debe proveer un motivo detallado.</p>
            </div>

            <div className="mb-6">
              <label htmlFor="motivo" className="block text-sm font-medium text-slate-300 mb-2">
                Observaciones (Obligatorio)
              </label>
              <textarea
                id="motivo"
                rows={6}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 text-white placeholder-slate-400"
                placeholder="Explique detalladamente por qué se rechaza la solicitud (Mínimo 50 palabras)..."
              />
              <div className="mt-1 flex justify-between text-xs">
                <span className={countWords(rejectReason) < 50 ? "text-red-400 font-bold" : "text-emerald-400"}>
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
                className="flex-1 px-4 py-2 border border-slate-600 rounded-md text-slate-300 hover:bg-slate-700 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleRechazar}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
