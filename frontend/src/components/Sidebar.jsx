import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Server, Users, Settings, LogOut, Layers, ShieldCheck } from 'lucide-react';

const Sidebar = ({ onLogout, userProfile }) => {
  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', code: '01', path: '/dashboard' },
    { icon: Server, label: 'Inventário', code: '02', path: '/inventory' },
    { icon: Layers, label: 'Templates', code: '03', path: '/templates' },
    { icon: Users, label: 'Clientes', code: '04', path: '/clients' },
    { icon: Settings, label: 'Configurações', code: '05', path: '/settings' },
  ];

  return (
    <aside className="w-64 bg-[var(--bg-surface)] border-r border-[var(--border-color)] flex flex-col justify-between shrink-0 transition-colors duration-200">
      <div>
        {/* Brand Header */}
        <div className="h-16 px-6 border-b border-[var(--border-color)] flex items-center gap-3">
          <img src="/assets/logo.svg" alt="Aaron Dev" className="aaron-logo" />
          <div className="min-w-0">
            <h1 className="font-bold text-sm tracking-tight text-[var(--text-primary)] truncate">
              Mini-ERP <span className="font-mono font-normal text-xs text-[var(--text-muted)]">// v1.0</span>
            </h1>
            <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-secondary)] truncate">
              Asset Management
            </p>
          </div>
        </div>

        {/* Navigation */}
        <div className="px-4 py-6">
          <p className="px-3 mb-3 font-mono text-[10px] uppercase tracking-widest text-[var(--text-muted)]">
            Módulos Operacionais
          </p>
          <nav className="space-y-1">
            {menuItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-all duration-150 ${
                    isActive
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-contrast)] font-semibold shadow-sm'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-hover)] hover:text-[var(--text-primary)] font-medium'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <item.icon size={17} />
                  <span>{item.label}</span>
                </div>
                <span className="font-mono text-[10px] opacity-60">{item.code}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </div>

      {/* User Session & Logout */}
      <div className="p-4 border-t border-[var(--border-color)] space-y-3">
        <div className="px-3 py-2.5 rounded-lg bg-[var(--bg-base)] border border-[var(--border-color)] flex items-center justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[var(--text-primary)] truncate">{userProfile || 'aaron.eng'}</p>
            <p className="font-mono text-[10px] text-[var(--text-muted)] truncate">Engenharia / NOC</p>
          </div>
          <ShieldCheck size={16} className="text-emerald-500 shrink-0" />
        </div>

        <button
          onClick={onLogout}
          className="btn-aaron-outline w-full !justify-start !text-xs text-[var(--text-secondary)] hover:!text-red-500 hover:!border-red-500/40"
        >
          <LogOut size={15} />
          <span>Encerrar Sessão</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
