import { AnimatePresence, motion } from 'motion/react';
import { NavigationProvider, useNavigation } from './context/NavigationContext';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { CartProvider } from './context/CartContext';

import AnnouncementBar from './components/AnnouncementBar';
import SupabaseNotice from './components/SupabaseNotice';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetails from './pages/ProductDetails';
import Categories from './pages/Categories';
import Wishlist from './pages/Wishlist';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';
import OrderHistory from './pages/OrderHistory';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import AdminDashboard from './pages/AdminDashboard';
import InfoPage from './pages/InfoPage';
import NotFound from './pages/NotFound';

function AppContent() {
  const { currentPage } = useNavigation();

  const renderActivePage = () => {
    switch (currentPage) {
      case 'home':
        return <Home />;
      case 'products':
        return <Products />;
      case 'product-details':
        return <ProductDetails />;
      case 'categories':
        return <Categories />;
      case 'wishlist':
        return <Wishlist />;
      case 'cart':
        return <Cart />;
      case 'checkout':
        return <Checkout />;
      case 'order-success':
        return <OrderSuccess />;
      case 'order-history':
        return <OrderHistory />;
      case 'profile':
        return <Profile />;
      case 'settings':
        return <Settings />;
      case 'login':
        return <Login />;
      case 'signup':
        return <SignUp />;
      case 'forgot-password':
        return <ForgotPassword />;
      case 'reset-password':
        return <ResetPassword />;
      case 'admin':
        return <AdminDashboard />;
      case 'about':
      case 'contact':
      case 'customer-service':
      case 'returns':
      case 'shipping':
      case 'faqs':
      case 'privacy':
      case 'terms':
      case 'sitemap':
        return <InfoPage page={currentPage} />;
      default:
        return <NotFound />;
    }
  };

  return (
    <div className="min-h-screen bg-white text-neutral-800 flex flex-col font-sans antialiased">
      <AnnouncementBar />
      <SupabaseNotice />
      <Navbar />

      <main className="flex-1 min-h-[70vh]">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            {renderActivePage()}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <NavigationProvider>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <AppContent />
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </NavigationProvider>
  );
}
