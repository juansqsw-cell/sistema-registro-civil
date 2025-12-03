'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import Link from 'next/link';

export default function SetPasswordPage() {
  const params = useParams();
  const router = useRouter();
  const token = params.token as string;

  const [formData, setFormData] = useState({
    password: '',
    password_confirmation: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.password.length < 12) {
      setError('La contraseña debe tener al menos 12 caracteres');
      return;
    }

    if (formData.password !== formData.password_confirmation) {
      setError('Las contraseñas no coinciden');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await api.init(); // Ensure CSRF token
      const response = await api.post(`/set-password/${token}`, {
        password: formData.password,
        password_confirmation: formData.password_confirmation
      });

      if (response.success) {
        setSuccess(true);
        setTimeout(() => {
          router.push('/login');
        }, 3000);
      } else {
        setError(response.message || 'Error al establecer la contraseña');
      }
    } catch (err: any) {
      if (err.details?.redirect_to_login) {
        router.push('/login');
        return;
      }
      setError(err.message || 'Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 p-8 max-w-md w-full text-center">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-500/20 mb-4">
            <span className="text-3xl">✅</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">¡Contraseña Establecida!</h2>
          <p className="text-gray-600 mb-6">
            Su cuenta ha sido activada correctamente.
            <br />
            Redirigiendo al inicio de sesión...
          </p>
          <Link
            href="/login"
            className="inline-block bg-cyan-500 hover:bg-cyan-600 text-white font-bold py-2 px-6 rounded-lg transition-colors"
          >
            Ir al Login ahora
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 p-8 max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Establecer Contraseña
          </h1>
          <p className="text-gray-600">
            Cree una contraseña segura para su cuenta
          </p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-center space-x-3">
            <span className="text-red-600 text-xl">❌</span>
            <span className="text-red-700 text-sm">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-white text-sm font-semibold mb-2">
              Nueva Contraseña
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Mínimo 12 caracteres"
                className="w-full px-4 py-3 bg-gray-100 border border-gray-400 rounded-lg text-gray-900 placeholder-gray-600 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/50 transition-all pr-12 shadow-sm"
                required
                minLength={12}
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-blue-200 hover:text-white transition-colors"
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-white text-sm font-semibold mb-2">
              Confirmar Contraseña
            </label>
            <input
              type={showPassword ? "text" : "password"}
              name="password_confirmation"
              value={formData.password_confirmation}
              onChange={handleChange}
              placeholder="Repita la contraseña"
              className="w-full px-4 py-3 bg-gray-100 border border-gray-400 rounded-lg text-gray-900 placeholder-gray-600 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/50 transition-all shadow-sm"
              required
              minLength={12}
              disabled={loading}
            />
          </div>

          <div className="bg-cyan-50 border border-cyan-200 rounded-lg p-4">
            <h4 className="font-bold text-cyan-900 text-sm mb-2">Requisitos de contraseña:</h4>
            <ul className="text-cyan-700 text-xs space-y-1 list-disc list-inside">
              <li className={formData.password.length >= 12 ? "text-green-400" : ""}>Mínimo 12 caracteres</li>
              <li className={/[A-Z]/.test(formData.password) ? "text-green-400" : ""}>Al menos una mayúscula (A-Z)</li>
              <li className={/[a-z]/.test(formData.password) ? "text-green-400" : ""}>Al menos una minúscula (a-z)</li>
              <li className={/[0-9]/.test(formData.password) ? "text-green-400" : ""}>Al menos un número (0-9)</li>
              <li className={/[@$!%*?&_-]/.test(formData.password) ? "text-green-400" : ""}>Al menos un símbolo (@ $ ! % * ? & _ -)</li>
            </ul>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-600 disabled:to-gray-700 text-white font-bold py-4 px-6 rounded-lg transition-all duration-300 flex items-center justify-center space-x-2 shadow-lg"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>PROCESANDO...</span>
              </>
            ) : (
              <>
                <span>💾</span>
                <span>GUARDAR CONTRASEÑA</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
