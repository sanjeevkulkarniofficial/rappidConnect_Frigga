import { Link, useNavigate } from 'react-router-dom';
import {
  Zap,
  Search,
  MapPin,
  ShoppingCart,
  User,
  LogOut,
  LayoutDashboard,
  Package,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useSocket } from '../context/SocketContext';
import { getHomeRouteForRole } from './ProtectedRoute';

const Navbar = ({
  searchQuery = '',
  onSearchChange,
  selectedCity = 'All',
  onCityChange,
  selectedArea = 'All',
  onAreaChange,
  cities = [],
  areas = [],
  showFilters = false,
}) => {
  const { user, logout } = useAuth();
  const { totalCount, setIsCartOpen } = useCart();
  const { isConnected } = useSocket();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 glass-panel border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-violet-600 flex items-center justify-center shadow-[0_0_16px_rgba(6,182,212,0.3)]">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div className="hidden sm:block">
            <span className="font-display font-bold text-lg tracking-tight text-slate-900">
              Quick<span className="text-cyan-600">Connect</span>
            </span>
            <span className="block text-[10px] uppercase tracking-[0.2em] text-slate-500 -mt-1">
              City OS
            </span>
          </div>
        </Link>

        {showFilters && (
          <div className="hidden md:flex items-center gap-2 flex-1 max-w-2xl mx-4">
            <div className="flex items-center gap-1.5 input-cyber rounded-xl px-3 py-2 text-xs shrink-0">
              <MapPin className="w-3.5 h-3.5 text-cyan-600" />
              <select
                value={selectedCity}
                onChange={(e) => onCityChange?.(e.target.value)}
                className="bg-transparent text-slate-800 focus:outline-none cursor-pointer"
                aria-label="City"
              >
                <option value="All" className="bg-white">All Cities</option>
                {cities.map((c) => (
                  <option key={c} value={c} className="bg-white">
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {selectedCity !== 'All' && areas.length > 0 && (
              <div className="flex items-center input-cyber rounded-xl px-3 py-2 text-xs shrink-0">
                <select
                  value={selectedArea}
                  onChange={(e) => onAreaChange?.(e.target.value)}
                  className="bg-transparent text-slate-800 focus:outline-none cursor-pointer"
                  aria-label="Area"
                >
                  <option value="All" className="bg-white">All Areas</option>
                  {areas.map((a) => (
                    <option key={a} value={a} className="bg-white">
                      {a}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange?.(e.target.value)}
                placeholder="Search shops, salons, cabs, daily essentials..."
                className="input-cyber w-full rounded-xl pl-10 pr-4 py-2 text-sm"
              />
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 sm:gap-3">
          <span
            title={isConnected ? 'Real-time updates active' : 'Reconnecting...'}
            className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
              isConnected
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-slate-100 border-slate-200 text-slate-500'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
              }`}
            />
            {isConnected ? 'Live' : 'Offline'}
          </span>

          {(!user || user.role === 'customer') && (
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2.5 rounded-xl bg-white border border-slate-200 hover:border-cyan-400 text-slate-700 hover:text-cyan-700 transition-colors shadow-xs"
              aria-label="Open Cart"
            >
              <ShoppingCart className="w-5 h-5" />
              {totalCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-gradient-to-r from-cyan-500 to-violet-600 text-[11px] font-bold text-white flex items-center justify-center shadow-md">
                  {totalCount}
                </span>
              )}
            </button>
          )}

          {user ? (
            <div className="flex items-center gap-2">
              {user.role !== 'customer' ? (
                <Link
                  to={getHomeRouteForRole(user.role)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-cyan-50 border border-cyan-200 text-cyan-800 text-xs font-semibold hover:bg-cyan-100"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span className="hidden sm:inline">
                    {user.role === 'admin' ? 'Admin Console' : 'Vendor Hub'}
                  </span>
                </Link>
              ) : (
                <Link
                  to="/account"
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-cyan-400 text-xs font-medium text-slate-800 shadow-xs"
                >
                  <Package className="w-4 h-4 text-cyan-600" />
                  <span className="hidden sm:inline">Orders & Hub</span>
                </Link>
              )}

              <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200">
                <User className="w-3.5 h-3.5 text-violet-600" />
                <span className="text-xs font-medium text-slate-800 max-w-[110px] truncate">
                  {user.name}
                </span>
              </div>

              <button
                onClick={handleLogout}
                title="Logout"
                className="p-2.5 rounded-xl bg-white border border-slate-200 hover:border-rose-300 text-slate-500 hover:text-rose-600 transition-colors shadow-xs"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 bg-white"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="btn-cyber px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
