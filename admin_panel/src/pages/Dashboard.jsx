import { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Activity, ShieldAlert, Globe, ArrowUpRight } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState({
    total_rules: 0,
    total_requests: 0,
    blocked_requests: 0,
    recent_blocks: []
  });

  useEffect(() => {
    fetch('http://localhost:8080/api/waf/stats')
      .then(res => res.json())
      .then(data => setStats(data))
      .catch(err => console.error("Error fetching stats:", err));
  }, []);

  // Génération dynamique de données factices pour le graphique (basée sur le total réel)
  // Dans un WAF en prod, ces données seraient envoyées par le backend (group-by hour).
  const generateChartData = (total) => [
    { time: '00:00', total: Math.floor(total * 0.1), blocked: Math.floor(total * 0.02) },
    { time: '04:00', total: Math.floor(total * 0.15), blocked: Math.floor(total * 0.05) },
    { time: '08:00', total: Math.floor(total * 0.2), blocked: Math.floor(total * 0.08) },
    { time: '12:00', total: Math.floor(total * 0.3), blocked: Math.floor(total * 0.1) },
    { time: '16:00', total: Math.floor(total * 0.15), blocked: Math.floor(total * 0.04) },
    { time: '20:00', total: Math.floor(total * 0.08), blocked: Math.floor(total * 0.01) },
    { time: '24:00', total: Math.floor(total * 0.02), blocked: 0 },
  ];
  
  const chartData = generateChartData(stats.total_requests);

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header>
        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400">
          Dashboard Overview
        </h1>
        <p className="text-zinc-500 mt-1">Real-time web application firewall metrics.</p>
      </header>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 flex flex-col relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-zinc-800/50 rounded-lg">
              <Activity className="w-6 h-6 text-blue-400" />
            </div>
            <span className="flex items-center gap-1 text-xs font-medium text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded-full">
              <ArrowUpRight className="w-3 h-3" /> +12.5%
            </span>
          </div>
          <h3 className="text-zinc-400 text-sm font-medium">Total Requests</h3>
          <p className="text-3xl font-semibold mt-1">{stats.total_requests}</p>
        </div>

        <div className="glass-card p-6 flex flex-col relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-zinc-800/50 rounded-lg">
              <ShieldAlert className="w-6 h-6 text-red-400" />
            </div>
            {stats.blocked_requests > 0 && (
              <span className="flex items-center gap-1 text-xs font-medium text-red-400 bg-red-400/10 px-2 py-1 rounded-full">
                Danger
              </span>
            )}
          </div>
          <h3 className="text-zinc-400 text-sm font-medium">Threats Blocked</h3>
          <p className="text-3xl font-semibold mt-1 text-red-400">{stats.blocked_requests}</p>
        </div>

        <div className="glass-card p-6 flex flex-col relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-zinc-800/50 rounded-lg">
              <Globe className="w-6 h-6 text-purple-400" />
            </div>
          </div>
          <h3 className="text-zinc-400 text-sm font-medium">Active Rules</h3>
          <p className="text-3xl font-semibold mt-1">{stats.total_rules}</p>
        </div>
      </div>

      {/* Chart Section */}
      <div className="glass-card p-6">
        <h2 className="text-lg font-semibold mb-6">Traffic & Attacks Analysis</h2>
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorBlocked" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="time" stroke="#52525b" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#52525b" fontSize={12} tickLine={false} axisLine={false} />
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '8px' }}
                itemStyle={{ color: '#fafafa' }}
              />
              <Area type="monotone" dataKey="total" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorTotal)" />
              <Area type="monotone" dataKey="blocked" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorBlocked)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
