import { useState, useEffect } from 'react';
import { Search, Filter, AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function Logs() {
  const [logs, setLogs] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch real logs from WAF API
    fetch('http://localhost:8080/api/waf/logs')
      .then(res => res.json())
      .then(data => {
        setLogs(data.logs || []);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching logs:", err);
        setLoading(false);
      });
  }, []);

  // Filtrage local basé sur la recherche
  const filteredLogs = logs.filter(log => 
    (log.ip_address && log.ip_address.includes(searchTerm)) || 
    (log.path && log.path.includes(searchTerm)) ||
    (log.reason && log.reason.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400">
            Access Logs
          </h1>
          <p className="text-zinc-500 mt-1">Real-time traffic inspection and security events.</p>
        </div>
      </header>

      <div className="glass-card shadow-2xl overflow-hidden flex flex-col h-[calc(100vh-200px)]">
        {/* Toolbar */}
        <div className="p-4 border-b border-zinc-800 flex items-center gap-4 bg-zinc-900/40">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Filter by IP, PATH or REASON..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-md py-1.5 pl-9 pr-4 text-sm text-zinc-300 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <button className="flex items-center gap-2 px-3 py-1.5 border border-zinc-700 rounded-md text-sm text-zinc-300 hover:bg-zinc-800 transition-colors">
            <Filter className="w-4 h-4" />
            More Filters
          </button>
        </div>

        {/* Table Container - Scrollable */}
        <div className="overflow-y-auto flex-1">
          <table className="w-full text-left border-collapse relative">
            <thead className="sticky top-0 z-10 bg-zinc-900 border-b border-zinc-800 shadow-md">
              <tr className="text-zinc-400 text-xs uppercase tracking-wider">
                <th className="px-6 py-4 font-medium">Timestamp</th>
                <th className="px-6 py-4 font-medium">Source IP</th>
                <th className="px-6 py-4 font-medium">Request</th>
                <th className="px-6 py-4 font-medium">Status / Action</th>
                <th className="px-6 py-4 font-medium">Flags & Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-zinc-500">
                    Loading logs from WAF...
                  </td>
                </tr>
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-zinc-500">
                    No logs found matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-zinc-400 font-mono">
                      {log.timestamp}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-zinc-300 font-mono">
                      {log.ip_address}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-zinc-300">
                      <span className={`font-bold mr-2 ${
                        log.method === 'GET' ? 'text-blue-400' : 'text-purple-400'
                      }`}>{log.method}</span>
                      <span className="text-zinc-400 font-mono text-xs" title={log.user_agent}>{log.path}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className={`text-xs px-2 py-0.5 rounded font-mono ${
                          log.status_code === 200 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                        }`}>
                          {log.status_code}
                        </span>
                        {log.action_taken === 'blocked' ? (
                          <span className="text-red-400 text-sm font-medium uppercase tracking-wider text-[10px] flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" /> Blocked
                          </span>
                        ) : log.status_code === 404 ? (
                           null /* N'affiche aucune action pour 404 */
                        ) : (
                          <span className="text-emerald-400 text-sm font-medium uppercase tracking-wider text-[10px] flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Allowed
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {log.reason && log.reason !== "Autorisé" ? (
                        <span className="text-red-300 bg-red-900/20 px-2 py-1 rounded text-xs border border-red-900/50">
                          {log.reason}
                        </span>
                      ) : (
                        <span className="text-zinc-600">-</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
