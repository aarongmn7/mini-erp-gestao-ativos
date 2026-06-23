import React, { useState, useEffect } from 'react';
import { Plus, Filter } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import AssetTable from '../components/AssetTable';
import AssetForm from '../components/AssetForm';

const Inventory = () => {
  const [assets, setAssets] = useState([]);
  const [clients, setClients] = useState([]);
  const [templates, setTemplates] = useState([]);
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);
  
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Filters
  const [filterTemplate, setFilterTemplate] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterClient, setFilterClient] = useState(searchParams.get('client') || '');

  const fetchData = () => {
    let url = 'http://localhost:3000/api/assets';
    const params = new URLSearchParams();
    if (filterTemplate) params.append('templateId', filterTemplate);
    if (filterStatus) params.append('status', filterStatus);
    if (filterClient) params.append('clientId', filterClient);
    
    if (params.toString()) url += `?${params.toString()}`;

    axios.get(url).then(response => setAssets(response.data)).catch(e => console.error(e));
    axios.get('http://localhost:3000/api/clients').then(res => setClients(res.data)).catch(e => console.error(e));
    axios.get('http://localhost:3000/api/templates').then(res => setTemplates(res.data)).catch(e => console.error(e));
  };

  useEffect(() => {
    fetchData();
  }, [filterTemplate, filterStatus, filterClient]);

  const handleDelete = (id) => {
    if(window.confirm('Tem a certeza que deseja eliminar este ativo?')) {
      axios.delete(`http://localhost:3000/api/assets/${id}`)
        .then(() => fetchData())
        .catch(error => {
          console.error(error);
          alert("Erro ao excluir o ativo. Verifique a conexão ou dependências.");
        });
    }
  };

  const handleSave = (assetData) => {
    if (editingAsset) {
      axios.put(`http://localhost:3000/api/assets/${editingAsset.id}`, assetData)
        .then(() => { setIsFormOpen(false); setEditingAsset(null); fetchData(); })
        .catch(error => {
          console.error(error);
          alert("Erro ao atualizar o ativo. Verifique os campos obrigatórios.");
        });
    } else {
      axios.post('http://localhost:3000/api/assets', assetData)
        .then(() => { setIsFormOpen(false); fetchData(); })
        .catch(error => {
          console.error(error);
          alert("Erro ao criar o ativo. Verifique os campos obrigatórios.");
        });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Inventário</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Gira o património de TI e os equipamentos</p>
        </div>
        
        <button onClick={() => { setEditingAsset(null); setIsFormOpen(true); }} className="bg-primary hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg flex items-center gap-2 font-medium transition-colors shadow-lg shadow-primary/20">
          <Plus size={20} />
          Adicionar Ativo
        </button>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm transition-colors duration-200">
        <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex flex-wrap gap-4 items-center bg-slate-50 dark:bg-slate-800/50">
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
            <Filter size={20} />
            <span className="font-medium text-sm">Filtros:</span>
          </div>
          
          <select value={filterClient} onChange={(e) => {
            setFilterClient(e.target.value);
            if(e.target.value) {
              searchParams.set('client', e.target.value);
            } else {
              searchParams.delete('client');
            }
            setSearchParams(searchParams, { replace: true });
          }} className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-sm rounded-lg py-2 px-3 focus:outline-none focus:border-primary">
            <option value="">Todos os Clientes</option>
            {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>

          <select value={filterTemplate} onChange={(e) => setFilterTemplate(e.target.value)} className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-sm rounded-lg py-2 px-3 focus:outline-none focus:border-primary">
            <option value="">Todos os Templates</option>
            {templates.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>

          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-sm rounded-lg py-2 px-3 focus:outline-none focus:border-primary">
            <option value="">Todos os Estados</option>
            <option value="Disponível">Disponível</option>
            <option value="Em_Transito_Tecnico">Em Trânsito / Técnico</option>
            <option value="Defeito_Laboratorio">Defeito / Laboratório</option>
          </select>
        </div>

        <AssetTable 
          assets={assets} clients={clients} templates={templates}
          onEdit={(asset) => { setEditingAsset(asset); setIsFormOpen(true); }} 
          onDelete={handleDelete} 
        />
      </div>

      {isFormOpen && (
        <AssetForm asset={editingAsset} onSave={handleSave} onClose={() => setIsFormOpen(false)} />
      )}
    </div>
  );
};

export default Inventory;
