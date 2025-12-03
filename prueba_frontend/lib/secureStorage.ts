// lib/secureStorage.ts
class SecureStorage {
  private encryptionKey: string;
  
  constructor() {
    // Usar una clave derivada del entorno o del usuario para mayor seguridad
    this.encryptionKey = this.generateKey();
  }
  
  private generateKey(): string {
    // En un entorno real, esta clave debería ser más sofisticada
    // y posiblemente derivada de información del usuario o de la sesión
    return typeof window !== 'undefined' 
      ? btoa(window.location.hostname + navigator.userAgent).substring(0, 32)
      : 'fallback_key_for_server';
  }
  
  private encrypt(data: string): string {
    try {
      // Para una implementación más segura en producción, usar Web Crypto API
      // Esta es una implementación básica para demostración
      const encoded = encodeURIComponent(data);
      return btoa(encoded);
    } catch (e) {
      console.error('Error al encriptar datos:', e);
      return '';
    }
  }
  
  private decrypt(encryptedData: string): string {
    try {
      const decoded = atob(encryptedData);
      return decodeURIComponent(decoded);
    } catch (e) {
      console.error('Error al desencriptar datos:', e);
      return '';
    }
  }
  
  setItem(key: string, value: any): void {
    try {
      const encryptedValue = this.encrypt(JSON.stringify(value));
      localStorage.setItem(key, encryptedValue);
    } catch (e) {
      console.error(`Error al guardar en localStorage (${key}):`, e);
    }
  }
  
  getItem(key: string): any {
    try {
      const encryptedValue = localStorage.getItem(key);
      if (!encryptedValue) return null;
      
      const decryptedValue = this.decrypt(encryptedValue);
      return JSON.parse(decryptedValue);
    } catch (e) {
      console.error(`Error al leer de localStorage (${key}):`, e);
      localStorage.removeItem(key); // Remover si hay error de parsing
      return null;
    }
  }
  
  removeItem(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch (e) {
      console.error(`Error al remover de localStorage (${key}):`, e);
    }
  }
  
  clear(): void {
    try {
      localStorage.clear();
    } catch (e) {
      console.error('Error al limpiar localStorage:', e);
    }
  }
  
  // Verificar si localStorage está disponible
  isAvailable(): boolean {
    try {
      const test = '__storage_test__';
      localStorage.setItem(test, test);
      localStorage.removeItem(test);
      return true;
    } catch (e) {
      return false;
    }
  }
}

export const secureStorage = new SecureStorage();