// app/admin/ip-blocks/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { api } from '../../../lib/api';
import { Bloqueo, HistorialIp } from '../../../lib/types';
import { format } from 'date-fns';

interface IpActiva {
  ip: string;
  ultima_actividad: string;
  total_busquedas: number;
}

export default function AdminIpBlocksPage() {
  const [activeTab, setActiveTab] = useState<'activas' | 'bloqueadas'>('activas');
  const [bloqueos, setBloqueos] = useState<Bloqueo[]>([]);
  const [ipsActivas, setIpsActivas] = useState<IpActiva[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedIp, setSelectedIp] = useState<string | null>(null);
  const [ipHistory, setIpHistory] = useState<HistorialIp[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [newIpToBlock, setNewIpToBlock] = useState('');
  const [blockReason, setBlockReason] = useState('');
  const [confirmationText, setConfirmationText] = useState('');

  const fetchBloqueos = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.getIpsBloqueadas();
      if (response.success) {
        setBloqueos(response.data);
      } else {
        setError(response.message || 'Error al cargar bloqueos.');
      }
    } catch (err: any) {
      setError(err.message || 'Error de conexión al cargar bloqueos.');
    }
    setLoading(false);
  };

  const fetchIpsActivas = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.getIpsActivas();
      if (response.success) {
        setIpsActivas(response.data);
      } else {
        setError(response.message || 'Error al cargar IPs activas.');
      }
    } catch (err: any) {
      setError(err.message || 'Error de conexión al cargar IPs activas.');
    }
    setLoading(false);
  };

  const fetchIpHistory = async (ip: string) => {
    setSelectedIp(ip);
    setHistoryLoading(true);
    try {
      const response = await api.getHistorialPorIp(ip);
      if (response.success) {
        setIpHistory(response.data);
      } else {
        setError(response.message || 'Error al cargar historial.');
      }
    } catch (err: any) {
      setError(err.message || 'Error de conexión al cargar historial.');
    }
    setHistoryLoading(false);
  };

  const handleBloquearIp = async () => {
    const wordCount = blockReason.trim().split(/\s+/).length;
    if (wordCount < 10 || wordCount > 50) {
      alert('El motivo debe tener entre 10 y 50 palabras.');
      return;
    }
    if (confirmationText.toUpperCase() !== 'SÍ') {
      alert('Debe escribir "SÍ" para confirmar el bloqueo.');
      return;
    }
    try {
      await api.bloquearIp(newIpToBlock, blockReason);
      alert('IP bloqueada exitosamente.');
      setShowBlockModal(false);
      setNewIpToBlock('');
      setBlockReason('');
      setConfirmationText('');
      fetchBloqueos();
      if (activeTab === 'activas') fetchIpsActivas();
    } catch (err: any) {
      alert(`Error al bloquear IP: ${err.message}`);
    }
  };

  const openBlockModal = (ip: string) => {
    setNewIpToBlock(ip);
    setShowBlockModal(true);
  };

  const closeBlockModal = () => {
    setShowBlockModal(false);
    setNewIpToBlock('');
    setBlockReason('');
    setConfirmationText('');
  };

  const handleDesbloquearIp = async (ip: string) => {
    if (!confirm(`¿Está seguro de desbloquear la IP ${ip}?`)) return;
    try {
      await api.desbloquearIp(ip);
      alert('IP desbloqueada exitosamente.');
      fetchBloqueos();
      if (selectedIp === ip) {
        setSelectedIp(null);
        setIpHistory([]);
      }
    } catch (err: any) {
      alert(`Error al desbloquear IP: ${err.message}`);
    }
  };

  useEffect(() => {
    if (activeTab === 'activas') {
      fetchIpsActivas();
    } else {
      fetchBloqueos();
    }
  }, [activeTab]);

  if (loading) return <div className="text-white text-center py-8">Cargando bloqueos...</div>;
  if (error) return <div className="text-red-500 text-center py-8">Error: {error}</div>;

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <h1 className="text-4xl font-bold mb-8 text-emerald-400">Gestión de IPs</h1>

      {/* Tabs */}
      <div className="flex mb-8">
        <button
          onClick={() => setActiveTab('activas')}
          className={`px-6 py-3 rounded-l-lg font-semibold transition-colors ${
            activeTab === 'activas' ? 'bg-emerald-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
        >
          IPs Activas
        </button>
        <button
          onClick={() => setActiveTab('bloqueadas')}
          className={`px-6 py-3 rounded-r-lg font-semibold transition-colors ${
            activeTab === 'bloqueadas' ? 'bg-emerald-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
          }`}
        >
          IPs Bloqueadas
        </button>
      </div>

      {/* Sección IPs Activas */}
      {activeTab === 'activas' && (
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg mb-8">
          <h2 className="text-2xl font-semibold mb-4 text-emerald-300">IPs Activas</h2>
          {ipsActivas.length === 0 ? (
            <p className="text-gray-400">No hay IPs activas actualmente.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full bg-gray-700 rounded-lg">
                <thead>
                  <tr className="text-left text-emerald-200">
                    <th className="p-3">IP</th>
                    <th className="p-3">Última Actividad</th>
                    <th className="p-3">Total Búsquedas</th>
                    <th className="p-3">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {ipsActivas.map((ip, index) => (
                    <tr key={index} className="border-t border-gray-600 hover:bg-gray-600">
                      <td className="p-3">{ip.ip}</td>
                      <td className="p-3">{format(new Date(ip.ultima_actividad), 'dd/MM/yyyy HH:mm')}</td>
                      <td className="p-3">{ip.total_busquedas}</td>
                      <td className="p-3 flex space-x-2">
                        <button
                          onClick={() => fetchIpHistory(ip.ip)}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-md text-sm"
                        >
                          Ver Detalles
                        </button>
                        <button
                          onClick={() => openBlockModal(ip.ip)}
                          className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-md text-sm"
                        >
                          Bloquear
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Sección IPs Bloqueadas */}
      {activeTab === 'bloqueadas' && (
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg mb-8">
        <h2 className="text-2xl font-semibold mb-4 text-emerald-300">IPs Bloqueadas y Sancionadas</h2>
        {bloqueos.length === 0 ? (
          <p className="text-gray-400">No hay IPs bloqueadas o sancionadas actualmente.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full bg-gray-700 rounded-lg">
              <thead>
                <tr className="text-left text-emerald-200">
                  <th className="p-3">IP</th>
                  <th className="p-3">Estado</th>
                  <th className="p-3">Período Prueba</th>
                  <th className="p-3">Intentos Prueba</th>
                  <th className="p-3">Bloqueo 1h Hasta</th>
                  <th className="p-3">Última Actividad</th>
                  <th className="p-3">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {bloqueos.map((b) => (
                  <tr key={b.id} className="border-t border-gray-600 hover:bg-gray-600">
                    <td className="p-3">{b.ip}</td>
                    <td className="p-3">
                      {b.bloqueo_permanente ? (
                        <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">PERMANENTE</span>
                      ) : b.bloqueo_1h_hasta && new Date(b.bloqueo_1h_hasta) > new Date() ? (
                        <span className="bg-yellow-500 text-white text-xs font-bold px-2 py-1 rounded">1 HORA</span>
                      ) : (
                        <span className="bg-green-500 text-white text-xs font-bold px-2 py-1 rounded">NINGUNO</span>
                      )}
                    </td>
                    <td className="p-3">
                      {b.en_periodo_de_prueba ? (
                        <span className="bg-orange-500 text-white text-xs font-bold px-2 py-1 rounded">SÍ</span>
                      ) : (
                        <span className="bg-gray-500 text-white text-xs font-bold px-2 py-1 rounded">NO</span>
                      )}
                    </td>
                    <td className="p-3">{b.intentos_de_prueba}</td>
                    <td className="p-3">{b.bloqueo_1h_hasta ? format(new Date(b.bloqueo_1h_hasta), 'dd/MM/yyyy HH:mm') : 'N/A'}</td>
                    <td className="p-3">{format(new Date(b.ultima_actividad), 'dd/MM/yyyy HH:mm')}</td>
                    <td className="p-3 flex space-x-2">
                      <button
                        onClick={() => fetchIpHistory(b.ip)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-md text-sm"
                      >
                        Ver Historial
                      </button>
                      {!b.bloqueo_permanente && (
                        <button
                          onClick={() => handleDesbloquearIp(b.ip)}
                          className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-md text-sm"
                        >
                          Desbloquear
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      )}

      {/* Historial de IP Seleccionada */}
      {selectedIp && (
        <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
          <h2 className="text-2xl font-semibold mb-4 text-emerald-300">Historial de IP: {selectedIp}</h2>
          {historyLoading ? (
            <div className="text-white text-center">Cargando historial...</div>
          ) : ipHistory.length === 0 ? (
            <p className="text-gray-400">No hay historial para esta IP.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full bg-gray-700 rounded-lg">
                <thead>
                  <tr className="text-left text-emerald-200">
                    <th className="p-3">Fecha</th>
                    <th className="p-3">Acción</th>
                    <th className="p-3">Descripción</th>
                    <th className="p-3">User Agent</th>
                  </tr>
                </thead>
                <tbody>
                  {ipHistory.map((h) => (
                    <tr key={h.id} className="border-t border-gray-600 hover:bg-gray-600">
                      <td className="p-3">{format(new Date(h.created_at), 'dd/MM/yyyy HH:mm:ss')}</td>
                      <td className="p-3">{h.accion}</td>
                      <td className="p-3">{h.descripcion}</td>
                      <td className="p-3 text-xs">{h.user_agent}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Modal para Bloquear IP */}
      {showBlockModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 p-6 rounded-lg shadow-lg max-w-md w-full mx-4">
            <h3 className="text-xl font-semibold mb-4 text-emerald-300">Bloquear IP: {newIpToBlock}</h3>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Motivo del bloqueo (10-50 palabras)</label>
              <textarea
                className="w-full p-3 rounded-md bg-gray-700 border border-gray-600 text-white placeholder-gray-400"
                rows={4}
                value={blockReason}
                onChange={(e) => setBlockReason(e.target.value)}
                placeholder="Describa el motivo del bloqueo..."
              />
              <p className="text-sm text-gray-400 mt-1">Palabras: {blockReason.trim().split(/\s+/).filter(word => word).length}</p>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Confirmación: Escriba "SÍ" para confirmar</label>
              <input
                type="text"
                className="w-full p-3 rounded-md bg-gray-700 border border-gray-600 text-white placeholder-gray-400"
                value={confirmationText}
                onChange={(e) => setConfirmationText(e.target.value)}
                placeholder="SÍ"
              />
            </div>
            <div className="flex space-x-4">
              <button
                onClick={closeBlockModal}
                className="flex-1 bg-gray-600 hover:bg-gray-700 px-4 py-2 rounded-md font-semibold transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleBloquearIp}
                className="flex-1 bg-red-600 hover:bg-red-700 px-4 py-2 rounded-md font-semibold transition-colors"
              >
                Bloquear
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
