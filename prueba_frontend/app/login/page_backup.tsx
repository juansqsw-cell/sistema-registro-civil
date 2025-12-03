'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { validateObject } from '@/lib/validation';
import { useErrorHandler } from '@/lib/errorHandler';

export default function LoginPage() {
  const [formData, setFormData] = useState({
    identifier: '', // Puede ser email o teléfono
    password: '',
    two_factor_code: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { handleError } = useErrorHandler();
  const [requires2FA, setRequires2FA] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [lockTime, setLockTime] = useState(0);
  const router = useRouter();

  useEffect(() => {
    const attempts = localStorage.getItem('login_attempts');
    const lockTime = localStorage.getItem('lock_time');

    if (attempts) setLoginAttempts(parseInt(attempts));
    if (lockTime && parseInt(lockTime) > Date.now()) {
      setIsLocked(true);
      setLockTime(parseInt(lockTime));
    }
  }, []);



  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isLocked) {
      const remainingTime = Math.ceil((lockTime - Date.now()) / 1000 / 60);
      setError(`Cuenta bloqueada. Intente nuevamente en ${remainingTime} minutos.`);
      return;
    }

    // Validación ya está implementada en el cliente API

    setLoading(true);

    try {
      const response = await api.login(formData);

      if (response.requires_2fa) {
        setRequires2FA(true);
        setError('');
      } else if (response.success && response.user) {
        // Todos los usuarios van al dashboard de usuario por defecto
        // Los admin verán el botón para cambiar a dashboard admin
        router.push('/user/dashboard');
      } else {
        setError(response.error || 'Error en el inicio de sesión');
        
        // Incrementar intentos fallidos
        const newAttempts = loginAttempts + 1;
        setLoginAttempts(newAttempts);
        localStorage.setItem('login_attempts', newAttempts.toString());
        
        if (newAttempts >= 5) {
          const lockUntil = Date.now() + (15 * 60 * 1000);
          setIsLocked(true);
          setLockTime(lockUntil);
          localStorage.setItem('lock_time', lockUntil.toString());
        }
      }
    } catch (err: any) {
      const appError = handleError(err);
      setError(appError.message);
    } finally {
      setLoading(false);
    }
  };

  const handle2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await api.verify2FA(formData.identifier, formData.two_factor_code);
      
      if (response.success) {
        // Todos los usuarios van al dashboard de usuario por defecto
        // Los admin verán el botón para cambiar a dashboard admin
        router.push('/user/dashboard');
      } else {
        setError(response.error || 'Código de verificación incorrecto');
      }
    } catch (err: any) {
      const appError = handleError(err);
      setError(appError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-800 via-blue-800 to-slate-800 relative overflow-hidden">
      {/* Elementos de fondo celestes SIAMsoft */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-32 w-80 h-80 bg-cyan-400/20 rounded-full blur-3xl animate-float"></div>
        <div className="absolute -bottom-40 -left-32 w-80 h-80 bg-blue-400/20 rounded-full blur-3xl animate-float" style={{animationDelay: '2s'}}></div>
      </div>

      {/* Header simple con logo */}
      <div className="relative bg-gradient-to-r from-cyan-500/30 to-blue-500/30 text-white py-6 px-4 text-center border-b border-cyan-400/30">
        <div className="flex items-center justify-center">
          <img
            src="/assets/index/imagenes/logo_empresa.png"
            width="140px"
            alt="Siam Logo"
            className="opacity-90"
          />
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 relative z-10">
        <div className="max-w-md mx-auto">
          {/* Tarjeta de Login limpia */}
          <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl border border-cyan-200/50 p-8">
            {!requires2FA ? (
              // Formulario de Login Principal
              <form onSubmit={handleLogin} className="space-y-6">
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-800 mb-2">Iniciar Sesión</h2>
                  <p className="text-gray-600">Acceso seguro para funcionarios autorizados</p>
                </div>

                 <div>
                   <label className="block text-gray-700 text-sm font-semibold mb-2">
                     📧 Email o 📱 Teléfono *
                   </label>
                   <input
                     type="text"
                     name="identifier"
                     value={formData.identifier}
                     onChange={handleChange}
                     placeholder="usuario@registrocivil.gob o 999999999"
                     className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 placeholder-gray-500 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
                     required
                     disabled={loading || isLocked}
                   />
                 </div>

                <div>
                  <label className="block text-gray-700 text-sm font-semibold mb-2">
                    🔑 Contraseña *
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
                      disabled={loading || isLocked}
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

                {/* Información de Seguridad */}
                <div className="bg-cyan-50 border border-cyan-200 rounded-lg p-4">
                  <div className="flex items-start space-x-3">
                    <span className="text-cyan-600 text-lg">🛡️</span>
                    <div>
                      <h4 className="font-bold text-cyan-800 text-sm mb-1">
                        PROTOCOLO DE SEGURIDAD ACTIVADO
                      </h4>
                      <ul className="text-cyan-700 text-xs space-y-1">
                        <li>• Tokens JWT de 15 minutos de duración</li>
                        <li>• Límite de 5 intentos fallidos</li>
                        <li>• Bloqueo temporal por seguridad</li>
                        <li>• Verificación en dos pasos (2FA)</li>
                        <li>• Auditoría completa de acceso</li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Estado de Intentos */}
                {loginAttempts > 0 && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                    <div className="flex items-center space-x-2">
                      <span className="text-yellow-600">⚠️</span>
                      <span className="text-yellow-700 text-sm">
                        Intentos fallidos: {loginAttempts}/5
                      </span>
                    </div>
                  </div>
                )}

                {/* Bloqueo Temporal */}
                {isLocked && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex items-center space-x-3">
                      <span className="text-red-600 text-xl">🚫</span>
                      <div>
                        <h4 className="font-bold text-red-800 text-sm">
                          CUENTA TEMPORALMENTE BLOQUEADA
                        </h4>
                        <p className="text-red-700 text-xs">
                          Por seguridad, su cuenta ha sido bloqueada. Intente nuevamente en {Math.ceil((lockTime - Date.now()) / 1000 / 60)} minutos.
                        </p>
                      </div>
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

                {/* Botón de Login */}
                <button
                  type="submit"
                  disabled={loading || isLocked}
                  className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold py-4 px-6 rounded-lg transition-all duration-300 disabled:cursor-not-allowed flex items-center justify-center space-x-2 shadow-lg"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>VERIFICANDO IDENTIDAD...</span>
                    </>
                  ) : (
                    <>
                      <span>🔐</span>
                      <span>ACCESO SEGURO</span>
                    </>
                  )}
                </button>
              </form>
            ) : (
              // Formulario 2FA
              <form onSubmit={handle2FA} className="space-y-6">
                <div className="text-center">
                  <div className="w-16 h-16 bg-cyan-100 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-cyan-300">
                    <span className="text-2xl text-cyan-600">🔒</span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">
                    Verificación en Dos Pasos
                  </h3>
                  <p className="text-gray-600 text-sm">
                    Ingrese el código de 6 dígitos de su aplicación autenticadora
                  </p>
                </div>

                <div>
                  <label className="block text-gray-700 text-sm font-semibold mb-2">
                    📱 Código de Verificación *
                  </label>
                  <input
                    type="text"
                    name="two_factor_code"
                    value={formData.two_factor_code}
                    onChange={handleChange}
                    placeholder="123456"
                    maxLength={6}
                    pattern="[0-9]{6}"
                    className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-gray-900 text-center text-2xl font-mono placeholder-gray-500 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/50 transition-all"
                    required
                    disabled={loading}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-bold py-4 px-6 rounded-lg transition-all duration-300 flex items-center justify-center space-x-2 shadow-lg"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>VERIFICANDO CÓDIGO...</span>
                    </>
                  ) : (
                    <>
                      <span>✅</span>
                      <span>VERIFICAR IDENTIDAD</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setRequires2FA(false)}
                  className="w-full text-cyan-600 hover:text-cyan-800 text-sm transition-colors"
                >
                  ← Volver al inicio de sesión
                </button>
              </form>
            )}

              {/* Enlaces de Ayuda */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="space-y-3">
                  <Link
                    href="/forgot-password"
                    className="block text-center text-blue-600 hover:text-blue-800 text-sm transition-colors"
                  >
                    🔓 ¿Olvidó su contraseña?
                  </Link>
                  <Link
                    href="/register"
                    className="block text-center text-green-600 hover:text-green-800 text-sm transition-colors"
                  >
                    📝 Crear cuenta segura
                  </Link>
                  <Link
                    href="/"
                    className="block text-center text-gray-600 hover:text-gray-800 text-sm transition-colors"
                  >
                    ← Volver al inicio público
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Enlaces simples al final */}
          <div className="mt-6 text-center">
            <div className="space-y-2">
              <Link
                href="/forgot-password"
                className="block text-cyan-600 hover:text-cyan-800 text-sm transition-colors"
              >
                🔓 ¿Olvidó su contraseña?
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