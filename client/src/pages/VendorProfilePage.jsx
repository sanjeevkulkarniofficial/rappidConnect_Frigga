import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  MapPin,
  Phone,
  Clock,
  Star,
  BadgeCheck,
  Truck,
  Store,
  Plus,
  CalendarClock,
  Car,
  MessageSquarePlus,
} from 'lucide-react';
import toast from 'react-hot-toast';
import CustomerLayout from '../layouts/CustomerLayout';
import QuickBookModal from '../components/QuickBookModal';
import ReviewModal from '../components/ReviewModal';
import { vendorAPI, itemAPI } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { CATEGORY_META, formatPrice, RIDE_CATEGORIES, optimizeImageUrl } from '../utils/categories';

const VendorProfilePage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { socket } = useSocket();
  const { addToCart, setIsCartOpen } = useCart();

  const [vendor, setVendor] = useState(null);
  const [items, setItems] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [imgError, setImgError] = useState(false);

  const [bookingItem, setBookingItem] = useState(null);
  const [isReviewOpen, setIsReviewOpen] = useState(false);

  useEffect(() => {
    const loadVendor = async () => {
      setLoading(true);
      try {
        const { data } = await vendorAPI.getById(id);
        setVendor(data.vendor);
        setItems(data.items || []);
        setReviews(data.reviews || []);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Unable to load vendor');
      } finally {
        setLoading(false);
      }
    };
    loadVendor();
  }, [id]);

  useEffect(() => {
    if (!socket || !id) return;

    socket.emit('vendor:watch', id);

    const handleInventoryUpdated = async ({ vendorId, action, item, itemId }) => {
      if (vendorId !== id) return;
      if (action === 'created' && item) {
        setItems((prev) => (prev.some((i) => i._id === item._id) ? prev : [item, ...prev]));
      } else if (action === 'updated' && item) {
        setItems((prev) => prev.map((i) => (i._id === item._id ? item : i)));
      } else if (action === 'deleted' && itemId) {
        setItems((prev) => prev.filter((i) => i._id !== itemId));
      } else {
        try {
          const { data } = await itemAPI.getByVendor(id);
          setItems(data.items || []);
        } catch {
          // ignore refresh errors
        }
      }
    };

    const handleReviewCreated = ({ vendorId, review, vendorRating, reviewCount }) => {
      if (vendorId !== id) return;
      setReviews((prev) =>
        prev.some((r) => r._id === review._id) ? prev : [review, ...prev]
      );
      setVendor((prev) =>
        prev ? { ...prev, rating: vendorRating, reviewCount } : prev
      );
    };

    const handleVendorUpdated = ({ vendor: updated }) => {
      if (updated?._id === id) {
        setVendor((prev) => ({ ...prev, ...updated }));
      }
    };

    socket.on('inventory:updated', handleInventoryUpdated);
    socket.on('review:created', handleReviewCreated);
    socket.on('vendor:updated', handleVendorUpdated);

    return () => {
      socket.emit('vendor:unwatch', id);
      socket.off('inventory:updated', handleInventoryUpdated);
      socket.off('review:created', handleReviewCreated);
      socket.off('vendor:updated', handleVendorUpdated);
    };
  }, [socket, id]);

  const handleReviewSubmitted = (data) => {
    setReviews((prev) => [data.review, ...prev]);
    setVendor((prev) =>
      prev
        ? { ...prev, rating: data.vendorRating, reviewCount: data.reviewCount }
        : prev
    );
  };

  if (loading) {
    return (
      <CustomerLayout>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6 animate-pulse">
          <div className="h-64 rounded-3xl bg-slate-200/70" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-44 rounded-2xl bg-slate-200/60" />
            ))}
          </div>
        </div>
      </CustomerLayout>
    );
  }

  if (!vendor) {
    return (
      <CustomerLayout>
        <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
          <h2 className="text-2xl font-display font-bold text-slate-900">Vendor Not Found</h2>
          <Link to="/" className="btn-cyber inline-flex px-5 py-2.5 rounded-xl text-sm font-semibold">
            Back to Discovery
          </Link>
        </div>
      </CustomerLayout>
    );
  }

  const meta = CATEGORY_META[vendor.category] || CATEGORY_META.Shopkeeper;
  const CategoryIcon = meta.icon;
  const isRideVendor = RIDE_CATEGORIES.includes(vendor.category);
  const validImage = optimizeImageUrl(vendor.imageUrl, 1100);

  return (
    <CustomerLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-600 hover:text-cyan-700 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to all local providers
        </Link>

        {/* Vendor Hero Profile */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel rounded-3xl overflow-hidden"
        >
          <div className={`relative h-52 sm:h-64 bg-gradient-to-br ${meta.gradient}`}>
            {validImage && !imgError ? (
              <img
                src={validImage}
                alt={vendor.businessName}
                decoding="async"
                fetchPriority="high"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <CategoryIcon className="w-24 h-24 text-slate-400/40" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/35 to-transparent" />

            <div className="absolute bottom-5 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border bg-white/95 ${meta.badge}`}>
                    <CategoryIcon className="w-3.5 h-3.5" />
                    {vendor.category}
                  </span>
                  {vendor.isVerified && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-cyan-50/95 border border-cyan-200 text-cyan-800">
                      <BadgeCheck className="w-3.5 h-3.5 text-cyan-600" />
                      Verified Partner
                    </span>
                  )}
                </div>
                <h1 className="text-2xl sm:text-4xl font-display font-bold text-white drop-shadow-sm">
                  {vendor.businessName}
                </h1>
              </div>

              <div className="flex items-center gap-3">
                <div className="bg-white/95 backdrop-blur-md rounded-2xl px-4 py-2.5 flex items-center gap-2 border border-slate-200 shadow-sm">
                  <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {vendor.rating > 0 ? vendor.rating.toFixed(1) : 'New'}
                    </p>
                    <p className="text-[11px] text-slate-500">{reviews.length} reviews</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {vendor.description}
              </p>
              <div className="flex flex-wrap gap-2">
                {vendor.supportsDelivery && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-50 border border-cyan-200 text-xs font-medium text-cyan-800">
                    <Truck className="w-4 h-4" />
                    Home Delivery Available
                  </span>
                )}
                {vendor.supportsPickup && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-50 border border-violet-200 text-xs font-medium text-violet-800">
                    <Store className="w-4 h-4" />
                    Pick up from Shop Available
                  </span>
                )}
              </div>
            </div>

            <div className="glass-card rounded-2xl p-4 space-y-3 text-xs sm:text-sm bg-slate-50/70">
              <div className="flex items-start gap-2.5 text-slate-700">
                <MapPin className="w-4 h-4 text-cyan-600 shrink-0 mt-0.5" />
                <span>
                  {vendor.address}
                  {vendor.area ? `, ${vendor.area}` : ''}, {vendor.city}
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700">
                <Phone className="w-4 h-4 text-violet-600 shrink-0" />
                <span>{vendor.phone || 'Contact via booking'}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700">
                <Clock className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{vendor.operatingHours}</span>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Catalog: Items / Services / Rides */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-display font-bold text-slate-900">
                {isRideVendor ? 'Available Rides & Fleet Options' : 'Products & Services'}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                {items.length} offering(s) currently listed
              </p>
            </div>
          </div>

          {items.length === 0 ? (
            <div className="glass-panel rounded-2xl p-8 text-center text-slate-500 text-sm">
              This vendor has not listed items yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {items.map((item) => {
                const isProduct = item.type === 'product';
                const isOutOfStock = !item.isAvailable || (isProduct && item.quantity <= 0);
                return (
                  <motion.div
                    key={item._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-card rounded-2xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-slate-100 border border-slate-200 text-cyan-700">
                          {item.type}
                        </span>
                        <span
                          className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                            isOutOfStock
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          }`}
                        >
                          {isOutOfStock
                            ? 'Unavailable'
                            : isProduct
                            ? `Stock: ${item.quantity}`
                            : 'Available'}
                        </span>
                      </div>

                      <h3 className="text-lg font-display font-bold text-slate-900">{item.name}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {item.description || 'Standard quality guaranteed.'}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xl font-display font-bold text-slate-900">
                          {item.price === 0 ? 'Free' : formatPrice(item.price)}
                        </p>
                        <p className="text-[11px] text-slate-500">{item.unit}</p>
                      </div>

                      {isProduct ? (
                        <button
                          disabled={isOutOfStock}
                          onClick={() => {
                            addToCart(item, vendor, 1);
                            setIsCartOpen(true);
                          }}
                          className="btn-cyber px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                          <Plus className="w-4 h-4" />
                          Add to Cart
                        </button>
                      ) : (
                        <button
                          disabled={isOutOfStock}
                          onClick={() => setBookingItem(item)}
                          className="btn-cyber px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                          {item.type === 'ride' ? (
                            <Car className="w-4 h-4" />
                          ) : (
                            <CalendarClock className="w-4 h-4" />
                          )}
                          {item.type === 'ride' ? 'Book Ride' : 'Book Slot'}
                        </button>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </section>

        {/* Reviews Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-display font-bold text-slate-900">
              Community Reviews ({reviews.length})
            </h2>
            {user?.role === 'customer' && (
              <button
                onClick={() => setIsReviewOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-50 border border-cyan-200 text-cyan-800 text-xs font-semibold hover:bg-cyan-100"
              >
                <MessageSquarePlus className="w-4 h-4" />
                Write a Review
              </button>
            )}
          </div>

          {reviews.length === 0 ? (
            <div className="glass-panel rounded-2xl p-6 text-sm text-slate-500">
              No reviews yet. Be the first newcomer to share feedback!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reviews.map((rev) => (
                <div key={rev._id} className="glass-card rounded-2xl p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-slate-900">
                      {rev.customerId?.name || 'Customer'}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {rev.rating}.0
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <QuickBookModal
        isOpen={Boolean(bookingItem)}
        onClose={() => setBookingItem(null)}
        vendor={vendor}
        item={bookingItem}
      />

      <ReviewModal
        isOpen={isReviewOpen}
        onClose={() => setIsReviewOpen(false)}
        vendor={vendor}
        onSubmitted={handleReviewSubmitted}
      />
    </CustomerLayout>
  );
};

export default VendorProfilePage;
