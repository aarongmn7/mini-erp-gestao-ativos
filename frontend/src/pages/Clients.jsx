import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X } from 'lucide-react';
import api from '../services/api';

const Clients = () => {
  const [clients, setClients] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [isCodeDirty, setIsCodeDirty] = useState(false);

  const [formData, setFormData] = useState({ name: '', code: '', phone: '', email: '' });

  const generateCode = (name) => {
    if (!name) return '';
    const cleanName = name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z\s]/g, '')
      .trim();
    if (!cleanName) return '';
    const words = cleanName.split(/\s+/).filter((w) => w.length > 0);
    if (words.length >= 3) {
      return (words[0][0] + words[1][0] + words[2][0]).toUpperCase();
    } else if (words.length === 2) {
      return (words[0].substring(0, 2) + words[1][0]).toUpperCase().padEnd(3, 'X');
    } else {
      return words[0].substring(0, 3).toUpperCase().padEnd(3, 'X');
    }
  };

  const fetchClients = () => {
    api
      .get('/clients')
      .then((response) => setClients(response.data || []))
      .catch((error) => console.error('Erro ao buscar clientes:', error));
  };

  useEffect(() => {
    fetchClients();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Tem certeza que deseja remover este cliente? Os ativos alocados voltarão para o Estoque Interno (STK).')) {
      try {
        await api.delete(`/clients/${id}`);
        fetchClients();
      } catch (error) {
        console.error('Erro ao excluir cliente:', error);
        alert('Erro ao excluir cliente.');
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
        await api.put(`/clients/${editingClient.id}`, payload);
      } else {
        await api.post('/clients', payload);
      }
      setIsFormOpen(false);
      setFormData({ name: '', code: '', phone: '', email: '' });
      setEditingClient(null);
      setIsCodeDirty(false);
      fetchClients();
    } catch (error) {
      console.error('Erro ao salvar cliente:', error);
      alert('Falha ao salvar cliente. Verifique se a sigla possui 3 letras e o e-mail é válido.');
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
    setIsCodeDirty(true);
    setIsFormOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">
            Carteira de Clientes Corporativos
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            Gerencie contratos, siglas patrimoniais (3 letras) e contatos técnicos de NOC/Infraestrutura.
          </p>
        </div>

        <button onClick={openNewForm} className="btn-aaron-primary">
          <Plus size={16} />
          <span>Novo Cliente</span>
        </button>
      </div>

      <div className="bento-card !p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-color)] bg-[var(--bg-base)] font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                <th className="py-3.5 px-4">Sigla</th>
                <th className="py-3.5 px-4">Razão Social / Cliente</th>
                <th className="py-3.5 px-4">Telefone NOC</th>
                <th className="py-3.5 px-4">E-mail Técnico</th>
                <th className="py-3.5 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-color)] text-sm">
              {clients.map((client) => (
                <tr key={client.id} className="hover:bg-[var(--bg-surface-hover)]/60 transition-colors">
                  <td className="py-3.5 px-4">
                    <span className="px-2 py-1 rounded bg-[var(--bg-base)] border border-[var(--border-color)] font-mono text-xs font-bold text-[var(--text-primary)]">
                      {client?.code || generateCode(client?.name) || 'CLI'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-[var(--text-primary)]">
                    {client?.name}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-[var(--text-secondary)]">
                    {client?.phone || '—'}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-[var(--text-secondary)]">
                    {client?.email || '—'}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex justify-end gap-1.5">
                      <button
                        onClick={() => openEditForm(client)}
                        title="Editar Cliente"
                        className="p-2 rounded border border-transparent hover:border-[var(--border-color)] hover:bg-[var(--bg-base)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        onClick={() => handleDelete(client.id)}
                        title="Excluir Cliente"
                        className="p-2 rounded border border-transparent hover:border-red-500/30 hover:bg-red-500/10 text-[var(--text-secondary)] hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {clients.length === 0 && (
                <tr>
                  <td colSpan="5" className="py-12 text-center font-mono text-xs text-[var(--text-muted)]">
                    Nenhum cliente cadastrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isFormOpen && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[var(--bg-surface)] rounded-xl border border-[var(--border-color)] w-full max-w-md shadow-2xl relative">
            <button
              onClick={() => setIsFormOpen(false)}
              className="absolute right-4 top-4 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
            >
              <X size={20} />
            </button>

            <div className="p-6 border-b border-[var(--border-color)] bg-[var(--bg-base)]">
              <h2 className="text-lg font-bold text-[var(--text-primary)]">
                {editingClient ? 'Editar Cliente' : 'Cadastrar Novo Cliente'}
              </h2>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block font-mono text-xs uppercase text-[var(--text-secondary)] mb-1.5">
                  Nome da Empresa *
                </label>
                <input
                  required
                  type="text"
                  value={formData.name}
                  onChange={(e) => {
                    const newName = e.target.value;
                    const updates = { name: newName };
                    if (!isCodeDirty) {
                      updates.code = generateCode(newName);
                    }
                    setFormData({ ...formData, ...updates });
                  }}
                  className="input-aaron"
                  placeholder="Ex: Vortex Telecomunicações S.A."
                />
              </div>

              <div>
                <label className="block font-mono text-xs uppercase text-[var(--text-secondary)] mb-1.5">
                  Sigla Patrimonial (3 Letras) *
                </label>
                <input
                  required
                  type="text"
                  maxLength={3}
                  value={formData.code}
                  onChange={(e) => {
                    setIsCodeDirty(true);
                    setFormData({
                      ...formData,
                      code: e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3)
                    });
                  }}
                  className="input-aaron font-mono uppercase font-bold"
                  placeholder="VTX"
                />
              </div>

              <div>
                <label className="block font-mono text-xs uppercase text-[var(--text-secondary)] mb-1.5">
                  E-mail Técnico / NOC *
                </label>
                <input
                  required
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="input-aaron font-mono text-xs"
                  placeholder="noc@empresa.com.br"
                />
              </div>

              <div>
                <label className="block font-mono text-xs uppercase text-[var(--text-secondary)] mb-1.5">
                  Telefone de Contato *
                </label>
                <input
                  required
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="input-aaron font-mono text-xs"
                  placeholder="(11) 3090-4400"
                />
              </div>

              <div className="pt-4 flex justify-end gap-2.5 border-t border-[var(--border-color)] mt-6">
                <button type="button" onClick={() => setIsFormOpen(false)} className="btn-aaron-outline">
                  Cancelar
                </button>
                <button type="submit" className="btn-aaron-primary">
                  Salvar Cliente
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Clients;
