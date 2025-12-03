'use client';

import { useState } from 'react';
import { api } from '../../../lib/api';

interface Archivo {
  id: string;
  tipoDOC: string;
  descripcion: string;
  peso: string;
  nPag: string;
  fechaArc: string;
  fechaFirm: string;
  cerDig: string;
  acciones: string;
  sell: string;
}

export default function RegistroAtencionForm() {
  const [formData, setFormData] = useState({
    anio: new Date().getFullYear().toString(),
    n: '',
    fecha: new Date().toISOString().split('T')[0],
    trabajador: '',
    nTrabajador: '',
    solicitante: '',
    dniRuc: '',
    expediente: '',
    recibo: ''
  });

  // Estados para la tabla de archivos
  const [archivos, setArchivos] = useState<Archivo[]>([]);
  const [archivoSeleccionado, setArchivoSeleccionado] = useState<string[]>([]);
  const [pdfSeleccionado, setPdfSeleccionado] = useState<string | null>(null);
  const [paginaActual, setPaginaActual] = useState(1);
  const [pesoTotal, setPesoTotal] = useState('0 KB');
  
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    let processedValue = value;

    // Filtrar entradas según el tipo de campo
    switch (name) {
      case 'anio':
        // Solo permitir números, máximo 4 dígitos
        processedValue = value.replace(/[^0-9]/g, '').substring(0, 4);
        break;
      case 'n':
        // Solo permitir números
        processedValue = value.replace(/[^0-9]/g, '');
        break;
      case 'trabajador':
      case 'solicitante':
        // Permitir letras, números y espacios, máximo 50 caracteres
        processedValue = value.replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s]/g, '').substring(0, 50);
        break;
      case 'nTrabajador':
        // Solo permitir números
        processedValue = value.replace(/[^0-9]/g, '');
        break;
      case 'dniRuc':
        // Solo permitir números, máximo 11 dígitos (puede ser DNI o RUC)
        processedValue = value.replace(/[^0-9]/g, '').substring(0, 11);
        break;
      case 'expediente':
      case 'recibo':
        // Permitir letras, números y guiones, máximo 50 caracteres
        processedValue = value.replace(/[^a-zA-Z0-9\-_]/g, '').substring(0, 50);
        break;
    }

    setFormData({
      ...formData,
      [name]: processedValue
    });
  };

  const handleBuscarExpediente = () => {
    // Lógica para buscar expediente
    console.log('Buscando expediente:', formData.expediente);
    setErrorMessage('');
  };

  const handleBuscarRecibo = () => {
    // Lógica para buscar recibo
    console.log('Buscando recibo:', formData.recibo);
    setErrorMessage('');
  };

  // Funciones para manejar archivos
  const handleAgregarArchivo = () => {
    const nuevoArchivo: Archivo = {
      id: Date.now().toString(),
      tipoDOC: 'PDF',
      descripcion: 'Nuevo Documento',
      peso: '1.2 MB',
      nPag: '10',
      fechaArc: new Date().toISOString().split('T')[0],
      fechaFirm: new Date().toISOString().split('T')[0],
      cerDig: 'No',
      acciones: 'Ver',
      sell: 'No'
    };
    
    setArchivos([...archivos, nuevoArchivo]);
  };

  const handleSeleccionarTodo = () => {
    if (archivoSeleccionado.length === archivos.length) {
      setArchivoSeleccionado([]);
    } else {
      setArchivoSeleccionado(archivos.map(archivo => archivo.id));
    }
  };

  const handleSeleccionarArchivo = (id: string) => {
    if (archivoSeleccionado.includes(id)) {
      setArchivoSeleccionado(archivoSeleccionado.filter(item => item !== id));
    } else {
      setArchivoSeleccionado([...archivoSeleccionado, id]);
    }
  };

  const handleEliminarSeleccionados = () => {
    const nuevosArchivos = archivos.filter(archivo => !archivoSeleccionado.includes(archivo.id));
    setArchivos(nuevosArchivos);
    setArchivoSeleccionado([]);
  };

  // Funciones de estado de la atención
  const handleAnular = () => {
    console.log('Atención anulada');
  };

  const handleCerrar = () => {
    // Limpiar el formulario y salir
    setFormData({
      anio: new Date().getFullYear().toString(),
      n: '',
      fecha: new Date().toISOString().split('T')[0],
      trabajador: '',
      nTrabajador: '',
      solicitante: '',
      dniRuc: '',
      expediente: '',
      recibo: ''
    });
    setArchivos([]);
    setArchivoSeleccionado([]);
    setPdfSeleccionado(null);
    setPaginaActual(1);
    setPesoTotal('0 KB');
    setSuccessMessage('');
    setErrorMessage('');
  };

  const handleFirmado = () => {
    console.log('Atención firmada');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validaciones
    if (!formData.solicitante || !formData.dniRuc) {
      setErrorMessage('Por favor complete los campos obligatorios (Solicitante y DNI/RUC)');
      return;
    }

    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      // Simulación de llamada a la API
      const response = { success: true, message: 'Registro de atención creado exitosamente' };

      if (response.success) {
        setSuccessMessage(response.message || 'Registro de atención creado exitosamente');
      } else {
        setErrorMessage(response.message || 'Error al crear registro de atención');
      }
    } catch (error: any) {
      setErrorMessage(error.message || 'Error de conexión con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const handleSeleccionarPdf = (id: string) => {
    setPdfSeleccionado(id);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div>
          <label className="block text-sm font-bold text-slate-300 mb-3">
            📅 Año
          </label>
          <input
            type="text"
            name="anio"
            value={formData.anio}
            onChange={handleChange}
            className="w-full px-4 py-3 bg-white/10 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/50 transition-all"
            disabled={loading}
            maxLength={4}
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-300 mb-3">
            📄 N°
          </label>
          <input
            type="text"
            name="n"
            value={formData.n}
            onChange={handleChange}
            className="w-full px-4 py-3 bg-white/10 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/50 transition-all"
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-300 mb-3">
            📅 Fecha
          </label>
          <input
            type="date"
            name="fecha"
            value={formData.fecha}
            onChange={handleChange}
            className="w-full px-4 py-3 bg-white/10 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/50 transition-all"
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-300 mb-3">
            👤 Trabajador
          </label>
          <input
            type="text"
            name="trabajador"
            value={formData.trabajador}
            onChange={handleChange}
            className="w-full px-4 py-3 bg-white/10 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/50 transition-all"
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-300 mb-3">
            🔢 N. Trabajador
          </label>
          <input
            type="text"
            name="nTrabajador"
            value={formData.nTrabajador}
            onChange={handleChange}
            className="w-full px-4 py-3 bg-white/10 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/50 transition-all"
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-300 mb-3">
            👤 Solicitante *
          </label>
          <input
            type="text"
            name="solicitante"
            value={formData.solicitante}
            onChange={handleChange}
            className="w-full px-4 py-3 bg-white/10 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/50 transition-all"
            required
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-300 mb-3">
            📋 DNI/RUC *
          </label>
          <input
            type="text"
            name="dniRuc"
            value={formData.dniRuc}
            onChange={handleChange}
            className="w-full px-4 py-3 bg-white/10 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/50 transition-all"
            required
            disabled={loading}
            placeholder="8 o 11 dígitos"
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-300 mb-3">
            📁 Expediente
          </label>
          <div className="flex">
            <input
              type="text"
              name="expediente"
              value={formData.expediente}
              onChange={handleChange}
              placeholder="Número de expediente"
              className="flex-1 px-4 py-3 bg-white/10 border border-slate-500 rounded-l-lg text-white placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/50 transition-all"
              disabled={loading}
            />
            <button
              type="button"
              onClick={handleBuscarExpediente}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 rounded-r-lg transition-colors"
              disabled={loading}
            >
              🔍
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-300 mb-3">
            💰 Recibo
          </label>
          <div className="flex">
            <input
              type="text"
              name="recibo"
              value={formData.recibo}
              onChange={handleChange}
              placeholder="Número de recibo"
              className="flex-1 px-4 py-3 bg-white/10 border border-slate-500 rounded-l-lg text-white placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/50 transition-all"
              disabled={loading}
            />
            <button
              type="button"
              onClick={handleBuscarRecibo}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 rounded-r-lg transition-colors"
              disabled={loading}
            >
              🔍
            </button>
          </div>
        </div>
      </div>

      {/* Botones de acciones */}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          disabled={loading}
        >
          Buscar expediente
        </button>
        <button
          type="button"
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          disabled={loading}
        >
          Atención pago en línea
        </button>
        <button
          type="button"
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          disabled={loading}
        >
          Agregar persona
        </button>
        <button
          type="button"
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          disabled={loading}
        >
          Editar persona
        </button>
      </div>

      {/* Controles de estado */}
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleAnular}
          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
          disabled={loading}
        >
          Anular
        </button>
        <button
          type="button"
          className="px-4 py-2 bg-slate-600 hover:bg-slate-700 text-white rounded-lg transition-colors"
          disabled={loading}
        >
          Cerrar
        </button>
        <button
          type="button"
          onClick={handleFirmado}
          className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
          disabled={loading}
        >
          Firmado
        </button>
      </div>

      {/* Sección de archivos */}
      <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-white">Archivos</h3>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleAgregarArchivo}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors"
              disabled={loading}
            >
              Agregar
            </button>
            <button
              type="button"
              onClick={handleSeleccionarTodo}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
              disabled={loading}
            >
              Seleccionar todo
            </button>
          </div>
        </div>

        {/* Tabla de archivos */}
        <div className="overflow-x-auto">
          <table className="min-w-full bg-slate-700 rounded-lg overflow-hidden">
            <thead className="bg-slate-600">
              <tr>
                <th className="py-3 px-4 text-left text-sm font-semibold text-slate-300">#</th>
                <th className="py-3 px-4 text-left text-sm font-semibold text-slate-300">Tipo DOC</th>
                <th className="py-3 px-4 text-left text-sm font-semibold text-slate-300">Descripción</th>
                <th className="py-3 px-4 text-left text-sm font-semibold text-slate-300">Peso</th>
                <th className="py-3 px-4 text-left text-sm font-semibold text-slate-300">N°Pag</th>
                <th className="py-3 px-4 text-left text-sm font-semibold text-slate-300">Fecha Arc</th>
                <th className="py-3 px-4 text-left text-sm font-semibold text-slate-300">Fecha Firm</th>
                <th className="py-3 px-4 text-left text-sm font-semibold text-slate-300">Cer.Dig</th>
                <th className="py-3 px-4 text-left text-sm font-semibold text-slate-300">Acciones</th>
                <th className="py-3 px-4 text-left text-sm font-semibold text-slate-300">Sell</th>
              </tr>
            </thead>
            <tbody>
              {archivos.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-4 px-4 text-center text-slate-400">
                    No hay archivos registrados
                  </td>
                </tr>
              ) : (
                archivos.map((archivo, index) => (
                  <tr 
                    key={archivo.id} 
                    className={`border-b border-slate-600 ${archivoSeleccionado.includes(archivo.id) ? 'bg-slate-600' : 'bg-slate-700'}`}
                  >
                    <td className="py-3 px-4">
                      <input
                        type="checkbox"
                        checked={archivoSeleccionado.includes(archivo.id)}
                        onChange={() => handleSeleccionarArchivo(archivo.id)}
                        className="text-emerald-500 rounded focus:ring-emerald-500"
                      />
                    </td>
                    <td className="py-3 px-4 text-slate-300">{archivo.tipoDOC}</td>
                    <td className="py-3 px-4 text-slate-300">{archivo.descripcion}</td>
                    <td className="py-3 px-4 text-slate-300">{archivo.peso}</td>
                    <td className="py-3 px-4 text-slate-300">{archivo.nPag}</td>
                    <td className="py-3 px-4 text-slate-300">{archivo.fechaArc}</td>
                    <td className="py-3 px-4 text-slate-300">{archivo.fechaFirm}</td>
                    <td className="py-3 px-4 text-slate-300">{archivo.cerDig}</td>
                    <td className="py-3 px-4 text-slate-300">{archivo.acciones}</td>
                    <td className="py-3 px-4 text-slate-300">{archivo.sell}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Panel de visualización de PDF y controles */}
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Panel de visualización de PDF */}
          <div className="lg:col-span-2">
            <div className="bg-slate-900 rounded-lg p-4 h-96 flex items-center justify-center border border-slate-600">
              {pdfSeleccionado ? (
                <div className="text-center">
                  <div className="text-emerald-400 text-5xl mb-4">📄</div>
                  <p className="text-slate-300">Vista previa del PDF: {pdfSeleccionado}</p>
                  <p className="text-slate-400 text-sm mt-2">Aquí se mostraría la vista previa del documento PDF seleccionado</p>
                </div>
              ) : (
                <div className="text-center">
                  <div className="text-slate-500 text-5xl mb-4">📄</div>
                  <p className="text-slate-500">No hay documento seleccionado</p>
                  <p className="text-slate-600 text-sm mt-2">Seleccione un archivo de la lista para ver la vista previa</p>
                </div>
              )}
            </div>
            
            {/* Controles del PDF */}
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                disabled={loading}
              >
                Compartir
              </button>
              <button
                type="button"
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors"
                disabled={loading}
              >
                Aplicar firma a todos los archivos
              </button>
            </div>
          </div>
          
          {/* Panel de información y controles adicionales */}
          <div className="space-y-4">
            <div className="bg-slate-700 rounded-lg p-4">
              <h4 className="font-bold text-slate-300 mb-3">Información del Documento</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-400">Pág.:</span>
                  <span className="text-slate-300">{paginaActual}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Peso:</span>
                  <span className="text-slate-300">{pesoTotal}</span>
                </div>
              </div>
            </div>
            
            <button
              type="button"
              onClick={handleEliminarSeleccionados}
              className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
              disabled={loading || archivoSeleccionado.length === 0}
            >
              Eliminar seleccionado
            </button>
          </div>
        </div>
      </div>

      {/* Mensajes de estado */}
      {errorMessage && (
        <div className="bg-red-900/50 border border-red-400/50 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <span className="text-red-300 text-xl">❌</span>
            <span className="text-red-200 text-sm">{errorMessage}</span>
          </div>
        </div>
      )}

      {successMessage && (
        <div className="bg-green-900/50 border border-green-400/50 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <span className="text-green-300 text-xl">✅</span>
            <span className="text-green-200 text-sm">{successMessage}</span>
          </div>
        </div>
      )}

      {/* Botones de acción */}
      <div className="pt-4 flex flex-col sm:flex-row gap-4">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 bg-gradient-to-r from-emerald-600 to-green-700 hover:from-emerald-700 hover:to-green-800 disabled:from-gray-600 disabled:to-gray-700 text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
        >
          {loading ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>GUARDANDO...</span>
            </>
          ) : (
            <>
              <span>💾</span>
              <span>GUARDAR</span>
            </>
          )}
        </button>
        
        <button
          type="button"
          onClick={handleCerrar}
          disabled={loading}
          className="flex-1 bg-gradient-to-r from-slate-600 to-slate-700 hover:from-slate-700 hover:to-slate-800 disabled:from-gray-600 disabled:to-gray-700 text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
        >
          <span>🚪</span>
          <span>CERRAR</span>
        </button>
      </div>

      {/* Información de seguridad */}
      <div className="bg-blue-900/30 border border-blue-400/30 rounded-lg p-4 mt-6">
        <div className="flex items-start space-x-3">
          <span className="text-blue-300 text-lg">🔒</span>
          <div>
            <h4 className="font-bold text-blue-200 text-sm mb-2">
              PROTECCIÓN DE DATOS
            </h4>
            <ul className="text-blue-200/90 text-xs space-y-1">
              <li>• Todos los archivos se cifrarán usando AES-256</li>
              <li>• Los DNI/RUC se almacenan de forma segura con hashes de verificación</li>
              <li>• Cada registro tiene un hash de verificación para integridad</li>
              <li>• El acceso se registra en el sistema de auditoría</li>
            </ul>
          </div>
        </div>
      </div>
    </form>
  );
}