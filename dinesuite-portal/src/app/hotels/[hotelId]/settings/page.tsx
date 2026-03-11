'use client';
import { useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export default function SettingsRedirect() {
  const router = useRouter();
  const params = useParams();

  useEffect(() => {
    // Automatically redirect to the first tab
    router.replace(`/hotels/${params.hotelId}/settings/general`);
  }, [params.hotelId, router]);

  // Show a loading spinner while redirecting
  return (
    <div className="flex h-full items-center justify-center">
      <Loader2 className="w-6 h-6 animate-spin text-slate-500 dark:text-slate-400" />
    </div>
  );
}