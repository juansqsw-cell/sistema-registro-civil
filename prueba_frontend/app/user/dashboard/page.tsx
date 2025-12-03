'use client';

import { useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '../../../lib/api';
import ModoSelector from '../../components/ModoSelector';

// Componentes para las diferentes secciones
const UserProfileSection = ({ user }: { user: any }) => {
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showChangeEmail, setShowChangeEmail] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    new_password_confirmation: ''
  });
  const [emailForm, setEmailForm] = useState({
    new_email: '',
    confirm_email: '',
    current_password: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isVerified, setIsVerified] = useState(false);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [verifyPassword, setVerifyPassword] = useState('');
  const [showConfirmEmailModal, setShowConfirmEmailModal] = useState(false);
  const [confirmEmailData, setConfirmEmailData] = useState<any>(null);
  const [showConfirmPasswordModal, setShowConfirmPasswordModal] = useState(false);
  const [confirmPasswordData, setConfirmPasswordData] = useState<any>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResults(null);

    if (!searchData.dni.trim() || !searchData.nombre.trim()) {
      setError('DNI y nombre son campos obligatorios para la búsqueda avanzada.');
      return;
    }

    if (attemptsLeft <= 0) {
      setError('Has alcanzado el límite de 5 búsquedas avanzadas por día.');
      return;
    }

    try {
      const searchResult = await api.busquedaAvanzada(searchData);
      setResults(searchResult);
      setAttemptsLeft(prev => prev - 1);
    } catch (err: any) {
      setError(err.message || 'Error en la búsqueda');
      if (err.message.includes('límite')) {
        setAttemptsLeft(0);
      }
    }
  };

  const handleDownload = (results: any) => {
    setDownloadToken(results.download_token);
    setEmailDestination(''); // Se obtendrá del perfil del usuario
    setShowEmailModal(true);
  };

  const handleEmailConfirm = async () => {
    if (!emailDestination.trim()) {
      alert('Ingresa un correo electrónico válido');
      return;
    }

    const response = await api.post('/iniciar-pago', {
      document_type: searchData.tipoDocumento,
      record_id: results.datos.id || 1,
      email_destination: emailDestination,
    });

    if (response.success) {
      setTransactionId(response.transaction_id);
      setDocumentPrice(response.amount);
      setShowEmailModal(false);
      setShowPaymentModal(true);
    } else {
      if (response.error && response.error.includes('Precio no configurado para este tipo de documento')) {
        alert('El precio para este tipo de documento no está configurado. Contacte al administrador.');
      } else {
        alert(response.error || 'Error al iniciar el pago');
      }
    }
  };

  const handlePaymentMethodSelect = async () => {
    if (!selectedPaymentMethod) {
      alert('Selecciona un método de pago');
      return;
    }

    try {
      const response = await api.post('/seleccionar-metodo-pago', {
        transaction_id: transactionId,
        payment_method: selectedPaymentMethod,
      });

      if (response.success) {
        setQrData(response.qr_code);
        setPaymentCode(response.payment_code);
        setShowPaymentModal(false);
        setShowQRModal(true);
      } else {
        alert(response.error || 'Error al seleccionar método de pago');
      }
    } catch (error) {
      console.error('Error seleccionando método de pago:', error);
      alert('Error al seleccionar método de pago');
    }
  };

  const handlePaymentConfirm = async () => {
    try {
      const response = await api.post('/confirmar-pago', {
        transaction_id: transactionId,
      });

      if (response.success) {
        alert(response.message);
        setShowQRModal(false);
        // Reset states
        setTransactionId(null);
        setSelectedPaymentMethod('');
        setQrData('');
        setPaymentCode('');
        setDocumentPrice(0);
      } else {
        alert(response.error || 'Error al confirmar el pago');
      }
    } catch (error) {
      console.error('Error confirmando pago:', error);
      alert('Error al confirmar el pago');
    }
  };

  const processPayment = async () => {
    if (!selectedPaymentMethod) {
      alert('Selecciona un método de pago');
      return;
    }

    if (selectedPaymentMethod === 'yape' || selectedPaymentMethod === 'plin') {
      alert(`QR generado para ${selectedPaymentMethod.toUpperCase()}. Código único: ${Math.random().toString(36).substr(2, 9)}`);
    } else {
      alert(`Procesando pago con ${selectedPaymentMethod.toUpperCase()}...`);
    }

    const confirmPago = confirm('¿Has realizado el pago?');
    if (!confirmPago) return;

    try {
      const response = await fetch(`http://localhost:8000/api/download-document/${downloadToken}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'documento_completo.pdf';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        alert('Error al descargar el documento');
      }
    } catch (error) {
      console.error('Error downloading document:', error);
      alert('Error al descargar el documento');
    }

    setShowPaymentModal(false);
    setSelectedPaymentMethod('');
    setDownloadToken('');
  };

  const handleVerifyPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await api.verifyPassword(verifyPassword);
      if (response.success) {
        setIsVerified(true);
        setShowVerifyModal(false);
        setVerifyPassword('');
      } else {
        setError('Contraseña incorrecta');
      }
    } catch (err: any) {
      setError(err.message || 'Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (emailForm.new_email !== emailForm.confirm_email) {
      setError('Los emails nuevos no coinciden');
      return;
    }

    setConfirmEmailData(emailForm);
    setShowChangeEmail(false);
    setShowConfirmEmailModal(true);
  };

  const handleConfirmEmailChange = async () => {
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await api.changeEmail(confirmEmailData);
      if (response.success) {
        setMessage('Email cambiado exitosamente');
        setEmailForm({ new_email: '', confirm_email: '', current_password: '' });
        setConfirmEmailData(null);
        setShowConfirmEmailModal(false);
      } else {
        setError(response.error || 'Error al cambiar email');
      }
    } catch (err: any) {
      setError(err.message || 'Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (passwordForm.new_password !== passwordForm.new_password_confirmation) {
      setError('Las contraseñas nuevas no coinciden');
      return;
    }

    setConfirmPasswordData(passwordForm);
    setShowChangePassword(false);
    setShowConfirmPasswordModal(true);
  };

  const handleConfirmPasswordChange = async () => {
    console.log('Enviando cambio de contraseña:', JSON.stringify(confirmPasswordData));
    console.log('Usuario actual:', JSON.stringify(user));
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await api.changePassword(confirmPasswordData);
      if (response.success) {
        setMessage('Contraseña cambiada exitosamente');
        setPasswordForm({ current_password: '', new_password: '', new_password_confirmation: '' });
        setConfirmPasswordData(null);
        setShowConfirmPasswordModal(false);
      } else {
        setError(response.error || 'Error al cambiar contraseña');
      }
    } catch (err: any) {
      setError(err.message || 'Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const maskString = (str: string) => {
    if (!str || str.length < 4) return '*'.repeat(str.length);
    return str.slice(0, 2) + '*'.repeat(str.length - 4) + str.slice(-2);
  };

  return (
    <div className="bg-gray-800 p-6 rounded-lg">
      <h3 className="text-lg font-semibold mb-4">Mi Perfil</h3>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Nombre</label>
          <p className="text-white">{isVerified ? (user?.name || 'N/A') : maskString(user?.name || '')}</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">DNI</label>
          <p className="text-white">{isVerified ? (user?.dni || 'N/A') : maskString(user?.dni || '')}</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1">Email</label>
          <p className="text-white">{isVerified ? (user?.email || 'N/A') : maskString(user?.email || '')}</p>
        </div>
        <div className="flex space-x-4">
          <button onClick={() => setShowVerifyModal(true)} className="bg-yellow-600 hover:bg-yellow-700 text-white py-2 px-4 rounded">Ver Datos Completos</button>
          <button onClick={() => { setShowChangePassword(true); setPasswordForm({ current_password: '', new_password: '', new_password_confirmation: '' }); }} className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded">Cambiar Contraseña</button>
          <button onClick={() => { setShowChangeEmail(true); setEmailForm({ new_email: '', confirm_email: '', current_password: '' }); }} className="bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded">Cambiar Email</button>
        </div>
      </div>

      {showVerifyModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <h3 className="text-white text-lg font-bold mb-4">Verificar Contraseña</h3>
            <form onSubmit={handleVerifyPassword} className="space-y-4">
              <input
                type="password"
                placeholder="Ingresa tu contraseña actual"
                value={verifyPassword}
                onChange={(e) => setVerifyPassword(e.target.value)}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                required
              />
              <button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded" disabled={loading}>
                {loading ? 'Verificando...' : 'Verificar'}
              </button>
            </form>
            {error && <p className="text-red-400 mt-4">{error}</p>}
            <button onClick={() => setShowVerifyModal(false)} className="w-full bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded mt-4">
              Cancelar
            </button>
          </div>
        </div>
      )}

      {showChangePassword && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <h3 className="text-white text-lg font-bold mb-4">Cambiar Contraseña</h3>
            <form onSubmit={handlePasswordSubmit} className="space-y-4" key="password-form">
              <input
                type="password"
                placeholder="Contraseña actual"
                value={passwordForm.current_password}
                onChange={(e) => setPasswordForm({...passwordForm, current_password: e.target.value})}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                autoComplete="current-password"
                required
              />
              <input
                type="password"
                placeholder="Nueva contraseña"
                value={passwordForm.new_password}
                onChange={(e) => setPasswordForm({...passwordForm, new_password: e.target.value})}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                autoComplete="new-password"
                required
              />
              <input
                type="password"
                placeholder="Confirmar nueva contraseña"
                value={passwordForm.new_password_confirmation}
                onChange={(e) => setPasswordForm({...passwordForm, new_password_confirmation: e.target.value})}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                autoComplete="new-password"
                required
              />
              <button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded" disabled={loading}>
                {loading ? 'Procesando...' : 'Continuar'}
              </button>
            </form>
            <button onClick={() => setShowChangePassword(false)} className="w-full bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded mt-4">
              Cancelar
            </button>
          </div>
        </div>
      )}

      {showChangeEmail && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <h3 className="text-white text-lg font-bold mb-4">Cambiar Email</h3>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-300 mb-1">Email Actual</label>
              <input
                type="email"
                value={maskString(user?.email || '')}
                readOnly
                className="w-full px-4 py-2 bg-gray-600 border border-gray-500 rounded-lg text-white"
              />
            </div>
            <form onSubmit={handleEmailSubmit} className="space-y-4" key="email-form">
              <input
                type="email"
                placeholder="Nuevo email"
                value={emailForm.new_email}
                onChange={(e) => setEmailForm({...emailForm, new_email: e.target.value})}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                autoComplete="off"
                required
              />
              <input
                type="email"
                placeholder="Confirmar nuevo email"
                value={emailForm.confirm_email}
                onChange={(e) => setEmailForm({...emailForm, confirm_email: e.target.value})}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                autoComplete="off"
                required
              />
              <input
                type="password"
                placeholder="Contraseña actual"
                value={emailForm.current_password}
                onChange={(e) => setEmailForm({...emailForm, current_password: e.target.value})}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                autoComplete="off"
                required
              />
              <button type="submit" className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded" disabled={loading}>
                {loading ? 'Procesando...' : 'Continuar'}
              </button>
            </form>
            <button onClick={() => setShowChangeEmail(false)} className="w-full bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded mt-4">
              Cancelar
            </button>
          </div>
        </div>
      )}

      {showConfirmEmailModal && confirmEmailData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <h3 className="text-white text-lg font-bold mb-4">Confirmar Cambio de Email</h3>
            <p className="text-gray-300 mb-4">
              Estás a punto de cambiar tu email de <strong>{user?.email}</strong> a <strong>{confirmEmailData.new_email}</strong>. ¿Es correcto?
            </p>
            <div className="flex space-x-4">
              <button onClick={handleConfirmEmailChange} className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded" disabled={loading}>
                {loading ? 'Cambiando...' : 'Confirmar'}
              </button>
              <button onClick={() => setShowConfirmEmailModal(false)} className="flex-1 bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded">
                Atrás
              </button>
            </div>
          </div>
        </div>
      )}

      {showConfirmPasswordModal && confirmPasswordData && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <h3 className="text-white text-lg font-bold mb-4">Confirmar Cambio de Contraseña</h3>
            <p className="text-gray-300 mb-4">
              Estás a punto de cambiar tu contraseña. ¿Es correcto?
            </p>
            <div className="flex space-x-4">
              <button onClick={handleConfirmPasswordChange} className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded" disabled={loading}>
                {loading ? 'Cambiando...' : 'Confirmar'}
              </button>
              <button onClick={() => setShowConfirmPasswordModal(false)} className="flex-1 bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded">
                Atrás
              </button>
            </div>
          </div>
        </div>
      )}

      {message && <p className="text-green-400 mt-4">{message}</p>}
      {error && <p className="text-red-400 mt-4">{error}</p>}
    </div>
  );
};

const AdvancedSearchSection = () => {
  const [searchData, setSearchData] = useState({
    dni: '',
    nombre: '',
    tipoDocumento: 'nacimiento'
  });
  const [results, setResults] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [attemptsLeft, setAttemptsLeft] = useState<number>(5);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('');
  const [downloadToken, setDownloadToken] = useState<string>('');
  const [transactionId, setTransactionId] = useState<number | null>(null);
  const [emailDestination, setEmailDestination] = useState<string>('');
  const [qrData, setQrData] = useState<string>('');
  const [paymentCode, setPaymentCode] = useState<string>('');
  const [documentPrice, setDocumentPrice] = useState<number>(0);

  useEffect(() => {
    const fetchAttempts = async () => {
      try {
        const response = await api.getSearchAttemptsLeft();
        if (response.success) {
          setAttemptsLeft(response.attempts_left);
        }
      } catch (err) {
        console.error('Error fetching attempts:', err);
      }
    };
    fetchAttempts();
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResults(null);

    if (!searchData.dni.trim() || !searchData.nombre.trim()) {
      setError('DNI y nombre son campos obligatorios para la búsqueda avanzada.');
      return;
    }

    if (attemptsLeft <= 0) {
      setError('Has alcanzado el límite de 5 búsquedas avanzadas por día.');
      return;
    }

    try {
      const searchResult = await api.busquedaAvanzada(searchData);
      setResults(searchResult);
      setAttemptsLeft(prev => prev - 1);
    } catch (err: any) {
      setError(err.message || 'Error en la búsqueda');
      if (err.message.includes('límite')) {
        setAttemptsLeft(0);
      }
    }
  };

  const handleDownload = (results: any) => {
    setDownloadToken(results.download_token);
    setEmailDestination(''); // Se obtendrá del perfil del usuario
    setShowEmailModal(true);
  };

  const handleEmailConfirm = async () => {
    if (!emailDestination.trim()) {
      alert('Ingresa un correo electrónico válido');
      return;
    }

    const response = await api.post('/iniciar-pago', {
      document_type: searchData.tipoDocumento,
      record_id: results.datos.id || 1,
      email_destination: emailDestination,
    });

    if (response.success) {
      setTransactionId(response.transaction_id);
      setDocumentPrice(response.amount);
      setShowEmailModal(false);
      setShowPaymentModal(true);
    } else {
      if (response.error && response.error.includes('Precio no configurado para este tipo de documento')) {
        alert('El precio para este tipo de documento no está configurado. Contacte al administrador.');
      } else {
        alert(response.error || 'Error al iniciar el pago');
      }
    }
  };

  const handlePaymentMethodSelect = async () => {
    if (!selectedPaymentMethod) {
      alert('Selecciona un método de pago');
      return;
    }

    try {
      const response = await api.post('/seleccionar-metodo-pago', {
        transaction_id: transactionId,
        payment_method: selectedPaymentMethod,
      });

      if (response.success) {
        setQrData(response.qr_code);
        setPaymentCode(response.payment_code);
        setShowPaymentModal(false);
        setShowQRModal(true);
      } else {
        alert(response.error || 'Error al seleccionar método de pago');
      }
    } catch (error) {
      console.error('Error seleccionando método de pago:', error);
      alert('Error al seleccionar método de pago');
    }
  };

  const handlePaymentConfirm = async () => {
    try {
      const response = await api.post('/confirmar-pago', {
        transaction_id: transactionId,
      });

      if (response.success) {
        alert(response.message);
        setShowQRModal(false);
        // Reset states
        setTransactionId(null);
        setSelectedPaymentMethod('');
        setQrData('');
        setPaymentCode('');
        setDocumentPrice(0);
      } else {
        alert(response.error || 'Error al confirmar el pago');
      }
    } catch (error) {
      console.error('Error confirmando pago:', error);
      alert('Error al confirmar el pago');
    }
  };

  return (
    <div className="bg-gray-800 p-6 rounded-lg">
      <h3 className="text-lg font-semibold mb-4">Búsqueda Avanzada</h3>
      <p className="text-gray-300 mb-4 text-sm">
        Realice búsquedas avanzadas en los registros civiles. Intentos restantes hoy: <span className={attemptsLeft <= 1 ? 'text-red-400' : 'text-green-400'}>{attemptsLeft}/5</span>
      </p>

      <form onSubmit={handleSearch} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              DNI *
            </label>
            <input
              type="text"
              value={searchData.dni}
              onChange={(e) => setSearchData({...searchData, dni: e.target.value})}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
              placeholder="Ingrese DNI"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Nombre *
            </label>
            <input
              type="text"
              value={searchData.nombre}
              onChange={(e) => setSearchData({...searchData, nombre: e.target.value})}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
              placeholder="Nombre"
              required
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Tipo de Documento
            </label>
            <select
              value={searchData.tipoDocumento}
              onChange={(e) => setSearchData({...searchData, tipoDocumento: e.target.value})}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
            >
              <option value="nacimiento">Acta de Nacimiento</option>
              <option value="matrimonio">Acta de Matrimonio</option>
              <option value="defuncion">Acta de Defunción</option>
              <option value="otros">Otros Documentos</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded transition-colors"
        >
          Buscar
        </button>
      </form>

      {error && (
        <div className="mt-4 p-3 bg-red-900/50 border border-red-700 rounded">
          <p className="text-red-200 text-sm">{error}</p>
        </div>
      )}

      {results && (
        <div className="mt-6">
          <h4 className="text-lg font-semibold mb-4">Resultados</h4>
          {results.encontrado ? (
            <div className="bg-green-900/30 border border-green-700 rounded-lg p-4">
              <p className="text-green-200 mb-2">Registro encontrado exitosamente</p>
              {results.datos && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                  <p className="text-white"><span className="text-gray-400">DNI:</span> {results.datos.dni}</p>
                  <p className="text-white"><span className="text-gray-400">Nombres:</span> {results.datos.nombres}</p>
                  <p className="text-white"><span className="text-gray-400">Fecha Nacimiento:</span> {results.datos.fecha_nacimiento}</p>
                  <p className="text-white"><span className="text-gray-400">Número Acta:</span> {results.datos.numero_acta}</p>
                  {results.datos.nombre_padre && <p className="text-white"><span className="text-gray-400">Nombre Padre:</span> {results.datos.nombre_padre}</p>}
                  {results.datos.nombre_madre && <p className="text-white"><span className="text-gray-400">Nombre Madre:</span> {results.datos.nombre_madre}</p>}
                </div>
              )}
              {results.datos?.preview_only && results.datos?.download_token && (
                <div className="mt-4 text-center">
                  <p className="text-yellow-200 mb-2">Vista previa limitada. Descargue el PDF completo para ver todos los detalles.</p>
                  <button
                    onClick={() => handleDownload(results)}
                    className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors"
                  >
                    Descargar PDF Completo
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-yellow-900/30 border border-yellow-700 rounded-lg p-4">
              <p className="text-yellow-200">No se encontraron registros con los criterios especificados.</p>
            </div>
          )}
        </div>
      )}

      {/* Modal de confirmación de correo */}
      {showEmailModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <h3 className="text-white text-lg font-bold mb-4">Confirmar Correo de Destino</h3>
            <p className="text-gray-300 mb-4">
              ¿Enviar el enlace de descarga a tu correo registrado?
            </p>
            <div className="space-y-4">
              <button
                onClick={async () => {
                  try {
                    const profileResponse = await api.getProfile();
                    if (profileResponse.success && profileResponse.user) {
                      setEmailDestination(profileResponse.user.email);
                      handleEmailConfirm();
                    }
                  } catch (error) {
                    alert('Error al obtener el perfil del usuario');
                  }
                }}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 rounded"
              >
                Usar correo registrado
              </button>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  O enviar a otro correo:
                </label>
                <input
                  type="email"
                  value={emailDestination}
                  onChange={(e) => setEmailDestination(e.target.value)}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white mb-2"
                  placeholder="correo@ejemplo.com"
                />
                <button
                  onClick={handleEmailConfirm}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded"
                >
                  Enviar a este correo
                </button>
              </div>
            </div>
            <button
              onClick={() => setShowEmailModal(false)}
              className="w-full bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded mt-4"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Modal de selección de método de pago */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <h3 className="text-white text-lg font-bold mb-4">Seleccionar Método de Pago - S/ {documentPrice.toFixed(2)}</h3>
            <div className="space-y-2 mb-4">
              <button onClick={() => setSelectedPaymentMethod('yape')} className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded">Yape</button>
              <button onClick={() => setSelectedPaymentMethod('plin')} className="w-full bg-orange-600 hover:bg-orange-700 text-white py-2 px-4 rounded">Plin</button>
              <button onClick={() => setSelectedPaymentMethod('interbank')} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded">Interbank</button>
              <button onClick={() => setSelectedPaymentMethod('bcp')} className="w-full bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded">BCP</button>
              <button onClick={() => setSelectedPaymentMethod('banco_nacion')} className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded">Banco de la Nación</button>
              <button onClick={() => setSelectedPaymentMethod('bbva')} className="w-full bg-yellow-600 hover:bg-yellow-700 text-white py-2 px-4 rounded">BBVA</button>
              <button onClick={() => setSelectedPaymentMethod('pago_efectivo')} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-4 rounded">Pago Efectivo</button>
            </div>
            <div className="flex space-x-2">
              <button onClick={handlePaymentMethodSelect} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 rounded">
                Continuar
              </button>
              <button onClick={() => setShowPaymentModal(false)} className="flex-1 bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded">
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de QR y confirmación de pago */}
      {showQRModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <h3 className="text-white text-lg font-bold mb-4">Realizar Pago</h3>
            <div className="text-center mb-4">
              <p className="text-gray-300 mb-2">Escanea el QR o usa el código de pago:</p>
              <div className="bg-white p-4 rounded mb-2">
                <p className="text-black font-mono text-sm">{qrData}</p>
              </div>
              <p className="text-gray-300 text-sm">Código: <strong>{paymentCode}</strong></p>
            </div>
            <p className="text-yellow-200 text-sm mb-4">
              Una vez que realices el pago, presiona el botón correspondiente.
            </p>
            <div className="flex space-x-2">
              <button onClick={handlePaymentConfirm} className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded">
                Sí, ya pagué
              </button>
              <button onClick={() => setShowQRModal(false)} className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded">
                No, aún no pago
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const MyDocumentsSection = () => {
  const [documentos, setDocumentos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('');
  const [downloadToken, setDownloadToken] = useState<string>('');
  const [transactionId, setTransactionId] = useState<number | null>(null);
  const [emailDestination, setEmailDestination] = useState<string>('');
  const [qrData, setQrData] = useState<string>('');
  const [paymentCode, setPaymentCode] = useState<string>('');
  const [documentPrice, setDocumentPrice] = useState<number>(0);
  const [selectedDocument, setSelectedDocument] = useState<any>(null);

  useEffect(() => {
    const fetchDocumentos = async () => {
      try {
        const response = await api.getMisDocumentos();
        if (response.success) {
          setDocumentos(response.documentos);
        }

        // Si no hay documentos, agregar uno de ejemplo para probar
        if (!response.success || response.documentos.length === 0) {
          setDocumentos([{
            id: 1,
            tipo: 'Acta de Nacimiento',
            relacion: 'Propio',
            nombre: 'Ejemplo Nombre',
            fecha_registro: '01/01/2023',
            estado: 'Disponible',
            numero_acta: '123-456',
            download_token: 'example_token_123'
          }]);
        }
      } catch (error) {
        console.error('Error loading documents:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDocumentos();
  }, []);

  const handleDownload = (doc: any) => {
    setSelectedDocument(doc);
    setDownloadToken(doc.download_token);
    setEmailDestination(''); // Se obtendrá del perfil del usuario
    setShowEmailModal(true);
  };

  const getDocumentType = (tipo: string) => {
    const tipoLower = tipo?.toLowerCase() || '';
    if (tipoLower.includes('nacimiento')) return 'nacimiento';
    if (tipoLower.includes('matrimonio')) return 'matrimonio';
    if (tipoLower.includes('defuncion') || tipoLower.includes('defunción')) return 'defuncion';
    return 'otros';
  };

  const handleEmailConfirm = async () => {
    if (!emailDestination.trim()) {
      alert('Ingresa un correo electrónico válido');
      return;
    }

    const documentType = getDocumentType(selectedDocument?.tipo);
    console.log('Document type:', documentType, 'from:', selectedDocument?.tipo);

    const response = await api.post('/iniciar-pago', {
      document_type: documentType,
      record_id: selectedDocument?.id || 1,
      email_destination: emailDestination,
    });

    if (response.success) {
      setTransactionId(response.transaction_id);
      setDocumentPrice(response.amount);
      setShowEmailModal(false);
      setShowPaymentModal(true);
    } else {
      if (response.error && response.error.includes('Precio no configurado para este tipo de documento')) {
        alert('El precio para este tipo de documento no está configurado. Contacte al administrador.');
      } else {
        alert(response.error || 'Error al iniciar el pago');
      }
    }
  };

  const handlePaymentMethodSelect = async () => {
    if (!selectedPaymentMethod) {
      alert('Selecciona un método de pago');
      return;
    }

    try {
      const response = await api.post('/seleccionar-metodo-pago', {
        transaction_id: transactionId,
        payment_method: selectedPaymentMethod,
      });

      if (response.success) {
        setQrData(response.qr_code);
        setPaymentCode(response.payment_code);
        setShowPaymentModal(false);
        setShowQRModal(true);
      } else {
        alert(response.error || 'Error al seleccionar método de pago');
      }
    } catch (error) {
      console.error('Error seleccionando método de pago:', error);
      alert('Error al seleccionar método de pago');
    }
  };

  const handlePaymentConfirm = async () => {
    try {
      const response = await api.post('/confirmar-pago', {
        transaction_id: transactionId,
      });

      if (response.success) {
        alert(response.message);
        setShowQRModal(false);
        // Reset states
        setTransactionId(null);
        setSelectedPaymentMethod('');
        setQrData('');
        setPaymentCode('');
        setDocumentPrice(0);
        setSelectedDocument(null);
      } else {
        alert(response.error || 'Error al confirmar el pago');
      }
    } catch (error) {
      console.error('Error confirmando pago:', error);
      alert('Error al confirmar el pago');
    }
  };

  const processPayment = async () => {
    if (!selectedPaymentMethod) {
      alert('Selecciona un método de pago');
      return;
    }

    if (selectedPaymentMethod === 'yape' || selectedPaymentMethod === 'plin') {
      alert(`QR generado para ${selectedPaymentMethod.toUpperCase()}. Código único: ${Math.random().toString(36).substr(2, 9)}`);
    } else {
      alert(`Procesando pago con ${selectedPaymentMethod.toUpperCase()}...`);
    }

    const confirmPago = confirm('¿Has realizado el pago?');
    if (!confirmPago) return;

    try {
      const response = await fetch(`http://localhost:8000/api/download-document/${downloadToken}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'documento_completo.pdf';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        alert('Error al descargar el documento');
      }
    } catch (error) {
      console.error('Error downloading document:', error);
      alert('Error al descargar el documento');
    }

    setShowPaymentModal(false);
    setSelectedPaymentMethod('');
    setDownloadToken('');
  };

  if (loading) {
    return (
      <div className="bg-gray-800 p-6 rounded-lg">
        <h3 className="text-lg font-semibold mb-4">Mis Documentos</h3>
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Cargando documentos...</p>
        </div>
      </div>
    );
  }



  return (
    <div className="bg-gray-800 p-6 rounded-lg">
      <h3 className="text-lg font-semibold mb-4">Mis Documentos</h3>
      <p className="text-gray-300 mb-4 text-sm">
        Documentos vinculados a su DNI por relaciones familiares.
      </p>



      {documentos.length > 0 ? (
        <div className="space-y-3">
          {documentos.map((doc) => (
            <div key={doc.id} className="bg-gray-700/50 rounded-lg p-4 flex justify-between items-center">
              <div>
                <h4 className="text-white font-medium">{doc.tipo}</h4>
                <p className="text-gray-400 text-sm">{doc.relacion}</p>
                <p className="text-gray-500 text-sm">Nombre: {doc.nombre}</p>
                <p className="text-gray-500 text-sm">Fecha de registro: {doc.fecha_registro}</p>
                <p className="text-gray-500 text-sm">Número de acta: {doc.numero_acta}</p>
              </div>
               <div className="flex space-x-2">
                 <span className={`px-2 py-1 rounded text-xs ${
                   doc.estado === 'Disponible'
                     ? 'bg-green-700/50 text-green-300'
                     : 'bg-yellow-700/50 text-yellow-300'
                 }`}>
                   {doc.estado}
                 </span>
                 <button
                   className="bg-emerald-600 hover:bg-emerald-700 text-white py-1 px-3 rounded text-sm"
                   onClick={() => handleDownload(doc)}
                 >
                   Descargar
                 </button>
                 <button className="bg-gray-600 hover:bg-gray-700 text-white py-1 px-3 rounded text-sm">
                   Ver Detalles
                 </button>
               </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-gray-700/30 rounded-lg p-4 text-center">
          <p className="text-gray-400">No tiene documentos disponibles en este momento</p>
        </div>
      )}

      {/* Modal de confirmación de correo */}
      {showEmailModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <h3 className="text-white text-lg font-bold mb-4">Confirmar Correo de Destino</h3>
            <p className="text-gray-300 mb-4">
              ¿Enviar el enlace de descarga a tu correo registrado?
            </p>
            <div className="space-y-4">
              <button
                onClick={async () => {
                  try {
                    const profileResponse = await api.getProfile();
                    if (profileResponse.success && profileResponse.user) {
                      setEmailDestination(profileResponse.user.email);
                      handleEmailConfirm();
                    }
                  } catch (error) {
                    alert('Error al obtener el perfil del usuario');
                  }
                }}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 rounded"
              >
                Usar correo registrado
              </button>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  O enviar a otro correo:
                </label>
                <input
                  type="email"
                  value={emailDestination}
                  onChange={(e) => setEmailDestination(e.target.value)}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white mb-2"
                  placeholder="correo@ejemplo.com"
                />
                <button
                  onClick={handleEmailConfirm}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded"
                >
                  Enviar a este correo
                </button>
              </div>
            </div>
            <button
              onClick={() => setShowEmailModal(false)}
              className="w-full bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded mt-4"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Modal de selección de método de pago */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <h3 className="text-white text-lg font-bold mb-4">Seleccionar Método de Pago - S/ {documentPrice.toFixed(2)}</h3>
            <div className="space-y-2 mb-4">
              <button onClick={() => setSelectedPaymentMethod('yape')} className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded">Yape</button>
              <button onClick={() => setSelectedPaymentMethod('plin')} className="w-full bg-orange-600 hover:bg-orange-700 text-white py-2 px-4 rounded">Plin</button>
              <button onClick={() => setSelectedPaymentMethod('interbank')} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded">Interbank</button>
              <button onClick={() => setSelectedPaymentMethod('bcp')} className="w-full bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded">BCP</button>
              <button onClick={() => setSelectedPaymentMethod('banco_nacion')} className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded">Banco de la Nación</button>
              <button onClick={() => setSelectedPaymentMethod('bbva')} className="w-full bg-yellow-600 hover:bg-yellow-700 text-white py-2 px-4 rounded">BBVA</button>
              <button onClick={() => setSelectedPaymentMethod('pago_efectivo')} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-4 rounded">Pago Efectivo</button>
            </div>
            <div className="flex space-x-2">
              <button onClick={handlePaymentMethodSelect} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 rounded">
                Continuar
              </button>
              <button onClick={() => setShowPaymentModal(false)} className="flex-1 bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded">
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de QR y confirmación de pago */}
      {showQRModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <h3 className="text-white text-lg font-bold mb-4">Realizar Pago</h3>
            <div className="text-center mb-4">
              <p className="text-gray-300 mb-2">Escanea el QR o usa el código de pago:</p>
              <div className="bg-white p-4 rounded mb-2">
                <p className="text-black font-mono text-sm">{qrData}</p>
              </div>
              <p className="text-gray-300 text-sm">Código: <strong>{paymentCode}</strong></p>
            </div>
            <p className="text-yellow-200 text-sm mb-4">
              Una vez que realices el pago, presiona el botón correspondiente.
            </p>
            <div className="flex space-x-2">
              <button onClick={handlePaymentConfirm} className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded">
                Sí, ya pagué
              </button>
              <button onClick={() => setShowQRModal(false)} className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded">
                No, aún no pago
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};



  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    if (formData.new_password !== formData.confirm_password) {
      setError('Las contraseñas nuevas no coinciden');
      setLoading(false);
      return;
    }

    try {
      const response = await api.changePassword(formData);
      if (response.success) {
        setMessage('Contraseña cambiada exitosamente');
        setFormData({ current_password: '', new_password: '', confirm_password: '' });
      } else {
        setError(response.error || 'Error al cambiar contraseña');
      }
    } catch (err: any) {
      setError(err.message || 'Error de conexión');
    } finally {
      setLoading(false);
    }
  };



const LogoutSection = () => {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch (error) {
      console.error('Error during logout:', error);
    } finally {
      localStorage.removeItem('user');
      router.push('/login');
    }
  };

  return (
    <div className="bg-gray-800 p-6 rounded-lg">
      <h3 className="text-lg font-semibold mb-4">Cerrar Sesión</h3>
      <p className="text-gray-300 mb-4 text-sm">
        Cierre su sesión actual de forma segura.
      </p>
      <button
        className="bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded transition-colors w-full"
        onClick={handleLogout}
      >
        Cerrar Sesión
      </button>
    </div>
  );
};

const Sidebar = ({ activeSection, setActiveSection }: {
  activeSection: string;
  setActiveSection: (section: string) => void
}) => {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch (error) {
      console.error('Error during logout:', error);
    } finally {
      localStorage.removeItem('user');
      router.push('/login');
    }
  };

  return (
    <div className="bg-gray-800 rounded-lg p-3 h-full flex flex-col">
      <h2 className="text-base font-semibold mb-3 text-center text-white">Panel de Usuario</h2>

      <div className="space-y-2 flex-1 overflow-y-auto max-h-[calc(100vh-180px)]">
        <button
          className={`w-full text-left py-2 px-3 rounded-lg transition-colors text-sm ${
            activeSection === 'perfil'
              ? 'bg-emerald-600 text-white'
              : 'bg-gray-700 hover:bg-gray-600 text-gray-200'
          }`}
          onClick={() => setActiveSection('perfil')}
        >
          Perfil
        </button>

        <button
          className={`w-full text-left py-2 px-3 rounded-lg transition-colors text-sm ${
            activeSection === 'busqueda'
              ? 'bg-emerald-600 text-white'
              : 'bg-gray-700 hover:bg-gray-600 text-gray-200'
          }`}
          onClick={() => setActiveSection('busqueda')}
        >
          Búsqueda Avanzada
        </button>

        <button
          className={`w-full text-left py-2 px-3 rounded-lg transition-colors text-sm ${
            activeSection === 'documentos'
              ? 'bg-emerald-600 text-white'
              : 'bg-gray-700 hover:bg-gray-600 text-gray-200'
          }`}
          onClick={() => setActiveSection('documentos')}
        >
          Mis Documentos
        </button>
      </div>

      <div className="pt-3 border-t border-gray-700">
        <ModoSelector />
      </div>

      <div className="mt-3">
        <button
          className={`w-full text-left py-2 px-3 rounded-lg transition-colors text-sm ${
            activeSection === 'logout'
              ? 'bg-red-600 text-white'
              : 'bg-gray-700 hover:bg-gray-600 text-gray-200'
          }`}
          onClick={handleLogout}
        >
          Cerrar Sesión
        </button>
      </div>
    </div>
  );
};

export default function UserDashboard() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('documentos'); // Por defecto muestra "Mis Documentos"
  const router = useRouter();

  useEffect(() => {
    checkAuthAndLoadData();
  }, [router]);

  // Actualización silenciosa cada 15 segundos
  useEffect(() => {
    if (!user) return;

    const interval = setInterval(async () => {
      try {
        const routeResponse = await api.getUserRole();
        if (routeResponse.success && routeResponse.user) {
          setUser(routeResponse.user); // Actualizar datos silenciosamente
        }
      } catch (error) {
        console.error('Error en actualización silenciosa:', error);
      }
    }, 15000); // 15 segundos

    return () => clearInterval(interval);
  }, [user]);

  const checkAuthAndLoadData = async () => {
    try {
      // Consultar al backend cuál es la ruta adecuada para este usuario
      const routeResponse = await api.getUserRole();

      if (!routeResponse.success) {
        router.push('/login');
        return;
      }

      const user = routeResponse.user;
      setUser(user);
    } catch (error: any) {
      console.error('Error loading user data:', error);

      // Si es un error de autenticación (401), redirigir al login
      if (error.message.includes('401') || error.message.includes('Sesión expirada')) {
        localStorage.removeItem('user');
        router.push('/login');
        return;
      }

      // Para otros errores, intentar obtener el perfil como fallback
      try {
        const profileResponse = await api.getProfile();
        if (!profileResponse.success || !profileResponse.user) {
          // Si tampoco podemos obtener el perfil, redirigir al login
          localStorage.removeItem('user');
          router.push('/login');
          return;
        }

        const user = profileResponse.user;
        setUser(user);
      } catch {
        // Si todo falla, redirigir al login
        localStorage.removeItem('user');
        router.push('/login');
        return;
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Cargando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col" style={{ paddingBottom: '0px' }}>
      <style jsx global>{`
        footer {
          display: none !important;
        }
        body {
          padding-bottom: 0px !important;
          margin-bottom: 0px !important;
        }
      `}</style>
      <div className="flex-1 flex flex-col md:flex-row">
        {/* Panel lateral (20%) - Divisor de pantalla */}
        <div className="w-full md:w-1/5 bg-gray-900 p-4">
          <div className="bg-gray-800 rounded-lg h-full flex flex-col">
            <Sidebar activeSection={activeSection} setActiveSection={setActiveSection} />
          </div>
        </div>

        {/* Panel de contenido principal (80%) */}
        <div className="w-full md:w-4/5 bg-gray-900 p-4">
          <div className="bg-gray-800 rounded-lg h-full p-6">
            {user && activeSection === 'perfil' && (
              <div className="h-full flex flex-col">
                <div className="flex-1 overflow-y-auto">
                  <h2 className="text-2xl font-semibold mb-6 text-white text-center">Mi Perfil</h2>
                  <UserProfileSection user={user} />
                </div>
              </div>
            )}

            {activeSection === 'busqueda' && (
              <div className="h-full flex flex-col">
                <div className="flex-1 overflow-y-auto">
                  <h2 className="text-2xl font-semibold mb-6 text-white text-center">Búsqueda Avanzada</h2>
                  <AdvancedSearchSection />
                </div>
              </div>
            )}

            {activeSection === 'documentos' && (
              <div className="h-full flex flex-col">
                <div className="flex-1 overflow-y-auto">
                  <h2 className="text-2xl font-semibold mb-6 text-white text-center">Mis Documentos</h2>
                  <MyDocumentsSection />
                </div>
              </div>
            )}

            {activeSection === 'logout' && (
              <div className="h-full flex flex-col">
                <div className="flex-1 overflow-y-auto">
                  <h2 className="text-2xl font-semibold mb-6 text-white text-center">Cerrar Sesión</h2>
                  <LogoutSection />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}