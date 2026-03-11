'use client';

import Link from 'next/link';
import { usePathname, useParams } from 'next/navigation';
import { 
  Building, 
  FileText, 
  Percent, 
  Printer, 
  Tag
} from 'lucide-react';

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  const params = useParams();
  const hotelId = params.hotelId as string;
  const pathname = usePathname();

  function isActive(path: string) {
    return pathname.includes(path);
  }

  return (
    <div className="flex h-[calc(100vh-2rem)] gap-6 p-8 max-w-7xl mx-auto">
      
      {/* SHARED SIDEBAR */}
      <div className="w-64 flex-shrink-0 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 h-fit">
        <h1 className="text-xl font-bold px-4 mb-6 dark:text-white">Settings</h1>
        <nav className="space-y-1">
          <NavButton 
            href={`/hotels/${hotelId}/settings/general`}
            active={isActive('/general')}
            icon={Building} 
            label="General Info" 
            desc="Profile & Contact"
          />
          <NavButton 
            href={`/hotels/${hotelId}/settings/compliance`}
            active={isActive('/compliance')}
            icon={FileText} 
            label="Legal & Receipts" 
            desc="GST, FSSAI, Headers"
          />
          <NavButton 
            href={`/hotels/${hotelId}/settings/taxes`}
            active={isActive('/taxes')}
            icon={Percent} 
            label="Tax Configuration" 
            desc="CGST / SGST Setup"
          />
           <NavButton 
            href={`/hotels/${hotelId}/settings/discounts`}
            active={isActive('/discounts')}
            icon={Tag} 
            label="Discounts" 
            desc="Offers & Coupons"
          />
           <NavButton 
            href={`/hotels/${hotelId}/settings/printer`}
            active={isActive('/printer')}
            icon={Printer} 
            label="Printer Layout" 
            desc="Thermal Receipt UI"
          />
        </nav>
      </div>

      {/* PAGE CONTENT */}
      <div className="flex-1 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 overflow-y-auto">
        {children}
      </div>
    </div>
  );
}

function NavButton({ href, active, icon: Icon, label, desc }: any) {
  return (
    <Link 
      href={href}
      className={`flex items-start gap-3 p-3 rounded-xl text-left transition-all ${
        active 
          ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 shadow-sm ring-1 ring-blue-200 dark:ring-blue-800' 
          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
      }`}
    >
      <Icon className={`w-5 h-5 mt-0.5 ${active ? 'text-blue-600' : 'text-slate-400'}`} />
      <div>
        <div className="font-bold text-sm">{label}</div>
        <div className={`text-xs ${active ? 'text-blue-600/70' : 'text-slate-400'}`}>{desc}</div>
      </div>
    </Link>
  );
}