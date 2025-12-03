'use client';

import { useState, useEffect } from 'react';
import { api } from '../../../lib/api';

export default function RegistroMatrimonioForm() {
  const [formData, setFormData] = useState({
    digitador: '',
    anio: new Date().getFullYear().toString(),
    n_libro: '',
    n_folio: '',
    fch_inscripcion: new Date().toISOString().split('T')[0],
    fch_matrimonio: new Date().toISOString().split('T')[0],
    nom_novio: '',
    dni_novio: '',
    edad_novio: '',
    nom_novia: '',
    dni_novia: '',
    edad_novia: '',
    observacion: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    let processedValue = value;

    // Filtrar entradas según el tipo de campo
    switch (name) {
      case 'nom_novio':
      case 'nom_novia':
        // Solo permitir letras y espacios, máximo 30 caracteres
        processedValue = value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g, '').substring(0, 30);
        break;
      case 'dni_novio':
      case 'dni_novia':
        // Solo permitir números, máximo 8 dígitos
        processedValue = value.replace(/[^0-9]/g, '').substring(0, 8);
        break;
      case 'edad_novio':
      case 'edad_novia':
        // Solo permitir números, máximo de 150
        processedValue = value.replace(/[^0-9]/g, '');
        if (parseInt(processedValue) > 150) {
          processedValue = '150';
        }
        break;
      case 'digitador':
        // Permitir letras, números y espacios, máximo 50 caracteres
        processedValue = value.replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ\s]/g, '').substring(0, 50);
        break;
      case 'n_libro':
      case 'n_folio':
        // Permitir letras, números y guiones, máximo 50 caracteres
        processedValue = value.replace(/[^a-zA-Z0-9\-_]/g, '').substring(0, 50);
        break;
      case 'observacion':
        // Permitir texto más extenso, máximo 500 caracteres
        processedValue = value.substring(0, 500);
        break;
    }

    setFormData({
      ...formData,
      [name]: processedValue
    });

    // Limpiar mensajes cuando se cambia el formulario
    setSuccessMessage('');
    setErrorMessage('');

    // Validaciones en tiempo real para advertencias
    if (name === 'dni_novio' && processedValue.length > 0 && processedValue.length < 8) {
      setErrorMessage('El DNI del novio debe tener 8 dígitos');
    } else if (name === 'dni_novia' && processedValue.length > 0 && processedValue.length < 8) {
      setErrorMessage('El DNI de la novia debe tener 8 dígitos');
    } else if ((name === 'nom_novio' || name === 'nom_novia') && processedValue.length > 0 && processedValue.trim().length < 2) {
      setErrorMessage('Los nombres deben tener al menos 2 caracteres');
    } else {
      // Limpiar mensaje de error si ya está correcto
      if (errorMessage.includes('DNI') || errorMessage.includes('nombres')) {
        setErrorMessage('');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validaciones
    if (!formData.nom_novio || !formData.dni_novio || !formData.fch_matrimonio || !formData.fch_inscripcion) {
      setErrorMessage('Por favor complete los campos obligatorios (Nombre del novio, DNI del novio, Fecha de matrimonio e Inscripción)');
      return;
    }

    if (!formData.nom_novia || !formData.dni_novia) {
      setErrorMessage('Por favor complete los datos de la novia (Nombre y DNI)');
      return;
    }

    if (formData.dni_novio.length !== 8 || !/^\d+$/.test(formData.dni_novio)) {
      setErrorMessage('El DNI del novio debe tener exactamente 8 dígitos numéricos');
      return;
    }

    if (formData.dni_novia.length !== 8 || !/^\d+$/.test(formData.dni_novia)) {
      setErrorMessage('El DNI de la novia debe tener exactamente 8 dígitos numéricos');
      return;
    }

    // Validar que los nombres solo contengan letras y espacios, y máximo 30 caracteres
    const nombreRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]{1,30}$/;
    if (!nombreRegex.test(formData.nom_novio.trim())) {
      setErrorMessage('El nombre del novio debe contener solo letras y espacios, con un máximo de 30 caracteres');
      return;
    }

    if (!nombreRegex.test(formData.nom_novia.trim())) {
      setErrorMessage('El nombre de la novia debe contener solo letras y espacios, con un máximo de 30 caracteres');
      return;
    }

    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const response = await api.createRegistroMatrimonio(formData);

      if (response.success) {
        setSuccessMessage(response.message || 'Registro de matrimonio creado exitosamente');
        // Limpiar formulario
        setFormData({
          digitador: '',
          anio: new Date().getFullYear().toString(),
          n_libro: '',
          n_folio: '',
          fch_inscripcion: new Date().toISOString().split('T')[0],
          fch_matrimonio: new Date().toISOString().split('T')[0],
          nom_novio: '',
          dni_novio: '',
          edad_novio: '',
          nom_novia: '',
          dni_novia: '',
          edad_novia: '',
          observacion: ''
        });
      } else {
        setErrorMessage(response.error || 'Error al crear registro de matrimonio');
      }
    } catch (error: any) {
      setErrorMessage(error.message || 'Error de conexión con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const handleCerrar = () => {
    // Limpiar el formulario y salir
    setFormData({
      digitador: '',
      anio: new Date().getFullYear().toString(),
      n_libro: '',
      n_folio: '',
      fch_inscripcion: new Date().toISOString().split('T')[0],
      fch_matrimonio: new Date().toISOString().split('T')[0],
      nom_novio: '',
      dni_novio: '',
      edad_novio: '',
      nom_novia: '',
      dni_novia: '',
      edad_novia: '',
      observacion: ''
    });
    setSuccessMessage('');
    setErrorMessage('');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div>
          <label className="block text-sm font-bold text-slate-300 mb-3">
            👤 Digitador
          </label>
          <input
            type="text"
            name="digitador"
            value={formData.digitador}
            onChange={handleChange}
            placeholder="Nombre del digitador"
            className="w-full px-4 py-3 bg-white/10 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/50 transition-all"
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-300 mb-3">
            📅 Año *
          </label>
          <input
            type="number"
            name="anio"
            value={formData.anio}
            onChange={handleChange}
            min="1900"
            max={new Date().getFullYear()}
            className="w-full px-4 py-3 bg-white/10 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/50 transition-all"
            required
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-300 mb-3">
            📖 N° Libro
          </label>
          <input
            type="text"
            name="n_libro"
            value={formData.n_libro}
            onChange={handleChange}
            placeholder="Número de libro"
            className="w-full px-4 py-3 bg-white/10 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/50 transition-all"
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-300 mb-3">
            📑 N° Folio
          </label>
          <input
            type="text"
            name="n_folio"
            value={formData.n_folio}
            onChange={handleChange}
            placeholder="Número de folio"
            className="w-full px-4 py-3 bg-white/10 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/50 transition-all"
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-300 mb-3">
            📅 Fecha Inscripción *
          </label>
          <input
            type="date"
            name="fch_inscripcion"
            value={formData.fch_inscripcion}
            onChange={handleChange}
            className="w-full px-4 py-3 bg-white/10 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/50 transition-all"
            required
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-300 mb-3">
            💍 Fecha Matrimonio *
          </label>
          <input
            type="date"
            name="fch_matrimonio"
            value={formData.fch_matrimonio}
            onChange={handleChange}
            className="w-full px-4 py-3 bg-white/10 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/50 transition-all"
            required
            disabled={loading}
          />
        </div>

        <div className="md:col-span-3">
          <h4 className="font-bold text-slate-300 mb-4 pt-4 border-t border-slate-600">Datos del Novio</h4>
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-bold text-slate-300 mb-3">
            👨 Nombre del Novio *
          </label>
          <input
            type="text"
            name="nom_novio"
            value={formData.nom_novio}
            onChange={handleChange}
            placeholder="Nombre completo del novio"
            className="w-full px-4 py-3 bg-white/10 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/50 transition-all"
            required
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-300 mb-3">
            📋 DNI del Novio *
          </label>
          <input
            type="text"
            name="dni_novio"
            value={formData.dni_novio}
            onChange={handleChange}
            placeholder="8 dígitos"
            maxLength={8}
            pattern="[0-9]{8}"
            className="w-full px-4 py-3 bg-white/10 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/50 transition-all"
            required
            disabled={loading}
          />
          <div className="text-xs text-slate-400 mt-1">Formato: 8 dígitos numéricos</div>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-300 mb-3">
            🎂 Edad del Novio
          </label>
          <input
            type="number"
            name="edad_novio"
            value={formData.edad_novio}
            onChange={handleChange}
            min="15"
            max="150"
            placeholder="Edad en años"
            className="w-full px-4 py-3 bg-white/10 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/50 transition-all"
            disabled={loading}
          />
        </div>

        <div className="md:col-span-3">
          <h4 className="font-bold text-slate-300 mb-4 pt-4 border-t border-slate-600">Datos de la Novia</h4>
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-bold text-slate-300 mb-3">
            👰 Nombre de la Novia *
          </label>
          <input
            type="text"
            name="nom_novia"
            value={formData.nom_novia}
            onChange={handleChange}
            placeholder="Nombre completo de la novia"
            className="w-full px-4 py-3 bg-white/10 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/50 transition-all"
            required
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-300 mb-3">
            📋 DNI de la Novia *
          </label>
          <input
            type="text"
            name="dni_novia"
            value={formData.dni_novia}
            onChange={handleChange}
            placeholder="8 dígitos"
            maxLength={8}
            pattern="[0-9]{8}"
            className="w-full px-4 py-3 bg-white/10 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/50 transition-all"
            required
            disabled={loading}
          />
          <div className="text-xs text-slate-400 mt-1">Formato: 8 dígitos numéricos</div>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-300 mb-3">
            🎂 Edad de la Novia
          </label>
          <input
            type="number"
            name="edad_novia"
            value={formData.edad_novia}
            onChange={handleChange}
            min="15"
            max="150"
            placeholder="Edad en años"
            className="w-full px-4 py-3 bg-white/10 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/50 transition-all"
            disabled={loading}
          />
        </div>

        <div className="md:col-span-3">
          <label className="block text-sm font-bold text-slate-300 mb-3">
            📝 Observaciones
          </label>
          <textarea
            name="observacion"
            value={formData.observacion}
            onChange={handleChange}
            placeholder="Observaciones adicionales"
            rows={3}
            className="w-full px-4 py-3 bg-white/10 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/50 transition-all"
            disabled={loading}
          />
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
              <li>• Todos los datos personales se cifrarán usando AES-256</li>
              <li>• Los DNI se almacenan de forma segura con hashes de verificación</li>
              <li>• Cada registro tiene un hash de verificación para integridad</li>
              <li>• El acceso se registra en el sistema de auditoría</li>
            </ul>
          </div>
        </div>
      </div>
    </form>
  );
}