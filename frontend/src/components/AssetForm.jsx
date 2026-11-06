import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, CheckCircle2, Monitor, Smartphone, Server, Component, Cpu } from 'lucide-react';
import api from '../services/api';

const getTemplateIcon = (name) => {
  if (!name) return <Component size={26} />;
  const n = name.toLowerCase();
  if (n.includes('desktop') || n.includes('monitor') || n.includes('computador')) return <Monitor size={26} />;
  if (n.includes('telefone') || n.includes('mobile') || n.includes('celular')) return <Smartphone size={26} />;
  if (n.includes('server') || n.includes('servidor') || n.includes('switch') || n.includes('modem') || n.includes('roteador') || n.includes('firewall')) return <Server size={26} />;
  return <Cpu size={26} />;
};

const AssetForm = ({ asset, onSave, onClose }) => {
  const [step, setStep] = useState(1);
  const [templates, setTemplates] = useState([]);
  const [clients, setClients] = useState([]);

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
    api.get('/templates').then((res) => setTemplates(res.data || []));
    api.get('/clients').then((res) => setClients(res.data || []));
  }, []);

  useEffect(() => {
    if (asset) {
      setFormData({
        ...asset,
        clientId: asset.clientId || '',
        mac: asset.mac || '',
        specs: asset.specs || {}
      });
      if (asset.id) {
        setStep(2);
      }
    }
  }, [asset]);

  const selectedTemplate = templates.find((t) => Number(t.id) === Number(formData.templateId));
  const selectedClient = clients.find((c) => Number(c.id) === Number(formData.clientId));

  const handleTemplateSelect = (template) => {
    setFormData((prev) => ({ ...prev, templateId: template.id, specs: {} }));
    setStep(2);
  };

  const getPreviewName = () => {
    const tName = selectedTemplate
      ? selectedTemplate.name
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toUpperCase()
          .replace(/[^A-Z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
      : 'ASSET';
    const cCode = selectedClient?.code || 'STK';
    const numPart = asset?.id ? String(asset.id).padStart(3, '0') : 'AUTO';
    return `${tName}-${numPart}-${cCode}`;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const finalValue = name === 'clientId' && value ? parseInt(value, 10) : value;
    setFormData((prev) => ({
      ...prev,
      [name]: finalValue
    }));
  };

  const handleSpecChange = (name, value) => {
    setFormData((prev) => ({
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
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-[var(--bg-surface)] rounded-xl border border-[var(--border-color)] w-full max-w-3xl shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh]">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors z-10"
        >
          <X size={20} />
        </button>

        {/* Header / Stepper */}
        <div className="p-6 border-b border-[var(--border-color)] bg-[var(--bg-base)]">
          <div className="flex items-center gap-2">
            {step > 1 && !asset?.id && (
              <button
                onClick={() => setStep(step - 1)}
                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] p-1 rounded transition-colors"
              >
                <ChevronLeft size={18} />
              </button>
            )}
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              {asset?.id ? 'Editar Ativo Patrimonial' : 'Cadastrar Novo Ativo'}
            </h2>
          </div>

          {!asset?.id && (
            <div className="flex items-center gap-3 mt-4 font-mono text-xs">
              <span className={step >= 1 ? 'text-[var(--text-primary)] font-bold' : 'text-[var(--text-muted)]'}>
                [01] SELECIONAR TEMPLATE
              </span>
              <span className="text-[var(--text-muted)]">/</span>
              <span className={step >= 2 ? 'text-[var(--text-primary)] font-bold' : 'text-[var(--text-muted)]'}>
                [02] FICHA TÉCNICA & ALOCAÇÃO
              </span>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {step === 1 && (
            <div>
              <p className="text-sm text-[var(--text-secondary)] mb-5">
                Escolha o template técnico do equipamento para carregar os atributos correspondentes:
              </p>
              {templates.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {templates.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleTemplateSelect(t)}
                      className="flex items-center gap-4 p-4 rounded-lg border border-[var(--border-color)] bg-[var(--bg-base)] hover:border-[var(--accent-primary)] transition-all text-left group"
                    >
                      <div className="p-3 rounded-lg bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-color)]">
                        {getTemplateIcon(t.name)}
                      </div>
                      <div className="min-w-0">
                        <span className="font-bold text-[var(--text-primary)] text-sm block truncate">
                          {t.name}
                        </span>
                        <span className="font-mono text-[11px] text-[var(--text-muted)]">
                          {t.custom_fields?.length || 0} atributos dinâmicos
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center p-10 bg-[var(--bg-base)] rounded-lg border border-dashed border-[var(--border-color)]">
                  <p className="font-mono text-sm text-[var(--text-secondary)]">
                    Nenhum template cadastrado. Crie um template primeiro na aba Templates.
                  </p>
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <form id="asset-form" onSubmit={handleSubmit} className="space-y-5">
              <div className="bg-[var(--bg-base)] p-3.5 rounded-lg border border-[var(--border-color)] flex justify-between items-center">
                <p className="font-mono text-xs text-[var(--text-secondary)]">
                  TEMPLATE SELECIONADO:{' '}
                  <strong className="text-[var(--text-primary)] ml-1">
                    {selectedTemplate?.name || 'Desconhecido'}
                  </strong>
                </p>
                {!asset?.id && (
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="btn-aaron-outline !py-1 !px-2.5 !text-xs font-mono"
                  >
                    Trocar Template
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-xs uppercase text-[var(--text-secondary)] mb-1.5">
                    Tag Patrimonial (Gerada Automaticamente)
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={getPreviewName()}
                    readOnly
                    disabled
                    className="input-aaron font-mono font-bold opacity-75 cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="block font-mono text-xs uppercase text-[var(--text-secondary)] mb-1.5">
                    Cliente Alocado
                  </label>
                  <select
                    name="clientId"
                    value={formData.clientId}
                    onChange={handleChange}
                    className="input-aaron"
                  >
                    <option value="">Nenhum (Estoque Interno — STK)</option>
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block font-mono text-xs uppercase text-[var(--text-secondary)] mb-1.5">
                    Número de Série (S/N) *
                  </label>
                  <input
                    required
                    type="text"
                    name="sn"
                    value={formData.sn}
                    onChange={handleChange}
                    className="input-aaron font-mono"
                    placeholder="Ex: FGT100F-998241"
                  />
                </div>
                <div>
                  <label className="block font-mono text-xs uppercase text-[var(--text-secondary)] mb-1.5">
                    Endereço MAC
                  </label>
                  <input
                    type="text"
                    name="mac"
                    value={formData.mac}
                    onChange={handleChange}
                    className="input-aaron font-mono uppercase"
                    placeholder="00:1A:2B:3C:4D:5E"
                  />
                </div>
                <div>
                  <label className="block font-mono text-xs uppercase text-[var(--text-secondary)] mb-1.5">
                    Status Operacional
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="input-aaron"
                  >
                    <option value="Disponível">Disponível (Estoque)</option>
                    <option value="Em_Transito_Tecnico">Em Operação / Técnico</option>
                    <option value="Defeito_Laboratorio">Defeito / Laboratório RMA</option>
                  </select>
                </div>
              </div>

              {selectedTemplate?.custom_fields && selectedTemplate.custom_fields.length > 0 && (
                <div className="border-t border-[var(--border-color)] pt-5 mt-5">
                  <h4 className="bento-label !text-[var(--text-primary)] font-semibold mb-4 flex items-center gap-2">
                    <Component size={15} />
                    ESPECIFICAÇÕES TÉCNICAS ({selectedTemplate.name})
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {selectedTemplate.custom_fields.map((field) => (
                      <div
                        key={field.name}
                        className="bg-[var(--bg-base)] p-3.5 rounded-lg border border-[var(--border-color)]"
                      >
                        <label className="block text-xs font-semibold text-[var(--text-primary)] mb-2">
                          {field.label}
                        </label>
                        {field.type === 'boolean' ? (
                          <div className="flex items-center gap-6 font-mono text-xs">
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="radio"
                                name={field.name}
                                checked={formData.specs[field.name] === true}
                                onChange={() => handleSpecChange(field.name, true)}
                              />
                              <span>SIM</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input
                                type="radio"
                                name={field.name}
                                checked={formData.specs[field.name] === false}
                                onChange={() => handleSpecChange(field.name, false)}
                              />
                              <span>NÃO</span>
                            </label>
                          </div>
                        ) : field.type === 'select' ? (
                          <select
                            value={formData.specs[field.name] || ''}
                            onChange={(e) => handleSpecChange(field.name, e.target.value)}
                            className="input-aaron !py-1.5 text-xs"
                          >
                            <option value="">Selecione...</option>
                            {field.options &&
                              field.options.split(',').map((opt, idx) => {
                                const trimmedOpt = opt.trim();
                                if (!trimmedOpt) return null;
                                return (
                                  <option key={idx} value={trimmedOpt}>
                                    {trimmedOpt}
                                  </option>
                                );
                              })}
                          </select>
                        ) : (
                          <input
                            type="text"
                            value={formData.specs[field.name] || ''}
                            onChange={(e) => handleSpecChange(field.name, e.target.value)}
                            className="input-aaron !py-1.5 text-xs font-mono"
                            placeholder="Especificação..."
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
        <div className="p-4 border-t border-[var(--border-color)] bg-[var(--bg-base)] flex justify-end gap-2.5">
          <button type="button" onClick={onClose} className="btn-aaron-outline">
            Cancelar
          </button>
          {step === 2 && (
            <button form="asset-form" type="submit" className="btn-aaron-primary">
              <CheckCircle2 size={16} />
              <span>Salvar Ativo</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default AssetForm;
