import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  MapPin,
  User,
  Trash2,
  Plus,
  Star,
  Truck,
  Store,
  Car,
  XCircle,
  CalendarClock,
} from 'lucide-react';
import toast from 'react-hot-toast';
import CustomerLayout from '../layouts/CustomerLayout';
import OrderStatusTracker from '../components/OrderStatusTracker';
import ReviewModal from '../components/ReviewModal';
import CancelReasonModal from '../components/CancelReasonModal';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { orderAPI, userAPI } from '../services/api';
import {
  formatPrice,
  STATUS_COLORS,
  PAYMENT_STATUS_COLORS,
  CUSTOMER_CANCEL_REASONS,
} from '../utils/categories';

const AccountHubPage = () => {
  const { user, setUser } = useAuth();
  const { socket } = useSocket();
  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewVendor, setReviewVendor] = useState(null);
  const [cancelOrderTarget, setCancelOrderTarget] = useState(null);
  const [cancellingOrder, setCancellingOrder] = useState(false);

  const [newAddress, setNewAddress] = useState({
    label: '',
    street: '',
    city: 'Bengaluru',
    pincode: '',
  });
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
  });

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        phone: user.phone || '',
      });
    }
  }, [user]);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const { data } = await orderAPI.getMyOrders();
      setOrders(data.orders || []);
    } catch {
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  useEffect(() => {
    if (!socket) return;

    const handleOrderCreated = ({ order }) => {
      if (!order) return;
      setOrders((prev) => (prev.some((o) => o._id === order._id) ? prev : [order, ...prev]));
    };

    const handleOrderUpdated = ({ order }) => {
      if (!order) return;
      setOrders((prev) => prev.map((o) => (o._id === order._id ? order : o)));
      toast.success(`Order status updated to "${order.status}"`);
    };

    socket.on('order:created', handleOrderCreated);
    socket.on('order:updated', handleOrderUpdated);

    return () => {
      socket.off('order:created', handleOrderCreated);
      socket.off('order:updated', handleOrderUpdated);
    };
  }, [socket]);

  const handleCancelOrder = async (reason) => {
    if (!cancelOrderTarget) return;
    setCancellingOrder(true);
    try {
      const { data } = await orderAPI.cancelMyOrder(cancelOrderTarget._id, {
        cancellationReason: reason,
      });
      setOrders((prev) => prev.map((o) => (o._id === cancelOrderTarget._id ? data.order : o)));
      toast.success('Order cancelled');
      setCancelOrderTarget(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to cancel order');
    } finally {
      setCancellingOrder(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const { data } = await userAPI.addAddress(newAddress);
      setUser(data.user);
      setNewAddress({ label: '', street: '', city: 'Bengaluru', pincode: '' });
      toast.success('Address saved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add address');
    }
  };

  const handleDeleteAddress = async (addressId) => {
    try {
      const { data } = await userAPI.removeAddress(addressId);
      setUser(data.user);
      toast.success('Address removed');
    } catch {
      toast.error('Failed to remove address');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      const { data } = await userAPI.updateProfile(profileForm);
      setUser(data.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    }
  };

  return (
    <CustomerLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900">
              Account Hub
            </h1>
            <p className="text-sm text-slate-500">
              Track live deliveries & bookings, manage saved addresses, and review vendors.
            </p>
          </div>
          <Link to="/" className="btn-cyber px-4 py-2.5 rounded-xl text-xs font-semibold w-fit">
            Explore More Services
          </Link>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {[
            { id: 'orders', label: 'Orders & Bookings', icon: Package },
            { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
            { id: 'profile', label: 'Profile Settings', icon: User },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                  active
                    ? 'bg-gradient-to-r from-cyan-50 to-violet-50 text-slate-900 border border-cyan-300'
                    : 'text-slate-600 hover:text-slate-900 bg-white border border-slate-200'
                }`}
              >
                <Icon className="w-4 h-4 text-cyan-600" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Orders & Bookings */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            {loading ? (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <div key={idx} className="glass-card rounded-2xl h-44 animate-pulse" />
                ))}
              </div>
            ) : orders.length === 0 ? (
              <div className="glass-panel rounded-2xl p-10 text-center space-y-3">
                <p className="text-lg font-display font-semibold text-slate-900">
                  No orders or bookings yet
                </p>
                <p className="text-sm text-slate-500">
                  Discover neighborhood stores, cabs, or salons to place your first request.
                </p>
              </div>
            ) : (
              orders.map((order) => (
                <div key={order._id} className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/vendors/${order.vendorId?._id}`}
                          className="text-lg font-display font-bold text-slate-900 hover:text-cyan-700"
                        >
                          {order.vendorId?.businessName || 'Vendor'}
                        </Link>
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] bg-slate-100 border border-slate-200 text-slate-700">
                          {order.vendorId?.category}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                            order.fulfillmentMethod === 'Home Delivery'
                              ? 'bg-cyan-50 border-cyan-200 text-cyan-800'
                              : order.fulfillmentMethod === 'Pick up from Shop'
                              ? 'bg-violet-50 border-violet-200 text-violet-800'
                              : 'bg-amber-50 border-amber-200 text-amber-800'
                          }`}
                        >
                          {order.fulfillmentMethod === 'Home Delivery' ? (
                            <Truck className="w-3 h-3" />
                          ) : order.fulfillmentMethod === 'Pick up from Shop' ? (
                            <Store className="w-3 h-3" />
                          ) : (
                            <Car className="w-3 h-3" />
                          )}
                          {order.fulfillmentMethod}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Placed {new Date(order.createdAt).toLocaleString()} • Payment:{' '}
                        <span
                          className={`font-medium ${
                            PAYMENT_STATUS_COLORS[order.paymentStatus] || 'text-amber-700'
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

                  {/* Items & Logistics Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                    <div className="space-y-1.5">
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
                        <p>
                          <span className="text-slate-900 font-medium">Delivery Address:</span>{' '}
                          {order.deliveryAddress}
                        </p>
                      )}
                      {order.pickupLocation && (
                        <p>
                          <span className="text-slate-900 font-medium">Pickup:</span>{' '}
                          {order.pickupLocation}
                        </p>
                      )}
                      {order.dropLocation && (
                        <p>
                          <span className="text-slate-900 font-medium">Drop:</span>{' '}
                          {order.dropLocation}
                        </p>
                      )}
                      {order.scheduledTime && (
                        <p className="inline-flex items-center gap-1 text-cyan-700 font-medium">
                          <CalendarClock className="w-3.5 h-3.5" />
                          Slot: {order.scheduledTime}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Visual Progress Tracker */}
                  <OrderStatusTracker
                    status={order.status}
                    fulfillmentMethod={order.fulfillmentMethod}
                    cancelledBy={order.cancelledBy}
                    cancellationReason={order.cancellationReason}
                    paymentStatus={order.paymentStatus}
                  />

                  <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                    {order.status === 'Pending' && (
                      <button
                        onClick={() => setCancelOrderTarget(order)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-semibold"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Cancel Order
                      </button>
                    )}
                    {order.vendorId && (
                      <button
                        onClick={() => setReviewVendor(order.vendorId)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-cyan-50 border border-slate-200 hover:border-cyan-300 text-slate-700 text-xs font-semibold"
                      >
                        <Star className="w-3.5 h-3.5 text-amber-500" />
                        Review Vendor
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 2: Saved Addresses */}
        {activeTab === 'addresses' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h2 className="text-lg font-display font-bold text-slate-900">Your Addresses</h2>
              {user?.addresses?.length ? (
                user.addresses.map((addr) => (
                  <div
                    key={addr._id}
                    className="glass-card rounded-2xl p-4 flex items-start justify-between gap-3"
                  >
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-cyan-700">
                        {addr.label}
                      </span>
                      <p className="text-sm text-slate-700 mt-1">
                        {addr.street}, {addr.city} - {addr.pincode}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteAddress(addr._id)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              ) : (
                <div className="glass-panel rounded-2xl p-6 text-sm text-slate-500">
                  No saved addresses yet.
                </div>
              )}
            </div>

            <form onSubmit={handleAddAddress} className="glass-panel rounded-2xl p-6 space-y-4 h-fit">
              <h3 className="text-lg font-display font-bold text-slate-900 flex items-center gap-2">
                <Plus className="w-5 h-5 text-cyan-600" />
                Add New Address
              </h3>
              <input
                placeholder="Label (e.g., Home, Office, Hostel)"
                value={newAddress.label}
                onChange={(e) => setNewAddress((p) => ({ ...p, label: e.target.value }))}
                className="input-cyber w-full rounded-xl px-4 py-2.5 text-sm"
                required
              />
              <input
                placeholder="Street, Apartment, Area"
                value={newAddress.street}
                onChange={(e) => setNewAddress((p) => ({ ...p, street: e.target.value }))}
                className="input-cyber w-full rounded-xl px-4 py-2.5 text-sm"
                required
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="City"
                  value={newAddress.city}
                  onChange={(e) => setNewAddress((p) => ({ ...p, city: e.target.value }))}
                  className="input-cyber w-full rounded-xl px-4 py-2.5 text-sm"
                  required
                />
                <input
                  placeholder="Pincode"
                  value={newAddress.pincode}
                  onChange={(e) => setNewAddress((p) => ({ ...p, pincode: e.target.value }))}
                  className="input-cyber w-full rounded-xl px-4 py-2.5 text-sm"
                  required
                />
              </div>
              <button type="submit" className="btn-cyber w-full py-3 rounded-xl text-sm font-semibold">
                Save Address
              </button>
            </form>
          </div>
        )}

        {/* Tab 3: Profile Settings */}
        {activeTab === 'profile' && (
          <form onSubmit={handleSaveProfile} className="glass-panel rounded-2xl p-6 max-w-lg space-y-4">
            <h2 className="text-lg font-display font-bold text-slate-900">Profile Settings</h2>
            <div>
              <label className="block text-xs text-slate-600 mb-1.5">Full Name</label>
              <input
                value={profileForm.name}
                onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                className="input-cyber w-full rounded-xl px-4 py-2.5 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs text-slate-600 mb-1.5">Phone Number</label>
              <input
                value={profileForm.phone}
                onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                className="input-cyber w-full rounded-xl px-4 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-600 mb-1.5">Email</label>
              <input
                value={user?.email || ''}
                disabled
                className="input-cyber w-full rounded-xl px-4 py-2.5 text-sm opacity-60 cursor-not-allowed bg-slate-50"
              />
            </div>
            <button type="submit" className="btn-cyber px-6 py-3 rounded-xl text-sm font-semibold">
              Update Profile
            </button>
          </form>
        )}
      </div>

      <ReviewModal
        isOpen={Boolean(reviewVendor)}
        onClose={() => setReviewVendor(null)}
        vendor={reviewVendor}
      />

      <CancelReasonModal
        isOpen={Boolean(cancelOrderTarget)}
        onClose={() => setCancelOrderTarget(null)}
        title="Cancel Pending Order"
        subtitle={
          cancelOrderTarget
            ? `${cancelOrderTarget.vendorId?.businessName || 'Vendor'} • ${formatPrice(
                cancelOrderTarget.totalAmount
              )}`
            : ''
        }
        policyNotice="Orders can only be cancelled while Pending (before vendor confirmation). Any online payment will automatically initiate a full refund."
        presetReasons={CUSTOMER_CANCEL_REASONS}
        onConfirm={handleCancelOrder}
        submitting={cancellingOrder}
      />
    </CustomerLayout>
  );
};

export default AccountHubPage;
