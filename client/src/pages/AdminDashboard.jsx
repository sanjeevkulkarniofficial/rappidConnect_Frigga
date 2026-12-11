import { useEffect, useState, useMemo } from 'react';
import {
  BarChart3,
  Store,
  Users,
  ClipboardList,
  BadgeCheck,
  ShieldAlert,
  Search,
  IndianRupee,
  Star,
} from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../layouts/DashboardLayout';
import { MetricCardSkeleton } from '../components/SkeletonLoader';
import { adminAPI } from '../services/api';
import { useSocket } from '../context/SocketContext';
import { formatPrice, STATUS_COLORS, VENDOR_CATEGORIES } from '../utils/categories';

const AdminDashboard = () => {
  const { socket } = useSocket();
  const [activeTab, setActiveTab] = useState('analytics');
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  const [vendors, setVendors] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);

  const [vendorSearch, setVendorSearch] = useState('');
  const [vendorCategory, setVendorCategory] = useState('All');
  const [vendorCity, setVendorCity] = useState('All');
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [aRes, vRes, cRes, oRes] = await Promise.all([
        adminAPI.getAnalytics(),
        adminAPI.getVendors(),
        adminAPI.getCustomers(),
        adminAPI.getOrders(),
      ]);
      setAnalytics(aRes.data);
      setVendors(vRes.data.vendors || []);
      setCustomers(cRes.data.customers || []);
      setOrders(oRes.data.orders || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load admin console');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  useEffect(() => {
    if (!socket) return;

    const refreshAnalytics = async () => {
      try {
        const aRes = await adminAPI.getAnalytics();
        setAnalytics(aRes.data);
      } catch {
        // ignore
      }
    };

    const handleOrderCreated = ({ order }) => {
      if (!order) return;
      setOrders((prev) => (prev.some((o) => o._id === order._id) ? prev : [order, ...prev]));
      refreshAnalytics();
    };

    const handleOrderUpdated = ({ order }) => {
      if (!order) return;
      setOrders((prev) => prev.map((o) => (o._id === order._id ? order : o)));
      refreshAnalytics();
    };

    const handleVendorUpdated = ({ vendor }) => {
      if (!vendor) return;
      setVendors((prev) => prev.map((v) => (v._id === vendor._id ? { ...v, ...vendor } : v)));
      refreshAnalytics();
    };

    socket.on('order:created', handleOrderCreated);
    socket.on('order:updated', handleOrderUpdated);
    socket.on('vendor:updated', handleVendorUpdated);

    return () => {
      socket.off('order:created', handleOrderCreated);
      socket.off('order:updated', handleOrderUpdated);
      socket.off('vendor:updated', handleVendorUpdated);
    };
  }, [socket]);

  const handleToggleVerify = async (vendorId) => {
    try {
      const { data } = await adminAPI.toggleVendorVerify(vendorId);
      setVendors((prev) =>
        prev.map((v) => (v._id === vendorId ? { ...v, isVerified: data.vendor.isVerified } : v))
      );
      toast.success(
        data.vendor.isVerified ? 'Vendor approved & verified' : 'Vendor verification revoked'
      );
    } catch {
      toast.error('Failed to update verification');
    }
  };

  const handleToggleUserActive = async (userId, type) => {
    try {
      const { data } = await adminAPI.toggleUserActive(userId);
      if (type === 'vendor') {
        setVendors((prev) =>
          prev.map((v) =>
            v.userId?._id === userId
              ? { ...v, userId: { ...v.userId, isActive: data.user.isActive } }
              : v
          )
        );
      } else {
        setCustomers((prev) =>
          prev.map((c) => (c._id === userId ? { ...c, isActive: data.user.isActive } : c))
        );
      }
      toast.success(`Account ${data.user.isActive ? 'activated' : 'suspended'}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update account status');
    }
  };

  const cities = useMemo(() => {
    return Array.from(new Set(vendors.map((v) => v.city).filter(Boolean))).sort();
  }, [vendors]);

  const filteredVendors = useMemo(() => {
    return vendors.filter((v) => {
      if (vendorCategory !== 'All' && v.category !== vendorCategory) return false;
      if (vendorCity !== 'All' && v.city !== vendorCity) return false;
      if (vendorSearch.trim()) {
        const q = vendorSearch.toLowerCase();
        return (
          v.businessName?.toLowerCase().includes(q) ||
          v.area?.toLowerCase().includes(q) ||
          v.userId?.email?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [vendors, vendorCategory, vendorCity, vendorSearch]);

  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === 'All') return orders;
    return orders.filter((o) => o.status === orderStatusFilter);
  }, [orders, orderStatusFilter]);

  const navItems = [
    { id: 'analytics', label: 'Platform Analytics', icon: BarChart3 },
    { id: 'vendors', label: 'Vendor Directory', icon: Store, badge: vendors.length },
    { id: 'customers', label: 'Customer Directory', icon: Users, badge: customers.length },
    { id: 'orders', label: 'Global Order Monitor', icon: ClipboardList, badge: orders.length },
  ];

  const kpis = analytics?.kpis || {};
  const breakdown = analytics?.categoryBreakdown || [];
  const maxCategoryCount = Math.max(1, ...breakdown.map((b) => b.vendors));

  return (
    <DashboardLayout
      title="Admin Control Plane"
      subtitle="Platform telemetry, vendor verification, customer accounts & live order monitoring"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <MetricCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <>
          {/* Analytics Tab */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {[
                  { label: 'Total Customers', value: kpis.totalCustomers || 0, icon: Users, color: 'text-cyan-700' },
                  {
                    label: 'Total Vendors',
                    value: `${kpis.totalVendors || 0} (${kpis.verifiedVendors || 0} verified)`,
                    icon: Store,
                    color: 'text-violet-700',
                  },
                  { label: 'Total Orders & Bookings', value: kpis.totalOrders || 0, icon: ClipboardList, color: 'text-amber-600' },
                  {
                    label: 'Gross Platform Value',
                    value: formatPrice(kpis.grossPlatformValue || 0),
                    icon: IndianRupee,
                    color: 'text-emerald-700',
                  },
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <div key={card.label} className="glass-card rounded-2xl p-5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-500">{card.label}</span>
                        <Icon className={`w-4 h-4 ${card.color}`} />
                      </div>
                      <p className={`text-2xl font-display font-bold ${card.color}`}>{card.value}</p>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Category Breakdown */}
                <div className="glass-panel rounded-2xl p-6 space-y-4">
                  <h2 className="text-lg font-display font-bold text-slate-900">Category Breakdown</h2>
                  <div className="space-y-3">
                    {breakdown.map((cat) => (
                      <div key={cat.category} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-800">{cat.category}</span>
                          <span className="text-slate-500">
                            {cat.vendors} vendor(s) • {cat.orders} order(s) •{' '}
                            <strong className="text-cyan-700">{formatPrice(cat.revenue)}</strong>
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-violet-500"
                            style={{ width: `${Math.max(8, (cat.vendors / maxCategoryCount) * 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Platform Orders */}
                <div className="glass-panel rounded-2xl p-6 space-y-4">
                  <h2 className="text-lg font-display font-bold text-slate-900">Recent Activity</h2>
                  <div className="space-y-3">
                    {(analytics?.recentOrders || []).map((ord) => (
                      <div
                        key={ord._id}
                        className="glass-card rounded-xl p-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            {ord.customerId?.name} → {ord.vendorId?.businessName}
                          </p>
                          <p className="text-xs text-slate-500">
                            {ord.vendorId?.category} • {ord.fulfillmentMethod}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-sm font-bold text-cyan-700">
                            {formatPrice(ord.totalAmount)}
                          </p>
                          <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] border font-medium ${STATUS_COLORS[ord.status]}`}>
                            {ord.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Vendor Management Tab */}
          {activeTab === 'vendors' && (
            <div className="space-y-5">
              <div className="glass-panel rounded-2xl p-4 flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    value={vendorSearch}
                    onChange={(e) => setVendorSearch(e.target.value)}
                    placeholder="Search vendor name, area, or owner email..."
                    className="input-cyber w-full rounded-xl pl-10 pr-4 py-2 text-sm"
                  />
                </div>
                <select
                  value={vendorCategory}
                  onChange={(e) => setVendorCategory(e.target.value)}
                  aria-label="Filter vendors by category"
                  className="input-cyber rounded-xl px-3.5 py-2 text-sm"
                >
                  <option value="All" className="bg-white">All Categories</option>
                  {VENDOR_CATEGORIES.map((c) => (
                    <option key={c} value={c} className="bg-white">{c}</option>
                  ))}
                </select>
                <select
                  value={vendorCity}
                  onChange={(e) => setVendorCity(e.target.value)}
                  aria-label="Filter vendors by city"
                  className="input-cyber rounded-xl px-3.5 py-2 text-sm"
                >
                  <option value="All" className="bg-white">All Cities</option>
                  {cities.map((c) => (
                    <option key={c} value={c} className="bg-white">{c}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {filteredVendors.map((v) => {
                  const isActive = v.userId?.isActive !== false;
                  return (
                    <div key={v._id} className="glass-card rounded-2xl p-5 space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-lg font-display font-bold text-slate-900">
                              {v.businessName}
                            </h3>
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] bg-slate-100 border border-slate-200 text-cyan-700 font-medium">
                              {v.category}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-1">
                            Owner: {v.userId?.name} ({v.userId?.email}) • {v.phone}
                          </p>
                          <p className="text-xs text-slate-500">
                            {v.address}, {v.area ? `${v.area}, ` : ''}{v.city}
                          </p>
                        </div>

                        <div className="flex items-center gap-1 text-xs font-bold text-amber-600">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          {v.rating || 'New'}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
                        <div className="flex items-center gap-4 text-slate-600">
                          <span>Orders: <strong className="text-slate-900">{v.orderCount}</strong></span>
                          <span>Revenue: <strong className="text-emerald-700">{formatPrice(v.totalRevenue)}</strong></span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleToggleVerify(v._id)}
                            disabled={!v.isVerified && !isActive}
                            title={
                              !v.isVerified && !isActive
                                ? 'Reactivate suspended vendor before verifying'
                                : undefined
                            }
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-semibold border transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                              v.isVerified
                                ? 'bg-cyan-50 border-cyan-200 text-cyan-800'
                                : 'bg-white border-slate-200 text-slate-700 hover:border-cyan-300'
                            }`}
                          >
                            <BadgeCheck className="w-3.5 h-3.5" />
                            {v.isVerified ? 'Verified' : 'Approve'}
                          </button>

                          {v.userId?._id && (
                            <button
                              onClick={() => handleToggleUserActive(v.userId._id, 'vendor')}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-semibold border transition-colors ${
                                isActive
                                  ? 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100'
                                  : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                              }`}
                            >
                              <ShieldAlert className="w-3.5 h-3.5" />
                              {isActive ? 'Suspend' : 'Activate'}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Customer Management Tab */}
          {activeTab === 'customers' && (
            <div className="glass-panel rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="px-5 py-3.5">Customer</th>
                      <th className="px-5 py-3.5">Phone</th>
                      <th className="px-5 py-3.5">Saved Addresses</th>
                      <th className="px-5 py-3.5">Orders</th>
                      <th className="px-5 py-3.5">Total Spent</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {customers.map((c) => (
                      <tr key={c._id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-4">
                          <p className="font-semibold text-slate-900">{c.name}</p>
                          <p className="text-xs text-slate-500">{c.email}</p>
                        </td>
                        <td className="px-5 py-4 text-xs text-slate-600">{c.phone || '—'}</td>
                        <td className="px-5 py-4 text-xs text-slate-600">
                          {c.addresses?.length || 0}
                        </td>
                        <td className="px-5 py-4 text-xs font-semibold text-cyan-700">
                          {c.orderCount}
                        </td>
                        <td className="px-5 py-4 text-xs font-semibold text-emerald-700">
                          {formatPrice(c.totalSpent)}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                              c.isActive
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                : 'bg-rose-50 border-rose-200 text-rose-700'
                            }`}
                          >
                            {c.isActive ? 'Active' : 'Suspended'}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <button
                            onClick={() => handleToggleUserActive(c._id, 'customer')}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                              c.isActive
                                ? 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100'
                                : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                            }`}
                          >
                            {c.isActive ? 'Suspend' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Global Order Monitor Tab */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {['All', 'Pending', 'Confirmed', 'Preparing', 'Out for Delivery', 'Ready for Pickup', 'Completed', 'Cancelled'].map(
                  (st) => (
                    <button
                      key={st}
                      onClick={() => setOrderStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium border ${
                        orderStatusFilter === st
                          ? 'bg-cyan-50 border-cyan-300 text-cyan-800'
                          : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {st}
                    </button>
                  )
                )}
              </div>

              <div className="space-y-3">
                {filteredOrders.map((o) => (
                  <div key={o._id} className="glass-card rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-slate-900 text-sm">
                          {o.customerId?.name || 'Customer'}
                        </span>
                        <span className="text-slate-400">→</span>
                        <span className="font-semibold text-cyan-700 text-sm">
                          {o.vendorId?.businessName || 'Vendor'}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[11px] bg-slate-100 border border-slate-200 text-slate-700">
                          {o.fulfillmentMethod}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">
                        {o.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}
                      </p>
                      {o.deliveryAddress && (
                        <p className="text-[11px] text-slate-500">Address: {o.deliveryAddress}</p>
                      )}
                      {o.pickupLocation && (
                        <p className="text-[11px] text-slate-500">
                          Route: {o.pickupLocation} → {o.dropLocation}
                        </p>
                      )}
                      {o.status === 'Cancelled' && o.cancellationReason && (
                        <p className="text-[11px] text-rose-700">
                          Cancelled ({o.cancelledBy || 'system'}): {o.cancellationReason}
                          {o.paymentStatus === 'Refund Initiated' ? ' • Refund Initiated' : ''}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${STATUS_COLORS[o.status]}`}>
                        {o.status}
                      </span>
                      <span className="text-base font-display font-bold text-slate-900">
                        {formatPrice(o.totalAmount)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
};

export default AdminDashboard;
