// Validaciones comunes entre frontend y backend para el Sistema Nacional de Registro Civil

// Validaciones para registro de usuario (nueva lógica)
export const registerValidationRules = {
  dni: {
    required: true,
    minLength: 8,
    maxLength: 8,
    pattern: /^[0-9]+$/,
    message: 'El DNI debe tener 8 dígitos numéricos'
  },
  nombre: {
    required: true,
    minLength: 2,
    maxLength: 100,
    pattern: /^[a-zA-Z\sáéíóúÁÉÍÓÚñÑ]+$/,
    message: 'El nombre debe contener solo letras y espacios, entre 2 y 100 caracteres'
  },
  email: {
    required: true,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    message: 'Email no válido'
  },
  telefono: {
    required: true,
    minLength: 7,
    maxLength: 15,
    pattern: /^[0-9+\-\s\(\)]+$/,
    message: 'Teléfono inválido'
  },
  documento_frontal: {
    required: true,
    message: 'Debe subir el documento frontal'
  },
  documento_reverso: {
    required: false, // Opcional si es PDF
    message: 'Debe subir el documento reverso (si aplica)'
  },
  documento_pdf: {
    required: false, // Alternativo a frontal/reverso
    message: 'Debe subir el documento en PDF'
  }
};

// Validaciones para login
export const loginValidationRules = {
  identifier: {
    required: true,
    minLength: 1,
    message: 'Email o teléfono requerido'
  },
  password: {
    required: true,
    minLength: 12,
    message: 'La contraseña es requerida (mínimo 12 caracteres)'
  }
};

// Validaciones para 2FA
export const twoFactorValidationRules = {
  code: {
    required: true,
    minLength: 6,
    maxLength: 6,
    pattern: /^[0-9]+$/,
    message: 'Código de 2FA inválido'
  }
};

// Validaciones para búsqueda
export const searchValidationRules = {
  dni: {
    required: true,
    minLength: 8,
    maxLength: 8,
    pattern: /^[0-9]+$/,
    message: 'El DNI debe tener 8 dígitos numéricos'
  },
  nombre: {
    required: false,
    minLength: 2,
    maxLength: 100,
    pattern: /^[a-zA-Z\sáéíóúÁÉÍÓÚñÑ]+$/,
    message: 'Nombre inválido'
  }
};

// Validaciones para certificados
export const certificateValidationRules = {
  nombre: {
    required: true,
    minLength: 2,
    maxLength: 100,
    pattern: /^[a-zA-Z\sáéíóúÁÉÍÓÚñÑ]+$/,
    message: 'Nombre inválido'
  },
  dni: {
    required: true,
    minLength: 8,
    maxLength: 8,
    pattern: /^[0-9]+$/,
    message: 'El DNI debe tener 8 dígitos numéricos'
  }
};

// Función de validación genérica
export function validateField(value: string, rules: any): { valid: boolean; message?: string } {
  // Verificar campo requerido
  if (rules.required && (!value || value.trim() === '')) {
    return { valid: false, message: 'Campo requerido' };
  }

  // Verificar longitud mínima
  if (rules.minLength && value && value.length < rules.minLength) {
    return { valid: false, message: `Mínimo ${rules.minLength} caracteres` };
  }

  // Verificar longitud máxima
  if (rules.maxLength && value && value.length > rules.maxLength) {
    return { valid: false, message: `Máximo ${rules.maxLength} caracteres` };
  }

  // Verificar patrón
  if (rules.pattern && value && !rules.pattern.test(value)) {
    return { valid: false, message: rules.message };
  }

  // Verificar coincidencia con otro campo
  if (rules.matchesField && value !== rules.matchesField) {
    return { valid: false, message: rules.message };
  }

  return { valid: true };
}

// Función para validar objetos completos
export function validateObject(data: Record<string, any>, rules: Record<string, any>): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  for (const field in rules) {
    const rule = rules[field];
    const value = data[field];
    
    // Si es un campo que debe coincidir con otro, pasar el valor del campo referenciado
    let ruleToUse = rule;
    if (rule.matchesField) {
      ruleToUse = {
        ...rule,
        matchesField: data[rule.matchesField]
      };
    }
    
    const result = validateField(value, ruleToUse);
    if (!result.valid) {
      errors[field] = result.message || 'Campo inválido';
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
}