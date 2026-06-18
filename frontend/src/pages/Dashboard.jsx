import React, { useEffect, useState } from 'react';
import { Box, Truck, Wrench, ShieldCheck, Activity, BarChart3, Radio, Database, Building2, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const StatCard = ({ title, value, icon: Icon, colorTheme, loading }) => {
  const themes = {
    indigo: { border: "border-indigo-500/20 dark:border-indigo-500/30", bg: "bg-indigo-50/50 dark:bg-slate-800/80", text: "text-indigo-600 dark:text-indigo-400", iconBg: "bg-white dark:bg-slate-900/80" },
    green: { border: "border-emerald-500/20 dark:border-emerald-500/30", bg: "bg-emerald-50/50 dark:bg-slate-800/80", text: "text-emerald-600 dark:text-emerald-400", iconBg: "bg-white dark:bg-slate-900/80" },
    blue: { border: "border-blue-500/20 dark:border-blue-500/30", bg: "bg-blue-50/50 dark:bg-slate-800/80", text: "text-blue-600 dark:text-blue-400", iconBg: "bg-white dark:bg-slate-900/80" },
    amber: { border: "border-amber-500/20 dark:border-amber-500/30", bg: "bg-amber-50/50 dark:bg-slate-800/80", text: "text-amber-600 dark:text-amber-500", iconBg: "bg-white dark:bg-slate-900/80" },
  };

  const t = themes[colorTheme] || themes.blue;

  return (
    <div className={`relative overflow-hidden p-6 rounded-2xl border backdrop-blur-sm transition-all duration-300 hover:shadow-lg hover:-translate-y-1 ${t.border} ${t.bg} group`}>
      <div className={`absolute -right-6 -bottom-6 opacity-[0.04] dark:opacity-[0.06] transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6 ${t.text}`}>
        <Icon size={140} />
      </div>

      <div className="relative z-10 flex flex-col gap-5">
        <div className="flex justify-between items-start">
          <div className={`p-3 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700/50 ${t.iconBg} ${t.text}`}>
            <Icon size={24} strokeWidth={2.5} />
          </div>
        </div>
        <div>
          {loading ? (
            <div className="h-10 w-24 bg-slate-200 dark:bg-slate-700 animate-pulse rounded-lg mb-1"></div>
          ) : (
            <p className="text-4xl font-black text-slate-800 dark:text-white tracking-tight mb-1">{value}</p>
          )}
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">{title}</p>
        </div>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const [stats, setStats] = useState({ total: 0, stock: 0, active: 0, maintenance: 0 });
  const [modelStats, setModelStats] = useState([]);
  const [categoryStats, setCategoryStats] = useState([]);
  const [clientStats, setClientStats] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    Promise.all([
      axios.get('http://localhost:3000/api/assets'),
      axios.get('http://localhost:3000/api/models'),
      axios.get('http://localhost:3000/api/clients'),
      axios.get('http://localhost:3000/api/logs')
    ]).then(([resAssets, resModels, resClients, resLogs]) => {
      const assets = resAssets.data;
      const models = resModels.data;
      const clients = resClients.data || [];
      
      setLogs(resLogs.data || []);

      setStats({
        total: assets.length,
        stock: assets.filter(a => a.status === 'Disponível').length,
        active: assets.filter(a => a.status === 'Em_Transito_Tecnico').length,
        maintenance: assets.filter(a => a.status === 'Defeito_Laboratorio').length,
      });

      const counts = {};
      const catCounts = {};

      assets.forEach(a => {
        if (a.modelId) {
          counts[a.modelId] = (counts[a.modelId] || 0) + 1;
          const model = models.find(m => m.id === a.modelId);
          if (model) {
            const cat = model.category || 'Geral';
            catCounts[cat] = (catCounts[cat] || 0) + 1;
          }
        }
      });

      const mStats = models.map(m => ({
        id: m.id,
        name: m.name,
        count: counts[m.id] || 0
      })).sort((a, b) => b.count - a.count);

      const cStats = Object.keys(catCounts).map(cat => ({
        id: cat,
        name: cat,
        count: catCounts[cat]
      })).sort((a, b) => b.count - a.count);

      const clientCounts = clients.map(c => ({
        ...c,
        assetCount: assets.filter(a => a.clientId === c.id).length
      })).sort((a, b) => b.assetCount - a.assetCount);

      setModelStats(mStats);
      setCategoryStats(cStats);
      setClientStats(clientCounts);
    }).catch(error => {
      console.error("Error fetching dashboard data:", error);
    }).finally(() => {
      setLoading(false);
    });
  }, []);

  const maxCategoryCount = Math.max(...categoryStats.map(c => c.count), 1);

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl">
            <Radio size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Operação NetAsset</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">Monitorização de Inventário Telecom & QA</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm px-4 py-2 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-lg border border-emerald-200 dark:border-emerald-800/50 font-medium">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
          Sistema Operacional
        </div>
      </div>

      {/* 1. Grade de Cards de Indicadores */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard loading={loading} title="Total de Ativos" value={stats.total} icon={Database} colorTheme="indigo" />
        <StatCard loading={loading} title="Ativos Disponíveis" value={stats.stock} icon={Box} colorTheme="green" />
        <StatCard loading={loading} title="Alocados (Técnico)" value={stats.active} icon={Truck} colorTheme="blue" />
        <StatCard loading={loading} title="Em Manutenção" value={stats.maintenance} icon={Wrench} colorTheme="amber" />
      </div>

      {/* Grid Principal (2/3 Esquerda, 1/3 Direita) */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Lado Esquerdo: Gráficos e Alertas */}
        <div className="xl:col-span-2 flex flex-col gap-6">
          
          {/* Gráfico de Barras */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm flex flex-col flex-1">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg text-primary">
                  <BarChart3 size={20} />
                </div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Distribuição por Categoria Macro</h2>
              </div>
              <span className="text-xs font-medium bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-3 py-1.5 rounded-lg">
                Top Categorias
              </span>
            </div>
            
            <div className="flex-1 flex flex-col justify-center gap-6">
              {loading ? (
                <div className="space-y-5 py-4">
                   {[1, 2, 3, 4].map(i => (
                     <div key={i} className="animate-pulse">
                        <div className="flex justify-between mb-2">
                           <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/4"></div>
                           <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-12"></div>
                        </div>
                        <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded-full w-full"></div>
                     </div>
                   ))}
                </div>
              ) : categoryStats.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-slate-500">
                  <BarChart3 size={40} className="mb-3 opacity-20" />
                  <p>Nenhum dado de categoria disponível.</p>
                </div>
              ) : (
                categoryStats.slice(0, 5).map((cat, index) => (
                  <div key={cat.id} className="relative group">
                    <div className="flex justify-between items-end mb-2">
                      <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 truncate pr-4">{cat.name}</span>
                      <span className="text-sm font-bold text-slate-900 dark:text-white">{cat.count} unid.</span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-700/50 rounded-full h-3.5 overflow-hidden border border-slate-200 dark:border-slate-700/50">
                      <div 
                        className={`h-full rounded-full transition-all duration-1000 ease-out ${index === 0 ? 'bg-primary' : index === 1 ? 'bg-blue-500' : index === 2 ? 'bg-emerald-500' : 'bg-slate-400 dark:bg-slate-500'}`}
                        style={{ width: `${(cat.count / maxCategoryCount) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Distribuição por Cliente */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-500">
                <Building2 size={20} />
              </div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Distribuição por Cliente</h2>
            </div>
            
            <div className="space-y-3 max-h-[250px] overflow-y-auto pr-2">
              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="h-14 bg-slate-100 dark:bg-slate-700/50 rounded-xl animate-pulse"></div>
                  ))}
                </div>
              ) : clientStats.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center text-slate-500 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
                  <p className="font-medium text-slate-700 dark:text-slate-300">Nenhum cliente cadastrado.</p>
                </div>
              ) : (
                clientStats.map((client) => (
                  <button 
                    key={client.id}
                    onClick={() => navigate(`/inventory?client=${client.id}`)}
                    className="w-full flex items-center justify-between p-3.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm hover:border-indigo-300 dark:hover:border-indigo-500/30 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-all text-left group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400 group-hover:text-indigo-500 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-500/20 transition-colors">
                        <Building2 size={16} />
                      </div>
                      <span className="text-sm font-bold text-slate-800 dark:text-slate-200 line-clamp-1">{client.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold rounded-lg border border-slate-200 dark:border-slate-600">
                        {client.assetCount} ativos
                      </span>
                      <ChevronRight size={16} className="text-slate-400 group-hover:text-indigo-500 transition-colors" />
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

        </div>

        {/* Lado Direito: Histórico de Auditoria */}
        <div className="xl:col-span-1 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col overflow-hidden">
          <div className="p-6 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-slate-200 dark:bg-slate-700 rounded-lg text-slate-600 dark:text-slate-300">
                <Activity size={20} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Histórico de Auditoria</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Atividade Recente de Rede</p>
              </div>
            </div>
          </div>
          
          <div className="p-6 flex-1 overflow-y-auto">
            {loading ? (
               <div className="space-y-6">
                 {[1, 2, 3].map(i => (
                   <div key={i} className="flex gap-4 animate-pulse">
                      <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 shrink-0"></div>
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
                        <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
                      </div>
                   </div>
                 ))}
               </div>
            ) : (!logs || logs.length === 0) ? (
               <div className="py-10 text-center text-slate-500">
                 <p>Nenhuma atividade registrada.</p>
               </div>
            ) : (
              <div className="relative border-l-2 border-slate-200 dark:border-slate-700 ml-4 space-y-8 py-2">
                {logs && logs.length > 0 && logs.map(log => {
                   let Icon = Activity;
                   let colorClass = "bg-slate-50 dark:bg-slate-900/30 border border-slate-200 dark:border-slate-700 text-slate-500";
                   if(log.action.includes('Criação') || log.action.includes('Novo')) {
                      Icon = ShieldCheck;
                      colorClass = "bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 text-emerald-500";
                   } else if(log.details?.includes('Defeito') || log.details?.includes('Manutenção') || log.details?.includes('Laboratório')) {
                      Icon = Wrench;
                      colorClass = "bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-500";
                   } else if(log.action.includes('Atualização') || log.details?.includes('Trânsito')) {
                      Icon = Truck;
                      colorClass = "bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 text-blue-500";
                   }

                   const date = new Date(log.created_at);
                   const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                   const dateStr = date.toLocaleDateString([], { day: '2-digit', month: 'short' });

                   return (
                     <div key={log.id} className="relative pl-8">
                       <div className={`absolute -left-[17px] top-1 w-8 h-8 rounded-full flex items-center justify-center ${colorClass}`}>
                         <Icon size={14} strokeWidth={3} />
                       </div>
                       <div className="flex flex-col">
                         <div className="flex justify-between items-start mb-1">
                           <span className="text-sm font-bold text-slate-900 dark:text-white">{log.action}</span>
                           <span className="text-[10px] font-semibold text-slate-400 whitespace-nowrap ml-2">{dateStr}, {timeStr}</span>
                         </div>
                         <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                           {log.details}
                         </p>
                       </div>
                     </div>
                   );
                })}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;

