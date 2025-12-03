'use client';

import { useState, useEffect } from 'react';
import { api } from '../../../lib/api';
import { generarPDFAtencion } from '../../../lib/pdfGenerator';
import { RegistroAtencion } from '../../../lib/types';

interface RegistroAtencionListProps {
  showActions?: boolean;
}

export default function RegistroAtencionList({ showActions = true }: RegistroAtencionListProps) {
  const [registros, setRegistros] = useState<RegistroAtencion[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<Partial<RegistroAtencion>>({});

  const itemsPerPage = 10;

  useEffect(() => {
    fetchRegistros();
  }, [currentPage]);

  const fetchRegistros = async () => {
    try {
      setLoading(true);
      // Obtener registros reales de la API
      const response = await api.getRegistrosAtencion();
      
      if (response.success) {
        setRegistros(response.data || response);
        setTotalPages(response.totalPages || 1); // Si la API devuelve paginación
      } else {
        // En caso de error, podríamos usar datos simulados o simplemente un array vacío
        setRegistros([]);
        setTotalPages(1);
      }
    } catch (error) {
      console.error('Error al obtener registros:', error);
      // En caso de error, podríamos usar datos simulados o simplemente un array vacío
      setRegistros([]);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    // Lógica de búsqueda se implementaría aquí
  };

  const handleEdit = (registro: RegistroAtencion) => {
    setEditingId(registro.id);
    // Solo copiar los campos necesarios para la edición
    setFormData({
      dni_solicitante: registro.dni_solicitante,
      nom_solicitante: registro.nom_solicitante,
      tipo_atencion: registro.tipo_atencion,
      descripcion: registro.descripcion,
      fecha_atencion: registro.fecha_atencion,
      trabajador: registro.trabajador,
      n_trabajador: registro.n_trabajador,
      expediente: registro.expediente,
      recibo: registro.recibo,
      estado: registro.estado,
      activo: registro.activo
    });
  };

  const handleUpdate = async () => {
    if (!editingId) return;
    
    try {
      // Preparar solo los campos necesarios para la actualización
      const updateData = {
        dni_solicitante: formData.dni_solicitante,
        nom_solicitante: formData.nom_solicitante,
        tipo_atencion: formData.tipo_atencion,
        descripcion: formData.descripcion,
        fecha_atencion: formData.fecha_atencion,
        trabajador: formData.trabajador,
        n_trabajador: formData.n_trabajador,
        expediente: formData.expediente,
        recibo: formData.recibo,
        estado: formData.estado,
        activo: formData.activo
      };
      
      // Llamada a la API para actualizar el registro
      await api.updateRegistroAtencion(editingId, updateData);
      setEditingId(null);
      fetchRegistros(); // Actualizar la lista
    } catch (error) {
      console.error('Error al actualizar registro:', error);
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('¿Está seguro de que desea eliminar este registro de atención?')) {
      try {
        // Llamada a la API para eliminar el registro
        await api.deleteRegistroAtencion(id);
        fetchRegistros(); // Actualizar la lista
      } catch (error) {
        console.error('Error al eliminar registro:', error);
      }
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData({});
  };

  const filteredRegistros = registros.filter(registro =>
    (registro.dni_solicitante && registro.dni_solicitante.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (registro.nom_solicitante && registro.nom_solicitante.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (registro.tipo_atencion && registro.tipo_atencion.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (registro.estado && registro.estado.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentRegistros = filteredRegistros.slice(startIndex, endIndex);

  return (
    <div className="space-y-6">
      {/* Barra de búsqueda */}
      <div className="flex justify-between items-center">
        <div className="relative w-96">
          <input
            type="text"
            placeholder="Buscar por DNI, nombre o tipo de atención..."
            value={searchTerm}
            onChange={handleSearch}
            className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <span className="absolute right-3 top-2 text-slate-400">🔍</span>
        </div>
      </div>

      {/* Tabla de registros */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="overflow-x-auto bg-slate-800 rounded-xl border border-slate-700">
          <table className="w-full">
            <thead className="bg-slate-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">DNI Solicitante</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Nombre Solicitante</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Tipo Atención</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Descripción</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Fecha Atención</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Estado</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Activo</th>
                {showActions && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Acciones</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {currentRegistros.map((registro) => (
                <tr key={registro.id} className="hover:bg-slate-750">
                  {editingId === registro.id ? (
                    <td colSpan={showActions ? 9 : 8} className="px-6 py-4 bg-slate-750">
                      <div className="space-y-4 p-4">
                        <h3 className="text-lg font-bold text-white mb-4">Editar Registro de Atención</h3>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Solicitante</label>
                            <input
                              type="text"
                              value={formData.solicitante || ''}
                              onChange={(e) => setFormData({...formData, solicitante: e.target.value})}
                              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">DNI/RUC</label>
                            <input
                              type="text"
                              value={formData.dni_ruc || ''}
                              onChange={(e) => setFormData({...formData, dni_ruc: e.target.value})}
                              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Tipo Atención</label>
                            <select
                              value={formData.tipo_atencion || ''}
                              onChange={(e) => setFormData({...formData, tipo_atencion: e.target.value})}
                              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
                            >
                              <option value="">Seleccionar tipo</option>
                              <option value="Solicitud de documento">Solicitud de documento</option>
                              <option value="Consulta de información">Consulta de información</option>
                              <option value="Reclamo">Reclamo</option>
                              <option value="Sugerencia">Sugerencia</option>
                              <option value="Otro">Otro</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Estado</label>
                            <select
                              value={formData.estado || ''}
                              onChange={(e) => setFormData({...formData, estado: e.target.value})}
                              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
                            >
                              <option value="">Seleccionar estado</option>
                              <option value="PENDIENTE">PENDIENTE</option>
                              <option value="EN PROCESO">EN PROCESO</option>
                              <option value="COMPLETADO">COMPLETADO</option>
                              <option value="CANCELADO">CANCELADO</option>
                            </select>
                          </div>
                          <div className="col-span-2">
                            <label className="block text-sm font-medium text-slate-300 mb-1">Descripción</label>
                            <textarea
                              value={formData.descripcion || ''}
                              onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
                              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
                              rows={3}
                            />
                          </div>
                          <div className="col-span-2">
                            <label className="block text-sm font-medium text-slate-300 mb-1">Observaciones</label>
                            <textarea
                              value={formData.observaciones || ''}
                              onChange={(e) => setFormData({...formData, observaciones: e.target.value})}
                              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
                              rows={2}
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Año</label>
                            <input
                              type="number"
                              value={formData.anio || ''}
                              onChange={(e) => setFormData({...formData, anio: parseInt(e.target.value) || 0})}
                              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
                              min="1900"
                              max={new Date().getFullYear()}
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">N°</label>
                            <input
                              type="text"
                              value={formData.n || ''}
                              onChange={(e) => setFormData({...formData, n: e.target.value})}
                              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Fecha</label>
                            <input
                              type="date"
                              value={formData.fecha?.split('T')[0] || ''}
                              onChange={(e) => setFormData({...formData, fecha: e.target.value})}
                              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Trabajador</label>
                            <input
                              type="text"
                              value={formData.trabajador || ''}
                              onChange={(e) => setFormData({...formData, trabajador: e.target.value})}
                              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">N° Trabajador</label>
                            <input
                              type="text"
                              value={formData.n_trabajador || ''}
                              onChange={(e) => setFormData({...formData, n_trabajador: e.target.value})}
                              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Expediente</label>
                            <input
                              type="text"
                              value={formData.expediente || ''}
                              onChange={(e) => setFormData({...formData, expediente: e.target.value})}
                              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Recibo</label>
                            <input
                              type="text"
                              value={formData.recibo || ''}
                              onChange={(e) => setFormData({...formData, recibo: e.target.value})}
                              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Documento Path</label>
                            <input
                              type="text"
                              value={formData.documento_path || ''}
                              onChange={(e) => setFormData({...formData, documento_path: e.target.value})}
                              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Hash Verificación</label>
                            <input
                              type="text"
                              value={formData.hash_verificacion || ''}
                              onChange={(e) => setFormData({...formData, hash_verificacion: e.target.value})}
                              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Activo</label>
                            <input
                              type="checkbox"
                              checked={formData.activo || false}
                              onChange={(e) => setFormData({...formData, activo: e.target.checked})}
                              className="w-4 h-4 text-emerald-500 bg-slate-700 border-slate-600 rounded"
                            />
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={handleUpdate}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded text-white"
                          >
                            Guardar
                          </button>
                          <button
                            onClick={handleCancelEdit}
                            className="px-4 py-2 bg-slate-600 hover:bg-slate-700 rounded text-white"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    </td>
                  ) : (
                    <>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-white">{registro.solicitante || ''}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-white">{registro.dni_ruc || ''}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">{registro.tipo_atencion || ''}</td>
                      <td className="px-6 py-4 text-sm text-slate-300 max-w-xs truncate" title={registro.descripcion}>{registro.descripcion || ''}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">{registro.fecha?.split('T')[0] || ''}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          registro.estado === 'COMPLETADO' 
                            ? 'bg-green-900/30 text-green-400' 
                            : registro.estado === 'EN PROCESO'
                            ? 'bg-yellow-900/30 text-yellow-400'
                            : 'bg-blue-900/30 text-blue-400'
                        }`}>
                          {registro.estado || 'PENDIENTE'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          registro.activo 
                            ? 'bg-green-900/30 text-green-400' 
                            : 'bg-red-900/30 text-red-400'
                        }`}>
                          {registro.activo ? 'SÍ' : 'NO'}
                        </span>
                      </td>
                      {showActions && (
                        <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                          <button
                            onClick={() => handleEdit(registro)}
                            className="text-blue-400 hover:text-blue-300"
                          >
                            ✏️ Editar
                          </button>
                          <button
                            onClick={() => handleDelete(registro.id)}
                            className="text-red-400 hover:text-red-300"
                          >
                            🗑️ Eliminar
                          </button>
                          <button
                            onClick={() => generarPDFAtencion(registro as any)}
                            className="text-yellow-400 hover:text-yellow-300"
                          >
                            📄 PDF
                          </button>
                        </td>
                      )}
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Paginación */}
      {!loading && filteredRegistros.length > itemsPerPage && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-slate-400">
            Mostrando {startIndex + 1} a {Math.min(endIndex, filteredRegistros.length)} de {filteredRegistros.length} registros
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className={`px-3 py-1 rounded ${currentPage === 1 ? 'bg-slate-700 text-slate-500' : 'bg-slate-700 hover:bg-slate-600 text-white'}`}
            >
              Anterior
            </button>
            <span className="px-3 py-1 text-white bg-slate-700 rounded">
              {currentPage} de {Math.max(1, Math.ceil(filteredRegistros.length / itemsPerPage))}
            </span>
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, Math.ceil(filteredRegistros.length / itemsPerPage)))}
              disabled={currentPage === Math.ceil(filteredRegistros.length / itemsPerPage)}
              className={`px-3 py-1 rounded ${currentPage === Math.ceil(filteredRegistros.length / itemsPerPage) ? 'bg-slate-700 text-slate-500' : 'bg-slate-700 hover:bg-slate-600 text-white'}`}
            >
              Siguiente
            </button>
          </div>
        </div>
      )}
    </div>
  );
}