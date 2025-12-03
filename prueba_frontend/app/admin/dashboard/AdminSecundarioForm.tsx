'use client';

import { useState } from 'react';
import { api } from '../../../lib/api';

export default function AdminSecundarioForm() {
  const [formData, setFormData] = useState({
    dni: '',
    telefono: ''
  });
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    // Limpiar mensajes cuando se cambia el formulario
    setSuccessMessage('');
    setErrorMessage('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validaciones
    if (!formData.dni || !formData.telefono) {
      setErrorMessage('Por favor complete todos los campos obligatorios');
      return;
    }

    if (formData.dni.length !== 8 || !/^\d+$/.test(formData.dni)) {
      setErrorMessage('El DNI debe tener exactamente 8 dígitos numéricos');
      return;
    }

    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const response = await api.createAdminSecundario({
        dni: formData.dni,
        telefono: formData.telefono
      });

      if (response.success) {
        setSuccessMessage(response.message || 'Administrador secundario creado exitosamente');
        // Limpiar formulario
        setFormData({
          dni: '',
          telefono: ''
        });
      } else {
        setErrorMessage(response.error || 'Error al crear administrador secundario');
      }
    } catch (error: any) {
      if (error.message.includes('403')) {
        setErrorMessage('Acceso denegado: Solo el admin principal puede crear administradores secundarios');
      } else if (error.message.includes('422')) {
        setErrorMessage('Error de validación: Por favor revise los datos ingresados');
      } else {
        setErrorMessage(error.message || 'Error de conexión con el servidor');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-bold text-slate-300 mb-3">
            📋 Número de DNI *
          </label>
          <input
            type="text"
            name="dni"
            value={formData.dni}
            onChange={handleChange}
            placeholder="Ingrese 8 dígitos"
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
            📞 Teléfono de Contacto *
          </label>
          <input
            type="tel"
            name="telefono"
            value={formData.telefono}
            onChange={handleChange}
            placeholder="+51 XXX XXX XXX"
            className="w-full px-4 py-3 bg-white/10 border border-slate-500 rounded-lg text-white placeholder-slate-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-400/50 transition-all"
            required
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
              <span>CREANDO ADMINISTRADOR...</span>
            </>
          ) : (
            <>
              <span>➕</span>
              <span>CREAR ADMINISTRADOR SECUNDARIO</span>
            </>
          )}
        </button>
      </div>

      {/* Información de seguridad */}
      <div className="bg-blue-900/30 border border-blue-400/30 rounded-lg p-4 mt-6">
        <div className="flex items-start space-x-3">
          <span className="text-blue-300 text-lg">ℹ️</span>
          <div>
            <h4 className="font-bold text-blue-200 text-sm mb-2">
              INFORMACIÓN IMPORTANTE
            </h4>
            <ul className="text-blue-200/90 text-xs space-y-1">
              <li>• El sistema generará automáticamente un correo único: adminXXXXX@registrocivil.gob</li>
              <li>• La contraseña por defecto será: registrocivil123</li>
              <li>• El nuevo administrador deberá cambiar su contraseña en el primer acceso</li>
              <li>• El DNI proporcionado será único para este administrador</li>
              <li>• El acceso se registrará en el sistema de auditoría</li>
            </ul>
          </div>
        </div>
      </div>
    </form>
  );
}