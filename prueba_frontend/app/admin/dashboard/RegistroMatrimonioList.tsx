'use client';

import { useState, useEffect } from 'react';
import { api } from '../../../lib/api';
import { generarPDFMatrimonio } from '../../../lib/pdfGenerator';
import { RegistroMatrimonio } from '../../../lib/types';

interface RegistroMatrimonioListProps {
  showActions?: boolean;
}

export default function RegistroMatrimonioList({ showActions = true }: RegistroMatrimonioListProps) {
  const [registros, setRegistros] = useState<RegistroMatrimonio[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<Partial<RegistroMatrimonio>>({});

  const itemsPerPage = 10;

  useEffect(() => {
    fetchRegistros();
  }, [currentPage]);

  const fetchRegistros = async () => {
    try {
      setLoading(true);
      // Obtener registros reales de la API
      const response = await api.getRegistrosMatrimonio();
      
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

  const handleEdit = (registro: RegistroMatrimonio) => {
    setEditingId(registro.id);
    // Solo copiar los campos necesarios para la edición
    setFormData({
      dni_novio: registro.dni_novio,
      nom_novio: registro.nom_novio,
      dni_novia: registro.dni_novia,
      nom_novia: registro.nom_novia,
      fch_matrimonio: registro.fch_matrimonio,
      n_libro: registro.n_libro,
      n_folio: registro.n_folio,
      activo: registro.activo
    });
  };

  const handleUpdate = async () => {
    if (!editingId) return;
    
    try {
      // Preparar solo los campos necesarios para la actualización
      const updateData = {
        dni_novio: formData.dni_novio,
        nom_novio: formData.nom_novio,
        dni_novia: formData.dni_novia,
        nom_novia: formData.nom_novia,
        fch_matrimonio: formData.fch_matrimonio,
        n_libro: formData.n_libro,
        n_folio: formData.n_folio,
        activo: formData.activo
      };
      
      // Llamada a la API para actualizar el registro
      await api.updateRegistroMatrimonio(editingId, updateData);
      setEditingId(null);
      fetchRegistros(); // Actualizar la lista
    } catch (error) {
      console.error('Error al actualizar registro:', error);
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('¿Está seguro de que desea eliminar este registro de matrimonio?')) {
      try {
        // Llamada a la API para eliminar el registro
        await api.deleteRegistroMatrimonio(id);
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
    (registro.dni_novio && registro.dni_novio.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (registro.dni_novia && registro.dni_novia.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (registro.nom_novio && registro.nom_novio.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (registro.nom_novia && registro.nom_novia.toLowerCase().includes(searchTerm.toLowerCase()))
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
            placeholder="Buscar por DNI de cónyuge o nombre..."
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
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">DNI Novio</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Nombre Novio</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">DNI Novia</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Nombre Novia</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Fecha Mat.</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Lugar</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Libro/Folio</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Estado</th>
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
                        <h3 className="text-lg font-bold text-white mb-4">Editar Registro de Matrimonio</h3>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">DNI Novio</label>
                            <input
                              type="text"
                              value={formData.dni_novio || ''}
                              onChange={(e) => setFormData({...formData, dni_novio: e.target.value})}
                              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Nombre Novio</label>
                            <input
                              type="text"
                              value={formData.nom_novio || ''}
                              onChange={(e) => setFormData({...formData, nom_novio: e.target.value})}
                              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Edad Novio</label>
                            <input
                              type="number"
                              value={formData.edad_novio || ''}
                              onChange={(e) => setFormData({...formData, edad_novio: parseInt(e.target.value) || 0})}
                              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
                              min="15"
                              max="150"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">DNI Novia</label>
                            <input
                              type="text"
                              value={formData.dni_novia || ''}
                              onChange={(e) => setFormData({...formData, dni_novia: e.target.value})}
                              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Nombre Novia</label>
                            <input
                              type="text"
                              value={formData.nom_novia || ''}
                              onChange={(e) => setFormData({...formData, nom_novia: e.target.value})}
                              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Edad Novia</label>
                            <input
                              type="number"
                              value={formData.edad_novia || ''}
                              onChange={(e) => setFormData({...formData, edad_novia: parseInt(e.target.value) || 0})}
                              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
                              min="15"
                              max="150"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Fecha Matrimonio</label>
                            <input
                              type="date"
                              value={formData.fch_matrimonio?.split('T')[0] || ''}
                              onChange={(e) => setFormData({...formData, fch_matrimonio: e.target.value})}
                              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Fecha Inscripción</label>
                            <input
                              type="date"
                              value={formData.fch_inscripcion?.split('T')[0] || ''}
                              onChange={(e) => setFormData({...formData, fch_inscripcion: e.target.value})}
                              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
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
                            <label className="block text-sm font-medium text-slate-300 mb-1">Libro</label>
                            <input
                              type="text"
                              value={formData.n_libro || ''}
                              onChange={(e) => setFormData({...formData, n_libro: e.target.value})}
                              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Folio</label>
                            <input
                              type="text"
                              value={formData.n_folio || ''}
                              onChange={(e) => setFormData({...formData, n_folio: e.target.value})}
                              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Digitador</label>
                            <input
                              type="text"
                              value={formData.digitador || ''}
                              onChange={(e) => setFormData({...formData, digitador: e.target.value})}
                              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
                            />
                          </div>
                          <div className="col-span-2">
                            <label className="block text-sm font-medium text-slate-300 mb-1">Observación</label>
                            <textarea
                              value={formData.observacion || ''}
                              onChange={(e) => setFormData({...formData, observacion: e.target.value})}
                              className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-white"
                              rows={3}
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
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-white">{registro.dni_novio || ''}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-white">{registro.nom_novio || ''}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-white">{registro.dni_novia || ''}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-white">{registro.nom_novia || ''}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">{registro.fch_matrimonio?.split('T')[0] || ''}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">{registro.fch_inscripcion?.split('T')[0] || ''}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">{registro.n_libro || ''}/{registro.n_folio || ''}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs rounded-full ${
                          registro.activo 
                            ? 'bg-green-900/30 text-green-400' 
                            : 'bg-red-900/30 text-red-400'
                        }`}>
                          {registro.activo ? 'ACTIVO' : 'INACTIVO'}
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
                            onClick={() => generarPDFMatrimonio(registro as any)}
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