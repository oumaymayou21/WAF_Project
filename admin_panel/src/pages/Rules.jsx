import { useState, useEffect } from 'react';
import { Plus, ShieldBan, ShieldCheck, Search, Trash2, Edit } from 'lucide-react';

export default function Rules() {
  const [rules, setRules] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newRule, setNewRule] = useState({ type: 'ip', value: '', action: 'block', description: '' });

  const fetchRules = () => {
    setLoading(true);
    fetch('http://localhost:8080/api/waf/rules')
      .then(res => res.json())
      .then(data => {
        setRules(data.rules || []);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error fetching rules:", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchRules();
  }, []);

  const handleDelete = (id) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer cette règle ?")) {
      fetch(`http://localhost:8080/api/waf/rules/${id}`, { method: 'DELETE' })
        .then(() => fetchRules())
        .catch(err => console.error("Error deleting rule:", err));
    }
  };

  const handleAddRule = (e) => {
    e.preventDefault();
    fetch('http://localhost:8080/api/waf/rules', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newRule)
    })
      .then(() => {
        setIsModalOpen(false);
        setNewRule({ type: 'ip', value: '', action: 'block', description: '' });
        fetchRules();
      })
      .catch(err => console.error("Error adding rule:", err));
  };

  const filteredRules = rules.filter(r => 
    r.value.includes(searchTerm) || 
    (r.description && r.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400">
            Rules Management
          </h1>
          <p className="text-zinc-500 mt-1">Configure IP, Path, and User-Agent filtering rules.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg font-medium transition-all shadow-lg shadow-blue-500/25"
        >
          <Plus className="w-5 h-5" />
          Add New Rule
        </button>
      </header>

      <div className="glass-card shadow-2xl overflow-hidden">
        {/* Table Toolbar */}
        <div className="p-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/40">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Search rules..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded-md py-1.5 pl-9 pr-4 text-sm text-zinc-300 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div className="text-sm text-zinc-500">{filteredRules.length} rules active</div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-900/60 border-b border-zinc-800 text-zinc-400 text-xs uppercase tracking-wider">
                <th className="px-6 py-4 font-medium">Type</th>
                <th className="px-6 py-4 font-medium">Value Condition</th>
                <th className="px-6 py-4 font-medium">Action</th>
                <th className="px-6 py-4 font-medium">Description</th>
                <th className="px-6 py-4 font-medium text-right">Options</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-zinc-500">Loading rules...</td>
                </tr>
              ) : filteredRules.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-zinc-500">No rules found.</td>
                </tr>
              ) : (
                filteredRules.map((rule) => (
                  <tr key={rule.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-zinc-800 text-zinc-300 border border-zinc-700">
                        {rule.type.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-zinc-300">
                      {rule.value}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {rule.action === 'block' ? (
                        <span className="flex items-center gap-1.5 text-red-400 text-sm font-medium">
                          <ShieldBan className="w-4 h-4" /> Block
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5 text-emerald-400 text-sm font-medium">
                          <ShieldCheck className="w-4 h-4" /> Allow
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-zinc-400">
                      {rule.description}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end gap-3 text-zinc-500">
                        <button 
                          onClick={() => handleDelete(rule.id)}
                          className="hover:text-red-400 transition-colors"
                          title="Delete Rule"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Rule Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#18181b] border border-zinc-800 rounded-xl max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <h2 className="text-xl font-bold mb-4">Add New Filtering Rule</h2>
            <form onSubmit={handleAddRule} className="space-y-4">
              
              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-1">Rule Type</label>
                <select 
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2.5 text-zinc-200 focus:ring-blue-500 focus:border-blue-500"
                  value={newRule.type}
                  onChange={e => setNewRule({...newRule, type: e.target.value})}
                >
                  <option value="ip">IP Address</option>
                  <option value="path">URL Path</option>
                  <option value="user_agent">User-Agent</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-1">Value Condition</label>
                <input 
                  type="text" 
                  required
                  placeholder={newRule.type === 'ip' ? 'e.g. 192.168.1.100' : newRule.type === 'path' ? 'e.g. /admin' : 'e.g. curl'}
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2.5 text-zinc-200 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
                  value={newRule.value}
                  onChange={e => setNewRule({...newRule, value: e.target.value})}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-1">Action</label>
                <select 
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2.5 text-zinc-200 focus:ring-blue-500 focus:border-blue-500"
                  value={newRule.action}
                  onChange={e => setNewRule({...newRule, action: e.target.value})}
                >
                  <option value="block">Block Request</option>
                  <option value="allow">Allow Request</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-1">Description (Optional)</label>
                <input 
                  type="text" 
                  placeholder="Why is this rule here?"
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2.5 text-zinc-200 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  value={newRule.description}
                  onChange={e => setNewRule({...newRule, description: e.target.value})}
                />
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-zinc-800">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg font-medium text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition-colors"
                >
                  Save Rule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
