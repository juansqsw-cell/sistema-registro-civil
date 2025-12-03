'use client';

import { useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

interface RoleGuardProps {
  children: ReactNode;
  requireAdmin?: boolean;
  requireUser?: boolean;
  fallbackRoute?: string;
}

export default function RoleGuard({ 
  children, 
  requireAdmin = false, 
  requireUser = false,
  fallbackRoute = '/login' 
}: RoleGuardProps) {
  const router = useRouter();

  useEffect(() => {
    const checkAccess = async () => {
      try {
        // Consultar al backend cuál es la ruta adecuada para este usuario
        const routeResponse = await api.getUserRole();
        
        if (!routeResponse.success) {
          router.push(fallbackRoute);
          return;
        }
        
        // Obtener perfil de usuario para verificar roles
        const profileResponse = await api.getProfile();
        if (!profileResponse.success || !profileResponse.user) {
          router.push(fallbackRoute);
          return;
        }
        
        const user = profileResponse.user;
        
        // Verificar si se requiere rol de admin
        if (requireAdmin && !(user.is_admin_principal || user.is_admin_secundario)) {
          // Redirigir a la ruta que el backend indique para este tipo de usuario
          router.push(routeResponse.route || '/user/dashboard');
          return;
        }
        
        // Verificar si se requiere ser usuario (pero no admin)
        if (requireUser && (user.is_admin_principal || user.is_admin_secundario)) {
          router.push(routeResponse.route || '/admin/dashboard');
          return;
        }
        
      } catch (error) {
        console.error('Error en RoleGuard:', error);
        router.push(fallbackRoute);
      }
    };

    checkAccess();
  }, [requireAdmin, requireUser, fallbackRoute, router]);

  return <>{children}</>;
}