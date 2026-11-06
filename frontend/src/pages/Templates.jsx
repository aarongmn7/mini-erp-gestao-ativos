import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, X, Settings } from 'lucide-react';
import api from '../services/api';

const Templates = () => {
  const [templates, setTemplates] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [formData, setFormData] = useState({ name: '', custom_fields: [] });

  const fetchTemplates = () => {
    api
      .get('/templates')
      .then((response) => setTemplates(response.data || []))
      .catch((error) => console.error('Erro ao buscar templates:', error));
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  const handleAddField = () => {
    setFormData({
      ...formData,
      custom_fields: [...formData.custom_fields, { label: '', type: 'text', options: '' }]
    });
  };

  const handleRemoveField = (index) => {
    const newFields = [...formData.custom_fields];
    newFields.splice(index, 1);
    setFormData({ ...formData, custom_fields: newFields });
  };

  const handleFieldChange = (index, field, value) => {
    const newFields = [...formData.custom_fields];
    newFields[index][field] = value;
    setFormData({ ...formData, custom_fields: newFields });
  };

  const generateName = (label) => {
    return label
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '');
  };

  const handleSave = (e) => {
    e.preventDefault();

    const payload = {
      name: formData.name,
      custom_fields: formData.custom_fields.map((f) => ({
        label: f.label,
        type: f.type,
        options: f.type === 'select' ? f.options : undefined,
        name: f.name || generateName(f.label) || 'field_' + Math.random().toString(36).slice(2, 7)
      }))
    };

    const req = editingTemplate
      ? api.put(`/templates/${editingTemplate.id}`, payload)
      : api.post('/templates', payload);

    req
      .then(() => {
        setIsFormOpen(false);
        setEditingTemplate(null);
        fetchTemplates();
      })
      .catch((error) => {
        console.error('Erro ao salvar template:', error);
        alert('Erro ao salvar template. Verifique os dados.');
      });
  };

  const handleDelete = (id) => {
    if (window.confirm('Excluir este template? Os ativos vinculados a ele também serão afetados.')) {
      api
        .delete(`/templates/${id}`)
        .then(() => fetchTemplates())
        .catch(() => alert('Erro ao excluir template.'));
    }
  };

  const openNewForm = () => {
    setEditingTemplate(null);
    setFormData({ name: '', custom_fields: [] });
    setIsFormOpen(true);
  };

  const openEditForm = (template) => {
    setEditingTemplate(template);
    setFormData({
      name: template.name,
      custom_fields: (template.custom_fields || []).map((f) => ({ ...f }))
    });
    setIsFormOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">
            Motor de Templates Dinâmicos
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            Defina categorias de equipamentos e estruture fichas técnicas customizadas sem alterar o banco de dados.
          </p>
        </div>

        <button onClick={openNewForm} className="btn-aaron-primary">
          <Plus size={16} />
          <span>Novo Template</span>
        </button>
      </div>

      <div className="bento-card !p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-color)] bg-[var(--bg-base)] font-mono text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                <th className="py-3.5 px-4">Categoria / Template</th>
                <th className="py-3.5 px-4">Atributos da Ficha Técnica (JSON Schema)</th>
                <th className="py-3.5 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-color)] text-sm">
              {templates.map((t) => (
                <tr key={t.id} className="hover:bg-[var(--bg-surface-hover)]/60 transition-colors">
                  <td className="py-3.5 px-4 font-semibold text-[var(--text-primary)]">
                    {t.name}
                  </td>
                  <td className="py-3.5 px-4">
                    {t.custom_fields && t.custom_fields.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {t.custom_fields.map((field, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center px-2.5 py-0.5 rounded bg-[var(--bg-base)] border border-[var(--border-color)] font-mono text-xs text-[var(--text-primary)]"
                          >
                            {field.label}{' '}
                            <span className="text-[var(--text-muted)] ml-1">
                              [{field.type === 'boolean' ? 'BOOL' : field.type === 'select' ? 'ENUM' : 'STR'}]
                            </span>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="font-mono text-xs text-[var(--text-muted)]">Sem atributos extras</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex justify-end gap-1.5">
                      <button
                        onClick={() => openEditForm(t)}
                        title="Editar Template"
                        className="p-2 rounded border border-transparent hover:border-[var(--border-color)] hover:bg-[var(--bg-base)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        onClick={() => handleDelete(t.id)}
                        title="Excluir Template"
                        className="p-2 rounded border border-transparent hover:border-red-500/30 hover:bg-red-500/10 text-[var(--text-secondary)] hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {templates.length === 0 && (
                <tr>
                  <td colSpan="3" className="py-12 text-center font-mono text-xs text-[var(--text-muted)]">
                    Nenhum template cadastrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isFormOpen && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[var(--bg-surface)] rounded-xl border border-[var(--border-color)] w-full max-w-2xl shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsFormOpen(false)}
              className="absolute right-4 top-4 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
            >
              <X size={20} />
            </button>

            <div className="p-6 border-b border-[var(--border-color)] bg-[var(--bg-base)]">
              <h2 className="text-lg font-bold text-[var(--text-primary)]">
                {editingTemplate ? 'Editar Template Técnico' : 'Criar Novo Template Técnico'}
              </h2>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-6">
              <div>
                <label className="block font-mono text-xs uppercase text-[var(--text-secondary)] mb-1.5">
                  Nome da Categoria / Equipamento *
                </label>
                <input
                  required
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="input-aaron"
                  placeholder="Ex: Firewall UTM, Switch Core L3, Notebook Corporativo..."
                />
              </div>

              <div className="border-t border-[var(--border-color)] pt-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="bento-label !text-[var(--text-primary)] font-semibold flex items-center gap-2">
                    <Settings size={15} />
                    ATRIBUTOS DA FICHA TÉCNICA
                  </h3>
                  <button type="button" onClick={handleAddField} className="btn-aaron-outline !py-1.5 !px-3 !text-xs">
                    <Plus size={14} /> Adicionar Atributo
                  </button>
                </div>

                {formData.custom_fields.length === 0 ? (
                  <p className="font-mono text-xs text-[var(--text-muted)] text-center py-6 bg-[var(--bg-base)] rounded-lg border border-dashed border-[var(--border-color)]">
                    Nenhum atributo dinâmico configurado. Clique em &quot;Adicionar Atributo&quot;.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {formData.custom_fields.map((field, index) => (
                      <div
                        key={index}
                        className="bg-[var(--bg-base)] p-3.5 rounded-lg border border-[var(--border-color)]"
                      >
                        <div className="flex gap-3 items-start">
                          <div className="flex-1">
                            <label className="block font-mono text-[10px] uppercase text-[var(--text-muted)] mb-1">
                              Nome do Atributo (Label)
                            </label>
                            <input
                              required
                              type="text"
                              placeholder="Ex: Suporte PoE+?"
                              value={field.label}
                              onChange={(e) => handleFieldChange(index, 'label', e.target.value)}
                              className="input-aaron !py-1.5 text-xs"
                            />
                          </div>
                          <div className="w-44">
                            <label className="block font-mono text-[10px] uppercase text-[var(--text-muted)] mb-1">
                              Tipo de Dado
                            </label>
                            <select
                              value={field.type}
                              onChange={(e) => handleFieldChange(index, 'type', e.target.value)}
                              className="input-aaron !py-1.5 text-xs"
                            >
                              <option value="text">Texto Livre (STR)</option>
                              <option value="boolean">Sim / Não (BOOL)</option>
                              <option value="select">Lista de Opções (ENUM)</option>
                            </select>
                          </div>
                          <div className="pt-5">
                            <button
                              type="button"
                              onClick={() => handleRemoveField(index)}
                              className="p-2 text-[var(--text-muted)] hover:text-red-500 rounded transition-colors"
                              title="Remover campo"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>

                        {field.type === 'select' && (
                          <div className="mt-3 pt-3 border-t border-[var(--border-color)]">
                            <label className="block font-mono text-[10px] uppercase text-[var(--text-muted)] mb-1">
                              Opções separadas por vírgula
                            </label>
                            <input
                              required
                              type="text"
                              placeholder="Ex: 1 Gbps, 2.5 Gbps, 10 Gbps"
                              value={field.options || ''}
                              onChange={(e) => handleFieldChange(index, 'options', e.target.value)}
                              className="input-aaron !py-1.5 text-xs font-mono"
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-4 flex justify-end gap-2.5 border-t border-[var(--border-color)]">
                <button type="button" onClick={() => setIsFormOpen(false)} className="btn-aaron-outline">
                  Cancelar
                </button>
                <button type="submit" className="btn-aaron-primary">
                  Salvar Template
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Templates;
