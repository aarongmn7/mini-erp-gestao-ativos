import React from 'react';
import { Edit2, Trash2 } from 'lucide-react';

const AssetTable = ({ assets, clients, templates, onEdit, onDelete }) => {
  const getClientInfo = (id) => {
    if (!id) return { name: 'Estoque Interno', code: 'STK', isStock: true };
    const found = clients.find((c) => c.id === id);
    return found
      ? { name: found.name, code: found.code || 'CLI', isStock: false }
      : { name: 'Estoque Interno', code: 'STK', isStock: true };
  };

  const getTemplate = (id) => templates.find((t) => t.id === id);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Disponível':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[11px] font-semibold bg-emerald-500/10 text-emerald-500 border border-emerald-500/25">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            DISPONÍVEL
          </span>
        );
      case 'Em_Transito_Tecnico':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[11px] font-semibold bg-[var(--bg-surface-hover)] text-[var(--text-primary)] border border-[var(--border-color)]">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--text-primary)]"></span>
            EM OPERAÇÃO
          </span>
        );
      case 'Defeito_Laboratorio':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[11px] font-semibold bg-amber-500/10 text-amber-500 border border-amber-500/25">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
            LABORATÓRIO RMA
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-mono text-[11px] font-semibold bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-color)]">
            {status}
          </span>
        );
    }
  };

  const renderSpecBadges = (asset, template) => {
    if (!asset.specs || typeof asset.specs !== 'object') return null;
    const entries = Object.entries(asset.specs).filter(
      ([, v]) => v !== '' && v !== null && v !== undefined
    );
    if (entries.length === 0) return <span className="font-mono text-xs text-[var(--text-muted)]">—</span>;

    return (
      <div className="flex flex-wrap gap-1.5 max-w-md">
        {entries.map(([key, val]) => {
          const fieldDef = template?.custom_fields?.find((f) => f.name === key);
          const label = fieldDef ? fieldDef.label : key;
          const displayVal = typeof val === 'boolean' ? (val ? 'Sim' : 'Não') : String(val);

          return (
            <span
              key={key}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--bg-base)] border border-[var(--border-color)] font-mono text-[11px] text-[var(--text-secondary)]"
            >
              <strong className="text-[var(--text-primary)] font-semibold">{label}:</strong> {displayVal}
            </span>
          );
        })}
      </div>
    );
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-[var(--border-color)] bg-[var(--bg-base)] font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
            <th className="py-3.5 px-4">Tag Patrimonial / S/N</th>
            <th className="py-3.5 px-4">Template</th>
            <th className="py-3.5 px-4">Ficha Técnica (Specs)</th>
            <th className="py-3.5 px-4">Alocação</th>
            <th className="py-3.5 px-4">Status</th>
            <th className="py-3.5 px-4 text-right">Ações</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--border-color)] text-sm">
          {assets.map((asset) => {
            const clientInfo = getClientInfo(asset.clientId);
            const template = getTemplate(asset.templateId);

            return (
              <tr
                key={asset.id}
                className="hover:bg-[var(--bg-surface-hover)]/60 transition-colors"
              >
                <td className="py-3.5 px-4">
                  <div className="font-mono font-bold text-xs text-[var(--text-primary)]">
                    {asset.name || `ASSET-${asset.id}`}
                  </div>
                  <div className="font-mono text-[11px] text-[var(--text-muted)] mt-0.5">
                    SN: {asset.sn}
                    {asset.mac ? ` // MAC: ${asset.mac}` : ''}
                  </div>
                </td>

                <td className="py-3.5 px-4 font-medium text-[var(--text-primary)]">
                  {template?.name || 'Desconhecido'}
                </td>

                <td className="py-3.5 px-4">
                  {renderSpecBadges(asset, template)}
                </td>

                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-2">
                    <span className="px-1.5 py-0.5 rounded bg-[var(--bg-base)] border border-[var(--border-color)] font-mono text-[10px] font-bold text-[var(--text-secondary)]">
                      {clientInfo.code}
                    </span>
                    <span className="text-xs font-medium text-[var(--text-primary)]">
                      {clientInfo.name}
                    </span>
                  </div>
                </td>

                <td className="py-3.5 px-4">{getStatusBadge(asset.status)}</td>

                <td className="py-3.5 px-4">
                  <div className="flex justify-end gap-1.5">
                    <button
                      onClick={() => onEdit(asset)}
                      title="Editar Ativo"
                      className="p-2 rounded border border-transparent hover:border-[var(--border-color)] hover:bg-[var(--bg-base)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                    >
                      <Edit2 size={15} />
                    </button>
                    <button
                      onClick={() => onDelete(asset.id)}
                      title="Excluir Ativo"
                      className="p-2 rounded border border-transparent hover:border-red-500/30 hover:bg-red-500/10 text-[var(--text-secondary)] hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}

          {assets.length === 0 && (
            <tr>
              <td colSpan="6" className="py-12 text-center font-mono text-xs text-[var(--text-muted)]">
                Nenhum ativo encontrado para os filtros selecionados.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default AssetTable;
