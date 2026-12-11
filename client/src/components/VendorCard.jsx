import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Star, Clock, BadgeCheck, Truck, Store, ArrowUpRight } from 'lucide-react';
import { CATEGORY_META, optimizeImageUrl } from '../utils/categories';

const VendorCard = ({ vendor, index = 0 }) => {
  const [imgError, setImgError] = useState(false);
  const meta = CATEGORY_META[vendor.category] || CATEGORY_META.Shopkeeper;
  const Icon = meta.icon;
  const validImage = optimizeImageUrl(vendor.imageUrl, 480);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: Math.min(index * 0.03, 0.2) }}
    >
      <Link
        to={`/vendors/${vendor._id}`}
        className="group glass-card rounded-2xl overflow-hidden flex flex-col h-full"
      >
        <div className={`relative h-44 overflow-hidden bg-gradient-to-br ${meta.gradient}`}>
          {validImage && !imgError ? (
            <img
              src={validImage}
              alt={vendor.businessName}
              width={480}
              height={270}
              loading={index < 3 ? 'eager' : 'lazy'}
              decoding="async"
              fetchPriority={index === 0 ? 'high' : 'auto'}
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <Icon className="w-16 h-16 text-slate-400/50 group-hover:text-cyan-600/70 transition-colors" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 via-slate-900/15 to-transparent" />

          <div className="absolute top-3 left-3 flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border backdrop-blur-md bg-white/90 ${meta.badge}`}
            >
              <Icon className="w-3.5 h-3.5" />
              {vendor.category}
            </span>
          </div>

          <div className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-md border border-slate-200 text-xs font-semibold text-amber-600 shadow-sm">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>{vendor.rating > 0 ? vendor.rating.toFixed(1) : 'New'}</span>
          </div>

          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-800 bg-emerald-50/95 border border-emerald-200 px-2 py-0.5 rounded-full backdrop-blur-md">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Open
            </span>
            {vendor.isVerified && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-cyan-800 bg-cyan-50/95 border border-cyan-200 px-2 py-0.5 rounded-full backdrop-blur-md">
                <BadgeCheck className="w-3.5 h-3.5 text-cyan-600" />
                Verified
              </span>
            )}
          </div>
        </div>

        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-lg font-display font-bold text-slate-900 group-hover:text-cyan-700 transition-colors line-clamp-1">
                {vendor.businessName}
              </h3>
              <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-cyan-600 shrink-0 mt-1 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>

            <p className="text-xs text-slate-600 mt-1.5 line-clamp-2 leading-relaxed">
              {vendor.description || 'Trusted local provider ready to serve newcomers.'}
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex flex-col gap-1 text-xs text-slate-600">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
                <span className="truncate">
                  {vendor.area ? `${vendor.area}, ` : ''}
                  {vendor.city}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-violet-600 shrink-0" />
                <span className="truncate">{vendor.operatingHours}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
              {vendor.supportsDelivery && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-cyan-50 border border-cyan-200 text-[11px] font-medium text-cyan-700">
                  <Truck className="w-3 h-3" />
                  Home Delivery
                </span>
              )}
              {vendor.supportsPickup && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-violet-50 border border-violet-200 text-[11px] font-medium text-violet-700">
                  <Store className="w-3 h-3" />
                  Shop Pickup
                </span>
              )}
              {!vendor.supportsDelivery && !vendor.supportsPickup && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-50 border border-amber-200 text-[11px] font-medium text-amber-700">
                  Instant Dispatch / Booking
                </span>
              )}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default VendorCard;
