// Tipos de autenticación
export interface LoginData {
  identifier: string; // Puede ser email o teléfono
  password: string;
  two_factor_code?: string;
}

export interface RegisterData {
  dni: string;
  email: string;
  telefono: string;
  password: string;
  password_confirmation: string;
  foto_dni: File;
}

export interface AuthResponse {
  success: boolean;
  user?: {
    id: number;
    dni: string;
    email: string;
    tipo: string;
    is_admin_principal?: boolean;
    is_admin_secundario?: boolean;
    verificado?: boolean;
    has_2fa?: boolean;
  };
  requires_2fa?: boolean;
  error?: string;
  message?: string;
}

export interface UserProfile {
  id: number;
  dni: string;
  email: string;
  tipo: string;
  tipo_display?: string;
  verificado: boolean;
  has_2fa: boolean;
  is_admin_principal?: boolean;
  is_admin_secundario?: boolean;
  fecha_registro?: string;
  modo_activo?: string;
}

// Tipos de Búsqueda
export interface SearchData {
  dni: string;
  nombre?: string;
  tipoDocumento?: string;
}

export interface SearchResponse {
  success: boolean;
  encontrado: boolean;
  datos?: {
    dni: string;
    nombre: string;
    apellido?: string;
    tipoDocumento: string;
  };
  mensaje?: string;
  // El campo de advertencia que viene del backend
  advertencia?: {
    bloqueado: boolean; // siempre será false para una advertencia
    tipo: 'ADVERTENCIA_PRUEBA' | 'ADVERTENCIA_EMPATE';
    mensaje: string;
  };
  error?: string;
}

// Tipos para la gestión de bloqueos de administrador
export interface Bloqueo {
  id: number;
  ip: string;
  bloqueo_permanente: boolean;
  en_periodo_de_prueba: boolean;
  intentos_de_prueba: number;
  bloqueo_1h_hasta: string | null;
  ultima_actividad: string;
  created_at: string;
  updated_at: string;
}

export interface HistorialIp {
    id: number;
    accion: string;
    descripcion: string;
    ip_address: string;
    user_agent: string;
    created_at: string;
}

// Tipos para auditoría
export interface AuditoryLog {
  id: number;
  accion: string;
  descripcion: string;
  tabla_afectada: string;
  registro_id: number | null;
  ip_address: string;
  user_agent: string;
  user_id: number | null;
  created_at: string;
}

export interface Pagination {
  current_page: number;
  per_page: number;
  total: number;
  total_pages: number;
  total_registros: number;
}

export interface AdminAuditoriaResponse {
  success: boolean;
  auditoria: AuditoryLog[];
  pagination: Pagination;
  message?: string;
}

// Tipos para registros del sistema
export interface RegistroNacimiento {
  id: number;
  dni_nac: string;
  nom_nac: string;
  fch_nac: string;
  nom_padre: string;
  nom_madre: string;
  fch_inscripcion: string;
  n_libro: string;
  n_folio: string;
  activo: boolean;
  // Campos adicionales que faltaban
  dni_padre?: string;
  edad_padre?: number;
  dni_madre?: string;
  edad_madre?: number;
  edad_nac?: number;
  anio?: number | string;
  digitador?: string;
  observacion?: string;
  documento_path?: string;
  hash_verificacion?: string;
}

export interface RegistroMatrimonio {
  id: number;
  dni_conyuge1: string;
  nom_conyuge1: string;
  dni_conyuge2: string;
  nom_conyuge2: string;
  fch_matrimonio: string;
  n_libro: string;
  n_folio: string;
  activo: boolean;
  // Campos adicionales que faltaban
  edad_novio?: number;
  edad_novia?: number;
  fch_inscripcion?: string;
  anio?: number | string;
  digitador?: string;
  observacion?: string;
  // Alias para compatibilidad con código existente
  dni_novio?: string;
  nom_novio?: string;
  dni_novia?: string;
  nom_novia?: string;
}

export interface RegistroDefuncion {
  id: number;
  nom_difunto: string;
  dni_difunto: string;
  fch_defuncion: string;
  n_libro: string;
  n_folio: string;
  activo: boolean;
  // Campos adicionales que faltaban
  fch_inscripcion?: string;
  anio?: number | string;
  digitador?: string;
  edad_difunto?: number;
  observacion?: string;
}

export interface RegistroAtencion {
  id: number;
  dni_solicitante: string;
  nom_solicitante: string;
  tipo_atencion: string;
  descripcion: string;
  fecha_atencion: string;
  estado: string;
  observaciones: string;
  activo: boolean;
  // Campos adicionales que faltaban
  trabajador?: string;
  n_trabajador?: string;
  expediente?: string;
  recibo?: string;
  solicitante?: string;
  dni_ruc?: string;
  anio?: number | string;
  n?: string;
  fecha?: string;
  documento_path?: string;
  hash_verificacion?: string;
}

// Tipos para dashboard
export interface DashboardData {
  total_registros: number;
  registros_hoy: number;
  usuarios_activos: number;
  busquedas_hoy: number;
  bloqueos_activos: number;
  alertas_criticas: number;
}
