import React, { useState, useEffect } from 'react';
import { Plus, Filter, Search, Download } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import AssetTable from '../components/AssetTable';
import AssetForm from '../components/AssetForm';

const Inventory = () => {
  const [assets, setAssets] = useState([]);
  const [clients, setClients] = useState([]);
  const [templates, setTemplates] = useState([]);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);

  const [searchParams, setSearchParams] = useSearchParams();

  const [filterTemplate, setFilterTemplate] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterClient, setFilterClient] = useState(searchParams.get('client') || '');
  const [searchTerm, setSearchTerm] = useState('');

  const fetchData = () => {
    const params = new URLSearchParams();
    if (filterTemplate) params.append('templateId', filterTemplate);
    if (filterStatus) params.append('status', filterStatus);
    if (filterClient) params.append('clientId', filterClient);
    if (searchTerm.trim()) params.append('search', searchTerm.trim());

    const queryStr = params.toString() ? `?${params.toString()}` : '';

    api.get(`/assets${queryStr}`).then((response) => setAssets(response.data || [])).catch((e) => console.error(e));
    api.get('/clients').then((res) => setClients(res.data || [])).catch((e) => console.error(e));
    api.get('/templates').then((res) => setTemplates(res.data || [])).catch((e) => console.error(e));
  };

  useEffect(() => {
    fetchData();
  }, [filterTemplate, filterStatus, filterClient, searchTerm]);

  const handleDelete = (id) => {
    if (window.confirm('Tem certeza que deseja excluir este ativo do inventário?')) {
      api
        .delete(`/assets/${id}`)
        .then(() => fetchData())
        .catch((error) => {
          console.error(error);
          alert('Erro ao excluir o ativo. Verifique a conexão.');
        });
    }
  };

  const handleSave = (assetData) => {
    const req = editingAsset
      ? api.put(`/assets/${editingAsset.id}`, assetData)
      : api.post('/assets', assetData);

    req
      .then(() => {
        setIsFormOpen(false);
        setEditingAsset(null);
        fetchData();
      })
      .catch((error) => {
        console.error(error);
        alert('Erro ao salvar o ativo. Verifique os campos obrigatórios.');
      });
  };

  const handleExportCSV = () => {
    if (assets.length === 0) return;
    const headers = ['ID', 'Tag Patrimonial', 'Serial Number', 'MAC Address', 'Template', 'Cliente', 'Status'];
    const rows = assets.map((a) => {
      const tpl = templates.find((t) => t.id === a.templateId)?.name || '';
      const cli = clients.find((c) => c.id === a.clientId)?.name || 'Estoque Interno (STK)';
      return [a.id, a.name, a.sn, a.mac || '', tpl, cli, a.status]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',');
    });
    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `inventario-ativos-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">
            Inventário Patrimonial
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            Controle de equipamentos, endereços MAC, números de série e especificações dinâmicas.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button onClick={handleExportCSV} className="btn-aaron-outline" title="Exportar planilha CSV">
            <Download size={15} />
            <span>Exportar CSV</span>
          </button>

          <button
            onClick={() => {
              setEditingAsset(null);
              setIsFormOpen(true);
            }}
            className="btn-aaron-primary"
          >
            <Plus size={16} />
            <span>Novo Ativo</span>
          </button>
        </div>
      </div>

      <div className="bento-card !p-0 overflow-hidden">
        {/* Barra de Busca e Filtros */}
        <div className="p-4 border-b border-[var(--border-color)] flex flex-wrap gap-3 items-center justify-between bg-[var(--bg-surface)]">
          <div className="relative flex-1 min-w-[220px]">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por Tag, Serial (S/N) ou MAC..."
              className="input-aaron !pl-9 !py-2 font-mono text-xs"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5 text-[var(--text-secondary)] font-mono text-xs mr-1">
              <Filter size={14} />
              <span>FILTROS:</span>
            </div>

            <select
              value={filterClient}
              onChange={(e) => {
                setFilterClient(e.target.value);
                if (e.target.value) {
                  searchParams.set('client', e.target.value);
                } else {
                  searchParams.delete('client');
                }
                setSearchParams(searchParams, { replace: true });
              }}
              className="input-aaron !w-auto !py-1.5 text-xs"
            >
              <option value="">Todos os Locais / Clientes</option>
              <option value="stock">Estoque Interno (STK)</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.code})
                </option>
              ))}
            </select>

            <select
              value={filterTemplate}
              onChange={(e) => setFilterTemplate(e.target.value)}
              className="input-aaron !w-auto !py-1.5 text-xs"
            >
              <option value="">Todos os Templates</option>
              {templates.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="input-aaron !w-auto !py-1.5 text-xs"
            >
              <option value="">Todos os Status</option>
              <option value="Disponível">Disponível (Estoque)</option>
              <option value="Em_Transito_Tecnico">Em Operação / Técnico</option>
              <option value="Defeito_Laboratorio">Laboratório RMA</option>
            </select>
          </div>
        </div>

        <AssetTable
          assets={assets}
          clients={clients}
          templates={templates}
          onEdit={(asset) => {
            setEditingAsset(asset);
            setIsFormOpen(true);
          }}
          onDelete={handleDelete}
        />
      </div>

      {isFormOpen && (
        <AssetForm
          asset={editingAsset}
          onSave={handleSave}
          onClose={() => {
            setIsFormOpen(false);
            setEditingAsset(null);
          }}
        />
      )}
    </div>
  );
};

export default Inventory;
