'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function UserPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirigir a user/dashboard por defecto
    router.push('/user/dashboard');
  }, [router]);

  return null;
}