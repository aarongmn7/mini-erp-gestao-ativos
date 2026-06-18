import React, { useContext, useState, useEffect } from 'react';
import { Moon, Sun, Plus, Trash2 } from 'lucide-react';
import { ThemeContext } from '../context/ThemeContext';
import axios from 'axios';

const Settings = () => {
  const { isDark, toggleTheme } = useContext(ThemeContext);
  
  useEffect(() => {
    // If there is any other setting to fetch in the future
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Definições</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Gira as preferências e configurações de dispositivos</p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-6 border-b border-slate-200 dark:border-slate-700 pb-4">Aparência</h2>
        
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-slate-900 dark:text-white">Modo Escuro (Dark Mode)</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">Alternar entre tema claro e escuro</p>
          </div>
          
          <button 
            onClick={toggleTheme}
            className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors duration-300 focus:outline-none ${
              isDark ? 'bg-primary' : 'bg-slate-300'
            }`}
          >
            <span 
              className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform duration-300 flex items-center justify-center shadow-md ${
                isDark ? 'translate-x-7' : 'translate-x-1'
              }`}
            >
              {isDark ? <Moon size={14} className="text-slate-800" /> : <Sun size={14} className="text-yellow-500" />}
            </span>
          </button>
        </div>
      </div>


    </div>
  );
};

export default Settings;
