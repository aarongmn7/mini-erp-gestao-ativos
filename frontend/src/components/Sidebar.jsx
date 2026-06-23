import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Server, Users, Settings, LogOut, Layers } from 'lucide-react';

const Sidebar = ({ onLogout }) => {
  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: Server, label: 'Inventário', path: '/inventory' },
    { icon: Layers, label: 'Templates', path: '/templates' },
    { icon: Users, label: 'Clientes', path: '/clients' },
    { icon: Settings, label: 'Definições', path: '/settings' },
  ];

  return (
    <div className="w-64 bg-slate-900 dark:bg-slate-950 text-white flex flex-col transition-colors duration-200">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">
          Aaron's Mini ERP
        </h1>
        <p className="text-slate-400 text-sm mt-1">Gestão de Ativos TI</p>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive 
                  ? 'bg-primary/10 text-primary font-medium' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`
            }
          >
            <item.icon size={20} />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <button 
          onClick={onLogout}
          className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition-all duration-200"
        >
          <LogOut size={20} />
          <span>Sair</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
