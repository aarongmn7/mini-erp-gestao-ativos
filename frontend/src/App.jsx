import React, { useState, useContext } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Sun, Moon, Github, Linkedin, ExternalLink, Terminal } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Clients from './pages/Clients';
import Settings from './pages/Settings';
import Templates from './pages/Templates';
import { ThemeContext } from './context/ThemeContext';

const routeTitles = {
  '/dashboard': 'TELEMETRIA & VISÃO GERAL',
  '/inventory': 'INVENTÁRIO PATRIMONIAL',
  '/templates': 'MOTOR DE TEMPLATES DINÂMICOS',
  '/clients': 'CARTEIRA DE CLIENTES & ALOCAÇÃO',
  '/settings': 'PREFERÊNCIAS DO AMBIENTE',
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('aaron_erp_auth') === 'true';
  });
  const [userProfile, setUserProfile] = useState(() => {
    return localStorage.getItem('aaron_erp_user') || 'aaron.eng';
  });

  const { isDark, toggleTheme } = useContext(ThemeContext);
  const location = useLocation();

  const handleLogin = (username) => {
    const cleanUser = username || 'aaron.eng';
    localStorage.setItem('aaron_erp_auth', 'true');
    localStorage.setItem('aaron_erp_user', cleanUser);
    setUserProfile(cleanUser);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('aaron_erp_auth');
    setIsAuthenticated(false);
  };

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  const currentModuleTitle = routeTitles[location.pathname] || 'ASSET MANAGEMENT';

  return (
    <div className="flex h-screen bg-[var(--bg-base)] text-[var(--text-primary)] transition-colors duration-200 overflow-hidden">
      <Sidebar onLogout={handleLogout} userProfile={userProfile} />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar Minimalista Aaron Dev */}
        <header className="h-16 px-6 lg:px-8 border-b border-[var(--border-color)] bg-[var(--bg-base)] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <Terminal size={16} className="text-[var(--text-muted)] shrink-0" />
            <span className="font-mono text-xs tracking-widest uppercase text-[var(--text-secondary)] truncate">
              {currentModuleTitle}
            </span>
            <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded font-mono text-[10px] font-semibold border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)]">
              AARON DEV // ENGINEERING SHOWCASE
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="status-pill hidden sm:inline-flex">
              API SQLITE ONLINE
            </div>

            <button
              onClick={toggleTheme}
              title={isDark ? 'Mudar para Tema Claro' : 'Mudar para Tema Escuro OLED'}
              className="btn-aaron-outline !px-2.5 !py-2"
            >
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
              <span className="hidden md:inline font-mono text-xs">{isDark ? 'LIGHT' : 'OLED'}</span>
            </button>
          </div>
        </header>

        {/* Área Principal com Scroll */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8 flex flex-col justify-between">
          <div className="max-w-7xl w-full mx-auto flex-1">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/inventory" element={<Inventory />} />
              <Route path="/clients" element={<Clients />} />
              <Route path="/templates" element={<Templates />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </div>

          {/* Footer Oficial Aaron Nascimento */}
          <footer className="max-w-7xl w-full mx-auto mt-12 pt-6 border-t border-[var(--border-color)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
            <div className="flex items-center gap-2 font-mono">
              <img src="/assets/logo.svg" alt="Aaron Dev Logo" className="aaron-logo !h-4 !w-4" />
              <span>Aaron Nascimento | Engenharia de Software</span>
            </div>

            <div className="flex items-center gap-5 font-mono">
              <a
                href="https://aaron-nascimento-portfolio.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--text-primary)] transition-colors inline-flex items-center gap-1"
              >
                Portfólio <ExternalLink size={12} />
              </a>
              <a
                href="https://github.com/aarongmn7"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--text-primary)] transition-colors inline-flex items-center gap-1"
              >
                <Github size={13} /> GitHub
              </a>
              <a
                href="https://www.linkedin.com/in/aaron-nascimento-dev/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[var(--text-primary)] transition-colors inline-flex items-center gap-1"
              >
                <Linkedin size={13} /> LinkedIn
              </a>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}

export default App;
