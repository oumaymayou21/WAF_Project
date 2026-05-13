import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Shield, ScrollText, Settings } from 'lucide-react';

export default function Sidebar() {
  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { name: 'Rules', icon: Shield, path: '/rules' },
    { name: 'Access Logs', icon: ScrollText, path: '/logs' },
  ];

  return (
    <aside className="w-64 flex-shrink-0 border-r border-zinc-800 bg-black/40 backdrop-blur-xl h-screen sticky top-0 flex flex-col">
      <div className="p-6">
        <div className="flex items-center gap-3 text-white">
          <div className="p-2 bg-blue-500/10 rounded-lg border border-blue-500/20">
            <Shield className="w-6 h-6 text-blue-400" />
          </div>
          <span className="text-xl font-bold tracking-tight">WAF<span className="text-zinc-500">Admin</span></span>
        </div>
      </div>
      
      <nav className="flex-1 px-4 space-y-2 mt-4">
        <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-4 ml-2">
          Overview
        </div>
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${
                isActive
                  ? 'bg-blue-500/10 text-blue-400 font-medium border border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.1)]'
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/5'
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            {item.name}
          </NavLink>
        ))}
      </nav>
      
      <div className="p-4 border-t border-zinc-800/50 mt-auto">
        <button className="flex w-full items-center gap-3 px-3 py-2.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-white/5 transition-all">
          <Settings className="w-5 h-5" />
          Settings
        </button>
      </div>
    </aside>
  );
}
