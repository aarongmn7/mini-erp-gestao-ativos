import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, CheckCircle2, Monitor, Smartphone, Server, Component, Cpu } from 'lucide-react';
import axios from 'axios';

// A mapping to get an icon based on template name (optional, but makes it look nice)
const getTemplateIcon = (name) => {
  if (!name) return <Component size={32} />;
  const n = name.toLowerCase();
  if (n.includes('desktop') || n.includes('monitor') || n.includes('computador')) return <Monitor size={32} />;
  if (n.includes('telefone') || n.includes('mobile') || n.includes('celular') || n.includes('iphone')) return <Smartphone size={32} />;
  if (n.includes('server') || n.includes('servidor') || n.includes('switch') || n.includes('modem') || n.includes('roteador')) return <Server size={32} />;
  return <Cpu size={32} />;
};

const AssetForm = ({ asset, onSave, onClose }) => {
  const [step, setStep] = useState(1);
  const [templates, setTemplates] = useState([]);
  const [clients, setClients] = useState([]);

  // Base fields
  const [formData, setFormData] = useState({
    name: '',
    templateId: '',
    sn: '',
    mac: '',
    status: 'Disponível',
    clientId: '',
    specs: {}
  });

  useEffect(() => {
    axios.get('http://localhost:3000/api/templates').then(res => setTemplates(res.data));
    axios.get('http://localhost:3000/api/clients').then(res => setClients(res.data));
  }, []);

  useEffect(() => {
    if (asset) {
      setFormData({
        ...asset,
        mac: asset.mac || '',
        specs: asset.specs || {}
      });
      // If we are editing, skip to step 2 directly
      if (asset.id) {
         setStep(2);
      }
    }
  }, [asset]);

  const selectedTemplate = templates.find(t => t.id === formData.templateId);

  const handleTemplateSelect = (template) => {
    setFormData(prev => ({ ...prev, templateId: template.id, specs: {} }));
    setStep(2);
  };

  const selectedClient = clients.find(c => c.id === formData.clientId);
  
  const getPreviewName = () => {
    let tName = selectedTemplate ? selectedTemplate.name.toUpperCase().replace(/\s+/g, '-') : 'TEMPLATE';
    let cCode = selectedClient?.code || 'STK';
    return `${tName}-XXX-${cCode}`;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const finalValue = (name === 'clientId') && value ? parseInt(value) : value;
    
    setFormData(prev => ({ 
      ...prev, 
      [name]: finalValue
    }));
  };

  const handleSpecChange = (name, value) => {
    setFormData(prev => ({
      ...prev,
      specs: {
        ...prev.specs,
        [name]: value
      }
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 dark:bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 w-full max-w-3xl shadow-2xl relative transition-colors duration-200 overflow-hidden flex flex-col max-h-[90vh]">
        <button onClick={onClose} className="absolute right-4 top-4 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors z-10">
          <X size={24} />
        </button>
        
        {/* Header / Stepper */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50">
          <div className="flex items-center gap-2 mb-2">
            {step > 1 && !asset?.id && (
              <button onClick={() => setStep(step - 1)} className="text-slate-500 hover:text-slate-800 dark:hover:text-white p-1 rounded-md transition-colors">
                <ChevronLeft size={20} />
              </button>
            )}
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {asset?.id ? 'Editar Ativo' : 'Adicionar Novo Ativo'}
            </h2>
          </div>
          
          {!asset?.id && (
            <div className="flex items-center gap-2 mt-4 text-sm font-medium">
              <div className={`flex items-center gap-2 ${step >= 1 ? 'text-primary' : 'text-slate-400 dark:text-slate-500'}`}>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center border-2 ${step >= 1 ? 'border-primary bg-primary/10' : 'border-slate-300 dark:border-slate-600'}`}>1</div>
                <span className="hidden sm:inline">Template</span>
              </div>
              <div className={`w-8 sm:w-12 h-0.5 ${step >= 2 ? 'bg-primary' : 'bg-slate-300 dark:bg-slate-600'}`}></div>
              <div className={`flex items-center gap-2 ${step >= 2 ? 'text-primary' : 'text-slate-400 dark:text-slate-500'}`}>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center border-2 ${step >= 2 ? 'border-primary bg-primary/10' : 'border-slate-300 dark:border-slate-600'}`}>2</div>
                <span className="hidden sm:inline">Questionário</span>
              </div>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1 bg-white dark:bg-slate-800">
          {step === 1 && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
              <h3 className="text-lg font-medium text-slate-800 dark:text-slate-200 mb-6 text-center">Qual é o template do equipamento?</h3>
              {templates.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {templates.map(t => (
                    <button
                      key={t.id}
                      onClick={() => handleTemplateSelect(t)}
                      className="flex items-center gap-4 p-5 rounded-2xl border-2 border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-primary dark:hover:border-primary hover:shadow-lg hover:-translate-y-0.5 transition-all text-left group"
                    >
                      <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-full text-slate-400 group-hover:text-primary group-hover:bg-primary/10 transition-colors">
                        {getTemplateIcon(t.name)}
                      </div>
                      <div>
                        <span className="font-semibold text-slate-800 dark:text-slate-200 text-lg block group-hover:text-primary transition-colors">{t.name}</span>
                        <span className="text-sm text-slate-500 dark:text-slate-400">Template Dinâmico</span>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center p-12 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
                  <Monitor className="mx-auto text-slate-300 mb-4" size={48} />
                  <p className="text-slate-600 dark:text-slate-400 font-medium text-lg mb-2">Nenhum template cadastrado</p>
                  <p className="text-slate-500 dark:text-slate-500 text-sm">Adicione templates no painel primeiro.</p>
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <form id="asset-form" onSubmit={handleSubmit} className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700 flex justify-between items-center shadow-sm">
                <div className="flex flex-col sm:flex-row sm:gap-6">
                  <p className="text-sm text-slate-500 dark:text-slate-400">Template: <strong className="text-slate-800 dark:text-slate-200 ml-1">{selectedTemplate?.name || 'Desconhecido'}</strong></p>
                </div>
                {!asset?.id && (
                  <button type="button" onClick={() => setStep(1)} className="text-sm text-primary hover:text-blue-700 font-medium px-3 py-1 bg-primary/10 rounded-lg transition-colors">Alterar</button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-400 mb-1.5">Tag de Identificação Patrimonial</label>
                  <input type="text" name="name" value={asset?.id ? formData.name : getPreviewName()} readOnly disabled className="w-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 rounded-lg py-2.5 px-4 focus:outline-none cursor-not-allowed font-mono transition-all font-bold tracking-wide" placeholder="Ex: FW Principal Sede" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-400 mb-1.5">Cliente Associado</label>
                  <select name="clientId" value={formData.clientId} onChange={handleChange} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg py-2.5 px-4 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all">
                    <option value="">Nenhum (Em Stock Interno)</option>
                    {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-400 mb-1.5">Número de Série (S/N) <span className="text-red-500">*</span></label>
                  <input required type="text" name="sn" value={formData.sn} onChange={handleChange} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg py-2.5 px-4 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" placeholder="Ex: SN-12345" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-400 mb-1.5">Endereço MAC</label>
                  <input type="text" name="mac" value={formData.mac} onChange={handleChange} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg py-2.5 px-4 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all" placeholder="00:1A:2B:3C:4D:5E" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-400 mb-1.5">Estado</label>
                  <select name="status" value={formData.status} onChange={handleChange} className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg py-2.5 px-4 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all">
                    <option value="Disponível">Disponível</option>
                    <option value="Em_Transito_Tecnico">Em Trânsito / Técnico</option>
                    <option value="Defeito_Laboratorio">Defeito / Laboratório</option>
                  </select>
                </div>
              </div>

              {selectedTemplate?.custom_fields && selectedTemplate.custom_fields.length > 0 && (
                <div className="border-t border-slate-200 dark:border-slate-700 pt-6 mt-6">
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-5 uppercase tracking-wider flex items-center gap-2">
                    <Component size={16} className="text-primary" /> 
                    Questionário Específico (Molde: {selectedTemplate.name})
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {selectedTemplate.custom_fields.map(field => (
                      <div key={field.name} className="bg-slate-50 dark:bg-slate-900/30 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">{field.label}</label>
                        {field.type === 'boolean' ? (
                          <div className="flex items-center gap-6">
                            <label className="flex items-center gap-2 cursor-pointer group">
                              <div className="relative flex items-center justify-center">
                                <input 
                                  type="radio" 
                                  name={field.name} 
                                  checked={formData.specs[field.name] === true}
                                  onChange={() => handleSpecChange(field.name, true)}
                                  className="peer appearance-none w-5 h-5 border-2 border-slate-300 dark:border-slate-600 rounded-full checked:border-primary transition-colors cursor-pointer"
                                />
                                <div className="absolute w-2.5 h-2.5 rounded-full bg-primary opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none"></div>
                              </div>
                              <span className="text-sm font-medium text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">Sim</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer group">
                              <div className="relative flex items-center justify-center">
                                <input 
                                  type="radio" 
                                  name={field.name} 
                                  checked={formData.specs[field.name] === false}
                                  onChange={() => handleSpecChange(field.name, false)}
                                  className="peer appearance-none w-5 h-5 border-2 border-slate-300 dark:border-slate-600 rounded-full checked:border-primary transition-colors cursor-pointer"
                                />
                                <div className="absolute w-2.5 h-2.5 rounded-full bg-primary opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none"></div>
                              </div>
                              <span className="text-sm font-medium text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">Não</span>
                            </label>
                          </div>
                        ) : field.type === 'select' ? (
                          <select
                            value={formData.specs[field.name] || ''}
                            onChange={(e) => handleSpecChange(field.name, e.target.value)}
                            className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white rounded-lg py-2 px-3 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all text-sm appearance-none"
                          >
                            <option value="">Selecione uma opção...</option>
                            {field.options && field.options.split(',').map((opt, idx) => {
                              const trimmedOpt = opt.trim();
                              if (!trimmedOpt) return null;
                              return <option key={idx} value={trimmedOpt}>{trimmedOpt}</option>;
                            })}
                          </select>
                        ) : (
                          <input 
                            type="text" 
                            value={formData.specs[field.name] || ''} 
                            onChange={(e) => handleSpecChange(field.name, e.target.value)} 
                            className="w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white rounded-lg py-2 px-3 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all text-sm" 
                            placeholder="Preencha a resposta..."
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 flex justify-end gap-3 z-10">
          <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors font-medium">
            Cancelar
          </button>
          {step === 2 && (
            <button form="asset-form" type="submit" className="px-6 py-2.5 rounded-lg bg-primary hover:bg-blue-700 text-white font-medium transition-all duration-200 flex items-center gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5">
              <CheckCircle2 size={20} />
              Guardar Ativo
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default AssetForm;
