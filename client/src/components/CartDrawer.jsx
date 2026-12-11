import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight, Store } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/categories';

const CartDrawer = () => {
  const {
    groupedByVendor,
    totalCount,
    subtotal,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();
  const navigate = useNavigate();

  const handleCheckout = () => {
    setIsCartOpen(false);
    navigate('/checkout');
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-[#FAF9F6] border-l border-slate-200 shadow-2xl flex flex-col"
          >
            <div className="p-5 border-b border-slate-200 bg-white/80 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-50 to-violet-50 border border-cyan-200 flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4 text-cyan-600" />
                </div>
                <div>
                  <h2 className="font-display font-bold text-slate-900">Your Cart</h2>
                  <p className="text-xs text-slate-500">{totalCount} item(s) ready</p>
                </div>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {groupedByVendor.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16">
                  <div className="w-16 h-16 rounded-2xl bg-white border border-slate-200 flex items-center justify-center mb-4 shadow-sm">
                    <ShoppingBag className="w-8 h-8 text-slate-400" />
                  </div>
                  <h3 className="font-display font-semibold text-slate-800">Your cart is empty</h3>
                  <p className="text-sm text-slate-500 mt-1 max-w-xs">
                    Explore nearby shopkeepers and daily essentials to add items for delivery or shop pickup.
                  </p>
                </div>
              ) : (
                groupedByVendor.map((group) => (
                  <div
                    key={group.vendorId}
                    className="glass-card rounded-2xl p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                        <Store className="w-4 h-4 text-cyan-600" />
                        <span className="font-semibold text-sm text-slate-900">
                          {group.vendorName}
                        </span>
                      </div>
                      <span className="text-xs text-cyan-700 font-semibold">
                        {formatPrice(group.subtotal)}
                      </span>
                    </div>

                    <div className="space-y-3">
                      {group.items.map((item) => (
                        <div
                          key={item.itemId}
                          className="flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-slate-900 truncate">
                              {item.name}
                            </p>
                            <p className="text-xs text-slate-500">
                              {formatPrice(item.price)} / {item.unit}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => updateQuantity(item.itemId, item.quantity - 1)}
                              className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 flex items-center justify-center text-slate-700"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-6 text-center text-xs font-semibold text-slate-900">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(item.itemId, item.quantity + 1)}
                              className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-200 flex items-center justify-center text-slate-700"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => removeFromCart(item.itemId)}
                              className="ml-1 p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>

            {groupedByVendor.length > 0 && (
              <div className="p-5 border-t border-slate-200 bg-white space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Total Payable</span>
                  <span className="text-xl font-display font-bold text-slate-900">
                    {formatPrice(subtotal)}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={clearCart}
                    className="px-4 py-3 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  >
                    Clear
                  </button>
                  <button
                    onClick={handleCheckout}
                    className="btn-cyber flex-1 py-3 px-5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2"
                  >
                    <span>Proceed to Checkout</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
