import { NavLink, useNavigate } from 'react-router-dom';
import { BookOpen, GraduationCap, Layers, LogOut, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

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

  const isTrainer = user?.role === 'TRAINER';

  const navItems = [
    { to: '/', label: 'Catalog', icon: BookOpen, show: true },
    { to: '/my-enrollments', label: 'My Enrollments', icon: GraduationCap, show: !isTrainer },
    { to: '/trainer', label: 'Trainer Studio', icon: Layers, show: isTrainer },
  ].filter((item) => item.show);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-zinc-100 flex flex-col relative">
      {/* Subtle radial top spotlight glow */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-[420px] z-0"
        style={{
          background:
            'radial-gradient(ellipse 75% 55% at 50% -10%, rgba(255, 255, 255, 0.06), transparent 75%)',
        }}
      />

      {/* Clean Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#09090B]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-14 flex items-center justify-between gap-4">
          {/* Left: Brand + Nav Links */}
          <div className="flex items-center gap-6">
            <NavLink to="/" className="flex items-center gap-2.5 group">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/[0.06] border border-white/[0.1] text-zinc-100 group-hover:border-white/[0.2] transition-colors">
                <Sparkles className="h-3.5 w-3.5" />
              </div>
              <span className="text-sm font-semibold tracking-tight text-zinc-50">
                SkillForge OS
              </span>
            </NavLink>

            <nav className="flex items-center gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                        isActive
                          ? 'bg-white/[0.08] text-zinc-50 border border-white/[0.12] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]'
                          : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04] border border-transparent'
                      }`
                    }
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {/* Right: Compact User Avatar Chip + Sign out */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#111113] pl-1.5 pr-3 py-1">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-800 border border-white/[0.12] text-[10px] font-semibold text-zinc-100">
                {getInitials(user?.full_name)}
              </div>
              <span className="hidden sm:inline text-xs font-medium text-zinc-200 max-w-[130px] truncate">
                {user?.full_name}
              </span>
              <span className="text-[10px] font-mono uppercase text-zinc-400 border-l border-white/[0.08] pl-2">
                {user?.role}
              </span>
            </div>

            <button
              onClick={handleLogout}
              title="Sign out"
              className="inline-flex items-center justify-center rounded-lg border border-white/[0.08] bg-[#111113] p-2 text-zinc-400 hover:text-rose-300 hover:border-rose-500/30 transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 px-4 py-7 sm:px-8 sm:py-9 max-w-7xl w-full mx-auto">
        {children}
      </main>
    </div>
  );
}
