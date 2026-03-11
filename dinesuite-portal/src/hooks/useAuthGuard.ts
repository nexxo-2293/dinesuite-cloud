'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export function useAuthGuard(requiredRole?: string) {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userString = localStorage.getItem('user');

    if (!token || !userString) {
      window.location.href = '/login';
      return;
    }

    if (requiredRole) {
        try {
            const user = JSON.parse(userString);
            if (user.role !== requiredRole) {
                router.push('/dashboard'); // or some other non-admin page
            }
        } catch (error) {
            window.location.href = '/login';
        }
    }

  }, [router, requiredRole]);
}