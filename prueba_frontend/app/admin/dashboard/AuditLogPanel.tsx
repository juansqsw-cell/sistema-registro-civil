'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { api } from '../../../lib/api';

interface AuditLog {
  id: number;
  accion: string;
  descripcion: string;
  usuario: string;
  ip: string;
  fecha: string;
}

const AuditLogPanel = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalLogs, setTotalLogs] = useState(0);
  
  // Estados para filtros
  const [registrosPorPagina, setRegistrosPorPagina] = useState(10);
  const [tipoRegistro, setTipoRegistro] = useState('');
  const [tipoDocumento, setTipoDocumento] = useState('');
  const [fechaDesde, setFechaDesde] = useState('');
  const [fechaHasta, setFechaHasta] = useState('');
  
  // Refs para control de rate limiting
  const lastCallTime = useRef<number>(0);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const cargarAuditoria = useCallback(async () => {
    try {
      // Control de rate limiting - mínimo 2 segundos entre llamadas
      const now = Date.now();
      const timeSinceLastCall = now - lastCallTime.current;
      
      if (timeSinceLastCall < 2000) {
        // Si ha pasado menos de 2 segundos, esperar
        const waitTime = 2000 - timeSinceLastCall;
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
      
      setLoading(true);
      lastCallTime.current = Date.now();
      
      const response = await api.getAdminAuditoriaWithFilters(
        currentPage,
        registrosPorPagina,
        tipoRegistro,
        tipoDocumento,
        fechaDesde,
        fechaHasta
      );
      
      if (response.success) {
        setLogs(response.auditoria || []);
        setTotalPages(response.pagination?.total_pages || 1);
        setTotalLogs(response.pagination?.total_registros || 0);
      }
    } catch (error: any) {
      console.error('Error al cargar auditoría:', error);
      
      // Manejar específicamente el error 429
      if (error.message && (error.message.includes('429') || error.message.includes('Demasiadas solicitudes'))) {
        alert('Demasiadas solicitudes. Por favor espere unos segundos antes de volver a intentar.');
        // No redirigir al login, solo mostrar mensaje
        return;
      }
      
      // Mostrar mensaje de error al usuario
      alert('Error al cargar auditoría. Por favor espere un momento y vuelva a intentar.');
    } finally {
      setLoading(false);
    }
  }, [currentPage, registrosPorPagina, tipoRegistro, tipoDocumento, fechaDesde, fechaHasta]);

  // Cargar auditoría cuando cambian las dependencias, con debounce
  useEffect(() => {
    // Limpiar timeout anterior si existe
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    // Establecer nuevo timeout con debounce de 500ms
    timeoutRef.current = setTimeout(() => {
      cargarAuditoria();
    }, 500);
    
    // Limpiar timeout al desmontar
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [cargarAuditoria]);

  // Manejar cambios en los filtros
  const aplicarFiltros = () => {
    setCurrentPage(1); // Reiniciar a la primera página al aplicar filtros
    // La llamada se hará automáticamente por el useEffect cuando currentPage cambie
  };

  const limpiarFiltros = () => {
    setRegistrosPorPagina(10);
    setTipoRegistro('');
    setTipoDocumento('');
    setFechaDesde('');
    setFechaHasta('');
    setCurrentPage(1);
    // La llamada se hará automáticamente por el useEffect cuando currentPage cambie
  };

  // Opciones para los selectores
  const opcionesRegistrosPorPagina = [5, 10, 15, 20];
  const tiposRegistro = [
    'BUSQUEDA_PUBLICA',
    'BUSQUEDA_SOSPECHOSA',
    'BLOQUEO_IP',
    'DESBLOQUEO_IP',
    'CREATE_ADMIN_SECUNDARIO',
    'LOGIN_SUCCESS',
    'LOGOUT',
    'NUEVO_REGISTRO_NACIMIENTO',
    'NUEVO_REGISTRO_MATRIMONIO',
    'NUEVO_REGISTRO_DEFUNCION',
    'NUEVO_REGISTRO_ATENCION',
    'LISTAR_REGISTROS'
  ];
  const tiposDocumento = ['registro_nacimientos', 'registro_matrimonios', 'registro_defunciones', 'registro_atenciones', 'users', 'otros'];

  return (
    <div className="space-y-6">
      {/* Formulario de filtros */}
      <div className="bg-slate-700 rounded-xl p-4 border border-slate-600">
        <h4 className="text-md font-bold text-white mb-3">Filtros de Búsqueda</h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Registros por página</label>
            <select
              value={registrosPorPagina}
              onChange={(e) => setRegistrosPorPagina(Number(e.target.value))}
              className="w-full px-3 py-2 bg-slate-600 border border-slate-500 rounded-lg text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            >
              {opcionesRegistrosPorPagina.map(num => (
                <option key={num} value={num}>{num}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Tipo de registro</label>
            <select
              value={tipoRegistro}
              onChange={(e) => setTipoRegistro(e.target.value)}
              className="w-full px-3 py-2 bg-slate-600 border border-slate-500 rounded-lg text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            >
              <option value="">Todos</option>
              {tiposRegistro.map(tipo => (
                <option key={tipo} value={tipo}>{tipo}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Tipo de documento</label>
            <select
              value={tipoDocumento}
              onChange={(e) => setTipoDocumento(e.target.value)}
              className="w-full px-3 py-2 bg-slate-600 border border-slate-500 rounded-lg text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            >
              <option value="">Todos</option>
              {tiposDocumento.map(tipo => (
                <option key={tipo} value={tipo}>{tipo}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Fecha desde</label>
            <input
              type="date"
              value={fechaDesde}
              onChange={(e) => setFechaDesde(e.target.value)}
              className="w-full px-3 py-2 bg-slate-600 border border-slate-500 rounded-lg text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Fecha hasta</label>
            <input
              type="date"
              value={fechaHasta}
              onChange={(e) => setFechaHasta(e.target.value)}
              className="w-full px-3 py-2 bg-slate-600 border border-slate-500 rounded-lg text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>
        </div>
        
        <div className="flex space-x-3 mt-4">
          <button
            onClick={aplicarFiltros}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 rounded-lg text-white font-medium"
          >
            Aplicar Filtros
          </button>
          <button
            onClick={limpiarFiltros}
            className="px-4 py-2 bg-slate-600 hover:bg-slate-700 rounded-lg text-white font-medium"
          >
            Limpiar Filtros
          </button>
        </div>
      </div>

      {/* Contador de resultados y paginación */}
      <div className="flex justify-between items-center">
        <p className="text-slate-400">
          Mostrando {(currentPage - 1) * registrosPorPagina + 1}-{Math.min(currentPage * registrosPorPagina, totalLogs)} de {totalLogs} registros
        </p>
        <div className="flex space-x-2">
          <button
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="px-3 py-1 bg-slate-700 hover:bg-slate-600 rounded text-white disabled:opacity-50"
          >
            Anterior
          </button>
          <span className="px-3 py-1 bg-slate-700 text-white rounded">
            {currentPage} de {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="px-3 py-1 bg-slate-700 hover:bg-slate-600 rounded text-white disabled:opacity-50"
          >
            Siguiente
          </button>
        </div>
      </div>

      {/* Tabla de auditoría */}
      {loading ? (
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-emerald-500 mb-2"></div>
          <p className="text-slate-400">Cargando registros de auditoría...</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full bg-slate-700/50 rounded-lg overflow-hidden">
            <thead className="bg-slate-700">
              <tr>
                <th className="py-3 px-4 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Acción</th>
                <th className="py-3 px-4 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Descripción</th>
                <th className="py-3 px-4 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Usuario</th>
                <th className="py-3 px-4 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">IP</th>
                <th className="py-3 px-4 text-left text-xs font-medium text-slate-300 uppercase tracking-wider">Fecha</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-600">
              {logs.length > 0 ? (
                logs.map((log, index) => (
                  <tr key={log.id} className={index % 2 === 0 ? 'bg-slate-800/30' : 'bg-slate-800/10'}>
                    <td className="py-3 px-4 text-sm text-white">{log.accion}</td>
                    <td className="py-3 px-4 text-sm text-slate-300">{log.descripcion}</td>
                    <td className="py-3 px-4 text-sm text-slate-300">{log.usuario}</td>
                    <td className="py-3 px-4 text-sm text-slate-300">{log.ip}</td>
                    <td className="py-3 px-4 text-sm text-slate-300">{log.fecha}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-8 px-4 text-center text-slate-400">
                    No se encontraron registros de auditoría con los filtros aplicados
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AuditLogPanel;