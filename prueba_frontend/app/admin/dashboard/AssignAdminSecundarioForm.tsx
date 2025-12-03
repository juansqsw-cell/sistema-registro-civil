'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

interface AssignAdminSecundarioFormProps {
  onBack?: () => void;
}

interface User {
  id: number;
  dni: string;
  full_name: string;
  role: string;
  status: string;
  email: string;
}

export default function AssignAdminSecundarioForm({ onBack }: AssignAdminSecundarioFormProps) {
  const [searchDni, setSearchDni] = useState('');
  const [searchName, setSearchName] = useState('');
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  const handleSearch = async () => {
      if (!searchDni.trim() && !searchName.trim()) {
        setError('Debe ingresar al menos DNI o email para buscar');
        return;
      }

    setLoading(true);
    setError('');
    setUsers([]);

    try {
      const response = await api.searchUsersForAdmin({
        dni: searchDni.trim() || undefined,
        full_name: searchName.trim() || undefined
      });

      if (response.success) {
        setUsers(response.users || []);
      } else {
        setError(response.message || 'Error al buscar usuarios');
      }
    } catch (err: any) {
      setError(err.message || 'Error al buscar usuarios');
    } finally {
      setLoading(false);
    }
  };

  const handleAssignRole = async (userId: number, action: 'assign' | 'revoke') => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await api.assignAdminSecundarioRole({
        user_id: userId,
        action: action
      });

      if (response.success) {
        setSuccess(response.message || 'Rol actualizado exitosamente');
        // Actualizar la lista de usuarios
        setUsers(users.map(user =>
          user.id === userId
            ? { ...user, role: action === 'assign' ? 'admin_secundario' : 'usuario' }
            : user
        ));
        if (showAssignModal) setShowAssignModal(false);
        setSelectedUser(null);
      } else {
        setError(response.message || 'Error al actualizar rol');
      }
    } catch (err: any) {
      setError(err.message || 'Error al actualizar rol');
    } finally {
      setLoading(false);
    }
  };

  const openAssignModal = (user: User, action: 'assign' | 'revoke') => {
    setSelectedUser(user);
    setShowAssignModal(true);
  };

  const openDetailsModal = (user: User) => {
    setSelectedUser(user);
    setShowDetailsModal(true);
  };

  const getRoleBadge = (role: string) => {
    const colors = {
      usuario: 'bg-blue-900 text-blue-200 border border-blue-700',
      admin_secundario: 'bg-orange-900 text-orange-200 border border-orange-700',
      admin_principal: 'bg-red-900 text-red-200 border border-red-700'
    };

    const labels = {
      usuario: 'USUARIO',
      admin_secundario: 'ADMIN SECUNDARIO',
      admin_principal: 'ADMIN PRINCIPAL'
    };

    const key = role as keyof typeof colors;
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors[key] || colors.usuario}`}>
        {labels[key as keyof typeof labels] || role.toUpperCase()}
      </span>
    );
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      activo: 'bg-green-900 text-green-200 border border-green-700',
      pendiente: 'bg-yellow-900 text-yellow-200 border border-yellow-700',
      inactivo: 'bg-gray-900 text-gray-200 border border-gray-700'
    };

    const labels = {
      activo: 'ACTIVO',
      pendiente: 'PENDIENTE',
      inactivo: 'INACTIVO'
    };

    const key = status as keyof typeof colors;
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${colors[key] || colors.activo}`}>
        {labels[key as keyof typeof labels] || status.toUpperCase()}
      </span>
    );
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => onBack ? onBack() : window.history.back()}
            className="px-4 py-2 bg-slate-600 text-white rounded-md hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-500 flex items-center text-sm"
          >
            ← Volver
          </button>
          <h3 className="text-lg font-bold text-white">Buscar y Asignar Admin Secundario</h3>
        </div>
        <button
          onClick={() => {
            setSearchDni('');
            setSearchName('');
            setUsers([]);
            setError('');
            setSuccess('');
          }}
          className="px-4 py-2 bg-slate-600 text-white rounded-md hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-500 flex items-center text-sm"
        >
          Limpiar Búsqueda
        </button>
      </div>

      {/* Formulario de búsqueda */}
      <div className="bg-slate-700 rounded-lg p-6 border border-slate-600 mb-6">
        <h4 className="text-md font-semibold text-white mb-4">Buscar Usuario</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              DNI
            </label>
            <input
              type="text"
              value={searchDni}
              onChange={(e) => setSearchDni(e.target.value)}
              className="w-full px-3 py-2 bg-slate-600 border border-slate-500 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 text-white placeholder-slate-400"
              placeholder="Ingrese DNI"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Email (opcional)
            </label>
            <input
              type="text"
              value={searchName}
              onChange={(e) => setSearchName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-600 border border-slate-500 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500 text-white placeholder-slate-400"
              placeholder="Ingrese email"
            />
          </div>
        </div>
        <button
          onClick={handleSearch}
          disabled={loading}
          className="px-6 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-emerald-500"
        >
          {loading ? 'Buscando...' : '🔍 Buscar'}
        </button>
      </div>

      {/* Mensajes de error y éxito */}
      {error && (
        <div className="px-4 py-3 bg-red-900/50 border border-red-700 rounded-lg mb-6">
          <p className="text-sm text-red-200">{error}</p>
        </div>
      )}
      {success && (
        <div className="px-4 py-3 bg-green-900/50 border border-green-700 rounded-lg mb-6">
          <p className="text-sm text-green-200">{success}</p>
        </div>
      )}

      {/* Lista de usuarios */}
      {users.length > 0 && (
        <div className="bg-slate-700 rounded-lg overflow-hidden border border-slate-600">
          <div className="px-6 py-4 border-b border-slate-600">
            <h4 className="text-lg font-semibold text-white">Usuarios Encontrados</h4>
          </div>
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
                     Estado
                   </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Rol Actual
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="bg-slate-700 divide-y divide-slate-600">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-600/50 transition-colors">
                     <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">
                       {user.dni}
                     </td>
                     <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                       {user.email}
                     </td>
                     <td className="px-6 py-4 whitespace-nowrap">
                       {getStatusBadge(user.status)}
                     </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getRoleBadge(user.role)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      <button
                        onClick={() => openDetailsModal(user)}
                        className="text-blue-400 hover:text-blue-300 transition-colors"
                      >
                        Ver Detalles
                      </button>
                      {(user.status === 'pendiente' || user.status === 'activo') && (
                        <>
                          <span className="text-slate-500">|</span>
                          {user.role === 'admin_secundario' ? (
                            <button
                              onClick={() => openAssignModal(user, 'revoke')}
                              className="text-red-400 hover:text-red-300 transition-colors"
                            >
                              Revocar Admin
                            </button>
                          ) : (
                            <button
                              onClick={() => openAssignModal(user, 'assign')}
                              className="text-emerald-400 hover:text-emerald-300 transition-colors"
                            >
                              Asignar Admin
                            </button>
                          )}
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal de Detalles */}
      {showDetailsModal && selectedUser && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center px-4 z-50">
          <div className="bg-slate-800 rounded-lg p-6 max-w-lg w-full border border-slate-600 shadow-2xl">
            <div className="flex justify-between items-start mb-4">
              <h3 className="text-xl font-bold text-white">Detalles del Usuario</h3>
              <button onClick={() => setShowDetailsModal(false)} className="text-slate-400 hover:text-white transition-colors">
                <span className="text-2xl">×</span>
              </button>
            </div>

             <div className="grid grid-cols-1 gap-4 mb-6">
               <div className="p-3 bg-slate-700 rounded-md border border-slate-600">
                 <span className="text-xs text-slate-400 uppercase block mb-1">Email</span>
                 <span className="font-medium text-white">{selectedUser.email}</span>
               </div>
               <div className="p-3 bg-slate-700 rounded-md border border-slate-600">
                 <span className="text-xs text-slate-400 uppercase block mb-1">DNI</span>
                 <span className="font-medium text-white">{selectedUser.dni}</span>
               </div>
               <div className="p-3 bg-slate-700 rounded-md border border-slate-600">
                 <span className="text-xs text-slate-400 uppercase block mb-1">Estado</span>
                 <span className="font-medium text-white">{getStatusBadge(selectedUser.status)}</span>
               </div>
               <div className="p-3 bg-slate-700 rounded-md border border-slate-600">
                 <span className="text-xs text-slate-400 uppercase block mb-1">Rol Actual</span>
                 <span className="font-medium text-white">{getRoleBadge(selectedUser.role)}</span>
               </div>
             </div>

            <div className="border-t border-slate-700 pt-4 flex justify-end space-x-3">
              <button
                onClick={() => setShowDetailsModal(false)}
                className="px-4 py-2 border border-slate-600 rounded-md text-slate-300 hover:bg-slate-700 transition-colors"
              >
                Cerrar
              </button>
              {(selectedUser.status === 'pendiente' || selectedUser.status === 'activo') && (
                <>
                  {selectedUser.role === 'admin_secundario' ? (
                    <button
                      onClick={() => {
                        setShowDetailsModal(false);
                        openAssignModal(selectedUser, 'revoke');
                      }}
                      className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                    >
                      Revocar Admin
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setShowDetailsModal(false);
                        openAssignModal(selectedUser, 'assign');
                      }}
                      className="px-4 py-2 bg-emerald-600 text-white rounded-md hover:bg-emerald-700 transition-colors"
                    >
                      Asignar Admin
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal de Confirmación de Asignación */}
      {showAssignModal && selectedUser && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center px-4 z-50">
          <div className="bg-slate-800 rounded-lg p-6 max-w-md w-full border border-slate-600 shadow-2xl">
            <h3 className="text-lg font-semibold text-white mb-4">
              {selectedUser.role === 'admin_secundario' ? 'Revocar Admin Secundario' : 'Asignar Admin Secundario'}
            </h3>

            <div className="mb-4 p-3 bg-yellow-900/30 border border-yellow-700/50 rounded text-sm text-yellow-200">
              <p>
                {selectedUser.role === 'admin_secundario'
                  ? `¿Está seguro de revocar el rol de admin secundario a ${selectedUser.email}? Perderá acceso a funciones administrativas.`
                  : `¿Está seguro de asignar el rol de admin secundario a ${selectedUser.email}? Tendrá acceso a funciones administrativas limitadas.`
                }
              </p>
            </div>

            <div className="mb-6">
              <div className="p-3 bg-slate-700 rounded-md border border-slate-600">
                <div className="text-sm text-slate-300">
                  <strong>Email:</strong> {selectedUser.email}<br />
                  <strong>DNI:</strong> {selectedUser.dni}<br />
                  <strong>Estado:</strong> {getStatusBadge(selectedUser.status)}<br />
                  <strong>Rol Actual:</strong> {getRoleBadge(selectedUser.role)}
                </div>
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => {
                  setShowAssignModal(false);
                  setSelectedUser(null);
                }}
                className="flex-1 px-4 py-2 border border-slate-600 rounded-md text-slate-300 hover:bg-slate-700 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => handleAssignRole(selectedUser.id, selectedUser.role === 'admin_secundario' ? 'revoke' : 'assign')}
                disabled={loading}
                className={`flex-1 px-4 py-2 text-white rounded-md focus:outline-none focus:ring-2 transition-colors ${
                  selectedUser.role === 'admin_secundario'
                    ? 'bg-red-600 hover:bg-red-700 focus:ring-red-500'
                    : 'bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500'
                } disabled:opacity-50`}
              >
                {loading ? 'Procesando...' : (selectedUser.role === 'admin_secundario' ? 'Revocar' : 'Asignar')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}