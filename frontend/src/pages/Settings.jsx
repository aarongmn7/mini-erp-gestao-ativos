import React, { useContext } from 'react';
import { Moon, Sun, Terminal, Database, ShieldCheck, ExternalLink } from 'lucide-react';
import { ThemeContext } from '../context/ThemeContext';

const Settings = () => {
  const { isDark, toggleTheme } = useContext(ThemeContext);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">
          Preferências do Ambiente
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-0.5">
          Configurações visuais (Design System Monochrome) e metadados da arquitetura do sistema.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tema */}
        <div className="bento-card flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 border-b border-[var(--border-color)] pb-3 mb-4">
              {isDark ? <Moon size={16} /> : <Sun size={16} />}
              <h2 className="bento-label !text-[var(--text-primary)] font-semibold">
                IDENTIDADE VISUAL // THEME ENGINE
              </h2>
            </div>
            <p className="text-sm text-[var(--text-secondary)]">
              Alterne entre o modo claro minimalista (Zinc Light) e o modo escuro de alto contraste (OLED Black) projetado para operações em NOC.
            </p>
          </div>

          <div className="flex items-center justify-between p-4 rounded-lg bg-[var(--bg-base)] border border-[var(--border-color)]">
            <div>
              <p className="text-sm font-bold text-[var(--text-primary)]">
                {isDark ? 'Tema Escuro Ativo (OLED Black)' : 'Tema Claro Ativo (Minimal Light)'}
              </p>
              <p className="font-mono text-xs text-[var(--text-muted)]">
                Persistido via localStorage (portfolio-theme)
              </p>
            </div>

            <button onClick={toggleTheme} className="btn-aaron-primary">
              {isDark ? <Sun size={15} /> : <Moon size={15} />}
              <span>Alternar para {isDark ? 'Light' : 'OLED'}</span>
            </button>
          </div>
        </div>

        {/* Informações de Arquitetura */}
        <div className="bento-card flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 border-b border-[var(--border-color)] pb-3 mb-4">
              <Terminal size={16} />
              <h2 className="bento-label !text-[var(--text-primary)] font-semibold">
                FICHA DE ENGENHARIA DO SISTEMA
              </h2>
            </div>

            <div className="space-y-2.5 font-mono text-xs">
              <div className="flex justify-between py-1.5 border-b border-[var(--border-color)]">
                <span className="text-[var(--text-secondary)]">AUTOR / ENGENHEIRO:</span>
                <span className="text-[var(--text-primary)] font-semibold">Aaron Gabriel Maciel Nascimento</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[var(--border-color)]">
                <span className="text-[var(--text-secondary)]">STACK FRONTEND:</span>
                <span className="text-[var(--text-primary)]">React 18 + Vite + Tailwind CSS</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-[var(--border-color)]">
                <span className="text-[var(--text-secondary)]">STACK BACKEND:</span>
                <span className="text-[var(--text-primary)]">Node.js + Express + Knex + SQLite3 + Zod</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-[var(--text-secondary)]">DESIGN SYSTEM:</span>
                <span className="text-[var(--text-primary)]">Aaron Dev Monochrome (Bento UI)</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <a
              href="https://aaron-nascimento-portfolio.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-aaron-outline text-xs"
            >
              <span>Portfólio Oficial</span>
              <ExternalLink size={13} />
            </a>
            <a
              href="https://github.com/aarongmn7"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-aaron-outline text-xs"
            >
              <span>GitHub (@aarongmn7)</span>
              <ExternalLink size={13} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
