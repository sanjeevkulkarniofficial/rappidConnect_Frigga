import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Truck,
  Store,
  MapPin,
  Plus,
  CreditCard,
  CheckCircle2,
  ArrowLeft,
  ShoppingBag,
} from 'lucide-react';
import toast from 'react-hot-toast';
import CustomerLayout from '../layouts/CustomerLayout';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderAPI, userAPI } from '../services/api';
import { formatPrice } from '../utils/categories';

const CheckoutPage = () => {
  const { groupedByVendor, subtotal, clearCart } = useCart();
  const { user, setUser } = useAuth();
  const navigate = useNavigate();

  const [fulfillmentByVendor, setFulfillmentByVendor] = useState({});
  const [selectedAddressId, setSelectedAddressId] = useState(
    user?.addresses?.[0]?._id || ''
  );
  const [showNewAddress, setShowNewAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    label: 'New Place',
    street: '',
    city: 'Bengaluru',
    pincode: '',
  });
  const [payNow, setPayNow] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const defaults = {};
    groupedByVendor.forEach((group) => {
      if (group.supportsDelivery) defaults[group.vendorId] = 'Home Delivery';
      else if (group.supportsPickup) defaults[group.vendorId] = 'Pick up from Shop';
      else defaults[group.vendorId] = '';
    });
    setFulfillmentByVendor((prev) => {
      const next = { ...defaults };
      groupedByVendor.forEach((g) => {
        const chosen = prev[g.vendorId];
        if (chosen === 'Home Delivery' && g.supportsDelivery) next[g.vendorId] = chosen;
        if (chosen === 'Pick up from Shop' && g.supportsPickup) next[g.vendorId] = chosen;
      });
      return next;
    });
  }, [groupedByVendor]);

  useEffect(() => {
    if (!selectedAddressId && user?.addresses?.length > 0) {
      setSelectedAddressId(user.addresses[0]._id);
    }
  }, [user, selectedAddressId]);

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    try {
      const { data } = await userAPI.addAddress(newAddress);
      setUser(data.user);
      const added = data.user.addresses[data.user.addresses.length - 1];
      setSelectedAddressId(added._id);
      setShowNewAddress(false);
      setNewAddress({ label: 'New Place', street: '', city: 'Bengaluru', pincode: '' });
      toast.success('Delivery address saved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save address');
    }
  };

  const handlePlaceOrders = async () => {
    if (groupedByVendor.length === 0) return;

    const unsupportedGroup = groupedByVendor.find((g) => !fulfillmentByVendor[g.vendorId]);
    if (unsupportedGroup) {
      toast.error(
        `${unsupportedGroup.vendorName} currently supports neither Home Delivery nor Shop Pickup. Please remove its items from your cart.`
      );
      return;
    }

    const needsAddress = groupedByVendor.some(
      (g) => fulfillmentByVendor[g.vendorId] === 'Home Delivery'
    );
    const chosenAddrObj = user?.addresses?.find((a) => a._id === selectedAddressId);
    const formattedAddress = chosenAddrObj
      ? `${chosenAddrObj.label}: ${chosenAddrObj.street}, ${chosenAddrObj.city} - ${chosenAddrObj.pincode}`
      : '';

    if (needsAddress && !formattedAddress) {
      toast.error('Please add or select a delivery address for Home Delivery');
      setShowNewAddress(true);
      return;
    }

    setSubmitting(true);
    try {
      for (const group of groupedByVendor) {
        const method = fulfillmentByVendor[group.vendorId] || 'Home Delivery';
        await orderAPI.create({
          vendorId: group.vendorId,
          items: group.items.map((i) => ({ itemId: i.itemId, quantity: i.quantity })),
          orderType: 'product_order',
          fulfillmentMethod: method,
          deliveryAddress: method === 'Home Delivery' ? formattedAddress : '',
          paymentStatus: payNow ? 'Paid' : 'Pending',
        });
      }
      clearCart();
      toast.success('Order placed successfully!');
      navigate('/account');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Checkout failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (groupedByVendor.length === 0) {
    return (
      <CustomerLayout>
        <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-white border border-slate-200 flex items-center justify-center mx-auto shadow-sm">
            <ShoppingBag className="w-8 h-8 text-slate-400" />
          </div>
          <h2 className="text-2xl font-display font-bold text-slate-900">Your Cart is Empty</h2>
          <p className="text-sm text-slate-500">
            Add groceries or daily essentials before proceeding to checkout.
          </p>
          <Link to="/" className="btn-cyber inline-flex px-5 py-2.5 rounded-xl text-sm font-semibold">
            Explore Nearby Vendors
          </Link>
        </div>
      </CustomerLayout>
    );
  }

  const anyDelivery = groupedByVendor.some(
    (g) => fulfillmentByVendor[g.vendorId] === 'Home Delivery'
  );

  return (
    <CustomerLayout>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-600 hover:text-cyan-700"
        >
          <ArrowLeft className="w-4 h-4" />
          Continue shopping
        </Link>

        <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900">
          Checkout & Fulfillment
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Vendor Fulfillment & Address */}
          <div className="lg:col-span-2 space-y-5">
            {groupedByVendor.map((group) => {
              const method = fulfillmentByVendor[group.vendorId] || 'Home Delivery';
              return (
                <div key={group.vendorId} className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
                    <div>
                      <h2 className="text-lg font-display font-bold text-slate-900">
                        {group.vendorName}
                      </h2>
                      <p className="text-xs text-slate-500">{group.vendorAddress}</p>
                    </div>
                    <span className="text-base font-bold text-cyan-700">
                      {formatPrice(group.subtotal)}
                    </span>
                  </div>

                  {/* Explicit Home Delivery vs Pick up from Shop Toggle */}
                  <div>
                    <p className="text-xs uppercase tracking-wider text-slate-500 mb-2">
                      Choose Fulfillment Method
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        disabled={!group.supportsDelivery}
                        onClick={() =>
                          setFulfillmentByVendor((prev) => ({
                            ...prev,
                            [group.vendorId]: 'Home Delivery',
                          }))
                        }
                        className={`p-3.5 rounded-xl border text-left flex items-center gap-3 transition-all ${
                          method === 'Home Delivery'
                            ? 'bg-cyan-50 border-cyan-300 text-slate-900'
                            : 'bg-white border-slate-200 text-slate-600'
                        } ${!group.supportsDelivery ? 'opacity-40 cursor-not-allowed' : ''}`}
                      >
                        <Truck className="w-5 h-5 text-cyan-600 shrink-0" />
                        <div>
                          <p className="text-sm font-semibold">Home Delivery</p>
                          <p className="text-[11px] text-slate-500">
                            {group.supportsDelivery ? 'Delivered to your door' : 'Not supported'}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        disabled={!group.supportsPickup}
                        onClick={() =>
                          setFulfillmentByVendor((prev) => ({
                            ...prev,
                            [group.vendorId]: 'Pick up from Shop',
                          }))
                        }
                        className={`p-3.5 rounded-xl border text-left flex items-center gap-3 transition-all ${
                          method === 'Pick up from Shop'
                            ? 'bg-violet-50 border-violet-300 text-slate-900'
                            : 'bg-white border-slate-200 text-slate-600'
                        } ${!group.supportsPickup ? 'opacity-40 cursor-not-allowed' : ''}`}
                      >
                        <Store className="w-5 h-5 text-violet-600 shrink-0" />
                        <div>
                          <p className="text-sm font-semibold">Pick up from Shop</p>
                          <p className="text-[11px] text-slate-500">
                            {group.supportsPickup ? 'Collect at vendor counter' : 'Not supported'}
                          </p>
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Items list */}
                  <div className="space-y-2 pt-2">
                    {group.items.map((item) => (
                      <div
                        key={item.itemId}
                        className="flex items-center justify-between text-sm text-slate-700"
                      >
                        <span>
                          {item.name}{' '}
                          <span className="text-slate-400">× {item.quantity}</span>
                        </span>
                        <span className="font-medium text-slate-900">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}

            {/* Saved Address Selector if any vendor uses Home Delivery */}
            {anyDelivery && (
              <div className="glass-panel rounded-2xl p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-cyan-600" />
                    <h3 className="text-lg font-display font-bold text-slate-900">
                      Select Delivery Address
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowNewAddress((s) => !s)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:text-cyan-600"
                  >
                    <Plus className="w-4 h-4" />
                    Add Address
                  </button>
                </div>

                {user?.addresses?.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {user.addresses.map((addr) => {
                      const active = selectedAddressId === addr._id;
                      return (
                        <button
                          key={addr._id}
                          type="button"
                          onClick={() => setSelectedAddressId(addr._id)}
                          className={`p-4 rounded-xl border text-left transition-all ${
                            active
                              ? 'bg-cyan-50 border-cyan-300 text-slate-900'
                              : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold uppercase tracking-wider text-cyan-700">
                              {addr.label}
                            </span>
                            {active && <CheckCircle2 className="w-4 h-4 text-cyan-600" />}
                          </div>
                          <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                            {addr.street}, {addr.city} - {addr.pincode}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-amber-700">
                    No saved addresses yet. Add one below for Home Delivery.
                  </p>
                )}

                {showNewAddress && (
                  <form
                    onSubmit={handleSaveAddress}
                    className="pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-3"
                  >
                    <input
                      placeholder="Label (e.g. Home, PG, Office)"
                      value={newAddress.label}
                      onChange={(e) => setNewAddress((p) => ({ ...p, label: e.target.value }))}
                      className="input-cyber rounded-xl px-3.5 py-2.5 text-sm"
                      required
                    />
                    <input
                      placeholder="City"
                      value={newAddress.city}
                      onChange={(e) => setNewAddress((p) => ({ ...p, city: e.target.value }))}
                      className="input-cyber rounded-xl px-3.5 py-2.5 text-sm"
                      required
                    />
                    <input
                      placeholder="Street / Apartment / Landmark"
                      value={newAddress.street}
                      onChange={(e) => setNewAddress((p) => ({ ...p, street: e.target.value }))}
                      className="input-cyber rounded-xl px-3.5 py-2.5 text-sm sm:col-span-2"
                      required
                    />
                    <input
                      placeholder="Pincode"
                      value={newAddress.pincode}
                      onChange={(e) => setNewAddress((p) => ({ ...p, pincode: e.target.value }))}
                      className="input-cyber rounded-xl px-3.5 py-2.5 text-sm"
                      required
                    />
                    <button
                      type="submit"
                      className="btn-cyber rounded-xl px-4 py-2.5 text-sm font-semibold"
                    >
                      Save Address
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>

          {/* Right: Order Summary */}
          <div className="space-y-4">
            <div className="glass-panel rounded-2xl p-6 space-y-5 sticky top-24">
              <h3 className="text-lg font-display font-bold text-slate-900">Order Summary</h3>

              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Vendor Orders</span>
                  <span className="text-slate-900 font-medium">{groupedByVendor.length}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Delivery / Pickup Fee</span>
                  <span className="text-emerald-600 font-medium">Free</span>
                </div>
                <div className="pt-3 border-t border-slate-200 flex justify-between items-center">
                  <span className="font-semibold text-slate-900">Grand Total</span>
                  <span className="text-2xl font-display font-bold text-cyan-700">
                    {formatPrice(subtotal)}
                  </span>
                </div>
              </div>

              <div className="glass-card rounded-xl p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <CreditCard className="w-4 h-4 text-violet-600" />
                  <div>
                    <p className="text-xs font-semibold text-slate-900">Payment Mode</p>
                    <p className="text-[11px] text-slate-500">
                      {payNow ? 'Pay Now (UPI / Card)' : 'Cash on Delivery / Pickup'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPayNow((p) => !p)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-cyan-700"
                >
                  Switch
                </button>
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={handlePlaceOrders}
                className="btn-cyber w-full py-3.5 rounded-xl font-semibold text-sm"
              >
                {submitting ? 'Placing Order...' : 'Confirm & Place Order'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
};

export default CheckoutPage;
