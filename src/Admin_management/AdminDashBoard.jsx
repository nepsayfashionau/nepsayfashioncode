import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdmin } from './authHandler/AdminAuth';
import { 
  Users, 
  Package, 
  ShieldCheck,
  ChevronRight,
  TrendingUp
} from 'lucide-react';

// Only showing the two required modules
const adminModules = [
  {
    id: 'user-mgmt',
    title: 'User Management',
    desc: 'Oversee customer accounts, monitor activity, and manage user roles.',
    icon: Users,
    path: '/admin/users',
    color: 'bg-blue-600'
  },
  {
    id: 'product-mgmt',
    title: 'Product Management',
    desc: 'Add new arrivals, update inventory, and manage Nepsey store listings.',
    icon: Package,
    path: '/admin/products',
    color: 'bg-orange-600'
  },
  {
    id: 'order-mgmt',
    title: 'Order Management',
    desc: 'Process orders, track shipments, and manage customer requests.',
    icon: Package,
    path: '/admin/orders',
    color: 'bg-green-600'
  }
];

function AdminDashboard() {
  const navigate = useNavigate();
  const { adminProfile } = useAdmin();

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
      {/* 1. PERSONALIZED WELCOME BANNER */}
      <div className="bg-black rounded-[2.5rem] p-10 text-white relative overflow-hidden shadow-2xl border border-white/5">
        <div className="relative z-10">
          <div className="flex items-center gap-2 text-orange-400 font-black uppercase tracking-[0.2em] text-[10px] mb-4">
            <ShieldCheck size={14} /> Security Cleared: {adminProfile?.role || 'Staff Admin'}
          </div>
          
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase leading-none mb-4">
            Welcome, {adminProfile?.name?.split(' ')[0] || 'Admin'}
          </h1>
          
          <p className="text-gray-400 max-w-md font-medium text-sm leading-relaxed">
            Choose a management module below to begin overseeing your store operations.
          </p>
        </div>
        
        <div className="absolute top-[-20%] right-[-10%] w-[400px] h-[400px] bg-orange-600/20 rounded-full blur-[100px]"></div>
      </div>

      {/* 3. TWO MODULE GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {adminModules.map((module) => (
          <button
            key={module.id}
            onClick={() => navigate(module.path)}
            className="group text-left bg-[var(--color-surface)] p-8 rounded-[2.5rem] border border-[var(--color-text-muted)]/5 hover:border-black/20 transition-all hover:shadow-2xl hover:-translate-y-2 relative overflow-hidden"
          >
            <div className={`absolute top-0 right-0 w-48 h-48 ${module.color} opacity-0 group-hover:opacity-10 blur-[60px] transition-opacity`}></div>

            <div className={`inline-flex p-4 rounded-2xl ${module.color} text-white mb-6 group-hover:scale-110 transition-transform shadow-lg`}>
              <module.icon size={28} />
            </div>
            
            <h3 className="text-2xl font-black uppercase tracking-tight text-[var(--color-text)] mb-2">
              {module.title}
            </h3>
            <p className="text-base text-[var(--color-text-muted)] font-medium leading-relaxed mb-6">
              {module.desc}
            </p>

            <div className="flex items-center justify-between pt-4 border-t border-[var(--color-text-muted)]/5">
              <span className="text-xs font-black uppercase tracking-[0.2em] group-hover:text-black transition-colors">
                Launch Dashboard
              </span>
              <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center group-hover:bg-black group-hover:text-white transition-all">
                <ChevronRight size={20} />
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

export default AdminDashboard;