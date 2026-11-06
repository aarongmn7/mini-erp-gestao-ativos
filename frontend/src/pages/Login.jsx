import React, { useState, useContext } from 'react';
import { Lock, User, ArrowRight, Sun, Moon, Terminal, Sparkles } from 'lucide-react';
import { ThemeContext } from '../context/ThemeContext';

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState('aaron.nascimento');
  const [password, setPassword] = useState('••••••••••••');
  const { isDark, toggleTheme } = useContext(ThemeContext);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (username.trim() && password.trim()) {
      onLogin(username.trim());
    }
  };

  const handleQuickDemo = () => {
    setUsername('aaron.nascimento');
    setPassword('demo-showcase-2026');
    onLogin('aaron.nascimento');
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[var(--bg-base)] text-[var(--text-primary)] p-6 transition-colors duration-200">
      {/* Top Bar */}
      <div className="max-w-6xl w-full mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img src="/assets/logo.svg" alt="Aaron Dev" className="aaron-logo" />
          <span className="font-mono text-xs uppercase tracking-widest text-[var(--text-secondary)]">
            AARON DEV // ENGINEERING SHOWCASE
          </span>
        </div>

        <button onClick={toggleTheme} className="btn-aaron-outline !px-3 !py-1.5 font-mono text-xs">
          {isDark ? <Sun size={15} /> : <Moon size={15} />}
          <span>{isDark ? 'LIGHT MODE' : 'DARK OLED'}</span>
        </button>
      </div>

      {/* Main Card */}
      <div className="w-full max-w-md mx-auto my-auto">
        <div className="bento-card !p-8 shadow-sm">
          <div className="flex flex-col items-start mb-6">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded border border-[var(--border-color)] bg-[var(--bg-base)] font-mono text-[11px] text-[var(--text-secondary)] mb-4">
              <Terminal size={13} />
              <span>MINI-ERP // ASSET MANAGEMENT</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-primary)]">
              Acesso ao Painel Técnico
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Gestão centralizada de inventário de TI, redes e fichas técnicas dinâmicas.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                Credencial / Operador
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={16} />
                <input
                  type="text"
                  placeholder="ex: aaron.nascimento"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="input-aaron !pl-9 font-mono text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-xs uppercase tracking-wider text-[var(--text-secondary)] mb-1.5">
                Chave de Acesso
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" size={16} />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-aaron !pl-9 font-mono text-sm"
                  required
                />
              </div>
            </div>

            <div className="pt-2 space-y-2.5">
              <button type="submit" className="btn-aaron-primary w-full !py-2.5">
                <span>Autenticar no Sistema</span>
                <ArrowRight size={16} />
              </button>

              <button
                type="button"
                onClick={handleQuickDemo}
                className="btn-aaron-outline w-full !py-2 font-mono text-xs"
              >
                <Sparkles size={14} />
                <span>Acesso Rápido Recrutador (1-Click Demo)</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Footer */}
      <div className="max-w-6xl w-full mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-mono text-[var(--text-muted)]">
        <span>Aaron Gabriel Maciel Nascimento — Engenharia de Software</span>
        <div className="flex gap-4">
          <a href="https://aaron-nascimento-portfolio.vercel.app/" target="_blank" rel="noreferrer" className="hover:text-[var(--text-primary)]">
            Portfólio
          </a>
          <a href="https://github.com/aarongmn7" target="_blank" rel="noreferrer" className="hover:text-[var(--text-primary)]">
            GitHub
          </a>
          <a href="https://www.linkedin.com/in/aaron-nascimento-dev/" target="_blank" rel="noreferrer" className="hover:text-[var(--text-primary)]">
            LinkedIn
          </a>
        </div>
      </div>
    </div>
  );
};

export default Login;
