import React, { useEffect, useState } from 'react';
import { Box, Truck, Wrench, BarChart3, Database, Building2, ChevronRight, Plus, Layers } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const StatCard = ({ title, code, value, icon: Icon, statusColor, loading }) => {
  const dotColors = {
    neutral: 'bg-zinc-500',
    success: 'bg-emerald-500',
    warning: 'bg-amber-400',
    danger: 'bg-red-500',
  };

  return (
    <div className="bento-card flex flex-col justify-between gap-4 relative overflow-hidden">
      <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3">
        <span className="bento-label flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${dotColors[statusColor] || dotColors.neutral}`}></span>
          {code}
        </span>
        <Icon size={17} className="text-[var(--text-secondary)]" />
      </div>

      <div>
        {loading ? (
          <div className="h-9 w-20 bg-[var(--bg-surface-hover)] animate-pulse rounded mb-1"></div>
        ) : (
          <p className="font-mono text-3xl font-bold tracking-tight text-[var(--text-primary)]">{value}</p>
        )}
        <p className="text-xs font-medium text-[var(--text-secondary)] mt-1">{title}</p>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const [stats, setStats] = useState({ total: 0, stock: 0, active: 0, maintenance: 0 });
  const [categoryStats, setCategoryStats] = useState([]);
  const [clientStats, setClientStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get('/dashboard/metrics'),
      api.get('/assets'),
      api.get('/templates'),
      api.get('/clients')
    ])
      .then(([resMetrics, resAssets, resTemplates, resClients]) => {
        const metrics = resMetrics.data;
        const assets = resAssets.data || [];
        const templates = resTemplates.data || [];
        const clients = resClients.data || [];

        setStats({
          total: metrics.total,
          stock: metrics.stock,
          active: metrics.active,
          maintenance: metrics.maintenance,
        });

        const catCounts = {};
        assets.forEach((a) => {
          if (a.templateId) {
            const template = templates.find((t) => t.id === a.templateId);
            const cat = template?.name || 'Sem Categoria';
            catCounts[cat] = (catCounts[cat] || 0) + 1;
          }
        });

        const cStats = Object.keys(catCounts)
          .map((cat) => ({
            id: cat,
            name: cat,
            count: catCounts[cat]
          }))
          .sort((a, b) => b.count - a.count);

        const clientCounts = clients
          .map((c) => {
            const match = (metrics.assetsByClient || []).find((abc) => abc.clientId === c.id);
            return {
              ...c,
              assetCount: match ? Number(match.assetCount) : 0
            };
          })
          .sort((a, b) => b.assetCount - a.assetCount);

        setCategoryStats(cStats);
        setClientStats(clientCounts);
      })
      .catch((error) => {
        console.error('Erro ao carregar dados do dashboard:', error);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const maxCategoryCount = Math.max(...categoryStats.map((c) => c.count), 1);

  return (
    <div className="space-y-6 pb-6">
      {/* Header Banner */}
      <div className="bento-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-xs text-[var(--text-muted)]">&gt;_</span>
            <h1 className="text-xl font-bold text-[var(--text-primary)] tracking-tight">
              Central de Operações e Inventário
            </h1>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">
            Monitoramento em tempo real do parque tecnológico, alocações em clientes e laboratório RMA.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button onClick={() => navigate('/templates')} className="btn-aaron-outline">
            <Layers size={15} />
            <span>Templates</span>
          </button>
          <button onClick={() => navigate('/inventory')} className="btn-aaron-primary">
            <Plus size={15} />
            <span>Gerenciar Ativos</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          loading={loading}
          code="KPI // TOTAL"
          title="Total de Ativos Cadastrados"
          value={stats.total}
          icon={Database}
          statusColor="neutral"
        />
        <StatCard
          loading={loading}
          code="STK // DISPONÍVEL"
          title="Em Estoque Interno"
          value={stats.stock}
          icon={Box}
          statusColor="success"
        />
        <StatCard
          loading={loading}
          code="OPS // ALOCADOS"
          title="Em Operação / Técnico"
          value={stats.active}
          icon={Truck}
          statusColor="neutral"
        />
        <StatCard
          loading={loading}
          code="LAB // MANUTENÇÃO"
          title="Com Defeito / Laboratório"
          value={stats.maintenance}
          icon={Wrench}
          statusColor="warning"
        />
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Distribuição por Template */}
        <div className="bento-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3 mb-5">
              <div className="flex items-center gap-2">
                <BarChart3 size={16} className="text-[var(--text-secondary)]" />
                <h2 className="bento-label !text-[var(--text-primary)] font-semibold">
                  DISTRIBUIÇÃO POR TEMPLATE DE HARDWARE
                </h2>
              </div>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                {categoryStats.length} categorias
              </span>
            </div>

            {loading ? (
              <div className="space-y-4 py-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-8 bg-[var(--bg-surface-hover)] animate-pulse rounded"></div>
                ))}
              </div>
            ) : categoryStats.length === 0 ? (
              <div className="py-12 text-center text-sm text-[var(--text-muted)] font-mono">
                Nenhum ativo registrado.
              </div>
            ) : (
              <div className="space-y-4">
                {categoryStats.map((cat) => (
                  <div key={cat.id}>
                    <div className="flex justify-between items-center mb-1.5 text-xs">
                      <span className="font-medium text-[var(--text-primary)] truncate pr-4">{cat.name}</span>
                      <span className="font-mono font-semibold text-[var(--text-secondary)]">
                        {cat.count} {cat.count === 1 ? 'unid.' : 'unids.'}
                      </span>
                    </div>
                    <div className="w-full bg-[var(--bg-base)] rounded-full h-2.5 overflow-hidden border border-[var(--border-color)]">
                      <div
                        className="h-full bg-[var(--accent-primary)] transition-all duration-700"
                        style={{ width: `${(cat.count / maxCategoryCount) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Distribuição por Cliente */}
        <div className="bento-card flex flex-col">
          <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3 mb-5">
            <div className="flex items-center gap-2">
              <Building2 size={16} className="text-[var(--text-secondary)]" />
              <h2 className="bento-label !text-[var(--text-primary)] font-semibold">
                ALOCAÇÃO POR CLIENTE CORPORATIVO
              </h2>
            </div>
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              {clientStats.length} clientes
            </span>
          </div>

          <div className="space-y-2.5 flex-1">
            {loading ? (
              <div className="space-y-2.5">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-12 bg-[var(--bg-surface-hover)] rounded animate-pulse"></div>
                ))}
              </div>
            ) : clientStats.length === 0 ? (
              <div className="py-12 text-center text-sm text-[var(--text-muted)] font-mono">
                Nenhum cliente cadastrado.
              </div>
            ) : (
              clientStats.map((client) => (
                <button
                  key={client.id}
                  onClick={() => navigate(`/inventory?client=${client.id}`)}
                  className="w-full flex items-center justify-between p-3 rounded-lg bg-[var(--bg-base)] border border-[var(--border-color)] hover:border-[var(--text-muted)] transition-all text-left group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="px-2 py-1 rounded bg-[var(--bg-surface)] border border-[var(--border-color)] font-mono text-xs font-bold text-[var(--text-primary)]">
                      {client.code || 'CLI'}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--text-primary)] truncate">{client.name}</p>
                      <p className="font-mono text-[11px] text-[var(--text-muted)] truncate">
                        {client.email || 'Sem e-mail registrado'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="px-2.5 py-1 bg-[var(--bg-surface)] text-[var(--text-primary)] font-mono text-xs font-semibold rounded border border-[var(--border-color)]">
                      {client.assetCount} ativos
                    </span>
                    <ChevronRight size={15} className="text-[var(--text-muted)] group-hover:text-[var(--text-primary)] transition-colors" />
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
