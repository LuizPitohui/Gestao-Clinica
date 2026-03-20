'use client';

import { useRouter } from 'next/navigation';
import { LogOut, Sun, Moon } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { useTheme } from 'next-themes';
import { authService } from '@/lib/services';
import { toast } from 'sonner';
import { ROLE_LABELS, getInitials } from '@/lib/utils';
import { useEffect, useState } from 'react';

export function Navbar() {
  const { user, clearAuth } = useAuthStore();
  const { theme, setTheme } = useTheme();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogout = async () => {
    try { 
      await authService.logout(); 
    } catch { 
      /* fallback silencioso caso a API já tenha invalidado o token */ 
    }
    clearAuth();
    router.push('/login');
    toast.success('Logout realizado com sucesso');
  };

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <header className="sticky top-0 z-20 w-full bg-background/80 backdrop-blur-md border-b border-border h-16 flex items-center justify-end px-6 gap-6">
      
      {/* Theme Toggle */}
      {mounted && (
        <button
          onClick={toggleTheme}
          className="p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary/50"
          title={`Mudar para modo ${theme === 'dark' ? 'claro' : 'escuro'}`}
        >
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
      )}

      {/* Divisor Visual */}
      <div className="h-6 w-px bg-border" />

      {/* User Info & Logout */}
      <div className="flex items-center gap-4">
        <div className="flex flex-col text-right">
          <span className="text-sm font-semibold text-foreground leading-none">
            {user?.email || 'Usuário'}
          </span>
          <span className="text-[11px] text-muted-foreground mt-1 font-medium">
            {user?.role ? ROLE_LABELS[user.role] : ''}
          </span>
        </div>
        
        <div className="w-9 h-9 rounded-full bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-sm font-bold text-blue-500 select-none">
          {user?.email ? getInitials(user.email.split('@')[0].replace(/[._-]/g, ' ')) : 'U'}
        </div>

        <button
          onClick={handleLogout}
          className="p-2 ml-2 text-muted-foreground hover:bg-red-500/10 hover:text-red-500 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-red-500/50"
          title="Sair do sistema"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}