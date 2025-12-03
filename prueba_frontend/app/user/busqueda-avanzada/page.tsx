'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '../../../lib/api';

export default function BusquedaAvanzadaPage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [searchData, setSearchData] = useState({
    dni: '',
    nombre: '',
    apellido: '',
    fechaNacimiento: '',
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
   const router = useRouter();

  useEffect(() => {
    checkAuthAndLoadData();
  }, [router]);

  const checkAuthAndLoadData = async () => {
    try {
      const profileResponse = await api.getProfile();
      if (!profileResponse.success || !profileResponse.user) {
        router.push('/login');
        return;
      }
      setUser(profileResponse.user);

      // Obtener intentos restantes
      const attemptsResponse = await api.get('/user/search-attempts-left');
      if (attemptsResponse.success) {
        setAttemptsLeft(attemptsResponse.attempts_left);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
      router.push('/login');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setResults(null);

    // Validación: DNI y nombre son obligatorios
    if (!searchData.dni.trim() || !searchData.nombre.trim()) {
      setError('DNI y nombre son campos obligatorios para la búsqueda avanzada.');
      return;
    }

    if (attemptsLeft <= 0) {
      setError('Has alcanzado el límite de 5 búsquedas avanzadas por día.');
      return;
    }

    try {
      const searchResult = await api.busquedaAvanzada({
        ...searchData,
        nombre: searchData.nombre + (searchData.apellido ? ' ' + searchData.apellido : '')
      });
      setResults(searchResult);
      // Actualizar intentos restantes
      setAttemptsLeft(prev => prev - 1);
    } catch (err: any) {
      setError(err.message || 'Error en la búsqueda');
      // Si es error de límite, actualizar
      if (err.message.includes('límite')) {
        setAttemptsLeft(0);
      }
    }
  };

  const handleDownload = (results: any) => {
    setDownloadToken(results.download_token);
    setEmailDestination(user?.email || '');
    setShowEmailModal(true);
  };

  const handleEmailConfirm = async () => {
    if (!emailDestination.trim()) {
      alert('Ingresa un correo electrónico válido');
      return;
    }

    try {
      const response = await api.post('/iniciar-pago', {
        document_type: searchData.tipoDocumento,
        record_id: results.datos.id || 1, // Ajustar según la estructura real
        email_destination: emailDestination,
      });

      if (response.success) {
        setTransactionId(response.transaction_id);
        setDocumentPrice(response.amount);
        setShowEmailModal(false);
        setShowPaymentModal(true);
      } else {
        alert(response.error || 'Error al iniciar el pago');
      }
    } catch (error) {
      console.error('Error iniciando pago:', error);
      alert('Error al iniciar el pago');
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-700 flex items-center justify-center">
        <div className="text-white text-xl">Cargando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-700 py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
           <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6 mb-6">
             <h1 className="text-2xl font-bold text-white mb-4 text-center">Búsqueda Avanzada</h1>
             <div className="text-center mb-4">
               <p className="text-gray-300">Intentos restantes hoy: <span className={`font-bold ${attemptsLeft <= 1 ? 'text-red-400' : 'text-green-400'}`}>{attemptsLeft}/5</span></p>
             </div>
            
            <form onSubmit={handleSearch} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    DNI
                  </label>
                   <input
                     type="text"
                     name="dni"
                     value={searchData.dni}
                     onChange={(e) => setSearchData({...searchData, dni: e.target.value})}
                     className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                     placeholder="Ingrese DNI"
                     required
                   />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Nombre
                  </label>
                   <input
                     type="text"
                     name="nombre"
                     value={searchData.nombre}
                     onChange={(e) => setSearchData({...searchData, nombre: e.target.value})}
                     className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                     placeholder="Nombre"
                     required
                   />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Apellido
                  </label>
                  <input
                    type="text"
                    name="apellido"
                    value={searchData.apellido}
                    onChange={(e) => setSearchData({...searchData, apellido: e.target.value})}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                    placeholder="Apellido"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Fecha de Nacimiento
                  </label>
                  <input
                    type="date"
                    name="fechaNacimiento"
                    value={searchData.fechaNacimiento}
                    onChange={(e) => setSearchData({...searchData, fechaNacimiento: e.target.value})}
                    className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white"
                  />
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-300 mb-1">
                    Tipo de Documento
                  </label>
                  <select
                    name="tipoDocumento"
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
              
              <div className="text-center mt-6">
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white py-3 px-6 rounded-lg transition-colors"
                >
                  Buscar
                </button>
              </div>
            </form>
          </div>
          
          {error && (
            <div className="bg-red-800/50 backdrop-blur-sm rounded-lg p-4 mb-6">
              <p className="text-red-200">{error}</p>
            </div>
          )}
          
          {results && (
            <div className="bg-gray-800/50 backdrop-blur-sm rounded-lg p-6">
              <h2 className="text-xl font-semibold text-white mb-4">Resultados de la Búsqueda</h2>
              <div className="space-y-4">
                {results.encontrado ? (
                  <div className="bg-green-900/30 border border-green-700 rounded-lg p-4">
                    <p className="text-green-200">Registro encontrado exitosamente</p>
                     {results.datos && (
                       <div className="mt-4">
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-4">
                           <p className="text-white"><span className="text-gray-400">DNI:</span> {results.datos.dni}</p>
                           <p className="text-white"><span className="text-gray-400">Nombres:</span> {results.datos.nombres}</p>
                           <p className="text-white"><span className="text-gray-400">Fecha Nacimiento:</span> {results.datos.fecha_nacimiento}</p>
                           <p className="text-white"><span className="text-gray-400">Número Acta:</span> {results.datos.numero_acta}</p>
                           {results.datos.nombre_padre && <p className="text-white"><span className="text-gray-400">Nombre Padre:</span> {results.datos.nombre_padre}</p>}
                           {results.datos.nombre_madre && <p className="text-white"><span className="text-gray-400">Nombre Madre:</span> {results.datos.nombre_madre}</p>}
                         </div>
                         {results.datos.preview_only && results.datos.download_token && (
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
                     )}
                  </div>
                ) : (
                  <div className="bg-yellow-900/30 border border-yellow-700 rounded-lg p-4">
                    <p className="text-yellow-200">No se encontraron registros con los criterios especificados.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal de confirmación de correo */}
      {showEmailModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <h3 className="text-white text-lg font-bold mb-4">Confirmar Correo de Destino</h3>
            <p className="text-gray-300 mb-4">
              ¿Enviar el enlace de descarga a tu correo registrado: <strong>{user?.email}</strong>?
            </p>
            <div className="space-y-4">
              <button
                onClick={() => {
                  setEmailDestination(user?.email || '');
                  handleEmailConfirm();
                }}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 rounded"
              >
                Usar este correo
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
}