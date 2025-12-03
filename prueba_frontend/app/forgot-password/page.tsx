'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { useErrorHandler } from '@/lib/errorHandler';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const { handleError } = useErrorHandler();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await api.forgotPassword(email);
      if (response.success) {
        setMessage(response.message);
      } else {
        setError(response.error || 'Error al procesar la solicitud');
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
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Recuperar Contraseña</h2>
            <p className="text-gray-600">Ingresa tu email para recibir instrucciones</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-gray-700 text-sm font-semibold mb-2">
                Correo Electrónico
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@email.com"
                className="w-full px-4 py-3 bg-gray-100 border border-gray-400 rounded-lg text-gray-900 placeholder-gray-600 focus:border-blue-400 focus:ring-2 focus:ring-blue-400/50 transition-all shadow-sm"
                required
                disabled={loading}
              />
            </div>

            {/* Mensaje de Error */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center space-x-3">
                  <span className="text-red-600 text-xl">❌</span>
                  <span className="text-red-700 text-sm">{error}</span>
                </div>
              </div>
            )}

            {/* Botón de Enviar */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-4 px-6 rounded-lg transition-all duration-300 disabled:cursor-not-allowed flex items-center justify-center space-x-2 shadow-lg"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>ENVIANDO SOLICITUD...</span>
                </>
              ) : (
                <>
                  <span>📤</span>
                  <span>ENVIAR ENLACE</span>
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
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}