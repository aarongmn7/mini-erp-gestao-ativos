import React, { createContext, useState, useEffect } from 'react';

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
    // ==========================================
    // CORREÇÃO 3: Inicialização Síncrona Bloqueante
    // ==========================================
    const [isDark, setIsDark] = useState(() => {
        const localTheme = localStorage.getItem('theme');
        // Se o utilizador escolheu explicitamente 'light', desativa. Caso contrário, o padrão é Dark
        return localTheme !== 'light';
    });

    useEffect(() => {
        const root = window.document.documentElement;
        if (isDark) {
            root.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            root.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    }, [isDark]);

    return (
        <ThemeContext.Provider value={{ isDark, toggleTheme: () => setIsDark(!isDark) }}>
            {children}
        </ThemeContext.Provider>
    );
};
