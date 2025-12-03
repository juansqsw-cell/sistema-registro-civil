'use client';

import { useState, useEffect } from 'react';
import { api } from '../../../lib/api';

interface Admin {
  id: number;
  dni: string;
  email: string;
  tipo: string;
  verificado: boolean;
  ultimo_login?: string;
  creado: string;
}

const AdminList = () => {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalAdmins, setTotalAdmins] = useState(0);

  const itemsPerPage = 10;

  const cargarAdmins = async () => {
    try {
      setLoading(true);
      const response = await api.getAdmins('admin_secundario', currentPage);
      
      if (response.success) {
        setAdmins(response.admins || []);
        setTotalPages(response.pagination?.total_pages || 1);
        setTotalAdmins(response.pagination?.total_admins || 0);
      }
    } catch (error: any) {
      console.error('Error al cargar administradores:', error);
      setAdmins([]);
      setTotalPages(1);
      setTotalAdmins(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarAdmins();
  }, [currentPage]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const filteredAdmins = admins.filter(admin =>
    admin.dni.toLowerCase().includes(searchTerm.toLowerCase()) ||
    admin.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    admin.tipo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentAdmins = filteredAdmins.slice(startIndex, endIndex);
  const calculatedTotalPages = Math.ceil(filteredAdmins.length / itemsPerPage);

  return (
    <div className="space-y-6">
      {/* Barra de búsqueda */}
      <div className="flex justify-between items-center">
        <div className="relative w-96">
          <input
            type="text"
            placeholder="Buscar por DNI, email o rol..."
            value={searchTerm}
            onChange={handleSearch}
            className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <span className="absolute right-3 top-2 text-slate-400">🔍</span>
        </div>
        <p className="text-slate-400">
          {filteredAdmins.length} administrador{filteredAdmins.length !== 1 ? 'es' : ''} encontrado{filteredAdmins.length !== 1 ? 's' : ''}
        </p>
      </div>

      {/* Tabla de administradores */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="overflow-x-auto bg-slate-800 rounded-xl border border-slate-700">
          <table className="w-full">
            <thead className="bg-slate-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">DNI</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Rol</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Estado</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Último Login</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Fecha Creación</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {currentAdmins.length > 0 ? (
                currentAdmins.map((admin) => (
                  <tr key={admin.id} className="hover:bg-slate-750">
                    <td className="px-6 py-4 text-sm text-white">{admin.dni}</td>
                    <td className="px-6 py-4 text-sm text-slate-300">{admin.email}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        admin.tipo === 'admin_principal' 
                          ? 'bg-purple-500/20 text-purple-400' 
                          : 'bg-blue-500/20 text-blue-400'
                      }`}>
                        {admin.tipo === 'admin_principal' ? 'Admin Principal' : 'Admin Secundario'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        admin.verificado 
                          ? 'bg-emerald-500/20 text-emerald-400' 
                          : 'bg-yellow-500/20 text-yellow-400'
                      }`}>
                        {admin.verificado ? 'Verificado' : 'Pendiente'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-300">{admin.ultimo_login || 'Nunca'}</td>
                    <td className="px-6 py-4 text-sm text-slate-300">{admin.creado}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-400">
                    {searchTerm ? 'No se encontraron administradores que coincidan con la búsqueda' : 'No se encontraron administradores registrados'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Paginación */}
      {!loading && filteredAdmins.length > 0 && (
        <div className="flex justify-between items-center">
          <p className="text-slate-400">
            Mostrando {startIndex + 1}-{Math.min(endIndex, filteredAdmins.length)} de {filteredAdmins.length} administradores
          </p>
          <div className="flex space-x-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 bg-slate-700 hover:bg-slate-600 rounded text-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Anterior
            </button>
            <span className="px-3 py-1 bg-slate-700 text-white rounded">
              {currentPage} de {calculatedTotalPages}
            </span>
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, calculatedTotalPages))}
              disabled={currentPage === calculatedTotalPages}
              className="px-3 py-1 bg-slate-700 hover:bg-slate-600 rounded text-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Siguiente
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminList;