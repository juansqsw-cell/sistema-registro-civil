// lib/strictValidation.ts
import { validateObject } from './validation';

// Validaciones más estrictas para el sistema de Registro Civil
export const strictValidationRules = {
  // Validaciones más estrictas para registro de usuario
  strictRegisterValidationRules: {
    dni: {
      required: true,
      minLength: 8,
      maxLength: 8,
      pattern: /^[0-9]+$/,
      customValidator: (value: string) => {
        // Verificar que no sea una secuencia repetida (como 11111111)
        if (/^(\d)\1{7}$/.test(value)) {
          return { valid: false, message: 'DNI no puede contener una secuencia repetida' };
        }
        // Verificar que no sea una secuencia ordenada (como 12345678)
        if (value === '12345678' || value === '87654321') {
          return { valid: false, message: 'DNI no puede ser una secuencia ordenada' };
        }
        return { valid: true };
      },
      message: 'El DNI debe tener 8 dígitos numéricos válidos'
    },
    email: {
      required: true,
      pattern: /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/,
      message: 'Email no válido'
    },
    telefono: {
      required: true,
      minLength: 9, // Mínimo 9 dígitos para un número de teléfono peruano
      maxLength: 15,
      pattern: /^[0-9+\-\s\(\)]+$/,
      message: 'Teléfono no válido'
    },
    password: {
      required: true,
      minLength: 12, // Mayor longitud mínima
      pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&_-])[A-Za-z\d@$!%*?&_-]/,
      message: 'La contraseña debe tener al menos 12 caracteres, una mayúscula, una minúscula, un número y un carácter especial (@$!%*?&_-)'
    },
    password_confirmation: {
      required: true,
      matchesField: 'password',
      message: 'Las contraseñas no coinciden'
    }
  },

  // Validaciones más estrictas para login
  strictLoginValidationRules: {
    identifier: {
      required: true,
      minLength: 1,
      message: 'Email o teléfono requerido'
    },
    password: {
      required: true,
      minLength: 8,
      message: 'La contraseña es requerida'
    }
  },

  // Validaciones más estrictas para búsqueda
  strictSearchValidationRules: {
    dni: {
      required: true,
      minLength: 8,
      maxLength: 8,
      pattern: /^[0-9]+$/,
      message: 'El DNI debe tener 8 dígitos numéricos válidos'
    },
    nombre: {
      required: false,
      minLength: 2,
      maxLength: 100,
      pattern: /^[a-zA-Z\sáéíóúÁÉÍÓÚñÑüÜ]+$/,
      message: 'Nombre inválido - solo letras y espacios permitidos'
    }
  }
};

// Función de validación estricta que incluye validaciones personalizadas
export function strictValidateObject(data: Record<string, any>, rules: Record<string, any>): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  
  for (const field in rules) {
    const rule = rules[field];
    const value = data[field];
    
    // Validación de campo requerido
    if (rule.required && (!value || value.toString().trim() === '')) {
      errors[field] = 'Campo requerido';
      continue;
    }
    
    // Si no es requerido y no tiene valor, saltar otras validaciones
    if (!rule.required && (!value || value.toString().trim() === '')) {
      continue;
    }
    
    // Validación de longitud mínima
    if (rule.minLength && value && value.length < rule.minLength) {
      errors[field] = `Mínimo ${rule.minLength} caracteres`;
      continue;
    }
    
    // Validación de longitud máxima
    if (rule.maxLength && value && value.length > rule.maxLength) {
      errors[field] = `Máximo ${rule.maxLength} caracteres`;
      continue;
    }
    
    // Validación de patrón
    if (rule.pattern && value && !rule.pattern.test(value)) {
      errors[field] = rule.message || 'Valor no válido';
      continue;
    }
    
    // Validación personalizada
    if (rule.customValidator && value) {
      const customResult = rule.customValidator(value);
      if (!customResult.valid) {
        errors[field] = customResult.message;
        continue;
      }
    }
    
    // Validación de coincidencia de campo
    if (rule.matchesField && value !== data[rule.matchesField]) {
      errors[field] = rule.message || 'Los valores no coinciden';
      continue;
    }
  }
  
  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
}

// Función para sanitizar inputs
export function sanitizeInput(input: string): string {
  if (typeof input !== 'string') return input;
  
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
    .trim();
}

// Función para validar y sanitizar objetos completos
export function validateAndSanitizeObject(data: Record<string, any>, rules: Record<string, any>): { valid: boolean; sanitizedData: Record<string, any>; errors: Record<string, string> } {
  const sanitizedData: Record<string, any> = {};
  const errors: Record<string, string> = {};
  
  for (const field in data) {
    if (typeof data[field] === 'string') {
      sanitizedData[field] = sanitizeInput(data[field]);
    } else {
      sanitizedData[field] = data[field];
    }
  }
  
  const validation = strictValidateObject(sanitizedData, rules);
  
  return {
    valid: validation.valid,
    sanitizedData,
    errors: validation.errors
  };
}