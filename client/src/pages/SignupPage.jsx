import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Zap,
  User,
  Store,
  Mail,
  Lock,
  Phone,
  Building2,
  MapPin,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { VENDOR_CATEGORIES } from '../utils/categories';
import { getHomeRouteForRole } from '../components/ProtectedRoute';

const SignupPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState('customer');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    businessName: '',
    category: 'Shopkeeper',
    city: 'Bengaluru',
    area: '',
    address: '',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        name: form.name,
        email: form.email,
        password: form.password,
        phone: form.phone,
        role,
      };
      if (role === 'vendor') {
        payload.businessName = form.businessName;
        payload.category = form.category;
        payload.city = form.city;
        payload.area = form.area;
        payload.address = form.address;
      }

      const data = await register(payload);
      toast.success('Account created successfully!');
      navigate(getHomeRouteForRole(data.user.role), { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen cyber-bg flex">
      {/* Left futuristic intro */}
      <div className="hidden lg:flex lg:w-5/12 relative overflow-hidden p-12 flex-col justify-between border-r border-slate-200/80 bg-white/40">
        <div className="absolute top-12 -left-16 w-80 h-80 rounded-full bg-violet-400/15 blur-3xl pointer-events-none" />
        <div className="absolute bottom-12 right-0 w-80 h-80 rounded-full bg-cyan-400/15 blur-3xl pointer-events-none" />

        <Link to="/" className="relative z-10 flex items-center gap-3 w-fit">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-500 to-violet-600 flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.35)]">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <span className="font-display font-bold text-2xl text-slate-900">
            Quick<span className="text-cyan-600">Connect</span>
          </span>
        </Link>

        <div className="relative z-10 space-y-6">
          <h1 className="text-4xl font-display font-bold text-slate-900 leading-tight">
            One platform for{' '}
            <span className="bg-gradient-to-r from-cyan-600 to-violet-600 bg-clip-text text-transparent">
              every city essential.
            </span>
          </h1>
          <div className="space-y-4">
            {[
              'Order groceries & daily needs with Home Delivery or Shop Pickup',
              'Book cabs, autos, personal drivers, salons, banks & hotels in seconds',
              'Vendors get a live order console & instant inventory controls',
            ].map((point) => (
              <div key={point} className="flex items-start gap-3 text-sm text-slate-600">
                <CheckCircle2 className="w-5 h-5 text-cyan-600 shrink-0 mt-0.5" />
                <span>{point}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-500">
          Instant onboarding for Customers & Local Vendors
        </p>
      </div>

      {/* Right signup card */}
      <div className="flex-1 flex items-center justify-center p-5 sm:p-10 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel w-full max-w-xl rounded-3xl p-7 sm:p-9 shadow-xl my-4"
        >
          <h2 className="text-2xl font-display font-bold text-slate-900">Create Your Account</h2>
          <p className="text-sm text-slate-500 mt-1">Choose how you want to use Quick Connect.</p>

          {/* Role selector */}
          <div className="grid grid-cols-2 gap-3 mt-5">
            <button
              type="button"
              onClick={() => setRole('customer')}
              className={`p-3.5 rounded-2xl border text-left transition-all flex items-center gap-3 ${
                role === 'customer'
                  ? 'bg-cyan-50 border-cyan-300 text-slate-900 shadow-xs'
                  : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-cyan-100 flex items-center justify-center shrink-0">
                <User className="w-5 h-5 text-cyan-700" />
              </div>
              <div>
                <p className="text-sm font-semibold">Customer</p>
                <p className="text-[11px] text-slate-500">Discover, order & book</p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setRole('vendor')}
              className={`p-3.5 rounded-2xl border text-left transition-all flex items-center gap-3 ${
                role === 'vendor'
                  ? 'bg-violet-50 border-violet-300 text-slate-900 shadow-xs'
                  : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center shrink-0">
                <Store className="w-5 h-5 text-violet-700" />
              </div>
              <div>
                <p className="text-sm font-semibold">Vendor Partner</p>
                <p className="text-[11px] text-slate-500">List shop, fleet or service</p>
              </div>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Alex Rivera"
                    className="input-cyber w-full rounded-xl pl-10 pr-4 py-2.5 text-sm"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Phone Number</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+91 98765 43210"
                    className="input-cyber w-full rounded-xl pl-10 pr-4 py-2.5 text-sm"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="alex@example.com"
                    className="input-cyber w-full rounded-xl pl-10 pr-4 py-2.5 text-sm"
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
                    name="password"
                    minLength={6}
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Min 6 characters"
                    className="input-cyber w-full rounded-xl pl-10 pr-4 py-2.5 text-sm"
                    required
                  />
                </div>
              </div>
            </div>

            {role === 'vendor' && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="pt-3 border-t border-slate-200 space-y-4"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-violet-700">
                  Business Details
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Business Name
                    </label>
                    <div className="relative">
                      <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                      <input
                        name="businessName"
                        value={form.businessName}
                        onChange={handleChange}
                        placeholder="Urban Essentials Mart"
                        className="input-cyber w-full rounded-xl pl-10 pr-4 py-2.5 text-sm"
                        required={role === 'vendor'}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">Category</label>
                    <select
                      name="category"
                      value={form.category}
                      onChange={handleChange}
                      className="input-cyber w-full rounded-xl px-3.5 py-2.5 text-sm"
                    >
                      {VENDOR_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat} className="bg-white">
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">City</label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                      <input
                        name="city"
                        value={form.city}
                        onChange={handleChange}
                        placeholder="Bengaluru"
                        className="input-cyber w-full rounded-xl pl-10 pr-4 py-2.5 text-sm"
                        required={role === 'vendor'}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Area / Locality
                    </label>
                    <input
                      name="area"
                      value={form.area}
                      onChange={handleChange}
                      placeholder="Indiranagar"
                      className="input-cyber w-full rounded-xl px-4 py-2.5 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Street Address
                  </label>
                  <input
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="100ft Road, Near Metro Station"
                    className="input-cyber w-full rounded-xl px-4 py-2.5 text-sm"
                  />
                </div>
              </motion.div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-cyber w-full py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 mt-2"
            >
              <span>{loading ? 'Creating Account...' : 'Launch Quick Connect'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Already registered?{' '}
            <Link to="/login" className="text-cyan-700 hover:text-cyan-600 font-semibold">
              Sign in
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default SignupPage;
