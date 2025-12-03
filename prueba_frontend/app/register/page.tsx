'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { validateObject, registerValidationRules } from '@/lib/validation';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    dni: '',
    nombre: '',
    email: '',
    telefono: '',
    documento_frontal: null as File | null,
    documento_reverso: null as File | null,
    documento_pdf: null as File | null
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [tipoDocumento, setTipoDocumento] = useState<'pdf' | 'foto' | null>(null);
  const [emailExists, setEmailExists] = useState(false);
  const [dniExists, setDniExists] = useState(false);
  const [phoneExists, setPhoneExists] = useState(false);
  const buttonClass = "w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 disabled:cursor-not-allowed flex items-center justify-center space-x-2 shadow-lg";
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, files } = e.target;
    if (files && files.length > 0) {
      setFormData({
        ...formData,
        [name]: files[0]
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
    setError('');
    // Reset existence checks when user changes input
    if (name === 'email') {
      setEmailExists(false);
    } else if (name === 'dni') {
      setDniExists(false);
    } else if (name === 'telefono') {
      setPhoneExists(false);
    }
  };

  const checkEmailExists = async () => {
    if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) return;

    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

      // Inicializar CSRF token si no existe
      const getCsrfToken = () => {
        if (typeof document === 'undefined') return null;
        const token = document.cookie.split('; ').find(row => row.startsWith('XSRF-TOKEN='));
        return token ? decodeURIComponent(token.split('=')[1]) : null;
      };

      let csrfToken = getCsrfToken();
      if (!csrfToken) {
        await fetch(`${API_BASE_URL}/sanctum/csrf-cookie`, { credentials: 'include' });
        csrfToken = getCsrfToken();
      }

      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (csrfToken) {
        headers['X-XSRF-TOKEN'] = csrfToken;
      }

      const response = await fetch(`${API_BASE_URL}/api/check-email-exists`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ email: formData.email }),
        credentials: 'include',
      });

      if (!response.ok) {
        console.error('Response not ok:', response.status, response.statusText);
        return;
      }

      const data = await response.json();
      if (data.success) {
        setEmailExists(data.exists);
        console.log('Email exists check:', data.exists); // Debug
      }
    } catch (err) {
      console.error('Error checking email:', err);
    }
  };

  const checkDniExists = async () => {
    if (!formData.dni || formData.dni.length !== 8 || !/^[0-9]+$/.test(formData.dni)) return;

    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

      const getCsrfToken = () => {
        if (typeof document === 'undefined') return null;
        const token = document.cookie.split('; ').find(row => row.startsWith('XSRF-TOKEN='));
        return token ? decodeURIComponent(token.split('=')[1]) : null;
      };

      let csrfToken = getCsrfToken();
      if (!csrfToken) {
        await fetch(`${API_BASE_URL}/sanctum/csrf-cookie`, { credentials: 'include' });
        csrfToken = getCsrfToken();
      }

      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (csrfToken) {
        headers['X-XSRF-TOKEN'] = csrfToken;
      }

      const response = await fetch(`${API_BASE_URL}/api/check-dni-exists`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ dni: formData.dni }),
        credentials: 'include',
      });

      if (!response.ok) {
        console.error('DNI check response not ok:', response.status);
        return;
      }

      const data = await response.json();
      if (data.success) {
        setDniExists(data.exists);
      }
    } catch (err) {
      console.error('Error checking DNI:', err);
    }
  };

  const checkPhoneExists = async () => {
    if (!formData.telefono || formData.telefono.length < 7) return;

    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

      const getCsrfToken = () => {
        if (typeof document === 'undefined') return null;
        const token = document.cookie.split('; ').find(row => row.startsWith('XSRF-TOKEN='));
        return token ? decodeURIComponent(token.split('=')[1]) : null;
      };

      let csrfToken = getCsrfToken();
      if (!csrfToken) {
        await fetch(`${API_BASE_URL}/sanctum/csrf-cookie`, { credentials: 'include' });
        csrfToken = getCsrfToken();
      }

      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (csrfToken) {
        headers['X-XSRF-TOKEN'] = csrfToken;
      }

      const response = await fetch(`${API_BASE_URL}/api/check-phone-exists`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ telefono: formData.telefono }),
        credentials: 'include',
      });

      if (!response.ok) {
        console.error('Phone check response not ok:', response.status);
        return;
      }

      const data = await response.json();
      if (data.success) {
        setPhoneExists(data.exists);
      }
    } catch (err) {
      console.error('Error checking phone:', err);
    }
  };

  const validateForm = () => {
    console.log('validateForm called');
    // Validación básica
    const basicValidation = validateObject({
      dni: formData.dni,
      nombre: formData.nombre,
      email: formData.email,
      telefono: formData.telefono
    }, {
      dni: registerValidationRules.dni,
      nombre: registerValidationRules.nombre,
      email: registerValidationRules.email,
      telefono: registerValidationRules.telefono
    });
    console.log('basicValidation:', basicValidation);

    if (!basicValidation.valid) {
      const errorMessages = Array.isArray(basicValidation.errors)
        ? basicValidation.errors
        : Object.values(basicValidation.errors).flat();
      setError(errorMessages.join(', '));
      console.log('basic validation failed:', errorMessages.join(', '));
      return false;
    }

    // Validación de existencia
    if (dniExists) {
      setError('Ya existe una cuenta registrada con este DNI.');
      console.log('DNI exists');
      return false;
    }

    if (emailExists) {
      setError('El gmail ya ha sido utilizado. Por favor utilizar otro gmail.');
      console.log('Email exists');
      return false;
    }

    if (phoneExists) {
      setError('El numero telefonico ya es utilizado. Por favor optar por otro numero telefonico.');
      console.log('Phone exists');
      return false;
    }

    console.log('validateForm passed');
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('handleSubmit called');

    if (!(await validateForm())) {
      console.log('validateForm failed');
      return;
    }

    console.log('showing modal');
    setShowModal(true);
  };

  const canSubmit = !dniExists && !emailExists && !phoneExists && formData.dni && formData.nombre && formData.email && formData.telefono;

  const handleConfirmRegistration = async () => {
    setLoading(true);
    setShowModal(false);

    try {
      // Inicializar CSRF token
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      console.log('API_BASE_URL:', API_BASE_URL);

      // Probar conexión básica primero
      try {
        const testResponse = await fetch(`${API_BASE_URL}/api/health`, { credentials: 'include' });
        console.log('Health check status:', testResponse.status);
      } catch (e) {
        console.error('Health check failed:', e);
      }

      const csrfResponse = await fetch(`${API_BASE_URL}/sanctum/csrf-cookie`, { credentials: 'include' });
      console.log('CSRF response status:', csrfResponse.status);

      if (!csrfResponse.ok) {
        throw new Error(`CSRF fetch failed: ${csrfResponse.status}`);
      }

      // Preparar FormData para archivos
      const formDataToSend = new FormData();
      formDataToSend.append('dni', formData.dni);
      formDataToSend.append('nombre', formData.nombre);
      formDataToSend.append('email', formData.email);
      formDataToSend.append('telefono', formData.telefono);

      if (formData.documento_pdf) {
        formDataToSend.append('documento_pdf', formData.documento_pdf);
      } else if (formData.documento_frontal && formData.documento_reverso) {
        formDataToSend.append('documento_frontal', formData.documento_frontal);
        formDataToSend.append('documento_reverso', formData.documento_reverso);
      }

      // Obtener CSRF token
      const getCsrfToken = () => {
        if (typeof document === 'undefined') return null;
        const token = document.cookie.split('; ').find(row => row.startsWith('XSRF-TOKEN='));
        return token ? decodeURIComponent(token.split('=')[1]) : null;
      };

      const headers: Record<string, string> = {};
      const csrfToken = getCsrfToken();
      if (csrfToken) {
        headers['X-XSRF-TOKEN'] = csrfToken;
      }

      console.log('Enviando solicitud a:', `${API_BASE_URL}/api/register-solicitud`);
      console.log('Headers:', headers);
      console.log('FormData keys:', Array.from(formDataToSend.keys()));

      const response = await fetch(`${API_BASE_URL}/api/register-solicitud`, {
        method: 'POST',
        headers,
        body: formDataToSend,
        credentials: 'include',
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: response.statusText }));
        console.error('Error response:', errorData);
        throw new Error(errorData.message || `Error ${response.status}`);
      }

      const data = await response.json();

       if (data.success) {
         setSuccessMessage(data.message || 'Su solicitud ha sido enviada correctamente. Recibirá un email de confirmación en los próximos minutos para continuar el proceso.');
         // No redirigir, esperar confirmación por email
       } else if (data.redirect_to_login) {
         // DNI ya existe, redirigir al login inmediatamente
         router.push('/login');
       }
    } catch (err: any) {
      // Si el backend devuelve errores de validación, mostrarlos individualmente
      if (err && err.details && err.details.errors) {
        const errors = err.details.errors;
        const messages = Object.values(errors).flat().join(' ');
        setError(messages);
      } else {
        setError(err.message || 'Error de conexión con el servidor');
      }
    } finally {
      setLoading(false);
    }
  };

  if (successMessage) {
    return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4">
      <div className="w-full max-w-4xl">
          <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 p-8 text-center">
            <div className="text-center mb-8 relative">
              <div className="logo-container">
                <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-lg">
                  <span className="text-white text-xl font-bold">✓</span>
                </div>
                <div className="wave wave1" style={{borderColor: 'rgba(16, 185, 129, 0.6)'}}></div>
                <div className="wave wave2" style={{borderColor: 'rgba(16, 185, 129, 0.5)'}}></div>
                <div className="wave wave3" style={{borderColor: 'rgba(16, 185, 129, 0.3)'}}></div>
              </div>
            </div>

            <h2 className="text-2xl font-bold text-gray-800 mb-2">¡Solicitud Recibida!</h2>
            <p className="text-gray-600 mb-4">{successMessage}</p>
            <p className="text-sm text-gray-500">Serás redirigido al login en unos segundos...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4">
      <div className="w-full max-w-4xl">
        <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 p-6">
          <div className="text-center mb-8 relative">
            <div className="logo-container">
              <div className="w-16 h-16 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full flex items-center justify-center mx-auto shadow-lg">
                <span className="text-white text-xl font-bold">S</span>
              </div>
              <div className="wave wave1"></div>
              <div className="wave wave2"></div>
              <div className="wave wave3"></div>
            </div>
          </div>

          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Solicitud de Registro</h2>
            <p className="text-gray-600">Completa tu información para crear una cuenta</p>
          </div>
          <p className="text-center text-gray-600 mb-6">
            Inicie su solicitud de acceso al Sistema Nacional de Registro Civil. Será revisada por un administrador.
          </p>

          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
               <div className="grid grid-cols-2 gap-4">
                 <div>
                   <label htmlFor="dni" className="block text-sm font-medium text-gray-700 mb-1">
                     DNI
                   </label>
                   <input
                     key="dni"
                     type="text"
                     name="dni"
                     value={formData.dni}
                     onChange={handleChange}
                     onBlur={checkDniExists}
                     placeholder="12345678"
                     className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/50 transition-all"
                     required
                     maxLength={8}
                   />
                   {dniExists && (
                     <p className="text-red-400 text-sm mt-1">Ya existe una cuenta registrada con este DNI.</p>
                   )}
                   <p className="text-xs text-gray-500 mt-1">8 dígitos numéricos</p>
                 </div>
                 <div>
                   <label htmlFor="telefono" className="block text-sm font-medium text-gray-700 mb-1">
                     Número Telefónico
                   </label>
                   <input
                     key="telefono"
                     type="tel"
                     name="telefono"
                     value={formData.telefono}
                     onChange={handleChange}
                     onBlur={checkPhoneExists}
                     placeholder="+51 999 999 999"
                     className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/50 transition-all"
                     required
                   />
                   {phoneExists && (
                     <p className="text-red-400 text-sm mt-1">El numero telefonico ya es utilizado.</p>
                   )}
                   <p className="text-xs text-gray-500 mt-1">Para contacto en caso de dudas</p>
                 </div>
               </div>
               <div>
                 <label htmlFor="nombre" className="block text-sm font-medium text-gray-700 mb-1">
                   Nombre Completo
                 </label>
                 <input
                   key="nombre"
                   type="text"
                   name="nombre"
                   value={formData.nombre}
                   onChange={handleChange}
                   placeholder="Tu nombre completo"
                   className="w-full px-4 py-3 bg-gray-100 border border-gray-400 rounded-lg text-gray-900 placeholder-gray-600 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/50 transition-all shadow-sm"
                   required
                 />
                 <p className="text-xs text-gray-500 mt-1">Solo letras y espacios</p>
               </div>
               <div>
                 <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                   Correo Electrónico
                 </label>
                 <input
                   key="email"
                   type="email"
                   name="email"
                   value={formData.email}
                   onChange={handleChange}
                   onBlur={checkEmailExists}
                   placeholder="tu@email.com"
                   className="w-full px-4 py-3 bg-gray-100 border border-gray-400 rounded-lg text-gray-900 placeholder-gray-600 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/50 transition-all shadow-sm"
                   required
                 />
                 {emailExists && (
                   <p className="text-red-400 text-sm mt-1">El gmail ya ha sido utilizado.</p>
                 )}
                 <p className="text-xs text-gray-500 mt-1">Será usado solo para confirmación</p>
               </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Documento de Identidad
              </label>
              <p className="text-xs text-gray-600 mb-4">
                Selecciona el tipo de documento que deseas subir.
              </p>
              <div className="flex gap-4 mb-4">
                <button
                  type="button"
                  onClick={() => setTipoDocumento('pdf')}
                  className={`px-4 py-2 rounded-lg border transition-all ${
                    tipoDocumento === 'pdf'
                      ? 'bg-cyan-500 text-white border-cyan-500'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-cyan-500'
                  }`}
                >
                  Subir Documento PDF
                </button>
                <button
                  type="button"
                  onClick={() => setTipoDocumento('foto')}
                  className={`px-4 py-2 rounded-lg border transition-all ${
                    tipoDocumento === 'foto'
                      ? 'bg-cyan-500 text-white border-cyan-500'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-cyan-500'
                  }`}
                >
                  Subir Fotos (Frontal y Reverso)
                </button>
              </div>
              <div>
                {tipoDocumento === 'pdf' && (
                  <div>
                    <label htmlFor="documento_pdf" className="block text-sm text-gray-600 mb-1">
                      Documento en PDF
                    </label>
                    <input
                      id="documento_pdf"
                      name="documento_pdf"
                      type="file"
                      accept=".pdf"
                      onChange={handleChange}
                      className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all shadow-sm"
                      disabled={loading}
                    />
                  </div>
                )}
                {tipoDocumento === 'foto' && (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="documento_frontal" className="block text-sm text-gray-600 mb-1">
                        Foto Frontal
                      </label>
                      <input
                        id="documento_frontal"
                        name="documento_frontal"
                        type="file"
                        accept="image/*"
                        onChange={handleChange}
                        className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all shadow-sm"
                        disabled={loading}
                      />
                    </div>
                    <div>
                      <label htmlFor="documento_reverso" className="block text-sm text-gray-600 mb-1">
                        Foto Reverso
                      </label>
                      <input
                        id="documento_reverso"
                        name="documento_reverso"
                        type="file"
                        accept="image/*"
                        onChange={handleChange}
                        className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all shadow-sm"
                        disabled={loading}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          <button
            type="submit"
            disabled={!canSubmit}
            className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 disabled:cursor-not-allowed flex items-center justify-center space-x-2 shadow-lg"
          >
              {loading ? 'Enviando Solicitud...' : 'Enviar Solicitud de Registro'}
            </button>
          </form>

          <div className="mt-4 text-center">
            <p className="text-sm text-gray-600">
              ¿Ya tiene una cuenta?{' '}
              <Link href="/login" className="text-blue-600 hover:text-blue-500 font-medium">
                Inicie sesión aquí
              </Link>
            </p>
          </div>


        </div>
      </div>

      {/* Modal de Confirmación */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center px-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Por favor, revise todos sus datos
            </h3>
            <p className="text-gray-600 mb-6">
              Para evitar conflictos con su solicitud, asegúrese que todos sus datos
              sean correctos antes de continuar. Usted es responsable de la veracidad de la
              información proporcionada.
            </p>
            
            <div className="space-y-2 mb-6 p-4 bg-gray-50 rounded-md">
              <p><strong>DNI:</strong> {formData.dni}</p>
              <p><strong>Nombre:</strong> {formData.nombre}</p>
              <p><strong>Email:</strong> {formData.email}</p>
              <p><strong>Teléfono:</strong> {formData.telefono}</p>
              <p><strong>Documento:</strong> {
                formData.documento_pdf ? 'PDF subido' :
                (formData.documento_frontal && formData.documento_reverso) ? 'Frontal + Reverso subidos' :
                'Pendiente'
              }</p>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmRegistration}
                disabled={loading}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-bold rounded-lg transition-all duration-300 flex items-center justify-center shadow-lg"
              >
                {loading ? 'Procesando...' : 'He revisado mis datos y son correctos'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}