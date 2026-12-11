import { useEffect, useState, useMemo } from 'react';
import {
  LayoutDashboard,
  ClipboardList,
  Package,
  Store,
  Plus,
  Pencil,
  Trash2,
  Truck,
  Phone,
  MapPin,
  Clock,
  IndianRupee,
  CheckCircle2,
  X,
  BadgeCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../layouts/DashboardLayout';
import CancelReasonModal from '../components/CancelReasonModal';
import { MetricCardSkeleton } from '../components/SkeletonLoader';
import { itemAPI, orderAPI, vendorAPI } from '../services/api';
import { useSocket } from '../context/SocketContext';
import {
  formatPrice,
  STATUS_COLORS,
  PAYMENT_STATUS_COLORS,
  VENDOR_CATEGORIES,
  ALLOWED_ITEM_TYPES_BY_CATEGORY,
  VENDOR_CANCEL_REASONS,
} from '../utils/categories';

const INITIAL_ITEM_FORM = {
  name: '',
  type: 'product',
  description: '',
  price: '',
  quantity: 10,
  unit: 'piece',
  isAvailable: true,
  imageUrl: '',
};

const VendorDashboard = () => {
  const { socket } = useSocket();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [vendorProfile, setVendorProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [items, setItems] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');

  const [itemModalOpen, setItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [itemForm, setItemForm] = useState(INITIAL_ITEM_FORM);
  const [savingItem, setSavingItem] = useState(false);

  const [profileForm, setProfileForm] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [cancelTargetOrder, setCancelTargetOrder] = useState(null);
  const [cancellingOrder, setCancellingOrder] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [vRes, oRes, iRes] = await Promise.all([
        vendorAPI.getMyProfile(),
        orderAPI.getVendorOrders(),
        itemAPI.getMyItems(),
      ]);
      setVendorProfile(vRes.data.vendor);
      setProfileForm(vRes.data.vendor);
      setOrders(oRes.data.orders || []);
      setItems(iRes.data.items || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load vendor dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    if (!socket) return;

    const handleOrderCreated = ({ order }) => {
      if (!order) return;
      setOrders((prev) => (prev.some((o) => o._id === order._id) ? prev : [order, ...prev]));
      toast.success(`New ${order.fulfillmentMethod} request from ${order.customerId?.name || 'Customer'}!`);
    };

    const handleOrderUpdated = ({ order }) => {
      if (!order) return;
      setOrders((prev) => prev.map((o) => (o._id === order._id ? order : o)));
    };

    const handleInventoryUpdated = async ({ action, item, itemId }) => {
      if (action === 'created' && item) {
        setItems((prev) => (prev.some((i) => i._id === item._id) ? prev : [item, ...prev]));
      } else if (action === 'updated' && item) {
        setItems((prev) => prev.map((i) => (i._id === item._id ? item : i)));
      } else if (action === 'deleted' && itemId) {
        setItems((prev) => prev.filter((i) => i._id !== itemId));
      } else {
        try {
          const iRes = await itemAPI.getMyItems();
          setItems(iRes.data.items || []);
        } catch {
          // ignore
        }
      }
    };

    const handleVendorUpdated = ({ vendor }) => {
      if (vendor) {
        setVendorProfile((prev) => ({ ...prev, ...vendor }));
      }
    };

    socket.on('order:created', handleOrderCreated);
    socket.on('order:updated', handleOrderUpdated);
    socket.on('inventory:updated', handleInventoryUpdated);
    socket.on('vendor:updated', handleVendorUpdated);

    return () => {
      socket.off('order:created', handleOrderCreated);
      socket.off('order:updated', handleOrderUpdated);
      socket.off('inventory:updated', handleInventoryUpdated);
      socket.off('vendor:updated', handleVendorUpdated);
    };
  }, [socket]);

  const metrics = useMemo(() => {
    const pendingCount = orders.filter((o) => o.status === 'Pending').length;
    const revenue = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const activeItems = items.filter((i) => i.isAvailable).length;
    return {
      totalOrders: orders.length,
      pendingCount,
      revenue,
      activeItems,
    };
  }, [orders, items]);

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'All') return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const handleOrderStatusChange = async (orderId, nextStatus, cancellationReason) => {
    try {
      const payload = { status: nextStatus };
      if (cancellationReason) payload.cancellationReason = cancellationReason;
      const { data } = await orderAPI.updateStatus(orderId, payload);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data.order : o)));
      toast.success(
        nextStatus === 'Cancelled' ? 'Order declined with reason' : `Order updated to ${nextStatus}`
      );
      if (nextStatus === 'Cancelled') {
        const iRes = await itemAPI.getMyItems();
        setItems(iRes.data.items || []);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Status update failed');
    }
  };

  const handleConfirmVendorDecline = async (reason) => {
    if (!cancelTargetOrder) return;
    setCancellingOrder(true);
    await handleOrderStatusChange(cancelTargetOrder._id, 'Cancelled', reason);
    setCancellingOrder(false);
    setCancelTargetOrder(null);
  };

  const allowedItemTypes =
    ALLOWED_ITEM_TYPES_BY_CATEGORY[vendorProfile?.category] || ['product', 'service', 'ride'];

  const openAddItem = () => {
    setEditingItem(null);
    setItemForm({ ...INITIAL_ITEM_FORM, type: allowedItemTypes[0] || 'product' });
    setItemModalOpen(true);
  };

  const openEditItem = (item) => {
    setEditingItem(item);
    setItemForm({
      name: item.name,
      type: item.type,
      description: item.description || '',
      price: item.price,
      quantity: item.quantity,
      unit: item.unit || 'piece',
      isAvailable: item.isAvailable,
      imageUrl: item.imageUrl || '',
    });
    setItemModalOpen(true);
  };

  const handleSaveItem = async (e) => {
    e.preventDefault();
    setSavingItem(true);
    try {
      const payload = {
        ...itemForm,
        price: Number(itemForm.price),
        quantity: Number(itemForm.quantity),
      };
      if (editingItem) {
        const { data } = await itemAPI.update(editingItem._id, payload);
        setItems((prev) => prev.map((i) => (i._id === editingItem._id ? data.item : i)));
        toast.success('Item updated');
      } else {
        const { data } = await itemAPI.create(payload);
        setItems((prev) => [data.item, ...prev]);
        toast.success('Item added to catalog');
      }
      setItemModalOpen(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save item');
    } finally {
      setSavingItem(false);
    }
  };

  const handleToggleItemAvailable = async (item) => {
    try {
      const { data } = await itemAPI.update(item._id, { isAvailable: !item.isAvailable });
      setItems((prev) => prev.map((i) => (i._id === item._id ? data.item : i)));
      toast.success(`${item.name} marked ${data.item.isAvailable ? 'available' : 'unavailable'}`);
    } catch {
      toast.error('Failed to toggle availability');
    }
  };

  const handleDeleteItem = async (id) => {
    try {
      await itemAPI.remove(id);
      setItems((prev) => prev.filter((i) => i._id !== id));
      toast.success('Item deleted');
    } catch {
      toast.error('Failed to delete item');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const isRetail = ['Shopkeeper', 'Daily Essentials'].includes(profileForm.category);
    if (isRetail && !profileForm.supportsDelivery && !profileForm.supportsPickup) {
      toast.error('Retail stores must support at least Home Delivery or Pick up from Shop.');
      return;
    }
    setSavingProfile(true);
    try {
      const { data } = await vendorAPI.updateMyProfile(profileForm);
      setVendorProfile(data.vendor);
      setProfileForm(data.vendor);
      toast.success('Business profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'orders', label: 'Orders & Bookings', icon: ClipboardList, badge: metrics.pendingCount },
    { id: 'inventory', label: 'Inventory & Services', icon: Package },
    { id: 'profile', label: 'Vendor Profile', icon: Store },
  ];

  // Forward-only state transitions: vendor can only decline while Pending before confirming
  const getQuickActions = (order) => {
    if (['Completed', 'Cancelled'].includes(order.status)) return [];

    if (order.status === 'Pending') {
      return [
        { label: 'Confirm Order', status: 'Confirmed' },
        { label: 'Decline Order', status: 'Cancelled', danger: true },
      ];
    }

    if (order.orderType === 'product_order') {
      if (order.status === 'Confirmed') {
        return [{ label: 'Start Preparing', status: 'Preparing' }];
      }
      if (order.status === 'Preparing') {
        const nextDispatch =
          order.fulfillmentMethod === 'Home Delivery' ? 'Out for Delivery' : 'Ready for Pickup';
        return [{ label: nextDispatch, status: nextDispatch }];
      }
      if (['Out for Delivery', 'Ready for Pickup'].includes(order.status)) {
        return [{ label: 'Mark Completed', status: 'Completed' }];
      }
      return [];
    }

    if (order.status === 'Confirmed') {
      return [{ label: 'Mark Completed', status: 'Completed' }];
    }
    return [];
  };

  return (
    <DashboardLayout
      title={vendorProfile?.businessName || 'Vendor Command Center'}
      subtitle={
        vendorProfile
          ? `${vendorProfile.category} • ${vendorProfile.area ? `${vendorProfile.area}, ` : ''}${vendorProfile.city}`
          : 'Manage incoming orders, stock, and storefront settings'
      }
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
          {/* Overview Tab */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {vendorProfile && (
                <div className="glass-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 border border-cyan-200">
                  <div className="flex items-center gap-3">
                    {vendorProfile.isVerified ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-50 border border-cyan-200 text-xs font-semibold text-cyan-800">
                        <BadgeCheck className="w-4 h-4 text-cyan-600" />
                        Verified Business
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-700">
                        Pending Admin Verification
                      </span>
                    )}
                    <span className="text-xs text-slate-600">
                      Rating: <strong className="text-slate-900">{vendorProfile.rating || 'New'}</strong>
                    </span>
                  </div>
                  <button
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-semibold text-cyan-700 hover:text-cyan-600"
                  >
                    Manage {metrics.pendingCount} pending request(s) →
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {[
                  {
                    label: 'Total Orders & Bookings',
                    value: metrics.totalOrders,
                    icon: ClipboardList,
                    accent: 'text-cyan-700',
                  },
                  {
                    label: 'Pending Requests',
                    value: metrics.pendingCount,
                    icon: Clock,
                    accent: 'text-amber-600',
                  },
                  {
                    label: 'Total Revenue',
                    value: formatPrice(metrics.revenue),
                    icon: IndianRupee,
                    accent: 'text-emerald-700',
                  },
                  {
                    label: 'Active Inventory Items',
                    value: `${metrics.activeItems} / ${items.length}`,
                    icon: Package,
                    accent: 'text-violet-700',
                  },
                ].map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <div key={kpi.label} className="glass-card rounded-2xl p-5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-500">{kpi.label}</span>
                        <Icon className={`w-4 h-4 ${kpi.accent}`} />
                      </div>
                      <p className={`text-2xl sm:text-3xl font-display font-bold ${kpi.accent}`}>
                        {kpi.value}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="glass-panel rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-display font-bold text-slate-900">Recent Incoming Requests</h2>
                  <button
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-semibold text-cyan-700 hover:text-cyan-600"
                  >
                    View all
                  </button>
                </div>
                {orders.length === 0 ? (
                  <p className="text-sm text-slate-500">No incoming orders yet.</p>
                ) : (
                  <div className="space-y-3">
                    {orders.slice(0, 4).map((o) => (
                      <div
                        key={o._id}
                        className="glass-card rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-sm text-slate-900">
                              {o.customerId?.name || 'Customer'}
                            </span>
                            <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-cyan-700 font-medium">
                              {o.fulfillmentMethod}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-1">
                            {o.items.map((it) => `${it.name} ×${it.quantity}`).join(', ')}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`px-2.5 py-1 rounded-full text-xs border font-medium ${STATUS_COLORS[o.status]}`}>
                            {o.status}
                          </span>
                          <span className="font-bold text-sm text-slate-900">
                            {formatPrice(o.totalAmount)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Orders & Bookings Tab */}
          {activeTab === 'orders' && (
            <div className="space-y-5">
              <div className="flex flex-wrap gap-2">
                {[
                  'All',
                  'Pending',
                  'Confirmed',
                  'Preparing',
                  'Ready for Pickup',
                  'Out for Delivery',
                  'Completed',
                  'Cancelled',
                ].map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                      statusFilter === st
                        ? 'bg-cyan-50 border-cyan-300 text-cyan-800'
                        : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              {filteredOrders.length === 0 ? (
                <div className="glass-panel rounded-2xl p-10 text-center text-slate-500 text-sm">
                  No orders in this status.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredOrders.map((order) => (
                    <div key={order._id} className="glass-panel rounded-2xl p-5 space-y-4">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-200">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-base font-display font-bold text-slate-900">
                              {order.customerId?.name || 'Customer'}
                            </span>
                            {order.customerId?.phone && (
                              <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                                <Phone className="w-3 h-3 text-cyan-600" />
                                {order.customerId.phone}
                              </span>
                            )}
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                                order.fulfillmentMethod === 'Home Delivery'
                                  ? 'bg-cyan-50 border-cyan-200 text-cyan-800'
                                  : order.fulfillmentMethod === 'Pick up from Shop'
                                  ? 'bg-violet-50 border-violet-200 text-violet-800'
                                  : 'bg-amber-50 border-amber-200 text-amber-800'
                              }`}
                            >
                              {order.fulfillmentMethod === 'Home Delivery' ? (
                                <Truck className="w-3 h-3" />
                              ) : (
                                <Store className="w-3 h-3" />
                              )}
                              {order.fulfillmentMethod}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500">
                            {new Date(order.createdAt).toLocaleString()} • Payment:{' '}
                            <span
                              className={`font-medium ${
                                PAYMENT_STATUS_COLORS[order.paymentStatus] || 'text-slate-800'
                              }`}
                            >
                              {order.paymentStatus}
                            </span>
                          </p>
                        </div>

                        <div className="flex items-center gap-3">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                              STATUS_COLORS[order.status] || ''
                            }`}
                          >
                            {order.status}
                          </span>
                          <span className="text-lg font-display font-bold text-slate-900">
                            {formatPrice(order.totalAmount)}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                        <div className="space-y-1">
                          {order.items.map((it, idx) => (
                            <div key={idx} className="flex justify-between text-slate-700">
                              <span>
                                {it.name} <span className="text-slate-400">× {it.quantity}</span>
                              </span>
                              <span>{formatPrice(it.price * it.quantity)}</span>
                            </div>
                          ))}
                        </div>

                        <div className="space-y-1 text-xs text-slate-600">
                          {order.deliveryAddress && (
                            <p className="flex items-start gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-cyan-600 shrink-0 mt-0.5" />
                              <span>Delivery: {order.deliveryAddress}</span>
                            </p>
                          )}
                          {order.pickupLocation && (
                            <p>
                              <strong className="text-cyan-700">Pickup:</strong> {order.pickupLocation}
                            </p>
                          )}
                          {order.dropLocation && (
                            <p>
                              <strong className="text-violet-700">Drop:</strong> {order.dropLocation}
                            </p>
                          )}
                          {order.scheduledTime && (
                            <p className="text-amber-700 font-medium">Slot: {order.scheduledTime}</p>
                          )}
                        </div>
                      </div>

                      {order.status === 'Cancelled' && order.cancellationReason && (
                        <div className="px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
                          <strong>
                            {order.cancelledBy === 'vendor' ? 'Declined by Vendor' : 'Cancelled by Customer'}:
                          </strong>{' '}
                          {order.cancellationReason}
                        </div>
                      )}

                      {getQuickActions(order).length > 0 && (
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs text-slate-500 mr-1">Next Stage:</span>
                            {getQuickActions(order).map((act) => (
                              <button
                                key={act.status}
                                onClick={() =>
                                  act.status === 'Cancelled'
                                    ? setCancelTargetOrder(order)
                                    : handleOrderStatusChange(order._id, act.status)
                                }
                                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                                  act.danger
                                    ? 'bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100'
                                    : 'bg-cyan-50 border-cyan-200 text-cyan-800 hover:bg-cyan-100'
                                }`}
                              >
                                {act.label}
                              </button>
                            ))}
                          </div>
                          {order.status !== 'Pending' && (
                            <span className="text-[11px] text-slate-500">
                              Order committed — cancellation locked per customer policy
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Inventory & Services Tab */}
          {activeTab === 'inventory' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-display font-bold text-slate-900">
                    Inventory & Service Catalog
                  </h2>
                  <p className="text-xs text-slate-500">
                    Add items, adjust stock quantities, update prices, or toggle availability.
                  </p>
                </div>
                <button
                  onClick={openAddItem}
                  className="btn-cyber px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-2 w-fit"
                >
                  <Plus className="w-4 h-4" />
                  Add New Item / Service
                </button>
              </div>

              {items.length === 0 ? (
                <div className="glass-panel rounded-2xl p-10 text-center text-slate-500 text-sm">
                  No catalog items yet. Click "Add New Item / Service" to get started.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {items.map((item) => (
                    <div key={item._id} className="glass-card rounded-2xl p-5 flex flex-col justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase bg-slate-100 border border-slate-200 text-cyan-700">
                            {item.type}
                          </span>
                          <button
                            onClick={() => handleToggleItemAvailable(item)}
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                              item.isAvailable
                                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                : 'bg-rose-50 border-rose-200 text-rose-700'
                            }`}
                          >
                            {item.isAvailable ? 'Available' : 'Hidden'}
                          </button>
                        </div>
                        <h3 className="text-base font-display font-bold text-slate-900">{item.name}</h3>
                        <p className="text-xs text-slate-600 line-clamp-2">{item.description}</p>
                      </div>

                      <div className="space-y-3 pt-3 border-t border-slate-100">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-lg font-display font-bold text-slate-900">
                              {formatPrice(item.price)}
                            </p>
                            <p className="text-[11px] text-slate-500">Unit: {item.unit}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-slate-500">Stock / Slots</p>
                            <p className="text-sm font-bold text-cyan-700">{item.quantity}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openEditItem(item)}
                            className="flex-1 py-2 px-3 rounded-xl bg-slate-100 hover:bg-cyan-50 border border-slate-200 text-xs font-medium text-slate-800 inline-flex items-center justify-center gap-1.5"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteItem(item._id)}
                            className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Profile Editor Tab */}
          {activeTab === 'profile' && profileForm && (
            <form onSubmit={handleSaveProfile} className="glass-panel rounded-2xl p-6 max-w-2xl space-y-4">
              <h2 className="text-xl font-display font-bold text-slate-900">Vendor Profile Editor</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Business Name</label>
                  <input
                    value={profileForm.businessName || ''}
                    onChange={(e) => setProfileForm((p) => ({ ...p, businessName: e.target.value }))}
                    className="input-cyber w-full rounded-xl px-4 py-2.5 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Category</label>
                  <select
                    value={profileForm.category || 'Shopkeeper'}
                    onChange={(e) => setProfileForm((p) => ({ ...p, category: e.target.value }))}
                    className="input-cyber w-full rounded-xl px-4 py-2.5 text-sm"
                  >
                    {VENDOR_CATEGORIES.map((c) => (
                      <option key={c} value={c} className="bg-white">
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-600 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={profileForm.description || ''}
                  onChange={(e) => setProfileForm((p) => ({ ...p, description: e.target.value }))}
                  className="input-cyber w-full rounded-xl px-4 py-2.5 text-sm resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-600 mb-1">City</label>
                  <input
                    value={profileForm.city || ''}
                    onChange={(e) => setProfileForm((p) => ({ ...p, city: e.target.value }))}
                    className="input-cyber w-full rounded-xl px-4 py-2.5 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Area / Locality</label>
                  <input
                    value={profileForm.area || ''}
                    onChange={(e) => setProfileForm((p) => ({ ...p, area: e.target.value }))}
                    className="input-cyber w-full rounded-xl px-4 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-600 mb-1">Street Address</label>
                <input
                  value={profileForm.address || ''}
                  onChange={(e) => setProfileForm((p) => ({ ...p, address: e.target.value }))}
                  className="input-cyber w-full rounded-xl px-4 py-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Contact Phone</label>
                  <input
                    value={profileForm.phone || ''}
                    onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                    className="input-cyber w-full rounded-xl px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Operating Hours</label>
                  <input
                    value={profileForm.operatingHours || ''}
                    onChange={(e) => setProfileForm((p) => ({ ...p, operatingHours: e.target.value }))}
                    className="input-cyber w-full rounded-xl px-4 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-600 mb-1">Storefront Image URL</label>
                <input
                  value={profileForm.imageUrl || ''}
                  onChange={(e) => setProfileForm((p) => ({ ...p, imageUrl: e.target.value }))}
                  placeholder="https://..."
                  className="input-cyber w-full rounded-xl px-4 py-2.5 text-sm"
                />
              </div>

              <div className="space-y-2 pt-2">
                {['Shopkeeper', 'Daily Essentials'].includes(profileForm.category) ? (
                  <div className="flex flex-wrap gap-4">
                    <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(profileForm.supportsDelivery)}
                        onChange={(e) =>
                          setProfileForm((p) => ({ ...p, supportsDelivery: e.target.checked }))
                        }
                        className="accent-cyan-600 w-4 h-4"
                      />
                      Supports Home Delivery
                    </label>
                    <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(profileForm.supportsPickup)}
                        onChange={(e) =>
                          setProfileForm((p) => ({ ...p, supportsPickup: e.target.checked }))
                        }
                        className="accent-violet-600 w-4 h-4"
                      />
                      Supports Pick up from Shop
                    </label>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5">
                    Fulfillment for <strong>{profileForm.category}</strong> is automatically set to{' '}
                    {['Cab', 'Auto', 'Driver'].includes(profileForm.category)
                      ? 'Instant Ride Dispatch (On-Site / Ride).'
                      : 'On-Site Appointment / Check-in.'}
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="btn-cyber px-6 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                {savingProfile ? 'Saving...' : 'Save Business Profile'}
              </button>
            </form>
          )}
        </>
      )}

      {/* Add / Edit Item Modal */}
      {itemModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-lg rounded-2xl p-6 relative bg-white">
            <button
              onClick={() => setItemModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-500 hover:text-slate-900"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-display font-bold text-slate-900">
              {editingItem ? 'Edit Item / Service' : 'Add New Item / Service'}
            </h3>

            <form onSubmit={handleSaveItem} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Name</label>
                  <input
                    value={itemForm.name}
                    onChange={(e) => setItemForm((p) => ({ ...p, name: e.target.value }))}
                    className="input-cyber w-full rounded-xl px-3.5 py-2.5 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Type</label>
                  <select
                    value={itemForm.type}
                    onChange={(e) => setItemForm((p) => ({ ...p, type: e.target.value }))}
                    className="input-cyber w-full rounded-xl px-3.5 py-2.5 text-sm capitalize"
                  >
                    {allowedItemTypes.map((t) => (
                      <option key={t} value={t} className="bg-white capitalize">
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-600 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={itemForm.description}
                  onChange={(e) => setItemForm((p) => ({ ...p, description: e.target.value }))}
                  className="input-cyber w-full rounded-xl px-3.5 py-2.5 text-sm resize-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Price (INR)</label>
                  <input
                    type="number"
                    min={0}
                    value={itemForm.price}
                    onChange={(e) => setItemForm((p) => ({ ...p, price: e.target.value }))}
                    className="input-cyber w-full rounded-xl px-3.5 py-2.5 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Stock / Qty</label>
                  <input
                    type="number"
                    min={0}
                    value={itemForm.quantity}
                    onChange={(e) => setItemForm((p) => ({ ...p, quantity: e.target.value }))}
                    className="input-cyber w-full rounded-xl px-3.5 py-2.5 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">Unit</label>
                  <input
                    value={itemForm.unit}
                    onChange={(e) => setItemForm((p) => ({ ...p, unit: e.target.value }))}
                    placeholder="kg / piece / ride"
                    className="input-cyber w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={itemForm.isAvailable}
                  onChange={(e) => setItemForm((p) => ({ ...p, isAvailable: e.target.checked }))}
                  className="accent-cyan-600 w-4 h-4"
                />
                Available for customers
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setItemModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-sm text-slate-600 border border-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingItem}
                  className="btn-cyber px-5 py-2.5 rounded-xl text-sm font-semibold"
                >
                  {savingItem ? 'Saving...' : editingItem ? 'Update Item' : 'Create Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <CancelReasonModal
        isOpen={Boolean(cancelTargetOrder)}
        onClose={() => setCancelTargetOrder(null)}
        title="Decline Pending Order"
        subtitle={
          cancelTargetOrder
            ? `Order from ${cancelTargetOrder.customerId?.name || 'Customer'} • ${formatPrice(
                cancelTargetOrder.totalAmount
              )}`
            : ''
        }
        policyNotice="To protect customer trust, orders can only be declined while Pending (before confirmation). Stock is automatically restored and any pre-paid amount is marked for refund."
        presetReasons={VENDOR_CANCEL_REASONS}
        onConfirm={handleConfirmVendorDecline}
        submitting={cancellingOrder}
      />
    </DashboardLayout>
  );
};

export default VendorDashboard;
