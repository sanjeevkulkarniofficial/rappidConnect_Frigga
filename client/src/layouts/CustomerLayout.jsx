import Navbar from '../components/Navbar';
import CartDrawer from '../components/CartDrawer';

const CustomerLayout = ({ children, navbarProps = {} }) => {
  return (
    <div className="min-h-screen cyber-bg flex flex-col">
      <Navbar {...navbarProps} />
      <CartDrawer />
      <main className="flex-1">{children}</main>
      <footer className="border-t border-slate-200/80 py-6 mt-12 bg-white/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>Quick Connect — Hyperlocal City Discovery, Ordering & Booking Platform</p>
          <p>Built for newcomers • Instant Delivery, Pickup & Mobility</p>
        </div>
      </footer>
    </div>
  );
};

export default CustomerLayout;
