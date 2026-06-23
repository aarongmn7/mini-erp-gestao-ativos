import React from 'react';
import { Edit2, Trash2 } from 'lucide-react';

const AssetTable = ({ assets, clients, templates, onEdit, onDelete }) => {
  const getClientName = (id) => clients.find(c => c.id === id)?.name || 'Sem Cliente (Em Stock)';
  const getTemplateName = (id) => templates.find(t => t.id === id)?.name || 'Desconhecido';

  const getStatusBadge = (status) => {
    switch(status) {
      case 'Disponível': return <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 rounded-lg text-xs font-medium border border-emerald-200 dark:border-emerald-800/50">Disponível</span>;
      case 'Em_Transito_Tecnico': return <span className="px-2.5 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 rounded-lg text-xs font-medium border border-blue-200 dark:border-blue-800/50">Em Técnico</span>;
      case 'Defeito_Laboratorio': return <span className="px-2.5 py-1 bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 rounded-lg text-xs font-medium border border-red-200 dark:border-red-800/50">Com Defeito</span>;
      default: return <span className="px-2.5 py-1 bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700">Desconhecido</span>;
    }
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 text-sm">
            <th className="py-4 px-4 font-medium">Nome / S/N</th>
            <th className="py-4 px-4 font-medium">Template</th>
            <th className="py-4 px-4 font-medium">Cliente Associado</th>
            <th className="py-4 px-4 font-medium">Estado</th>
            <th className="py-4 px-4 font-medium text-right">Ações</th>
          </tr>
        </thead>
        <tbody>
          {assets.map((asset) => (
            <tr key={asset.id} className="border-b border-slate-100 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
              <td className="py-4 px-4">
                <div className="font-medium text-slate-900 dark:text-white">{asset.name || asset.sn}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-0.5">SN: {asset.sn}</div>
              </td>
              <td className="py-4 px-4 text-slate-600 dark:text-slate-300">{getTemplateName(asset.templateId)}</td>
              <td className="py-4 px-4 text-slate-600 dark:text-slate-300">{getClientName(asset.clientId)}</td>
              <td className="py-4 px-4">{getStatusBadge(asset.status)}</td>
              <td className="py-4 px-4">
                <div className="flex justify-end gap-2">
                  <button onClick={() => onEdit(asset)} className="p-2 text-slate-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"><Edit2 size={18} /></button>
                  <button onClick={() => onDelete(asset.id)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-400/10 rounded-lg transition-colors"><Trash2 size={18} /></button>
                </div>
              </td>
            </tr>
          ))}
          {assets.length === 0 && (
            <tr><td colSpan="5" className="py-8 text-center text-slate-500">Nenhum equipamento encontrado.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default AssetTable;
