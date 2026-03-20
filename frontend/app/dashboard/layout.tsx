'use client';

import { Sidebar } from '@/components/layout/sidebar';
import { Navbar } from '@/components/layout/navbar';
import { AuthGuard } from '@/components/shared/auth-guard';
import { useUIStore } from '@/store/ui.store';
import { cn } from '@/lib/utils';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { sidebarCollapsed } = useUIStore();

  return (
    <AuthGuard>
      <div className="flex h-screen bg-background overflow-hidden">
        <Sidebar />
        
        <main className={cn(
          "flex-1 flex flex-col overflow-hidden transition-all duration-300 ease-in-out",
          sidebarCollapsed ? "ml-20" : "ml-64"
        )}>
          {/* Nova Navbar fixada no topo da área principal */}
          <Navbar />
          
          {/* Área de rolagem do conteúdo da página */}
          <div className="flex-1 overflow-y-auto scrollbar-thin">
            <div className="p-6 max-w-[1440px] mx-auto min-h-full">
              {children}
            </div>
          </div>
        </main>
      </div>
    </AuthGuard>
  );
}