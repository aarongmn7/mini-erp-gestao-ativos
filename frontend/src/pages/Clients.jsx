import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import axios from 'axios';

const Clients = () => {
  const [clients, setClients] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [isCodeDirty, setIsCodeDirty] = useState(false);
  
  const [formData, setFormData] = useState({ name: '', code: '', phone: '', email: '' });

  const generateCode = (name) => {
    if (!name) return '';
    const cleanName = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z\s]/g, '').trim();
    if (!cleanName) return '';
    const words = cleanName.split(/\s+/).filter(w => w.length > 0);
    if (words.length >= 3) {
      return (words[0][0] + words[1][0] + words[2][0]).toUpperCase();
    } else if (words.length === 2) {
      return (words[0].substring(0, 2) + words[1][0]).toUpperCase().padEnd(3, 'X');
    } else {
      return words[0].substring(0, 3).toUpperCase().padEnd(3, 'X');
    }
  };

  const fetchClients = () => {
    axios.get('http://localhost:3000/api/clients')
      .then(response => setClients(response.data))
      .catch(error => console.error("Error fetching clients:", error));
  };

  useEffect(() => {
    fetchClients();
  }, []);

  const handleDelete = async (id) => {
    if(window.confirm('Tem a certeza que deseja eliminar este cliente?')) {
      try {
        await axios.delete(`http://localhost:3000/api/clients/${id}`);
        fetchClients();
      } catch (error) {
        console.error("Error deleting client:", error);
        alert("Erro ao excluir cliente: " + (error.response?.data?.error || error.message));
      }
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = { 
        name: formData.name, 
        code: formData.code,
        email: formData.email || null, 
        phone: formData.phone || null 
      };

      if (editingClient) {
        await axios.put(`http://localhost:3000/api/clients/${editingClient.id}`, payload);
      } else {
        await axios.post('http://localhost:3000/api/clients', payload);
      }
      setIsFormOpen(false);
      setFormData({ name: '', code: '', phone: '', email: '' });
      setEditingClient(null);
      setIsCodeDirty(false);
      fetchClients();
    } catch (error) {
      console.error("Error saving client:", error);
      alert("Falha ao cadastrar cliente");
    }
  };

  const openNewForm = () => {
    setEditingClient(null);
    setFormData({ name: '', code: '', phone: '', email: '' });
    setIsCodeDirty(false);
    setIsFormOpen(true);
  };

  const openEditForm = (client) => {
    setEditingClient(client);
    setFormData({ ...client, code: client.code || generateCode(client.name) || '' });
    setIsCodeDirty(true); // Bloqueia autogeração ao editar
    setIsFormOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Clientes</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Gira o portfólio de clientes corporativos</p>
        </div>
        
        <button 
          onClick={openNewForm}
          className="bg-primary hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg flex items-center gap-2 font-medium transition-colors shadow-lg shadow-primary/20"
        >
          <Plus size={20} />
          Novo Cliente
        </button>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm transition-colors duration-200">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 text-sm">
                <th className="py-4 px-4 font-medium">Nome da Empresa</th>
                <th className="py-4 px-4 font-medium">Telefone</th>
                <th className="py-4 px-4 font-medium">E-mail</th>
                <th className="py-4 px-4 font-medium text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((client) => (
                <tr key={client.id} className="border-b border-slate-100 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="py-4 px-4 font-medium text-slate-900 dark:text-white">
                    {client?.name} <span className="text-slate-500 font-normal ml-1">({client?.code || generateCode(client?.name) || '---'})</span>
                  </td>
                  <td className="py-4 px-4 text-slate-600 dark:text-slate-300">{client?.phone || 'Não informado'}</td>
                  <td className="py-4 px-4 text-slate-500 dark:text-slate-400">{client?.email || 'Não informado'}</td>
                  <td className="py-4 px-4">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => openEditForm(client)} className="p-2 text-slate-400 hover:text-primary hover:bg-primary/10 rounded-lg transition-colors"><Edit2 size={18} /></button>
                      <button onClick={() => handleDelete(client.id)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-400/10 rounded-lg transition-colors"><Trash2 size={18} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {clients.length === 0 && (
                <tr><td colSpan="4" className="py-8 text-center text-slate-500">Nenhum cliente cadastrado.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 w-full max-w-md shadow-2xl relative transition-colors duration-200">
            <button onClick={() => setIsFormOpen(false)} className="absolute right-4 top-4 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
              <X size={24} />
            </button>
            <div className="p-6 border-b border-slate-200 dark:border-slate-700">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">{editingClient ? 'Editar Cliente' : 'Adicionar Novo Cliente'}</h2>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-400 mb-1">Nome da Empresa</label>
                <input required type="text" value={formData.name} onChange={e => {
                  const newName = e.target.value;
                  const updates = { name: newName };
                  if (!isCodeDirty) {
                    updates.code = generateCode(newName);
                  }
                  setFormData({...formData, ...updates});
                }} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg py-2 px-4 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-400 mb-1">Abreviação (3 Letras)</label>
                <input required type="text" maxLength={3} value={formData.code} onChange={e => {
                  setIsCodeDirty(true);
                  setFormData({...formData, code: e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0,3)});
                }} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg py-2 px-4 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all font-mono uppercase" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-400 mb-1">E-mail do Cliente</label>
                <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg py-2 px-4 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-400 mb-1">Telefone de Contato</label>
                <input required type="tel" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg py-2 px-4 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" />
              </div>
              <div className="pt-4 flex justify-end gap-3 border-t border-slate-200 dark:border-slate-700 mt-6">
                <button type="button" onClick={() => setIsFormOpen(false)} className="px-5 py-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">Cancelar</button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-primary hover:bg-blue-700 text-white font-medium transition-colors">Guardar Cliente</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Clients;
