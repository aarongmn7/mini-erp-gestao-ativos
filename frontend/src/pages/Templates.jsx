import React, { useState, useEffect } from 'react';
import { Plus, Trash2, X, Settings } from 'lucide-react';
import axios from 'axios';

const Templates = () => {
  const [templates, setTemplates] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', custom_fields: [] });
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const comboboxRef = React.useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (comboboxRef.current && !comboboxRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchTemplates = () => {
    axios.get('http://localhost:3000/api/templates')
      .then(response => setTemplates(response.data))
      .catch(error => console.error("Error fetching templates:", error));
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
    return label.toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // remove accents
      .replace(/[^a-z0-9]/g, '_') // replace non-alphanumeric with underscore
      .replace(/_+/g, '_') // remove duplicate underscores
      .replace(/^_|_$/g, ''); // trim underscores
  };

  const handleSave = (e) => {
    e.preventDefault();
    
    // Prepare payload with generated 'name' for each custom field
    const payload = {
      name: formData.name,
      custom_fields: formData.custom_fields.map(f => ({
        label: f.label,
        type: f.type,
        options: f.type === 'select' ? f.options : undefined,
        name: generateName(f.label) || 'field_' + Math.random().toString(36).substr(2, 5)
      }))
    };

    axios.post('http://localhost:3000/api/templates', payload)
      .then(() => {
        setIsFormOpen(false);
        fetchTemplates();
      })
      .catch(error => {
        console.error("Error saving template:", error);
        alert('Erro ao salvar template. Verifique os dados.');
      });
  };
  
  const handleDelete = (id) => {
    if(window.confirm('Eliminar este template? Isso pode afetar os ativos vinculados a ele.')) {
      axios.delete(`http://localhost:3000/api/templates/${id}`)
        .then(() => fetchTemplates())
        .catch(error => alert('Erro ao eliminar template.'));
    }
  }

  const openNewForm = () => {
    setFormData({ name: '', custom_fields: [] });
    setIsDropdownOpen(false);
    setIsFormOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Templates</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Crie os templates de equipamentos e defina a sua ficha técnica dinâmica</p>
        </div>
        
        <button 
          onClick={openNewForm}
          className="bg-primary hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg flex items-center gap-2 font-medium transition-colors shadow-lg shadow-primary/20"
        >
          <Plus size={20} />
          Novo Template
        </button>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm transition-colors duration-200">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 text-sm">
                <th className="py-4 px-4 font-medium">Nome / Categoria do Template</th>
                <th className="py-4 px-4 font-medium">Ficha Técnica (Campos)</th>
                <th className="py-4 px-4 font-medium w-16">Ações</th>
              </tr>
            </thead>
            <tbody>
              {templates.map((t) => (
                <tr key={t.id} className="border-b border-slate-100 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="py-4 px-4 font-medium text-slate-900 dark:text-white">{t.name}</td>
                  <td className="py-4 px-4 text-slate-600 dark:text-slate-300">
                    {t.custom_fields && t.custom_fields.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {t.custom_fields.map((field, i) => (
                          <span key={i} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                            {field.label} ({field.type === 'boolean' ? 'Sim/Não' : field.type === 'select' ? 'Múltipla Escolha' : 'Texto'})
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-slate-400 italic">Sem lacunas extras</span>
                    )}
                  </td>
                  <td className="py-4 px-4">
                     <button onClick={() => handleDelete(t.id)} className="text-slate-400 hover:text-red-500 transition-colors"><Trash2 size={18} /></button>
                  </td>
                </tr>
              ))}
              {templates.length === 0 && (
                <tr><td colSpan="3" className="py-8 text-center text-slate-500">Nenhum template cadastrado.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 w-full max-w-2xl shadow-2xl relative transition-colors duration-200 max-h-[90vh] overflow-y-auto">
            <button onClick={() => setIsFormOpen(false)} className="absolute right-4 top-4 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
              <X size={24} />
            </button>
            <div className="p-6 border-b border-slate-200 dark:border-slate-700">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Criar Novo Template</h2>
            </div>
            
            <form onSubmit={handleSave} className="p-6 space-y-6">
              <div className="mb-4">
                <div ref={comboboxRef} className="relative">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-400 mb-1">
                    Categoria do Equipamento (Ex: Modem, Roteador)
                  </label>
                  <div className="relative">
                    <input 
                      required 
                      type="text" 
                      value={formData.name} 
                      onChange={e => {
                        setFormData({...formData, name: e.target.value});
                        setIsDropdownOpen(true);
                      }} 
                      onFocus={() => setIsDropdownOpen(true)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && isDropdownOpen) {
                          e.preventDefault();
                          setIsDropdownOpen(false);
                        }
                      }}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg py-2 px-4 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" 
                      placeholder="Comece a digitar..."
                    />
                    {isDropdownOpen && Array.from(new Set(templates.map(t => t.name))).filter(name => name.toLowerCase().includes(formData.name.toLowerCase())).length > 0 && (
                      <div className="absolute z-10 w-full mt-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                        {Array.from(new Set(templates.map(t => t.name)))
                          .filter(name => name.toLowerCase().includes(formData.name.toLowerCase()))
                          .map((name, index) => (
                            <button
                              key={index}
                              type="button"
                              className="w-full text-left px-4 py-2 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200"
                              onClick={() => {
                                setFormData({...formData, name});
                                setIsDropdownOpen(false);
                              }}
                            >
                              {name}
                            </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="border-t border-slate-200 dark:border-slate-700 pt-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                    <Settings size={18} className="text-primary" />
                    Configurar Lacunas da Ficha Técnica
                  </h3>
                  <button 
                    type="button" 
                    onClick={handleAddField}
                    className="text-sm bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors"
                  >
                    <Plus size={16} /> Adicionar Atributo
                  </button>
                </div>

                {formData.custom_fields.length === 0 ? (
                  <p className="text-sm text-slate-500 text-center py-4 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-dashed border-slate-300 dark:border-slate-700">
                    Nenhuma lacuna dinâmica configurada. Clique em "Adicionar Atributo".
                  </p>
                ) : (
                  <div className="space-y-3">
                    {formData.custom_fields.map((field, index) => (
                      <div key={index} className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
                        <div className="flex gap-3 items-start">
                          <div className="flex-1">
                            <label className="block text-xs font-medium text-slate-500 mb-1">Nome da Pergunta (Label)</label>
                            <input 
                              required 
                              type="text" 
                              placeholder="Ex: Possui SSD?"
                              value={field.label} 
                              onChange={e => handleFieldChange(index, 'label', e.target.value)} 
                              className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white rounded-md py-1.5 px-3 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm transition-all" 
                            />
                          </div>
                          <div className="w-1/3">
                            <label className="block text-xs font-medium text-slate-500 mb-1">Tipo de Resposta</label>
                            <select 
                              value={field.type} 
                              onChange={e => handleFieldChange(index, 'type', e.target.value)}
                              className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white rounded-md py-1.5 px-3 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm transition-all"
                            >
                              <option value="text">Texto Escrito</option>
                              <option value="boolean">Marcar Sim/Não</option>
                              <option value="select">Múltipla Escolha</option>
                            </select>
                          </div>
                          <div className="pt-5">
                            <button 
                              type="button" 
                              onClick={() => handleRemoveField(index)}
                              className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-md transition-colors"
                              title="Remover campo"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>
                        {field.type === 'select' && (
                          <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700/50">
                             <label className="block text-xs font-medium text-slate-500 mb-1">Opções (separadas por vírgula)</label>
                             <input 
                               required
                               type="text" 
                               placeholder="Ex: 110v, 220v, Bivolt"
                               value={field.options || ''} 
                               onChange={e => handleFieldChange(index, 'options', e.target.value)} 
                               className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white rounded-md py-1.5 px-3 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary text-sm transition-all" 
                             />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-200 dark:border-slate-700 mt-6">
                <button type="button" onClick={() => setIsFormOpen(false)} className="px-5 py-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">Cancelar</button>
                <button type="submit" className="px-5 py-2 rounded-lg bg-primary hover:bg-blue-700 text-white font-medium transition-colors">Salvar Template</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Templates;
