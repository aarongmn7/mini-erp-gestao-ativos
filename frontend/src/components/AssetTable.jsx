import React from 'react';
import { Edit2, Trash2 } from 'lucide-react';

const statusColors = {
  'Disponível': 'bg-green-400/10 dark:bg-green-400/20 text-green-700 dark:text-green-400 border border-green-400/20 dark:border-green-400/30',
  'Em_Transito_Tecnico': 'bg-blue-400/10 dark:bg-blue-400/20 text-blue-700 dark:text-blue-400 border border-blue-400/20 dark:border-blue-400/30',
  'Defeito_Laboratorio': 'bg-red-400/10 dark:bg-red-400/20 text-red-700 dark:text-red-400 border border-red-400/20 dark:border-red-400/30',
};

const statusLabels = {
  'Disponível': 'Disponível',
  'Em_Transito_Tecnico': 'Em Trânsito',
  'Defeito_Laboratorio': 'Em Laboratório'
};

const AssetTable = ({ assets, clients, models, onEdit, onDelete }) => {
  
  const getClientName = (id) => {
    if (!id) return '-';
    return clients.find(c => Number(c.id) === Number(id))?.name || '-';
  };
  const getModelName = (id) => models.find(m => m.id === id)?.name || 'Desconhecido';

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 text-sm">
            <th className="py-4 px-4 font-medium">Nome</th>
            <th className="py-4 px-4 font-medium">Modelo</th>
            <th className="py-4 px-4 font-medium">S/N</th>
            <th className="py-4 px-4 font-medium">Estado</th>
            <th className="py-4 px-4 font-medium">Cliente</th>
            <th className="py-4 px-4 font-medium text-right">Ações</th>
          </tr>
        </thead>
        <tbody>
          {assets.map((asset) => (
            <tr key={asset.id} className="border-b border-slate-100 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
              <td className="py-4 px-4 font-medium text-slate-900 dark:text-white">{asset.name || '-'}</td>
              <td className="py-4 px-4 text-slate-600 dark:text-slate-300">{getModelName(asset.modelId)}</td>
              <td className="py-4 px-4 text-slate-500 dark:text-slate-400 font-mono text-sm">{asset.sn}</td>
              <td className="py-4 px-4">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[asset.status] || 'bg-slate-200 dark:bg-slate-600/20 text-slate-600 dark:text-slate-400'}`}>
                  {statusLabels[asset.status] || asset.status}
                </span>
              </td>
              <td className="py-4 px-4 text-slate-600 dark:text-slate-300">{getClientName(asset.clientId)}</td>
              <td className="py-4 px-4">
                <div className="flex justify-end gap-2">
                  <button onClick={() => onEdit(asset)} className="p-2 text-slate-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"><Edit2 size={18} /></button>
                  <button onClick={() => onDelete(asset.id)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-400/10 rounded-lg transition-colors"><Trash2 size={18} /></button>
                </div>
              </td>
            </tr>
          ))}
          {assets.length === 0 && (
            <tr><td colSpan="6" className="py-8 text-center text-slate-500">Nenhum ativo encontrado.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default AssetTable;
