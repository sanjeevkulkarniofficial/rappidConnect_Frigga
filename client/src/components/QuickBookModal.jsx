import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { X, MapPin, Navigation, CalendarClock, CreditCard, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { orderAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatPrice, RIDE_CATEGORIES } from '../utils/categories';

const QuickBookModal = ({ isOpen, onClose, vendor, item }) => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const isRide = item?.type === 'ride' || RIDE_CATEGORIES.includes(vendor?.category);

  const [pickupLocation, setPickupLocation] = useState(
    user?.addresses?.[0]
      ? `${user.addresses[0].street}, ${user.addresses[0].city}`
      : ''
  );
  const [dropLocation, setDropLocation] = useState('');
  const [scheduledTime, setScheduledTime] = useState(() => {
    const dt = new Date(Date.now() + 3600 * 1000);
    return dt.toISOString().slice(0, 16);
  });
  const [quantity, setQuantity] = useState(1);
  const [payNow, setPayNow] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  if (!vendor || !item) return null;

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login as a customer to book');
      navigate('/login');
      return;
    }
    if (user.role !== 'customer') {
      toast.error('Only customer accounts can place bookings');
      return;
    }

    if (isRide && (!pickupLocation.trim() || !dropLocation.trim())) {
      toast.error('Please enter both pickup and drop locations');
      return;
    }

    setSubmitting(true);
    try {
      await orderAPI.create({
        vendorId: vendor._id,
        items: [{ itemId: item._id, quantity }],
        orderType: isRide ? 'ride_booking' : 'service_booking',
        fulfillmentMethod: 'On-Site / Ride',
        pickupLocation: isRide ? pickupLocation.trim() : '',
        dropLocation: isRide ? dropLocation.trim() : '',
        scheduledTime: scheduledTime ? scheduledTime.replace('T', ' ') : 'Immediate',
        paymentStatus: payNow ? 'Paid' : 'Pending',
      });

      toast.success(
        isRide
          ? 'Ride booked! Track dispatch status in your Account Hub.'
          : 'Booking confirmed! View your slot in Account Hub.'
      );
      onClose();
      navigate('/account');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            className="glass-panel w-full max-w-lg rounded-2xl p-6 relative border border-cyan-200 bg-white"
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-700">
              <Sparkles className="w-4 h-4" />
              <span>{isRide ? 'Instant Ride Dispatch' : 'Priority Slot Booking'}</span>
            </div>
            <h3 className="text-xl font-display font-bold text-slate-900 mt-1">{item.name}</h3>
            <p className="text-sm text-slate-500">
              {vendor.businessName} • {vendor.area ? `${vendor.area}, ` : ''}{vendor.city}
            </p>

            <form onSubmit={handleConfirmBooking} className="mt-5 space-y-4">
              {isRide ? (
                <>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Pickup Location
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-cyan-600 absolute left-3.5 top-3.5" />
                      <input
                        type="text"
                        value={pickupLocation}
                        onChange={(e) => setPickupLocation(e.target.value)}
                        placeholder="e.g., 100ft Road, Indiranagar"
                        className="input-cyber w-full rounded-xl pl-10 pr-4 py-2.5 text-sm"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Drop Location
                    </label>
                    <div className="relative">
                      <Navigation className="w-4 h-4 text-violet-600 absolute left-3.5 top-3.5" />
                      <input
                        type="text"
                        value={dropLocation}
                        onChange={(e) => setDropLocation(e.target.value)}
                        placeholder="e.g., Airport Terminal 2 / MG Road"
                        className="input-cyber w-full rounded-xl pl-10 pr-4 py-2.5 text-sm"
                        required
                      />
                    </div>
                  </div>
                </>
              ) : (
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Units / Nights / Guests
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={Math.max(1, item.quantity || 10)}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                    className="input-cyber w-full rounded-xl px-4 py-2.5 text-sm"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  {isRide ? 'Pickup Date & Time' : 'Preferred Date & Time Slot'}
                </label>
                <div className="relative">
                  <CalendarClock className="w-4 h-4 text-cyan-600 absolute left-3.5 top-3.5" />
                  <input
                    type="datetime-local"
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    className="input-cyber w-full rounded-xl pl-10 pr-4 py-2.5 text-sm"
                    required
                  />
                </div>
              </div>

              <div className="glass-card rounded-xl p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <CreditCard className="w-4 h-4 text-violet-600" />
                  <div>
                    <p className="text-xs font-semibold text-slate-900">Payment Mode</p>
                    <p className="text-[11px] text-slate-500">
                      {payNow ? 'Instant Digital Pay (Marked Paid)' : 'Pay directly on arrival'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPayNow((p) => !p)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    payNow
                      ? 'bg-cyan-50 text-cyan-700 border-cyan-200'
                      : 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  {payNow ? 'Pay Now' : 'Pay Later'}
                </button>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                <div>
                  <p className="text-xs text-slate-500">Estimated Total</p>
                  <p className="text-xl font-display font-bold text-slate-900">
                    {formatPrice(item.price * quantity)}
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-cyber px-6 py-3 rounded-xl text-sm font-semibold"
                >
                  {submitting ? 'Confirming...' : isRide ? 'Confirm Ride' : 'Confirm Booking'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default QuickBookModal;
