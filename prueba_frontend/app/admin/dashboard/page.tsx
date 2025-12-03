'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '../../../lib/api';
import ModoSelector from '../../components/ModoSelector';
import AdminSecundarioForm from './AdminSecundarioForm';
import AdminList from './AdminList';
import AssignAdminSecundarioForm from './AssignAdminSecundarioForm';
import RegistroNacimientoForm from './RegistroNacimientoForm';
import RegistroMatrimonioForm from './RegistroMatrimonioForm';
import RegistroDefuncionForm from './RegistroDefuncionForm';
import RegistroAtencionForm from './RegistroAtencionForm';
import RegistroNacimientoList from './RegistroNacimientoList';
import RegistroMatrimonioList from './RegistroMatrimonioList';
import RegistroDefuncionList from './RegistroDefuncionList';
import RegistroAtencionList from './RegistroAtencionList';
import AuditLogPanel from './AuditLogPanel';
import DnisPendientesList from './DnisPendientesList';
import { Bloqueo, HistorialIp } from '../../../lib/types';

interface DashboardData {
  user: {
    dni: string;
    email: string;
    tipo: string;
    nombre: string;
    is_admin_principal?: boolean;
    is_admin_secundario?: boolean;
  };
  stats: {
    total_usuarios: number;
    total_registros: number;
    busquedas_hoy: number;
    admin_secundarios: number;
    usuarios_pendientes?: number;
  };
  actividad_reciente: Array<{
    accion: string;
    descripcion: string;
    usuario: string;
    fecha: string;
    ip: string;
  }>;
}

interface ActiveIP {
  ip: string;
  ultima_actividad: string;
  total_busquedas: number;
}

const AdminSidebar = ({ activeTab, setActiveTab, userRole, pendingCount }: {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userRole: string | null;
  pendingCount?: number;
}) => {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch (error) {
      console.error('Error during logout:', error);
      localStorage.removeItem('jwt_token');
      localStorage.removeItem('user');
    }
    router.push('/');
  };

  return (
    <div className="bg-slate-800 rounded-lg p-3 h-full flex flex-col">
      <h2 className="text-xl font-bold mb-3 text-center text-white">Panel de Admin</h2>

      <div className="space-y-2 flex-1 overflow-y-auto max-h-[calc(100vh-200px)]">
        <button
          className={`w-full text-left py-2 px-3 rounded-lg transition-colors ${
            activeTab === 'overview'
              ? 'bg-emerald-600 text-white'
              : 'bg-slate-700 hover:bg-slate-600 text-slate-200'
          }`}
          onClick={() => setActiveTab('overview')}
        >
          📊 Resumen
        </button>

        {/* Sección de Usuarios Pendientes */}
        <button
          className={`w-full text-left py-2 px-3 rounded-lg transition-colors flex justify-between items-center ${
            activeTab === 'pendientes'
              ? 'bg-emerald-600 text-white'
              : 'bg-slate-700 hover:bg-slate-600 text-slate-200'
          }`}
          onClick={() => setActiveTab('pendientes')}
        >
          <span>👥 Gestión de Usuarios</span>
          {pendingCount !== undefined && pendingCount > 0 && (
            <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full animate-pulse">
              {pendingCount}
            </span>
          )}
        </button>

        {userRole === 'admin_principal' && (
          <button
            className={`w-full text-left py-2 px-3 rounded-lg transition-colors ${
              activeTab === 'admins'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-700 hover:bg-slate-600 text-slate-200'
            }`}
            onClick={() => setActiveTab('admins')}
          >
            👥 Administradores
          </button>
        )}





        <button
          className={`w-full text-left py-2 px-3 rounded-lg transition-colors ${
            activeTab === 'registros'
              ? 'bg-emerald-600 text-white'
              : 'bg-slate-700 hover:bg-slate-600 text-slate-200'
          }`}
          onClick={() => setActiveTab('registros')}
        >
          📄 Nacimientos
        </button>

        <button
          className={`w-full text-left py-2 px-3 rounded-lg transition-colors ${
            activeTab === 'matrimonios'
              ? 'bg-emerald-600 text-white'
              : 'bg-slate-700 hover:bg-slate-600 text-slate-200'
          }`}
          onClick={() => setActiveTab('matrimonios')}
        >
          💍 Matrimonios
        </button>

        <button
          className={`w-full text-left py-2 px-3 rounded-lg transition-colors ${
            activeTab === 'defunciones'
              ? 'bg-emerald-600 text-white'
              : 'bg-slate-700 hover:bg-slate-600 text-slate-200'
          }`}
          onClick={() => setActiveTab('defunciones')}
        >
          ⚰️ Defunciones
        </button>

        <button
          className={`w-full text-left py-2 px-3 rounded-lg transition-colors ${
            activeTab === 'atenciones'
              ? 'bg-emerald-600 text-white'
              : 'bg-slate-700 hover:bg-slate-600 text-slate-200'
          }`}
          onClick={() => setActiveTab('atenciones')}
        >
          📋 Atenciones
        </button>

        <button
          className={`w-full text-left py-2 px-3 rounded-lg transition-colors ${
            activeTab === 'auditoria'
              ? 'bg-emerald-600 text-white'
              : 'bg-slate-700 hover:bg-slate-600 text-slate-200'
          }`}
          onClick={() => setActiveTab('auditoria')}
        >
          📝 Auditoría
        </button>

         {userRole === 'admin_principal' && (
           <button
             className={`w-full text-left py-2 px-3 rounded-lg transition-colors ${
               activeTab === 'registros-ips'
                 ? 'bg-emerald-600 text-white'
                 : 'bg-slate-700 hover:bg-slate-600 text-slate-200'
             }`}
             onClick={() => setActiveTab('registros-ips')}
           >
             📋 Registros IPs
           </button>
         )}


      </div>

      <div className="pt-3 border-t border-slate-700">
        <ModoSelector />
      </div>

      <div className="mt-3">
        <button
          className="w-full text-left py-2 px-3 rounded-lg bg-red-600 hover:bg-red-700 text-white transition-colors"
          onClick={handleLogout}
        >
          🚪 Cerrar Sesión
        </button>
      </div>
    </div>
  );
};

export default function AdminDashboard() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [userRole, setUserRole] = useState<string | null>(null);
  const [activeIPs, setActiveIPs] = useState<ActiveIP[]>([]);
  const [blockedIPs, setBlockedIPs] = useState<(ActiveIP & { estado: 'bloqueada'; bloqueo: Bloqueo })[]>([]);
  const [selectedIp, setSelectedIp] = useState<string | null>(null);
  const [ipHistory, setIpHistory] = useState<HistorialIp[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [newIpToBlock, setNewIpToBlock] = useState('');
  const [blockReason, setBlockReason] = useState('');
  const [confirmationText, setConfirmationText] = useState('');
  const router = useRouter();

  const fetchIps = async () => {
    try {
      const [activasResponse, bloqueadasResponse] = await Promise.all([
        api.getIpsActivas(),
        api.getIpsBloqueadas()
      ]);

      const activas = activasResponse.success && Array.isArray(activasResponse.data) ? activasResponse.data.map(ip => ({ ...ip, estado: 'activa' as const })) : [];
      const bloqueadasPermanentes = bloqueadasResponse.success && Array.isArray(bloqueadasResponse.data) ? bloqueadasResponse.data.filter(b => !b.block_expires_at).map(bloqueo => ({
        ip: bloqueo.ip_address,
        ultima_actividad: bloqueo.last_activity,
        total_busquedas: 0,
        estado: 'bloqueada' as const,
        bloqueo
      })) : [];

      setActiveIPs(activas);
      setBlockedIPs(bloqueadasPermanentes);
    } catch (err: any) {
      console.error('Error cargando IPs:', err);
      setActiveIPs([]);
      setBlockedIPs([]);
    }
  };

  const fetchIpHistory = async (ip: string) => {
    setSelectedIp(ip);
    setHistoryLoading(true);
    try {
      const response = await api.getHistorialPorIp(ip);
      if (response.success) {
        setIpHistory(response.data);
      }
    } catch (err: any) {
      console.error('Error cargando historial:', err);
    }
    setHistoryLoading(false);
  };

  const handleBloquearIp = async () => {
    const wordCount = blockReason.trim().split(/\s+/).filter(word => word).length;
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
      fetchIps();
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

  const handleDesbloquearIp = async (ip: string, bloqueo?: Bloqueo) => {
    let confirmMessage = `¿Está seguro de desbloquear la IP ${ip}?`;
    if (bloqueo?.bloqueo_permanente) {
      confirmMessage += '\n\n⚠️ ADVERTENCIA: Esta IP fue bloqueada permanentemente. Desbloquearla permitirá acceso completo nuevamente.';
    }
    if (!confirm(confirmMessage)) return;

    try {
      await api.desbloquearIp(ip);
      alert('IP desbloqueada exitosamente.');
      fetchIps();
    } catch (err: any) {
      alert(`Error al desbloquear IP: ${err.message}`);
    }
  };

  useEffect(() => {
    const cargarDatosDashboard = async () => {
      if (!api.isAuthenticated()) {
        router.push('/login');
        return;
      }

      try {
        // 1. Obtener el perfil del usuario para verificar el rol
        const profileResponse = await api.getProfile();
        if (!profileResponse.success || !profileResponse.user) {
          throw new Error('No se pudo obtener el perfil del usuario.');
        }

        // 2. Verificar el modo actual del usuario
        const modoResponse = await api.obtenerModoActual();
        if (modoResponse.success) {
          // Si está en modo ciudadano PERO puede cambiar a modo admin, permitir acceso al dashboard de admin
          // para que pueda usar el selector de modo
          if (modoResponse.modo_actual === 'ciudadano') {
            // Si es admin pero está en modo ciudadano, puede acceder al dashboard admin para cambiar de modo
            const profileResponse = await api.getProfile();
            if (profileResponse.success && profileResponse.user) {
              const user = profileResponse.user;
              if (user.is_admin_principal || user.is_admin_secundario) {
                // Es un admin en modo ciudadano, permitir acceso al dashboard de admin
                setUserRole(user.tipo);

                // Cargar datos del dashboard
                const dashboardResponse = await api.getAdminDashboard();
                if (dashboardResponse.success) {
                  setDashboardData(dashboardResponse);
                } else {
                  throw new Error(dashboardResponse.error || 'Error al cargar los datos del dashboard');
                }
                setLoading(false);
                return;
              }
            }

            // Si no es admin y está en modo ciudadano, redirigir
            router.push('/user/dashboard');
            return;
          }
        }

        const user = profileResponse.user;
        // 3. Verificar si es admin
        if (!user.is_admin_principal && !user.is_admin_secundario) {
          router.push('/user/dashboard'); // Redirigir si no es admin
          return;
        }

        setUserRole(user.tipo);

        // 4. Cargar los datos principales del dashboard
        const dashboardResponse = await api.getAdminDashboard();
        if (dashboardResponse.success) {
          setDashboardData(dashboardResponse);
        } else {
          throw new Error(dashboardResponse.error || 'Error al cargar los datos del dashboard');
        }

      } catch (error: any) {
        console.error('Error cargando el dashboard:', error);
        // Si cualquier llamada falla (perfil o datos), se considera un fallo de sesión
        api.logout(); // Limpiar sesión
        router.push('/login'); // Redirigir al login
      } finally {
        setLoading(false);
      }
    };

    cargarDatosDashboard();

    // Intervalo para actualizar datos (opcional, se puede simplificar)
    const interval = setInterval(async () => {
        if (api.isAuthenticated()) {
            try {
                const response = await api.getAdminDashboard();
                if (response.success) {
                    setDashboardData(prevData => prevData ? { ...prevData, actividad_reciente: response.actividad_reciente } : response);
                }
            } catch (error) {
                console.error('Error en la actualización periódica del dashboard:', error);
            }
        }
    }, 30000); // Actualizar cada 30 segundos

    return () => {
      clearInterval(interval);
    };
  }, [router]);

  useEffect(() => {
    if (activeTab === 'registros-ips') {
      fetchIps();

      // Actualización automática cada 30 segundos
      const interval = setInterval(() => {
        fetchIps();
      }, 30000);

      return () => clearInterval(interval);
    }
  }, [activeTab]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p>CARGANDO SISTEMA ADMINISTRATIVO...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col" style={{ paddingBottom: '0px' }}>
      <style jsx global>{`
        footer {
          display: none !important;
        }
        body {
          padding-bottom: 0px !important;
          margin-bottom: 0px !important;
        }
      `}</style>
      <div className="flex-1 flex flex-col md:flex-row">
        {/* Panel lateral (20%) - Divisor de pantalla */}
        <div className="w-full md:w-1/5 bg-slate-900 p-4">
          <div className="bg-slate-800 rounded-lg h-full flex flex-col">
            <AdminSidebar
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              userRole={userRole}
              pendingCount={dashboardData?.stats.usuarios_pendientes}
            />
          </div>
        </div>

        {/* Panel de contenido principal (80%) */}
        <div className="w-full md:w-4/5 bg-slate-900 p-4">
          <div className="bg-slate-800 rounded-lg h-full p-6">
            {activeTab === 'overview' && dashboardData && (
              <div className="h-full flex flex-col">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                  <div 
                    className="bg-slate-700 rounded-xl p-6 border border-slate-600 cursor-pointer hover:bg-slate-600 transition-colors"
                    onClick={() => setActiveTab('pendientes')}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-slate-400 text-sm">Usuarios Pendientes</p>
                        <p className="text-2xl font-bold text-white mt-2">
                          {dashboardData.stats.usuarios_pendientes || 0}
                        </p>
                      </div>
                      <div className="w-12 h-12 bg-red-500/20 rounded-lg flex items-center justify-center relative">
                        <span className="text-red-400 text-xl">👥</span>
                        {dashboardData.stats.usuarios_pendientes ? (
                           <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center animate-pulse">
                             !
                           </span>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-700 rounded-xl p-6 border border-slate-600">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-slate-400 text-sm">Total Usuarios</p>
                        <p className="text-2xl font-bold text-white mt-2">
                          {dashboardData.stats.total_usuarios}
                        </p>
                      </div>
                      <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
                        <span className="text-blue-400 text-xl">👤</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-700 rounded-xl p-6 border border-slate-600">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-slate-400 text-sm">Registros Activos</p>
                        <p className="text-2xl font-bold text-white mt-2">
                          {dashboardData.stats.total_registros}
                        </p>
                      </div>
                      <div className="w-12 h-12 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                        <span className="text-emerald-400 text-xl">📄</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-700 rounded-xl p-6 border border-slate-600">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-slate-400 text-sm">Búsquedas Hoy</p>
                        <p className="text-2xl font-bold text-white mt-2">
                          {dashboardData.stats.busquedas_hoy}
                        </p>
                      </div>
                      <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
                        <span className="text-purple-400 text-xl">🔍</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-700 rounded-xl p-6 border border-slate-600">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-slate-400 text-sm">Admins Secundarios</p>
                        <p className="text-2xl font-bold text-white mt-2">
                          {dashboardData.stats.admin_secundarios}
                        </p>
                      </div>
                      <div className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center">
                        <span className="text-orange-400 text-xl">🛡️</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actividad Reciente - con scroll independiente */}
                <div className="bg-slate-700 rounded-xl p-6 border border-slate-600 flex-1 overflow-y-auto">
                  <h3 className="text-lg font-bold text-white mb-4 sticky top-0 bg-slate-700 py-2 z-10">Actividad Reciente</h3>
                  <div className="space-y-3">
                    {dashboardData.actividad_reciente.slice(0, 8).map((actividad, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-slate-600/50 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-slate-600 rounded-full flex items-center justify-center">
                            <span className="text-xs">🔍</span>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-white">{actividad.descripcion}</p>
                            <p className="text-xs text-slate-400">
                              {actividad.usuario} • {actividad.fecha}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-slate-400">{actividad.ip}</p>
                          <p className="text-xs text-slate-500">{actividad.accion}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'pendientes' && (
              <div className="h-full flex flex-col">
                <div className="flex-1 overflow-y-auto">
                  <DnisPendientesList />
                </div>
              </div>
            )}



            {activeTab === 'admins' && (
              <div className="h-full flex flex-col">
                <div className="flex-1 overflow-y-auto">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-white">Administradores</h3>
                     <div className="flex space-x-2">
                       <button
                         onClick={() => setActiveTab('admins-assign')}
                         className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded text-white text-sm"
                       >
                         🛡️ Asignar Admin Secundario
                       </button>
                     </div>
                  </div>
                  <AdminList />
                </div>
              </div>
            )}

            {activeTab === 'admins-list' && (
              <div className="h-full flex flex-col">
                <div className="flex-1 overflow-y-auto">
                  <h3 className="text-lg font-bold text-white mb-4">Lista de Administradores</h3>
                  <AdminList />
                </div>
              </div>
            )}

             {activeTab === 'admins-assign' && (
               <div className="h-full flex flex-col">
                 <div className="flex-1 overflow-y-auto">
                   <h3 className="text-lg font-bold text-white mb-4">Asignar Admin Secundario</h3>
                   <AssignAdminSecundarioForm onBack={() => setActiveTab('admins')} />
                 </div>
               </div>
             )}



            {activeTab === 'registros' && (
              <div className="h-full flex flex-col">
                <div className="flex-1 overflow-y-auto">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-white">Registros de Nacimiento</h3>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setActiveTab('crear-nacimiento')}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded text-white text-sm"
                      >
                        + Crear Nuevo
                      </button>
                    </div>
                  </div>
                  <RegistroNacimientoList />
                </div>
              </div>
            )}

            {activeTab === 'matrimonios' && (
              <div className="h-full flex flex-col">
                <div className="flex-1 overflow-y-auto">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-white">Registros de Matrimonio</h3>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setActiveTab('crear-matrimonio')}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded text-white text-sm"
                      >
                        + Crear Nuevo
                      </button>
                    </div>
                  </div>
                  <RegistroMatrimonioList />
                </div>
              </div>
            )}

            {activeTab === 'defunciones' && (
              <div className="h-full flex flex-col">
                <div className="flex-1 overflow-y-auto">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-white">Registros de Defunción</h3>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setActiveTab('crear-defuncion')}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded text-white text-sm"
                      >
                        + Crear Nuevo
                      </button>
                    </div>
                  </div>
                  <RegistroDefuncionList />
                </div>
              </div>
            )}

            {activeTab === 'atenciones' && (
              <div className="h-full flex flex-col">
                <div className="flex-1 overflow-y-auto">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-white">Registros de Atención</h3>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setActiveTab('crear-atencion')}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded text-white text-sm"
                      >
                        + Crear Nuevo
                      </button>
                    </div>
                  </div>
                  <RegistroAtencionList />
                </div>
              </div>
            )}

            {activeTab === 'crear-nacimiento' && (
              <div className="h-full flex flex-col">
                <div className="flex-1 overflow-y-auto">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-white">Crear Registro de Nacimiento</h3>
                    <button
                      onClick={() => setActiveTab('registros')}
                      className="px-4 py-2 bg-slate-600 hover:bg-slate-700 rounded text-white text-sm"
                    >
                      ← Volver a Lista
                    </button>
                  </div>
                  <RegistroNacimientoForm />
                </div>
              </div>
            )}

            {activeTab === 'crear-matrimonio' && (
              <div className="h-full flex flex-col">
                <div className="flex-1 overflow-y-auto">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-white">Crear Registro de Matrimonio</h3>
                    <button
                      onClick={() => setActiveTab('matrimonios')}
                      className="px-4 py-2 bg-slate-600 hover:bg-slate-700 rounded text-white text-sm"
                    >
                      ← Volver a Lista
                    </button>
                  </div>
                  <RegistroMatrimonioForm />
                </div>
              </div>
            )}

            {activeTab === 'crear-defuncion' && (
              <div className="h-full flex flex-col">
                <div className="flex-1 overflow-y-auto">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-white">Crear Registro de Defunción</h3>
                    <button
                      onClick={() => setActiveTab('defunciones')}
                      className="px-4 py-2 bg-slate-600 hover:bg-slate-700 rounded text-white text-sm"
                    >
                      ← Volver a Lista
                    </button>
                  </div>
                  <RegistroDefuncionForm />
                </div>
              </div>
            )}

            {activeTab === 'crear-atencion' && (
              <div className="h-full flex flex-col">
                <div className="flex-1 overflow-y-auto">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-white">Crear Registro de Atención</h3>
                    <button
                      onClick={() => setActiveTab('atenciones')}
                      className="px-4 py-2 bg-slate-600 hover:bg-slate-700 rounded text-white text-sm"
                    >
                      ← Volver a Lista
                    </button>
                  </div>
                  <RegistroAtencionForm />
                </div>
              </div>
            )}

            {activeTab === 'auditoria' && (
              <div className="h-full flex flex-col">
                <div className="flex-1 overflow-y-auto">
                  <h3 className="text-lg font-bold text-white mb-4">Registros de Auditoría</h3>
                  <AuditLogPanel />
                </div>
              </div>
            )}

             {activeTab === 'registros-ips' && (
               <div className="h-full flex flex-col">
                 <div className="flex-1 overflow-y-auto">
                   <div className="mb-6">
                     <h3 className="text-lg font-bold text-white">Registros de IPs</h3>
                     <p className="text-sm text-slate-400">Gestión completa de IPs activas, bloqueadas y notificaciones relacionadas (actualización automática cada 30 segundos)</p>
                   </div>

                   {/* Sección IPs Activas */}
                   <div className="bg-slate-700 rounded-lg overflow-hidden border border-slate-600 mb-6">
                     <div className="px-6 py-4 bg-slate-800 border-b border-slate-600">
                       <h4 className="text-lg font-semibold text-white">IPs Activas</h4>
                     </div>
                     <div className="overflow-x-auto">
                       <table className="min-w-full divide-y divide-slate-600">
                         <thead className="bg-slate-700">
                           <tr>
                             <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                               IP
                             </th>
                             <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                               Última Actividad
                             </th>
                             <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                               Total Búsquedas
                             </th>
                             <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                               Acciones
                             </th>
                           </tr>
                         </thead>
                         <tbody className="bg-slate-700 divide-y divide-slate-600">
                           {activeIPs.length === 0 ? (
                             <tr>
                               <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                                 No hay IPs activas
                               </td>
                             </tr>
                           ) : (
                             activeIPs.map((ip, index) => (
                               <tr key={ip.ip || index} className="hover:bg-slate-600/50 transition-colors">
                                 <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                                   {ip.ip}
                                 </td>
                                 <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                                   {ip.ultima_actividad ? new Date(ip.ultima_actividad).toLocaleString() : 'N/A'}
                                 </td>
                                 <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                                   {ip.total_busquedas}
                                 </td>
                                 <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                                   <button
                                     onClick={() => fetchIpHistory(ip.ip)}
                                     className="text-blue-400 hover:text-blue-300 transition-colors"
                                   >
                                     Ver Detalles
                                   </button>
                                   <span className="text-slate-500">|</span>
                                   <button
                                     onClick={() => openBlockModal(ip.ip)}
                                     className="text-red-400 hover:text-red-300 transition-colors"
                                   >
                                     Bloquear
                                   </button>
                                 </td>
                               </tr>
                             ))
                           )}
                         </tbody>
                       </table>
                     </div>
                   </div>

                   {/* Sección Notificaciones */}
                   <div className="bg-slate-700 rounded-lg p-6 border border-slate-600 mb-6">
                     <h4 className="text-md font-semibold text-white mb-4">Notificaciones Recientes</h4>
                     <div className="space-y-3">
                       <div className="p-3 bg-slate-600 rounded-lg">
                         <p className="text-sm text-slate-300">Funcionalidad de notificaciones en desarrollo. Aquí se mostrarán alertas sobre IPs bloqueadas, intentos sospechosos, etc.</p>
                       </div>
                     </div>
                   </div>

                   {/* Sección IPs Bloqueadas Permanentes */}
                   <div className="bg-slate-700 rounded-lg overflow-hidden border border-slate-600">
                     <div className="px-6 py-4 bg-slate-800 border-b border-slate-600">
                       <h4 className="text-lg font-semibold text-white">IPs Bloqueadas Permanentes</h4>
                     </div>
                     <div className="overflow-x-auto">
                       <table className="min-w-full divide-y divide-slate-600">
                         <thead className="bg-slate-700">
                           <tr>
                             <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                               IP
                             </th>
                             <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                               Última Actividad
                             </th>
                             <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                               Motivo
                             </th>
                             <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                               Acciones
                             </th>
                           </tr>
                         </thead>
                         <tbody className="bg-slate-700 divide-y divide-slate-600">
                           {blockedIPs.length === 0 ? (
                             <tr>
                               <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                                 No hay IPs bloqueadas permanentemente
                               </td>
                             </tr>
                           ) : (
                             blockedIPs.map((ip, index) => (
                               <tr key={ip.ip || index} className="hover:bg-slate-600/50 transition-colors">
                                 <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                                   {ip.ip}
                                 </td>
                                 <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                                   {ip.ultima_actividad ? new Date(ip.ultima_actividad).toLocaleString() : 'N/A'}
                                 </td>
                                 <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                                   {ip.bloqueo?.block_reason || 'Sin motivo'}
                                 </td>
                                 <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                                   <button
                                     onClick={() => fetchIpHistory(ip.ip)}
                                     className="text-blue-400 hover:text-blue-300 transition-colors"
                                   >
                                     Ver Detalles
                                   </button>
                                   {userRole === 'admin_principal' && (
                                     <>
                                       <span className="text-slate-500">|</span>
                                       <button
                                         onClick={() => handleDesbloquearIp(ip.ip, ip.bloqueo)}
                                         className="text-emerald-400 hover:text-emerald-300 transition-colors"
                                       >
                                         Desbloquear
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



                   {/* Modal de Detalles */}
                   {selectedIp && (
                     <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center px-4 z-50">
                       <div className="bg-slate-800 rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-600 shadow-2xl">
                         <div className="flex justify-between items-start mb-4">
                           <h3 className="text-xl font-bold text-white">Historial de IP: {selectedIp}</h3>
                           <button onClick={() => setSelectedIp(null)} className="text-slate-400 hover:text-white transition-colors">
                             <span className="text-2xl">×</span>
                           </button>
                         </div>

                         {historyLoading ? (
                           <div className="text-center py-8">
                             <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500 mx-auto mb-4"></div>
                             <p className="text-slate-400">Cargando historial...</p>
                           </div>
                         ) : ipHistory.length === 0 ? (
                           <p className="text-slate-400">No hay historial para esta IP.</p>
                         ) : (
                           <div className="space-y-3">
                             {ipHistory.map((h) => (
                               <div key={h.id} className="p-3 bg-slate-700 rounded-lg border border-slate-600">
                                 <div className="flex justify-between items-start mb-2">
                                   <span className="text-sm font-medium text-white">{h.accion}</span>
                                   <span className="text-xs text-slate-400">{new Date(h.created_at).toLocaleString()}</span>
                                 </div>
                                 <p className="text-sm text-slate-300 mb-2">{h.descripcion}</p>
                                 <p className="text-xs text-slate-500">{h.user_agent}</p>
                               </div>
                             ))}
                           </div>
                         )}

                         <div className="border-t border-slate-700 pt-4 flex justify-end">
                           <button
                             onClick={() => setSelectedIp(null)}
                             className="px-4 py-2 border border-slate-600 rounded-md text-slate-300 hover:bg-slate-700 transition-colors"
                           >
                             Cerrar
                           </button>
                         </div>
                       </div>
                     </div>
                   )}
                 </div>
               </div>
             )}


          </div>
        </div>
      </div>

      {/* Modal para Bloquear IP */}
      {showBlockModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center px-4 z-50">
          <div className="bg-slate-800 rounded-lg p-6 max-w-md w-full border border-slate-600 shadow-2xl">
            <h3 className="text-lg font-semibold text-white mb-4">
              Bloquear IP: {newIpToBlock}
            </h3>

            <div className="mb-4 p-3 bg-yellow-900/30 border border-yellow-700/50 rounded text-sm text-yellow-200">
              <p>Esta acción bloqueará permanentemente la IP. Debe proveer un motivo detallado y confirmar la acción.</p>
            </div>

            <div className="mb-6">
              <label htmlFor="motivo" className="block text-sm font-medium text-slate-300 mb-2">
                Motivo del bloqueo (Obligatorio)
              </label>
              <textarea
                id="motivo"
                rows={6}
                value={blockReason}
                onChange={(e) => setBlockReason(e.target.value)}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 text-white placeholder-slate-400"
                placeholder="Explique detalladamente por qué se bloquea la IP (10-50 palabras)..."
              />
              <div className="mt-1 flex justify-between text-xs">
                <span className={blockReason.trim().split(/\s+/).filter(word => word).length < 10 || blockReason.trim().split(/\s+/).filter(word => word).length > 50 ? "text-red-400 font-bold" : "text-emerald-400"}>
                  {blockReason.trim().split(/\s+/).filter(word => word).length} / 10-50 palabras
                </span>
              </div>
            </div>

            <div className="mb-6">
              <label htmlFor="confirmacion" className="block text-sm font-medium text-slate-300 mb-2">
                Confirmación (Obligatorio)
              </label>
              <input
                id="confirmacion"
                type="text"
                value={confirmationText}
                onChange={(e) => setConfirmationText(e.target.value)}
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 text-white placeholder-slate-400"
                placeholder="Escriba 'SÍ' para confirmar..."
              />
            </div>

            <div className="flex space-x-3">
              <button
                onClick={closeBlockModal}
                className="flex-1 px-4 py-2 border border-slate-600 rounded-md text-slate-300 hover:bg-slate-700 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleBloquearIp}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                disabled={blockReason.trim().split(/\s+/).filter(word => word).length < 10 || blockReason.trim().split(/\s+/).filter(word => word).length > 50 || confirmationText.toUpperCase() !== 'SÍ'}
              >
                Bloquear IP
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}