'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Users, CalendarDays, UserRound,
  FileText, Receipt, Shield, BarChart3, Settings,
  Stethoscope, ChevronRight, PanelLeftClose, PanelLeftOpen
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUIStore } from '@/store/ui.store';
import type { Role } from '@/types';

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
  exact?: boolean;
  roles?: Role[];
}

const NAV_ITEMS: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/dashboard/patients', label: 'Pacientes', icon: Users },
  { href: '/dashboard/appointments', label: 'Agendamentos', icon: CalendarDays },
  { href: '/dashboard/doctors', label: 'Médicos', icon: UserRound },
  { href: '/dashboard/medical-records', label: 'Prontuários', icon: FileText },
  { href: '/dashboard/billing', label: 'Faturamento', icon: Receipt },
  { href: '/dashboard/insurance', label: 'Convênios', icon: Shield },
  { href: '/dashboard/reports', label: 'Relatórios', icon: BarChart3 },
  { href: '/dashboard/settings', label: 'Configurações', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar } = useUIStore();

  const isActive = (item: NavItem) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href);

  return (
    <aside className={cn(
      "flex flex-col h-screen bg-[hsl(var(--sidebar))] border-r border-[hsl(var(--sidebar-border))] fixed left-0 top-0 z-30 select-none transition-all duration-300 ease-in-out",
      sidebarCollapsed ? "w-20" : "w-64"
    )}>

      {/* Header / Logo */}
      <div className={cn(
        "flex items-center gap-3 h-16 border-b border-[hsl(var(--sidebar-border))] overflow-hidden flex-shrink-0",
        sidebarCollapsed ? "justify-center px-2" : "px-5"
      )}>
        <div className="w-8 h-8 rounded-xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center flex-shrink-0">
          <Stethoscope className="w-4 h-4 text-blue-400" />
        </div>
        {!sidebarCollapsed && (
          <div className="leading-tight animate-in fade-in slide-in-from-left-2 duration-300">
            <p className="text-sm font-bold text-foreground">ClinicaOS</p>
            <p className="text-[10px] text-muted-foreground">Gestão Clínica</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto scrollbar-thin">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item);
          return (
            <Link
              key={item.href}
              href={item.href}
              title={sidebarCollapsed ? item.label : undefined}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group shrink-0',
                active
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                sidebarCollapsed && "justify-center px-0"
              )}
            >
              <Icon
                className={cn(
                  'w-5 h-5 flex-shrink-0 transition-colors',
                  active ? 'text-primary-foreground' : 'text-muted-foreground group-hover:text-foreground',
                )}
              />
              {!sidebarCollapsed && (
                <>
                  <span className="flex-1 truncate animate-in fade-in slide-in-from-left-2 duration-300">{item.label}</span>
                  {active && <ChevronRight className="w-3 h-3 opacity-50" />}
                </>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer Actions */}
      <div className="p-3 border-t border-[hsl(var(--sidebar-border))]">
        {/* Collapse Toggle */}
        <button
          onClick={toggleSidebar}
          className={cn(
            "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-all",
            sidebarCollapsed && "justify-center px-0"
          )}
          title={sidebarCollapsed ? "Expandir Menu" : "Recolher Menu"}
        >
          {sidebarCollapsed ? <PanelLeftOpen className="w-5 h-5" /> : <PanelLeftClose className="w-5 h-5" />}
          {!sidebarCollapsed && <span className="animate-in fade-in slide-in-from-left-2 duration-300 font-medium">Recolher</span>}
        </button>
      </div>
    </aside>
  );
}