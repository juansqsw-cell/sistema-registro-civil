import { 
  LoginData, RegisterData, AuthResponse, UserProfile,
  SearchData, SearchResponse, Bloqueo, HistorialIp
} from './types';
import { validateObject, registerValidationRules, loginValidationRules, searchValidationRules } from './validation';
import { strictValidateObject, strictValidationRules, validateAndSanitizeObject } from './strictValidation';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const SANCTUM_CSRF_URL = `${API_BASE_URL}/sanctum/csrf-cookie`;
const API_URL = `${API_BASE_URL}/api`;

/**
 * Error personalizado para las respuestas de la API.
 * Contiene el estado HTTP y los detalles del cuerpo de la respuesta.
 */
export class ApiError extends Error {
  status: number;
  details: any;

  constructor(message: string, status: number, details: any) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

class ApiClient {

  /**
   * Prepara la autenticación CSRF de Sanctum.
   * Debe llamarse una vez al iniciar la aplicación.
   */
  async init(): Promise<void> {
    try {
      await this.request(SANCTUM_CSRF_URL, { method: 'GET' });
    } catch (error) {
      console.error("Could not fetch CSRF cookie. App may not work correctly.", error);
      throw error;
    }
  }

  private getCsrfToken(): string | null {
    if (typeof document === 'undefined') {
      return null;
    }
    const token = document.cookie.split('; ').find(row => row.startsWith('XSRF-TOKEN='));
    return token ? decodeURIComponent(token.split('=')[1]) : null;
  }

  /**
   * Método centralizado para todas las peticiones a la API.
   * Maneja la autenticación, el formato de datos y la gestión de errores.
   */
  private async request<T>(url: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Accept': 'application/json',
    };

    // Combinar headers existentes
    if (options.headers) {
      Object.assign(headers, options.headers);
    }

    // Añadir el token CSRF a las peticiones que no son GET
    if (options.method && options.method.toUpperCase() !== 'GET') {
      const csrfToken = this.getCsrfToken();
      if (csrfToken) {
        headers['X-XSRF-TOKEN'] = csrfToken;
      }
    }

    if (!(options.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
    }

    const config: RequestInit = {
      ...options,
      headers,
      credentials: 'include', // ¡IMPORTANTE! Envía las cookies con cada petición.
    };

    try {
      const response = await fetch(url, config);
      
      if (response.status === 401) {
        this.clearAuth();
        if (typeof window !== 'undefined') {
          window.location.href = '/login';
        }
        throw new ApiError('No autenticado. Será redirigido.', 401, {});
      }
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: response.statusText }));
        const errorMessage = errorData.message || errorData.error || `Error ${response.status}`;
        if (errorMessage.includes('Precio no configurado para este tipo de documento')) {
          // Return a failed response instead of throwing
          return { success: false, error: errorMessage } as T;
        }
        throw new ApiError(
            errorMessage,
            response.status,
            errorData
        );
      }
      
      if (response.status === 204) {
        return {} as T;
      }

      return await response.json();

    } catch (error: any) {
      if (error instanceof TypeError) {
        console.error('Error de Red:', error.message);
        throw new Error('Error de conexión con el servidor. Verifique su conexión a internet.');
      }

      if (error instanceof ApiError) {
        if (error.status >= 500) {
          console.error(`Error de Servidor (status ${error.status}) en ${url}:`, error.details);
        }
        throw error;
      }
      
      console.error('Error inesperado en la solicitud API:', error);
      throw error;
    }
  }

  // Auth methods
  async login(datos: LoginData): Promise<AuthResponse> {
    // Validar datos con validaciones estrictas antes de enviar
    const validation = strictValidateObject(datos, strictValidationRules.strictLoginValidationRules);
    if (!validation.valid) {
      const errorMessages = Object.values(validation.errors).join('; ');
      throw new Error(`Errores de validación: ${errorMessages}`);
    }

    // Sanitizar datos antes de enviar
    const sanitizedData = { ...datos };
    if (sanitizedData.identifier) {
      sanitizedData.identifier = sanitizedData.identifier.trim().toLowerCase();
    }

    // Ya no es necesario llamar a this.init() aquí, se hará al cargar la página.
    const response = await this.request<AuthResponse>(`${API_URL}/login`, {
      method: 'POST',
      body: JSON.stringify(sanitizedData),
    });

    if (response.success && response.user) {
      this.setAuth(response.user);
    }

    return response;
  }

  async register(datos: any): Promise<AuthResponse> {
    // Validar con validaciones estrictas
    const validation = strictValidateObject(datos, strictValidationRules.strictRegisterValidationRules);
    if (!validation.valid) {
      const errorMessages = Object.values(validation.errors).join('; ');
      throw new Error(`Errores de validación: ${errorMessages}`);
    }

    // Sanitizar datos antes de enviar
    const sanitizedData = {
      dni: datos.dni.trim(),
      email: datos.email.trim().toLowerCase(),
      telefono: datos.telefono.trim(),
      password: datos.password,
      password_confirmation: datos.password_confirmation
    };

    return this.request<AuthResponse>(`${API_URL}/register`, {
      method: 'POST',
      body: JSON.stringify(sanitizedData),
    });
  }

  async verify2FA(email: string, code: string): Promise<AuthResponse> {
    const response = await this.request<AuthResponse>(`${API_URL}/verify-2fa`, {
      method: 'POST',
      body: JSON.stringify({ email, two_factor_code: code }),
    });

    if (response.success && response.user) {
      this.setAuth(response.user);
    }

    return response;
  }

  async forgotPassword(email: string): Promise<{ success: boolean; message: string }> {
    const sanitizedEmail = email.trim().toLowerCase();

    return this.request<{ success: boolean; message: string }>(`${API_URL}/forgot-password`, {
      method: 'POST',
      body: JSON.stringify({ email: sanitizedEmail }),
    });
  }

  async resetPassword(data: { email: string; token: string; password: string; password_confirmation: string }): Promise<{ success: boolean; message: string }> {
    const sanitizedData = {
      email: data.email.trim().toLowerCase(),
      token: data.token,
      password: data.password,
      password_confirmation: data.password_confirmation
    };

    return this.request<{ success: boolean; message: string }>(`${API_URL}/reset-password`, {
      method: 'POST',
      body: JSON.stringify(sanitizedData),
    });
  }

  async logout(): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.request<{ success: boolean; message: string }>(`${API_URL}/logout`, {
        method: 'POST',
      });
      this.clearAuth();
      return response;
    } catch (error) {
      this.clearAuth();
      throw error;
    }
  }

  // User methods
  async getProfile(): Promise<{ success: boolean; user: UserProfile }> {
    return this.request<{ success: boolean; user: UserProfile }>(`${API_URL}/user/profile`);
  }

  // ... (el resto de los métodos no necesitan cambios, ya que usan el `request` centralizado)

  // Auth helpers
  private setAuth(user: any): void {
    if (typeof window !== 'undefined') {
      import('./secureStorage').then(({ secureStorage }) => {
        secureStorage.setItem('user', user);
      }).catch(() => {
        // Fallback si secureStorage falla
        localStorage.setItem('user', JSON.stringify(user));
      });
    }
  }

  private clearAuth(): void {
    if (typeof window !== 'undefined') {
      import('./secureStorage').then(({ secureStorage }) => {
        secureStorage.removeItem('user');
      }).catch(() => {
        // Fallback si secureStorage falla
        localStorage.removeItem('user');
      });
    }
  }

  clearAuthPublic() {
    this.clearAuth();
  }

  isAuthenticated(): boolean {
    return !!this.getCurrentUser();
  }

  getCurrentUser() {
    if (typeof window !== 'undefined') {
      try {
        const { secureStorage } = require('./secureStorage');
        return secureStorage.getItem('user');
      } catch (e) {
        // Fallback si secureStorage falla
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
      }
    }
    return null;
  }
  
  // ... (el resto de los métodos de la clase se mantienen igual)
  async enable2FA(): Promise<{ 
    success: boolean; 
    secret: string; 
    qr_code_url: string;
    recovery_codes: string[];
  }> {
    return this.request(`${API_URL}/user/enable-2fa`, { method: 'POST' });
  }

  async confirm2FA(code: string): Promise<{ success: boolean; message: string }> {
    return this.request(`${API_URL}/user/confirm-2fa`, {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
  }

  async busquedaRapida(datos: SearchData): Promise<SearchResponse> {
    // Validar datos con validaciones estrictas antes de enviar
    const validation = strictValidateObject(datos, strictValidationRules.strictSearchValidationRules);
    if (!validation.valid) {
      const errorMessages = Object.values(validation.errors).join('; ');
      throw new Error(`Errores de validación: ${errorMessages}`);
    }

    // Sanitizar datos antes de enviar
    const sanitizedData: SearchData = { ...datos };
    if (sanitizedData.nombre) {
      sanitizedData.nombre = sanitizedData.nombre.trim();
    }

    return this.request<SearchResponse>(`${API_URL}/busqueda-rapida`, {
      method: 'POST',
      body: JSON.stringify(sanitizedData),
    });
  }

  async busquedaAvanzada(datos: SearchData): Promise<SearchResponse> {
    return this.request<SearchResponse>(`${API_URL}/busqueda-avanzada`, {
      method: 'POST',
      body: JSON.stringify(datos),
    });
  }

  async getSearchAttemptsLeft(): Promise<{ success: boolean; attempts_left: number }> {
    return this.request(`${API_URL}/user/search-attempts-left`, {
      method: 'GET',
    });
  }

  async getMisDocumentos(): Promise<{ success: boolean; documentos: any[] }> {
    return this.request(`${API_URL}/user/mis-documentos`, {
      method: 'GET',
    });
  }

  async changePassword(data: { current_password: string; new_password: string; new_password_confirmation: string }): Promise<{ success: boolean; message?: string; error?: string }> {
    return this.request(`${API_URL}/user/change-password`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async verifyPassword(password: string): Promise<{ success: boolean; message?: string; error?: string }> {
    return this.request(`${API_URL}/user/verify-password`, {
      method: 'POST',
      body: JSON.stringify({ password }),
    });
  }

  async changeEmail(data: { new_email: string; confirm_email: string; current_password: string }): Promise<{ success: boolean; message?: string; error?: string }> {
    return this.request(`${API_URL}/user/change-email`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }


  isAdmin(): boolean {
    const user = this.getCurrentUser();
    return user && (user.tipo === 'admin_principal' || user.tipo === 'admin_secundario');
  }

  isAdminPrincipal(): boolean {
    const user = this.getCurrentUser();
    return user && user.tipo === 'admin_principal';
  }

  isAdminSecundario(): boolean {
    const user = this.getCurrentUser();
    return user && user.tipo === 'admin_secundario';
  }

  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    return this.request(`${API_URL}/health`);
  }

  async testDatabase(): Promise<{ success: boolean; message: string }> {
    return this.request(`${API_URL}/test-db`);
  }

  async getAdminDashboard(): Promise<any> {
    return this.request(`${API_URL}/dashboard/admin`);
  }

  async getUserRole(): Promise<{ success: boolean; route: string; user?: any }> {
    return this.request(`${API_URL}/frontend-route`);
  }

  async getAdminUsers(tipo: string = 'usuario'): Promise<any> {
    return this.request(`${API_URL}/admin/users?tipo=${tipo}`);
  }

  async getAdminAuditoria(): Promise<{ success: boolean; auditoria: any[]; pagination: any; message?: string }> {
    return this.request(`${API_URL}/admin/auditoria`);
  }

  async getAdminAuditoriaWithFilters(
    page: number = 1, 
    perPage: number = 10, 
    tipoRegistro: string = '', 
    tipoDocumento: string = '', 
    fechaDesde: string = '', 
    fechaHasta: string = ''
  ): Promise<{ success: boolean; auditoria: any[]; pagination: any; message?: string }> {
    const params = new URLSearchParams({
      page: page.toString(),
      per_page: perPage.toString(),
    });
    
    if (tipoRegistro) params.append('tipo_registro', tipoRegistro);
    if (tipoDocumento) params.append('tipo_documento', tipoDocumento);
    if (fechaDesde) params.append('fecha_desde', fechaDesde);
    if (fechaHasta) params.append('fecha_hasta', fechaHasta);
    
    return this.request(`${API_URL}/admin/auditoria?${params.toString()}`);
  }

  async createUser(datos: any): Promise<any> {
    return this.request(`${API_URL}/admin/create-user`, {
      method: 'POST',
      body: JSON.stringify(datos),
    });
  }

  async createAdminSecundario(datos: any): Promise<any> {
    return this.request(`${API_URL}/admin/create-admin-secundario`, {
      method: 'POST',
      body: JSON.stringify(datos),
    });
  }

  async createRegistroNacimiento(datos: any): Promise<any> {
    return this.request(`${API_URL}/admin/create-registro-nacimiento`, {
      method: 'POST',
      body: JSON.stringify(datos),
    });
  }

  async createRegistroMatrimonio(datos: any): Promise<any> {
    return this.request(`${API_URL}/admin/create-registro-matrimonio`, {
      method: 'POST',
      body: JSON.stringify(datos),
    });
  }

  async createRegistroDefuncion(datos: any): Promise<any> {
    return this.request(`${API_URL}/admin/create-registro-defuncion`, {
      method: 'POST',
      body: JSON.stringify(datos),
    });
  }

  async createRegistroAtencion(datos: any): Promise<any> {
    return this.request(`${API_URL}/admin/create-registro-atencion`, {
      method: 'POST',
      body: JSON.stringify(datos),
    });
  }

  async getRegistrosNacimiento(): Promise<any> {
    return this.request(`${API_URL}/registros-nacimiento`);
  }

  async getRegistroNacimiento(id: number): Promise<any> {
    return this.request(`${API_URL}/registros-nacimiento/${id}`);
  }

  async updateRegistroNacimiento(id: number, datos: any): Promise<any> {
    return this.request(`${API_URL}/registros-nacimiento/${id}`, {
      method: 'PUT',
      body: JSON.stringify(datos),
    });
  }

  async deleteRegistroNacimiento(id: number): Promise<any> {
    return this.request(`${API_URL}/registros-nacimiento/${id}`, {
      method: 'DELETE',
    });
  }

  async getRegistrosMatrimonio(): Promise<any> {
    return this.request(`${API_URL}/registros-matrimonio`);
  }

  async getRegistroMatrimonio(id: number): Promise<any> {
    return this.request(`${API_URL}/registros-matrimonio/${id}`);
  }

  async updateRegistroMatrimonio(id: number, datos: any): Promise<any> {
    return this.request(`${API_URL}/registros-matrimonio/${id}`, {
      method: 'PUT',
      body: JSON.stringify(datos),
    });
  }

  async deleteRegistroMatrimonio(id: number): Promise<any> {
    return this.request(`${API_URL}/registros-matrimonio/${id}`, {
      method: 'DELETE',
    });
  }

  async getRegistrosDefuncion(): Promise<any> {
    return this.request(`${API_URL}/registros-defuncion`);
  }

  async getRegistroDefuncion(id: number): Promise<any> {
    return this.request(`${API_URL}/registros-defuncion/${id}`);
  }

  async updateRegistroDefuncion(id: number, datos: any): Promise<any> {
    return this.request(`${API_URL}/registros-defuncion/${id}`, {
      method: 'PUT',
      body: JSON.stringify(datos),
    });
  }

  async deleteRegistroDefuncion(id: number): Promise<any> {
    return this.request(`${API_URL}/registros-defuncion/${id}`, {
      method: 'DELETE',
    });
  }

  async getRegistrosAtencion(): Promise<any> {
    return this.request(`${API_URL}/registros-atencion`);
  }

  async getRegistroAtencion(id: number): Promise<any> {
    return this.request(`${API_URL}/registros-atencion/${id}`);
  }

  async updateRegistroAtencion(id: number, datos: any): Promise<any> {
    return this.request(`${API_URL}/registros-atencion/${id}`, {
      method: 'PUT',
      body: JSON.stringify(datos),
    });
  }

  async deleteRegistroAtencion(id: number): Promise<any> {
    return this.request(`${API_URL}/registros-atencion/${id}`, {
      method: 'DELETE',
    });
  }

  // --- Gestión de Bloqueos (Admin) ---

  async getIpsBloqueadas(): Promise<{ success: boolean; data: Bloqueo[]; message?: string }> {
    return this.request(`${API_URL}/admin/ips-bloqueadas`);
  }

  async getHistorialPorIp(ip: string): Promise<{ success: boolean; data: HistorialIp[]; message?: string }> {
    return this.request(`${API_URL}/admin/historial-ip/${encodeURIComponent(ip)}`);
  }

  async bloquearIp(ip: string, motivo: string): Promise<{ success: boolean; message: string }> {
    return this.request(`${API_URL}/admin/bloquear-ip`, {
      method: 'POST',
      body: JSON.stringify({ ip, motivo }),
    });
  }

  async desbloquearIp(ip: string): Promise<{ success: boolean; message: string }> {
    return this.request(`${API_URL}/admin/desbloquear-ip`, {
      method: 'POST',
      body: JSON.stringify({ ip }),
    });
  }

  async getIpsActivas(): Promise<{ success: boolean; data: any[]; message?: string }> {
    return this.request(`${API_URL}/admin/ips-activas`);
  }

  async getAdmins(tipo: string = 'admin_secundario', page: number = 1): Promise<any> {
    const params = new URLSearchParams({
      tipo,
      page: page.toString(),
    });
    return this.request(`${API_URL}/admin/list-admins?${params.toString()}`);
  }

  async searchUsersForAdmin(datos: { dni?: string; full_name?: string }): Promise<any> {
    return this.request(`${API_URL}/admin/search-users`, {
      method: 'POST',
      body: JSON.stringify(datos),
    });
  }

  async assignAdminSecundarioRole(datos: { user_id: number; action: 'assign' | 'revoke' }): Promise<any> {
    return this.request(`${API_URL}/admin/assign-admin-secundario`, {
      method: 'POST',
      body: JSON.stringify(datos),
    });
  }





  // === FUNCIONALIDAD DE MODO DUAL ===
  async cambiarModo(nuevoModo: string): Promise<{
    success: boolean;
    mensaje?: string;
    modo_anterior?: string;
    nuevo_modo?: string;
    error?: string;
  }> {
    try {
      const response = await this.request(`${API_URL}/cambiar-modo`, {
        method: 'POST',
        body: JSON.stringify({ modo: nuevoModo }),
      }) as any;

      // Actualizar los datos del usuario en el almacenamiento local
      if (response.success && response.nuevo_modo) {
        const currentUser = this.getCurrentUser();
        if (currentUser) {
          currentUser.modo_activo = response.nuevo_modo;
          this.setAuth(currentUser);
        }
      }

      return response;
    } catch (error: any) {
      return {
        success: false,
        mensaje: error.message || 'Error al cambiar de modo'
      };
    }
  }

  async obtenerModoActual(): Promise<{
    success: boolean;
    modo_actual?: string;
    tipo_usuario?: string;
    puede_ser_admin?: boolean;
  }> {
    try {
      return await this.request(`${API_URL}/modo-actual`);
    } catch (error: any) {
      return {
        success: false,
        modo_actual: undefined,
        tipo_usuario: undefined,
        puede_ser_admin: false
      };
    }
  }

  async obtenerDatosUsuarioCompleto(): Promise<{
    success: boolean;
    user?: any;
  }> {
    try {
      return await this.request(`${API_URL}/datos-usuario`);
    } catch (error: any) {
      return {
        success: false
      };
    }
  }

  // Métodos genéricos para peticiones HTTP
  async get(url: string): Promise<any> {
    return this.request(`${API_URL}${url}`);
  }

  async post(url: string, data?: any): Promise<any> {
    return this.request(`${API_URL}${url}`, {
      method: 'POST',
      body: data instanceof FormData ? data : (data ? JSON.stringify(data) : undefined),
    });
  }
}

export const api = new ApiClient();