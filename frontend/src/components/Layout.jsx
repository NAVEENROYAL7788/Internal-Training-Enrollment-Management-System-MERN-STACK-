import { useCallback, useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Layers,
  LogOut,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';

function getInitials(name) {
  if (!name) return 'U';
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

export function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [enrollmentCount, setEnrollmentCount] = useState(null);

  const isTrainer = user?.role === 'TRAINER';

  const refreshCount = useCallback(async () => {
    if (!user || user.role !== 'EMPLOYEE') return;
    try {
      const res = await api.get('/enrollments/my');
      const active = (res.data.enrollments || []).filter((e) => e.status === 'ENROLLED').length;
      setEnrollmentCount(active);
    } catch {
      // Ignore silent refresh error
    }
  }, [user]);

  useEffect(() => {
    refreshCount();
    const handler = () => refreshCount();
    window.addEventListener('fsd32:enrollments-changed', handler);
    return () => window.removeEventListener('fsd32:enrollments-changed', handler);
  }, [refreshCount]);

  const navItems = [
    { to: '/', label: 'Catalog', icon: BookOpen, show: true },
    {
      to: '/my-enrollments',
      label: 'My Enrollments',
      icon: GraduationCap,
      badge: enrollmentCount,
      show: !isTrainer,
    },
    { to: '/completed', label: 'Completed', icon: CheckCircle2, show: true },
    { to: '/trainer', label: 'Trainer Studio', icon: Layers, show: isTrainer },
  ].filter((item) => item.show);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#060812] text-slate-100 flex flex-col relative">
      {/* Subtle faint grid pattern */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(99, 102, 241, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(99, 102, 241, 0.05) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
      />

      {/* Primary Top Indigo Aurora Glow */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-[480px] z-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 45% at 50% -10%, rgba(99, 102, 241, 0.22), transparent)',
        }}
      />

      {/* Secondary Violet Aurora Glow */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(circle at 85% 20%, rgba(168, 85, 247, 0.12), transparent 50%)',
        }}
      />

      {/* Sticky Top Glass Navbar */}
      <header className="sticky top-0 z-40 h-16 bg-[#060812]/75 backdrop-blur-2xl border-b border-indigo-500/15">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-8 flex items-center justify-between gap-4">
          {/* Brand Logo + Glowing Gradient Mark */}
          <div className="flex items-center gap-6 min-w-0">
            <NavLink to="/" className="flex items-center gap-2.5 shrink-0 group">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-purple-500 text-white shadow-[0_0_20px_rgba(99,102,241,0.5)]">
                <Sparkles className="h-4 w-4" />
              </div>
              <div className="hidden sm:block">
                <span className="text-sm font-semibold tracking-tight text-white">
                  SkillForge OS
                </span>
              </div>
            </NavLink>

            {/* Top-level Navigation Pills with shared layoutId */}
            <nav className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.to === '/'
                    ? location.pathname === '/'
                    : location.pathname.startsWith(item.to);

                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={`relative inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                      isActive ? 'text-white' : 'text-slate-400 hover:text-slate-100'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="navbar-active-pill"
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                        className="absolute inset-0 rounded-xl bg-indigo-500/20 border border-indigo-400/35 shadow-[inset_0_1px_0_0_rgba(199,210,254,0.16),0_0_18px_-4px_rgba(99,102,241,0.45)]"
                      />
                    )}
                    <Icon
                      className={`relative z-10 h-3.5 w-3.5 ${
                        isActive ? 'text-sky-300' : 'text-slate-400'
                      }`}
                    />
                    <span className="relative z-10">{item.label}</span>
                    {item.badge !== undefined && item.badge !== null && (
                      <span className="relative z-10 rounded-full bg-sky-500/20 border border-sky-400/35 px-1.5 py-0.2 text-[10px] font-mono tabular-nums font-semibold text-sky-300">
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {/* Right: User Role Badge + Profile Pill + Sign out */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-2 rounded-full border border-indigo-400/20 bg-[#0D1124]/85 pl-1.5 pr-3 py-1 shadow-[inset_0_1px_0_0_rgba(199,210,254,0.1)]">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-[10px] font-semibold text-white">
                {getInitials(user?.full_name)}
              </div>
              <span className="hidden md:inline text-xs font-medium text-slate-100 max-w-[130px] truncate">
                {user?.full_name}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-mono font-semibold uppercase ${
                  isTrainer
                    ? 'bg-amber-500/15 text-amber-300 border border-amber-400/30'
                    : 'bg-sky-500/15 text-sky-300 border border-sky-400/30'
                }`}
              >
                <ShieldCheck className="h-2.5 w-2.5" />
                {user?.role}
              </span>
            </div>

            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleLogout}
              title="Sign out"
              className="inline-flex items-center justify-center rounded-xl border border-indigo-400/20 bg-[#0D1124]/80 p-2 text-slate-400 hover:text-rose-300 hover:border-rose-400/35 transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
            </motion.button>
          </div>
        </div>
      </header>

      {/* Scrollable Main Canvas */}
      <main className="relative z-10 flex-1 px-4 py-7 pb-28 sm:px-8 sm:py-8 sm:pb-28 max-w-7xl w-full mx-auto">
        {children}
      </main>
    </div>
  );
}
