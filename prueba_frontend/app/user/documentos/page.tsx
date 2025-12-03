'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '../../../lib/api';

export default function MisDocumentosPage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
   const [documentos, setDocumentos] = useState<any[]>([]);
   const [documentosSolicitados, setDocumentosSolicitados] = useState<any[]>([]);
   const [showPaymentModal, setShowPaymentModal] = useState(false);
   const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('');
   const [downloadToken, setDownloadToken] = useState<string>('');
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
      
       // Cargar documentos reales del usuario
       const documentosResponse = await api.getMisDocumentos();
       if (documentosResponse.success) {
         setDocumentos(documentosResponse.documentos);
       }

       // Si no hay documentos, agregar uno de ejemplo para probar
       if (!documentosResponse.success || documentosResponse.documentos.length === 0) {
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
      
      setDocumentosSolicitados([
        {
          id: 1,
          tipo: 'Certificado de Matrimonio',
          fecha_solicitud: '2024-11-10',
          estado: 'En proceso',
          descripcion: 'Solicitud de certificado de matrimonio'
        }
      ]);
    } catch (error) {
      console.error('Error loading user data:', error);
      router.push('/login');
    } finally {
      setLoading(false);
    }
  };

  const solicitarDocumento = () => {
    alert('Funcionalidad de solicitud de documento no implementada aún en este ejemplo');
  };

  const verDetalles = (doc: any) => {
    alert(`Detalles del documento solicitado:\nTipo: ${doc.tipo}\nDescripción: ${doc.descripcion}\nFecha: ${doc.fecha_solicitud}\nEstado: ${doc.estado}`);
  };

  const handleDownload = (doc: any) => {
    setDownloadToken(doc.download_token);
    setShowPaymentModal(true);
  };

  const processPayment = async () => {
    if (!selectedPaymentMethod) {
      alert('Selecciona un método de pago');
      return;
    }

    // Simular QR o proceso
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

        // Descarga directa, sin envío a correo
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
            <h1 className="text-2xl font-bold text-white mb-6 text-center">Mis Documentos</h1>
            
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-white mb-4">Solicitar Nuevo Documento</h2>
              <div className="bg-gray-700/50 rounded-lg p-4">
                <p className="text-gray-300 mb-4">Seleccione el tipo de documento que desea solicitar:</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <button 
                    className="bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 rounded transition-colors"
                    onClick={solicitarDocumento}
                  >
                    Acta de Nacimiento
                  </button>
                  <button 
                    className="bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 rounded transition-colors"
                    onClick={solicitarDocumento}
                  >
                    Acta de Matrimonio
                  </button>
                  <button 
                    className="bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 rounded transition-colors"
                    onClick={solicitarDocumento}
                  >
                    Acta de Defunción
                  </button>
                </div>
              </div>
            </div>
            
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-white mb-4">Documentos Disponibles</h2>
              {documentos.length > 0 ? (
                <div className="space-y-3">
                  {documentos.map((doc) => (
                     <div key={doc.id} className="bg-gray-700/50 rounded-lg p-4 flex justify-between items-center">
                       <div>
                         <h3 className="text-white font-medium">{doc.tipo}</h3>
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
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-gray-700/30 rounded-lg p-4 text-center">
                  <p className="text-gray-400">No tiene documentos disponibles en este momento</p>
                </div>
              )}
            </div>
            
            <div>
              <h2 className="text-xl font-semibold text-white mb-4">Documentos Solicitados</h2>
              {documentosSolicitados.length > 0 ? (
                <div className="space-y-3">
                  {documentosSolicitados.map((doc) => (
                    <div key={doc.id} className="bg-gray-700/50 rounded-lg p-4 flex justify-between items-center">
                      <div>
                        <h3 className="text-white font-medium">{doc.tipo}</h3>
                        <p className="text-gray-400 text-sm">{doc.descripcion}</p>
                        <p className="text-gray-500 text-sm">Fecha de solicitud: {doc.fecha_solicitud}</p>
                      </div>
                      <div className="flex space-x-2">
                        <span className={`px-2 py-1 rounded text-xs ${
                          doc.estado === 'En proceso' 
                            ? 'bg-yellow-700/50 text-yellow-300' 
                            : 'bg-green-700/50 text-green-300'
                        }`}>
                          {doc.estado}
                        </span>
                         <button
                           className="bg-gray-600 hover:bg-gray-700 text-white py-1 px-3 rounded text-sm"
                           onClick={() => verDetalles(doc)}
                         >
                           Detalles
                         </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-gray-700/30 rounded-lg p-4 text-center">
                  <p className="text-gray-400">No tiene solicitudes de documentos en proceso</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showPaymentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-lg p-6 w-full max-w-md">
            <h3 className="text-white text-lg font-bold mb-4">Procesar Pago - S/ 10.00</h3>
            <div className="space-y-2 mb-4">
              <button onClick={() => setSelectedPaymentMethod('interbank')} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded">Interbank</button>
              <button onClick={() => setSelectedPaymentMethod('bcp')} className="w-full bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded">BCP</button>
              <button onClick={() => setSelectedPaymentMethod('banco_nacion')} className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded">Banco de la Nación</button>
              <button onClick={() => setSelectedPaymentMethod('yape')} className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded">Yape</button>
              <button onClick={() => setSelectedPaymentMethod('plin')} className="w-full bg-orange-600 hover:bg-orange-700 text-white py-2 px-4 rounded">Plin</button>
            </div>
            {selectedPaymentMethod && (
              <div className="mb-4">
                {selectedPaymentMethod === 'yape' || selectedPaymentMethod === 'plin' ? (
                  <div className="text-center">
                    <p className="text-white mb-2">Escanea el QR:</p>
                    <div className="bg-white p-4 rounded">
                      <p className="text-black">QR Simulado: {Math.random().toString(36).substr(2, 9)}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-white">Redirigiendo a {selectedPaymentMethod.toUpperCase()}...</p>
                )}
                <button onClick={processPayment} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 rounded mt-2">
                  He realizado el pago
                </button>
              </div>
            )}
            <button onClick={() => setShowPaymentModal(false)} className="w-full bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded">
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}