import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search, MapPin, Sparkles, Truck, Store, BadgeCheck, RotateCcw } from 'lucide-react';
import CustomerLayout from '../layouts/CustomerLayout';
import VendorCard from '../components/VendorCard';
import { VendorCardSkeleton } from '../components/SkeletonLoader';
import { vendorAPI } from '../services/api';
import { useSocket } from '../context/SocketContext';
import { CATEGORY_META, VENDOR_CATEGORIES } from '../utils/categories';

const DiscoveryHome = () => {
  const { socket } = useSocket();
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedCity, setSelectedCity] = useState('All');
  const [selectedArea, setSelectedArea] = useState('All');
  const [fulfillmentFilter, setFulfillmentFilter] = useState('all');
  const [cities, setCities] = useState([]);
  const [areasMap, setAreasMap] = useState({});

  useEffect(() => {
    vendorAPI
      .getFilters()
      .then(({ data }) => {
        setCities(data.cities || []);
        setAreasMap(data.areasMap || {});
      })
      .catch(() => {});
  }, []);

  const fetchVendors = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (searchQuery.trim()) params.search = searchQuery.trim();
      if (selectedCategory !== 'All') params.category = selectedCategory;
      if (selectedCity !== 'All') params.city = selectedCity;
      if (selectedArea !== 'All') params.area = selectedArea;
      if (fulfillmentFilter === 'delivery') params.supportsDelivery = 'true';
      if (fulfillmentFilter === 'pickup') params.supportsPickup = 'true';
      if (fulfillmentFilter === 'verified') params.verifiedOnly = 'true';

      const { data } = await vendorAPI.getAll(params);
      setVendors(data.vendors || []);
    } catch {
      setVendors([]);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedCategory, selectedCity, selectedArea, fulfillmentFilter]);

  useEffect(() => {
    const timer = setTimeout(fetchVendors, 200);
    return () => clearTimeout(timer);
  }, [fetchVendors]);

  useEffect(() => {
    if (!socket) return;

    const handleVendorUpdated = ({ vendor }) => {
      if (!vendor) return;
      setVendors((prev) => prev.map((v) => (v._id === vendor._id ? { ...v, ...vendor } : v)));
    };

    const handleReviewCreated = ({ vendorId, vendorRating, reviewCount }) => {
      setVendors((prev) =>
        prev.map((v) =>
          v._id === vendorId ? { ...v, rating: vendorRating, reviewCount } : v
        )
      );
    };

    socket.on('vendor:updated', handleVendorUpdated);
    socket.on('review:created', handleReviewCreated);

    return () => {
      socket.off('vendor:updated', handleVendorUpdated);
      socket.off('review:created', handleReviewCreated);
    };
  }, [socket]);

  const handleCityChange = (city) => {
    setSelectedCity(city);
    setSelectedArea('All');
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedCity('All');
    setSelectedArea('All');
    setFulfillmentFilter('all');
  };

  const currentAreas = selectedCity !== 'All' ? areasMap[selectedCity] || [] : [];

  return (
    <CustomerLayout
      navbarProps={{
        showFilters: true,
        searchQuery,
        onSearchChange: setSearchQuery,
        selectedCity,
        onCityChange: handleCityChange,
        selectedArea,
        onAreaChange: setSelectedArea,
        cities,
        areas: currentAreas,
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
        {/* Hero Banner */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl glass-panel p-6 sm:p-10 border border-cyan-200/80"
        >
          <div className="absolute -top-20 right-10 w-72 h-72 rounded-full bg-cyan-400/15 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-20 left-1/3 w-72 h-72 rounded-full bg-violet-400/15 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl space-y-3">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-800 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                Hyperlocal Discovery for City Newcomers
              </span>
              <h1 className="text-3xl sm:text-4xl font-display font-bold text-slate-900 leading-tight">
                Everything around you,{' '}
                <span className="bg-gradient-to-r from-cyan-600 to-violet-600 bg-clip-text text-transparent">
                  delivered or booked fast.
                </span>
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Shop neighborhood groceries & daily essentials with Home Delivery or Shop Pickup,
                or book verified cabs, autos, personal drivers, salons, banks, and stays in seconds.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-3 shrink-0">
              <div className="glass-card rounded-2xl px-4 py-3">
                <p className="text-xs text-slate-500">Active Providers</p>
                <p className="text-2xl font-display font-bold text-cyan-700">{vendors.length}</p>
              </div>
              <div className="glass-card rounded-2xl px-4 py-3">
                <p className="text-xs text-slate-500">Cities Covered</p>
                <p className="text-2xl font-display font-bold text-violet-700">{cities.length || 2}</p>
              </div>
            </div>
          </div>

          {/* Mobile Search & City Filters */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-2.5 md:hidden relative z-10">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search shops, cabs, salons..."
                aria-label="Search providers"
                className="input-cyber w-full rounded-xl pl-10 pr-4 py-2.5 text-sm"
              />
            </div>
            <div className="flex gap-2">
              <div className="flex-1 flex items-center gap-1.5 input-cyber rounded-xl px-3 py-2 text-xs">
                <MapPin className="w-3.5 h-3.5 text-cyan-600" />
                <select
                  value={selectedCity}
                  onChange={(e) => handleCityChange(e.target.value)}
                  aria-label="Filter by City"
                  className="bg-transparent text-slate-800 w-full focus:outline-none"
                >
                  <option value="All" className="bg-white">All Cities</option>
                  {cities.map((c) => (
                    <option key={c} value={c} className="bg-white">{c}</option>
                  ))}
                </select>
              </div>
              {currentAreas.length > 0 && (
                <select
                  value={selectedArea}
                  onChange={(e) => setSelectedArea(e.target.value)}
                  aria-label="Filter by Area"
                  className="flex-1 input-cyber rounded-xl px-3 py-2 text-xs"
                >
                  <option value="All" className="bg-white">All Areas</option>
                  {currentAreas.map((a) => (
                    <option key={a} value={a} className="bg-white">{a}</option>
                  ))}
                </select>
              )}
            </div>
          </div>
        </motion.section>

        {/* Category Quick-Pills */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
            {['All', ...VENDOR_CATEGORIES].map((cat) => {
              const meta = CATEGORY_META[cat] || CATEGORY_META.All;
              const Icon = meta.icon;
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-medium whitespace-nowrap border transition-all ${
                    active
                      ? 'bg-gradient-to-r from-cyan-50 to-violet-50 border-cyan-400 text-slate-900 shadow-sm'
                      : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? 'text-cyan-600' : 'text-slate-500'}`} />
                  <span>{cat}</span>
                </button>
              );
            })}
          </div>

          {/* Secondary Fulfillment Filters */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'all', label: 'All Services', icon: null },
                { id: 'delivery', label: 'Home Delivery', icon: Truck },
                { id: 'pickup', label: 'Shop Pickup', icon: Store },
                { id: 'verified', label: 'Verified Only', icon: BadgeCheck },
              ].map((pill) => {
                const Icon = pill.icon;
                const active = fulfillmentFilter === pill.id;
                return (
                  <button
                    key={pill.id}
                    onClick={() => setFulfillmentFilter(pill.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                      active
                        ? 'bg-cyan-50 border-cyan-300 text-cyan-800'
                        : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {Icon && <Icon className="w-3.5 h-3.5" />}
                    {pill.label}
                  </button>
                );
              })}
            </div>

            {(searchQuery || selectedCategory !== 'All' || selectedCity !== 'All' || fulfillmentFilter !== 'all') && (
              <button
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-700 hover:text-cyan-600"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset filters
              </button>
            )}
          </div>
        </section>

        {/* Vendor Listings Grid */}
        <section aria-labelledby="providers-heading">
          <div className="flex items-center justify-between mb-4">
            <h2 id="providers-heading" className="text-lg font-display font-bold text-slate-900">
              {selectedCategory === 'All' ? 'Available Local Providers' : `${selectedCategory} Providers`}
            </h2>
            {!loading && (
              <span className="text-xs text-slate-500">{vendors.length} result(s)</span>
            )}
          </div>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, idx) => (
                <VendorCardSkeleton key={idx} />
              ))}
            </div>
          ) : vendors.length === 0 ? (
            <div className="glass-panel rounded-3xl p-12 text-center space-y-4">
              <p className="text-lg font-display font-semibold text-slate-900">
                No matching providers found
              </p>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Try clearing your search query or switching to All Cities to explore every neighborhood service.
              </p>
              <button
                onClick={resetFilters}
                className="btn-cyber px-5 py-2.5 rounded-xl text-sm font-semibold"
              >
                Show All Providers
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {vendors.map((vendor, index) => (
                <VendorCard key={vendor._id} vendor={vendor} index={index} />
              ))}
            </div>
          )}
        </section>
      </div>
    </CustomerLayout>
  );
};

export default DiscoveryHome;
