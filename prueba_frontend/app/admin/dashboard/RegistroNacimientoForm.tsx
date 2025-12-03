'use client';

import { useState, useEffect } from 'react';
import { api } from '../../../lib/api';

export default function RegistroNacimientoForm() {
  const [formData, setFormData] = useState({
    digitador: '',
    anio: new Date().getFullYear().toString(),
    n_libro: '',
    n_folio: '',
    fch_inscripcion: new Date().toISOString().split('T')[0],
    nom_nac: '',
    dni_nac: '',
    edad_nac: '', // Solo lectura, calculada automáticamente
    fch_nac: '',
    nom_padre: '',
    dni_padre: '',
    edad_padre: '',
    nom_madre: '',
    dni_madre: '',
    edad_madre: '',
    representante: '',
    dni_representante: '',
    edad_representante: '',
    observacion: ''
  });

  // Calcular la edad del nacido en tiempo real cuando cambia la fecha de nacimiento
  useEffect(() => {
    if (formData.fch_nac) {
      const fechaNacimiento = new Date(formData.fch_nac);
      const fechaActual = new Date();
      const diffTime = Math.abs(fechaActual.getTime() - fechaNacimiento.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      const diffYears = Math.floor(diffDays / 365.25);
      
      if (diffYears >= 0 && diffYears <= 150) {
        setFormData(prev => ({
          ...prev,
          edad_nac: diffYears.toString()
        }));
      }
    } else {
      // Si se limpia la fecha, también limpiar la edad
      setFormData(prev => ({
        ...prev,
        edad_nac: ''
      }));
    }
  }, [formData.fch_nac]);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    let processedValue = value;

    // Filtrar entradas según el tipo de campo
    switch (name) {
      case 'nom_nac':
      case 'nom_padre':
      case 'nom_madre':
      case 'representante':
        // Solo permitir letras y espacios, máximo 30 caracteres
        processedValue = value.replace(/[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/g, '').substring(0, 30);
        break;
      case 'dni_nac':
      case 'dni_padre':
      case 'dni_madre':
      case 'dni_representante':
        // Solo permitir números, máximo 8 dígitos
        processedValue = value.replace(/[^0-9]/g, '').substring(0, 8);
        break;
      case 'edad_padre':
      case 'edad_madre':
      case 'edad_representante':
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
    if (name === 'dni_nac' && processedValue.length > 0 && processedValue.length < 8) {
      setErrorMessage('El DNI del nacido debe tener 8 dígitos');
    } else if (name === 'dni_padre' && processedValue.length > 0 && processedValue.length < 8) {
      setErrorMessage('El DNI del padre debe tener 8 dígitos');
    } else if (name === 'dni_madre' && processedValue.length > 0 && processedValue.length < 8) {
      setErrorMessage('El DNI de la madre debe tener 8 dígitos');
    } else if ((name === 'nom_nac' || name === 'nom_padre' || name === 'nom_madre' || name === 'representante') && processedValue.length > 0 && processedValue.trim().length < 2) {
      setErrorMessage('Los nombres deben tener al menos 2 caracteres');
    } else if ((name === 'edad_padre' || name === 'edad_madre') && processedValue && parseInt(processedValue) < 18) {
      setErrorMessage('Los padres deben tener al menos 18 años. Si alguno es menor, se requiere un representante legal mayor de edad.');
    } else {
      // Limpiar mensaje de error si ya está correcto
      if (errorMessage.includes('DNI') || errorMessage.includes('nombres') || errorMessage.includes('al menos 18')) {
        setErrorMessage('');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validaciones
    
    // Validar nombre del nacido (máximo 30 letras)
    if (!formData.nom_nac) {
      setErrorMessage('Por favor complete los campos obligatorios (Nombre del nacido)');
      return;
    }
    
    // Validar que solo contenga letras y espacios, y máximo 30 caracteres
    const nombreRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]{1,30}$/;
    if (!nombreRegex.test(formData.nom_nac.trim())) {
      setErrorMessage('El nombre del nacido debe contener solo letras y espacios, con un máximo de 30 caracteres');
      return;
    }

    // Validar DNI del nacido (8 dígitos numéricos)
    if (!formData.dni_nac) {
      setErrorMessage('Por favor complete los campos obligatorios (DNI del nacido)');
      return;
    }
    
    if (formData.dni_nac.length !== 8 || !/^\d+$/.test(formData.dni_nac)) {
      setErrorMessage('El DNI del nacido debe tener exactamente 8 dígitos numéricos');
      return;
    }

    // Validar fecha de nacimiento
    if (!formData.fch_nac) {
      setErrorMessage('Por favor complete los campos obligatorios (Fecha de nacimiento)');
      return;
    }

    // Validar fecha de inscripción
    if (!formData.fch_inscripcion) {
      setErrorMessage('Por favor complete los campos obligatorios (Fecha de inscripción)');
      return;
    }

    // Validar DNI del padre (si se proporciona)
    if (formData.dni_padre && (formData.dni_padre.length !== 8 || !/^\d+$/.test(formData.dni_padre))) {
      setErrorMessage('El DNI del padre debe tener 8 dígitos numéricos (si se proporciona)');
      return;
    }

    // Validar DNI de la madre (si se proporciona)
    if (formData.dni_madre && (formData.dni_madre.length !== 8 || !/^\d+$/.test(formData.dni_madre))) {
      setErrorMessage('El DNI de la madre debe tener 8 dígitos numéricos (si se proporciona)');
      return;
    }

    // Validar que los padres tengan la mayoría de edad (18 años)
    let representanteRequerido = false;
    
    if (formData.edad_padre) {
      const edadPadre = parseInt(formData.edad_padre);
      if (isNaN(edadPadre) || edadPadre < 18) {
        representanteRequerido = true;
      }
    }
    
    if (formData.edad_madre) {
      const edadMadre = parseInt(formData.edad_madre);
      if (isNaN(edadMadre) || edadMadre < 18) {
        representanteRequerido = true;
      }
    }

    // Si se requiere representante, validar que esté proporcionado
    if (representanteRequerido) {
      if (!formData.representante || !formData.dni_representante || !formData.edad_representante) {
        setErrorMessage('Se requiere un representante legal mayor de edad ya que al menos uno de los padres es menor de 18 años');
        return;
      }

      // Validar nombre del representante
      if (!nombreRegex.test(formData.representante.trim())) {
        setErrorMessage('El nombre del representante debe contener solo letras y espacios, con un máximo de 30 caracteres');
        return;
      }

      // Validar DNI del representante
      if (formData.dni_representante.length !== 8 || !/^\d+$/.test(formData.dni_representante)) {
        setErrorMessage('El DNI del representante debe tener 8 dígitos numéricos');
        return;
      }

      // Validar edad del representante
      const edadRep = parseInt(formData.edad_representante);
      if (isNaN(edadRep) || edadRep < 18) {
        setErrorMessage('El representante debe ser mayor de edad (18 años o más)');
        return;
      }
    }

    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    // Calcular la edad del nacido en tiempo real si no está definida
    let edadNacido = formData.edad_nac;
    if (!edadNacido && formData.fch_nac) {
      const fechaNacimiento = new Date(formData.fch_nac);
      const fechaActual = new Date();
      const diffTime = Math.abs(fechaActual.getTime() - fechaNacimiento.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      const diffYears = Math.floor(diffDays / 365.25);
      edadNacido = diffYears.toString();
    }

    try {
      const response = await api.createRegistroNacimiento({
        ...formData,
        edad_nac: edadNacido,
        representante: representanteRequerido ? formData.representante : '',
        dni_representante: representanteRequerido ? formData.dni_representante : '',
        edad_representante: representanteRequerido ? formData.edad_representante : ''
      });

      if (response.success) {
        setSuccessMessage(response.message || 'Registro de nacimiento creado exitosamente');
        // Limpiar formulario
        setFormData({
          digitador: '',
          anio: new Date().getFullYear().toString(),
          n_libro: '',
          n_folio: '',
          fch_inscripcion: new Date().toISOString().split('T')[0],
          nom_nac: '',
          dni_nac: '',
          edad_nac: '',
          fch_nac: '',
          nom_padre: '',
          dni_padre: '',
          edad_padre: '',
          nom_madre: '',
          dni_madre: '',
          edad_madre: '',
          representante: '',
          dni_representante: '',
          edad_representante: '',
          observacion: ''
        });
      } else {
        setErrorMessage(response.error || 'Error al crear registro de nacimiento');
      }
    } catch (error: any) {
      setErrorMessage(error.message || 'Error de conexión con el servidor');
    } finally {
      setLoading(false);
    }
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
            👶 Nombre del Nacido *
          </label>
          <input
            type="text"
            name="nom_nac"
            value={formData.nom_nac}
            onChange={handleChange}
            placeholder="Nombre completo del nacido"
            className="w-full px-4 py-3 bg-white/10 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/50 transition-all"
            required
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-300 mb-3">
            📋 DNI del Nacido *
          </label>
          <input
            type="text"
            name="dni_nac"
            value={formData.dni_nac}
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
            🎂 Edad del Nacido
          </label>
          <input
            type="number"
            name="edad_nac"
            value={formData.edad_nac}
            onChange={handleChange}
            min="0"
            max="150"
            placeholder="Se calcula automáticamente"
            className="w-full px-4 py-3 bg-white/10 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/50 transition-all"
            disabled={true} // Solo lectura, se calcula automáticamente
          />
          <div className="text-xs text-slate-400 mt-1">Calculada a partir de la fecha de nacimiento</div>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-300 mb-3">
            📅 Fecha Nacimiento *
          </label>
          <input
            type="date"
            name="fch_nac"
            value={formData.fch_nac}
            onChange={handleChange}
            className="w-full px-4 py-3 bg-white/10 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/50 transition-all"
            required
            disabled={loading}
          />
        </div>

        <div className="md:col-span-3">
          <h4 className="font-bold text-slate-300 mb-4 pt-4 border-t border-slate-600">Datos del Padre</h4>
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-bold text-slate-300 mb-3">
            👨 Nombre del Padre
          </label>
          <input
            type="text"
            name="nom_padre"
            value={formData.nom_padre}
            onChange={handleChange}
            placeholder="Nombre completo del padre"
            className="w-full px-4 py-3 bg-white/10 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/50 transition-all"
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-300 mb-3">
            📋 DNI del Padre
          </label>
          <input
            type="text"
            name="dni_padre"
            value={formData.dni_padre}
            onChange={handleChange}
            placeholder="8 dígitos"
            maxLength={8}
            pattern="[0-9]{8}"
            className="w-full px-4 py-3 bg-white/10 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/50 transition-all"
            disabled={loading}
          />
          <div className="text-xs text-slate-400 mt-1">Formato: 8 dígitos numéricos</div>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-300 mb-3">
            🎂 Edad del Padre
          </label>
          <input
            type="number"
            name="edad_padre"
            value={formData.edad_padre}
            onChange={handleChange}
            min="15"
            max="150"
            placeholder="Edad en años"
            className="w-full px-4 py-3 bg-white/10 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/50 transition-all"
            disabled={loading}
          />
        </div>

        <div className="md:col-span-3">
          <h4 className="font-bold text-slate-300 mb-4 pt-4 border-t border-slate-600">Datos de la Madre</h4>
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-bold text-slate-300 mb-3">
            👩 Nombre de la Madre
          </label>
          <input
            type="text"
            name="nom_madre"
            value={formData.nom_madre}
            onChange={handleChange}
            placeholder="Nombre completo de la madre"
            className="w-full px-4 py-3 bg-white/10 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/50 transition-all"
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-300 mb-3">
            📋 DNI de la Madre
          </label>
          <input
            type="text"
            name="dni_madre"
            value={formData.dni_madre}
            onChange={handleChange}
            placeholder="8 dígitos"
            maxLength={8}
            pattern="[0-9]{8}"
            className="w-full px-4 py-3 bg-white/10 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/50 transition-all"
            disabled={loading}
          />
          <div className="text-xs text-slate-400 mt-1">Formato: 8 dígitos numéricos</div>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-300 mb-3">
            🎂 Edad de la Madre
          </label>
          <input
            type="number"
            name="edad_madre"
            value={formData.edad_madre}
            onChange={handleChange}
            min="15"
            max="150"
            placeholder="Edad en años"
            className="w-full px-4 py-3 bg-white/10 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/50 transition-all"
            disabled={loading}
          />
        </div>

        {/* Campos del Representante - Solo visibles si se requiere */}
        {(parseInt(formData.edad_padre) < 18 || parseInt(formData.edad_madre) < 18) && (
          <>
            <div className="md:col-span-3">
              <h4 className="font-bold text-slate-300 mb-4 pt-4 border-t border-slate-600">Datos del Representante Legal</h4>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-bold text-slate-300 mb-3">
                👤 Nombre del Representante *
              </label>
              <input
                type="text"
                name="representante"
                value={formData.representante}
                onChange={handleChange}
                placeholder="Nombre completo del representante"
                className="w-full px-4 py-3 bg-white/10 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/50 transition-all"
                required
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-300 mb-3">
                📋 DNI del Representante *
              </label>
              <input
                type="text"
                name="dni_representante"
                value={formData.dni_representante}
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
                🎂 Edad del Representante *
              </label>
              <input
                type="number"
                name="edad_representante"
                value={formData.edad_representante}
                onChange={handleChange}
                min="18"
                max="150"
                placeholder="Edad en años"
                className="w-full px-4 py-3 bg-white/10 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/50 transition-all"
                required
                disabled={loading}
              />
            </div>
          </>
        )}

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

      {/* Botón de envío */}
      <div className="pt-4">
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-emerald-600 to-green-700 hover:from-emerald-700 hover:to-green-800 disabled:from-gray-600 disabled:to-gray-700 text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
        >
          {loading ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>CREANDO REGISTRO...</span>
            </>
          ) : (
            <>
              <span>➕</span>
              <span>CREAR REGISTRO DE NACIMIENTO</span>
            </>
          )}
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