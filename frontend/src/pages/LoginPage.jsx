import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Eye, EyeOff, Loader2, Lock, Mail, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function LoginPage() {
  const { login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activeRoleTint, setActiveRoleTint] = useState(null); // 'EMPLOYEE' | 'TRAINER' | null

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const data = await login(email, password);
      addToast(`Welcome back, ${data.user.full_name}`, 'success');
      navigate(data.role === 'TRAINER' ? '/trainer' : '/');
    } catch (err) {
      addToast(err.response?.data?.message || 'Login failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail, role) => {
    setEmail(demoEmail);
    setPassword('Password@123');
    setActiveRoleTint(role);
  };

  const effectiveTint =
    activeRoleTint ||
    (email.includes('trainer') ? 'TRAINER' : email.includes('employee') ? 'EMPLOYEE' : null);

  return (
    <div className="min-h-screen bg-[#09090B] flex items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Subtle radial-masked dot-grid pattern */}
      <div
        className="pointer-events-none fixed inset-0 z-0 opacity-45"
        style={{
          backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.14) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
          maskImage: 'radial-gradient(ellipse 65% 65% at 50% 50%, black 25%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 65% 65% at 50% 50%, black 25%, transparent 100%)',
        }}
      />

      {/* Slow-drifting ambient glow orbs behind the frosted glass card */}
      <motion.div
        animate={{
          x: [0, 28, -12, 0],
          y: [0, -22, 16, 0],
          scale: effectiveTint === 'EMPLOYEE' ? 1.15 : effectiveTint === 'TRAINER' ? 0.9 : 1,
          opacity: effectiveTint === 'EMPLOYEE' ? 0.24 : effectiveTint === 'TRAINER' ? 0.09 : 0.17,
        }}
        transition={{
          x: { duration: 16, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' },
          y: { duration: 13, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' },
          scale: { duration: 0.6, ease: 'easeOut' },
          opacity: { duration: 0.6, ease: 'easeOut' },
        }}
        className="pointer-events-none absolute -top-20 left-1/4 h-[26rem] w-[26rem] rounded-full bg-indigo-500 blur-[130px] z-0"
      />

      <motion.div
        animate={{
          x: [0, -26, 14, 0],
          y: [0, 20, -18, 0],
          scale: effectiveTint === 'TRAINER' ? 1.15 : effectiveTint === 'EMPLOYEE' ? 0.9 : 1,
          opacity: effectiveTint === 'TRAINER' ? 0.24 : effectiveTint === 'EMPLOYEE' ? 0.09 : 0.16,
        }}
        transition={{
          x: { duration: 18, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' },
          y: { duration: 14, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' },
          scale: { duration: 0.6, ease: 'easeOut' },
          opacity: { duration: 0.6, ease: 'easeOut' },
        }}
        className="pointer-events-none absolute -bottom-24 right-1/4 h-[25rem] w-[25rem] rounded-full bg-emerald-500 blur-[130px] z-0"
      />

      {/* Frosted Glass Login Card */}
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="w-full max-w-md rounded-2xl bg-zinc-900/45 backdrop-blur-2xl border border-white/10 border-t-white/20 p-8 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12),0_24px_64px_-16px_rgba(0,0,0,0.8)] relative z-10"
      >
        <div className="flex items-center gap-3 mb-7">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.06] border border-white/15 text-zinc-100 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.15)]">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-zinc-50">SkillForge OS</h1>
            <p className="text-xs text-zinc-400">Internal Training Enrollment Portal</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Work Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full rounded-xl border border-white/10 bg-white/[0.03] pl-10 pr-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 transition-colors focus:border-white/25 focus:bg-white/[0.06] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-white/10 bg-white/[0.03] pl-10 pr-10 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 transition-colors focus:border-white/25 focus:bg-white/[0.06] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200 transition-colors"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="group flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-50 hover:bg-zinc-200 py-2.5 text-sm font-semibold text-zinc-950 shadow-sm transition-all disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <span>Sign in</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-white/10">
          <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 mb-3">
            Quick Demo Accounts
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onMouseEnter={() => setActiveRoleTint('EMPLOYEE')}
              onMouseLeave={() => setActiveRoleTint(null)}
              onClick={() => fillDemo('aarav.employee@company.com', 'EMPLOYEE')}
              className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all ${
                effectiveTint === 'EMPLOYEE'
                  ? 'border-indigo-400/40 bg-indigo-500/10'
                  : 'border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.06]'
              }`}
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 border border-indigo-400/30 text-[10px] font-semibold text-indigo-200">
                AM
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-zinc-100">Employee</p>
                <p className="text-[11px] font-mono text-zinc-400 truncate">aarav.employee</p>
              </div>
            </button>

            <button
              type="button"
              onMouseEnter={() => setActiveRoleTint('TRAINER')}
              onMouseLeave={() => setActiveRoleTint(null)}
              onClick={() => fillDemo('elena.trainer@company.com', 'TRAINER')}
              className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all ${
                effectiveTint === 'TRAINER'
                  ? 'border-emerald-400/40 bg-emerald-500/10'
                  : 'border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.06]'
              }`}
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 border border-emerald-400/30 text-[10px] font-semibold text-emerald-200">
                ER
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-zinc-100">Trainer</p>
                <p className="text-[11px] font-mono text-zinc-400 truncate">elena.trainer</p>
              </div>
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-zinc-400">
          Need an account?{' '}
          <Link to="/register" className="text-zinc-200 hover:text-white font-medium underline underline-offset-4 decoration-white/20">
            Create one
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
