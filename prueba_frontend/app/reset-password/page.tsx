'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useErrorHandler } from '@/lib/errorHandler';

function ResetPasswordForm() {
  const [formData, setFormData] = useState({
    email: '',
    token: '',
    password: '',
    password_confirmation: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { handleError } = useErrorHandler();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const token = searchParams.get('token');
    const email = searchParams.get('email');

    if (token && email) {
      setFormData(prev => ({
        ...prev,
        token,
        email
      }));
    } else {
      setError('Enlace inválido o expirado');
    }
  }, [searchParams]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
    setMessage('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await api.resetPassword(formData);
      if (response.success) {
        setMessage(response.message);
        setTimeout(() => {
          router.push('/login');
        }, 3000);
      } else {
        setError(response.error || 'Error al restablecer contraseña');
      }
    } catch (err: any) {
      const appError = handleError(err);
      setError(appError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 p-8">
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
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Nueva Contraseña</h2>
            <p className="text-gray-600">Establece tu nueva contraseña segura</p>
          </div>
            <p className="text-blue-200">
              Sistema Nacional de Registro Civil
            </p>
          </div>

          {/* Tarjeta de Formulario */}
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20 p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-white text-sm font-semibold mb-2">
                  📧 Correo Electrónico
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="usuario@registrocivil.gob"
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-blue-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/50 transition-all"
                  required
                  disabled={loading}
                />
              </div>

              <div>
                <label className="block text-white text-sm font-semibold mb-2">
                  🔑 Nueva Contraseña *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all pr-12"
                    required
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-cyan-600 transition-colors"
                  >
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-white text-sm font-semibold mb-2">
                  🔄 Confirmar Contraseña *
                </label>
                <input
                  type="password"
                  name="password_confirmation"
                  value={formData.password_confirmation}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-blue-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/50 transition-all"
                  required
                  disabled={loading}
                />
              </div>

              {/* Información de Seguridad */}
              <div className="bg-cyan-50 border border-cyan-200 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                  <span className="text-cyan-600 text-lg">🛡️</span>
                  <div>
                    <h4 className="font-bold text-cyan-800 text-sm mb-1">
                      REQUISITOS DE CONTRASEÑA
                    </h4>
                    <ul className="text-cyan-700 text-xs space-y-1">
                      <li>• Mínimo 8 caracteres</li>
                      <li>• Al menos una mayúscula</li>
                      <li>• Al menos un número</li>
                      <li>• Al menos un carácter especial</li>
                      <li>• No espacios consecutivos</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Mensaje de Éxito */}
              {message && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center space-x-3">
                    <span className="text-green-600 text-xl">✅</span>
                    <span className="text-green-700 text-sm">{message}</span>
                  </div>
                </div>
              )}

              {/* Mensaje de Error */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-center space-x-3">
                    <span className="text-red-600 text-xl">❌</span>
                    <span className="text-red-700 text-sm">{error}</span>
                  </div>
                </div>
              )}

              {/* Botón de Restablecer */}
              <button
                type="submit"
                disabled={loading || !formData.token}
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-4 px-6 rounded-lg transition-all duration-300 disabled:cursor-not-allowed flex items-center justify-center space-x-2 shadow-lg"
              >
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>RESTABLECIENDO CONTRASEÑA...</span>
                  </>
                ) : (
                  <>
                    <span>🔑</span>
                    <span>RESTABLECER CONTRASEÑA</span>
                  </>
                )}
              </button>
            </form>

          {/* Enlaces simples */}
          <div className="mt-6 text-center">
            <div className="space-y-2">
              <Link
                href="/login"
                className="block text-cyan-600 hover:text-cyan-800 text-sm transition-colors"
              >
                ← Volver al inicio de sesión
              </Link>
              <Link
                href="/register"
                className="block text-blue-600 hover:text-blue-800 text-sm transition-colors"
              >
                📝 Crear cuenta segura
              </Link>
              <Link
                href="/"
                className="block text-gray-600 hover:text-gray-800 text-sm transition-colors"
              >
                ← Volver al inicio público
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white flex items-center justify-center"><div className="text-gray-600">Cargando...</div></div>}>
      <ResetPasswordForm />
    </Suspense>
  );
}