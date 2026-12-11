import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('qc_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('qc_cart', JSON.stringify(items));
  }, [items]);

  const addToCart = (item, vendor, qty = 1) => {
    if (!item.isAvailable || (item.type === 'product' && item.quantity <= 0)) {
      toast.error('This item is currently out of stock');
      return;
    }

    setItems((prev) => {
      const existing = prev.find((i) => i.itemId === item._id);
      if (existing) {
        const nextQty = Math.min(item.quantity || 99, existing.quantity + qty);
        if (nextQty === existing.quantity) {
          toast.error(`Max available stock (${item.quantity}) reached`);
          return prev;
        }
        toast.success(`Updated ${item.name} quantity`);
        return prev.map((i) => (i.itemId === item._id ? { ...i, quantity: nextQty } : i));
      }

      toast.success(`Added ${item.name} to cart`);
      return [
        ...prev,
        {
          itemId: item._id,
          vendorId: vendor._id,
          vendorName: vendor.businessName,
          vendorCategory: vendor.category,
          vendorAddress: `${vendor.address}${vendor.area ? `, ${vendor.area}` : ''}, ${vendor.city}`,
          supportsDelivery: vendor.supportsDelivery,
          supportsPickup: vendor.supportsPickup,
          name: item.name,
          price: item.price,
          unit: item.unit,
          type: item.type,
          maxStock: item.quantity || 99,
          quantity: Math.min(qty, item.quantity || 99),
          imageUrl: item.imageUrl || '',
        },
      ];
    });
  };

  const updateQuantity = (itemId, nextQty) => {
    if (nextQty <= 0) {
      removeFromCart(itemId);
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.itemId === itemId
          ? { ...i, quantity: Math.min(i.maxStock || 99, nextQty) }
          : i
      )
    );
  };

  const removeFromCart = (itemId) => {
    setItems((prev) => prev.filter((i) => i.itemId !== itemId));
  };

  const clearVendorCart = (vendorId) => {
    setItems((prev) => prev.filter((i) => i.vendorId !== vendorId));
  };

  const clearCart = () => {
    setItems([]);
  };

  const groupedByVendor = useMemo(() => {
    const groups = {};
    items.forEach((item) => {
      if (!groups[item.vendorId]) {
        groups[item.vendorId] = {
          vendorId: item.vendorId,
          vendorName: item.vendorName,
          vendorCategory: item.vendorCategory,
          vendorAddress: item.vendorAddress,
          supportsDelivery: item.supportsDelivery,
          supportsPickup: item.supportsPickup,
          items: [],
          subtotal: 0,
        };
      }
      groups[item.vendorId].items.push(item);
      groups[item.vendorId].subtotal += item.price * item.quantity;
    });
    return Object.values(groups);
  }, [items]);

  const totalCount = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);
  const subtotal = useMemo(() => items.reduce((sum, i) => sum + i.price * i.quantity, 0), [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        groupedByVendor,
        totalCount,
        subtotal,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearVendorCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
};
