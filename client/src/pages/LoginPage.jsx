import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, Mail, Lock, ArrowRight, Sparkles, ShieldCheck, Store, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getHomeRouteForRole } from '../components/ProtectedRoute';

const DEMO_ACCOUNTS = [
  { label: 'Customer', email: 'aarav@quickconnect.io', password: 'Password123!', icon: User },
  { label: 'Vendor', email: 'neomart@quickconnect.io', password: 'Password123!', icon: Store },
  { label: 'Admin', email: 'admin@quickconnect.io', password: 'Password123!', icon: ShieldCheck },
];

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login({ email, password });
      toast.success(`Welcome back, ${data.user.name}!`);
      navigate(getHomeRouteForRole(data.user.role), { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen cyber-bg flex">
      {/* Left futuristic showcase panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden p-12 flex-col justify-between border-r border-slate-200/80 bg-white/40">
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-cyan-400/15 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-violet-400/15 blur-3xl pointer-events-none" />

        <Link to="/" className="relative z-10 flex items-center gap-3 w-fit">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-500 to-violet-600 flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.35)]">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <span className="font-display font-bold text-2xl text-slate-900">
            Quick<span className="text-cyan-600">Connect</span>
          </span>
        </Link>

        <div className="relative z-10 space-y-6 max-w-lg">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-800 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            Hyperlocal City Onboarding OS
          </span>
          <h1 className="text-4xl xl:text-5xl font-display font-bold text-slate-900 leading-tight">
            New to the city?{' '}
            <span className="bg-gradient-to-r from-cyan-600 to-violet-600 bg-clip-text text-transparent">
              Connect instantly.
            </span>
          </h1>
          <p className="text-slate-600 text-base leading-relaxed">
            Discover verified neighborhood shopkeepers, daily essentials, salons, banks, cabs, autos,
            personal drivers, and boutique stays — order for doorstep delivery, shop pickup, or instant booking.
          </p>

          <div className="grid grid-cols-3 gap-3 pt-4">
            {[
              { value: '8+', label: 'Essential Categories' },
              { value: '15m', label: 'Express Dispatch' },
              { value: '100%', label: 'Verified Network' },
            ].map((stat) => (
              <div key={stat.label} className="glass-card rounded-2xl p-4">
                <p className="text-2xl font-display font-bold text-cyan-700">{stat.value}</p>
                <p className="text-xs text-slate-600 mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-500">
          Quick Connect Platform • Secure JWT & Role-Based Access
        </p>
      </div>

      {/* Right login glass form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel w-full max-w-md rounded-3xl p-7 sm:p-9 shadow-xl"
        >
          <div className="lg:hidden flex items-center gap-2.5 mb-6">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-violet-600 flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-xl text-slate-900">
              Quick<span className="text-cyan-600">Connect</span>
            </span>
          </div>

          <h2 className="text-2xl font-display font-bold text-slate-900">Sign in to Quick Connect</h2>
          <p className="text-sm text-slate-500 mt-1">
            Access your personalized Customer, Vendor, or Admin dashboard.
          </p>

          {/* Quick Demo Fillers */}
          <div className="mt-5">
            <p className="text-[11px] uppercase tracking-wider text-slate-500 mb-2">
              Quick Demo Credentials
            </p>
            <div className="grid grid-cols-3 gap-2">
              {DEMO_ACCOUNTS.map((acc) => {
                const Icon = acc.icon;
                return (
                  <button
                    key={acc.label}
                    type="button"
                    onClick={() => {
                      setEmail(acc.email);
                      setPassword(acc.password);
                    }}
                    className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-white hover:bg-cyan-50 border border-slate-200 hover:border-cyan-300 text-xs font-medium text-slate-700 hover:text-cyan-800 transition-colors shadow-2xs"
                  >
                    <Icon className="w-3.5 h-3.5 text-cyan-600" />
                    {acc.label}
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@quickconnect.io"
                  className="input-cyber w-full rounded-xl pl-10 pr-4 py-3 text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input-cyber w-full rounded-xl pl-10 pr-4 py-3 text-sm"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-cyber w-full py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 mt-2"
            >
              <span>{loading ? 'Authenticating...' : 'Enter Platform'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            New to Quick Connect?{' '}
            <Link to="/signup" className="text-cyan-700 hover:text-cyan-600 font-semibold">
              Create an account
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default LoginPage;
