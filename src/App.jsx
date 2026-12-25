import { Navigate, Route, Routes } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Users,
  UserCheck,
  ShoppingBag,
  Settings,
} from 'lucide-react';
import StorefrontLayout from './components/shop/StorefrontLayout';
import DashboardLayout from './components/portal/DashboardLayout';
import ProtectedRoute from './components/common/ProtectedRoute';
import { useAuth } from './context/AuthContext';

import HomePage from './pages/shop/HomePage';
import ShopPage from './pages/shop/ShopPage';
import ProductDetailPage from './pages/shop/ProductDetailPage';
import CheckoutPage from './pages/shop/CheckoutPage';
import OrderConfirmationPage from './pages/shop/OrderConfirmationPage';
import LoginPage from './pages/auth/LoginPage';

import AdminOverviewPage from './pages/admin/AdminOverviewPage';
import AdminProductsPage from './pages/admin/AdminProductsPage';
import AdminSubadminsPage from './pages/admin/AdminSubadminsPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import AdminCustomersPage from './pages/admin/AdminCustomersPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';

import SubadminOverviewPage from './pages/subadmin/SubadminOverviewPage';
import SubadminOrdersPage from './pages/subadmin/SubadminOrdersPage';
import SubadminCustomersPage from './pages/subadmin/SubadminCustomersPage';
import SubadminProductsPage from './pages/subadmin/SubadminProductsPage';

const ADMIN_NAV = [
  { to: '/admin', labelKey: 'overview', icon: LayoutDashboard, end: true },
  { to: '/admin/products', labelKey: 'products', icon: Package },
  { to: '/admin/subadmins', labelKey: 'subadmins', icon: UserCheck },
  { to: '/admin/orders', labelKey: 'orders', icon: ShoppingBag },
  { to: '/admin/customers', labelKey: 'customers', icon: Users },
  { to: '/admin/settings', labelKey: 'settings', icon: Settings },
];

const SUBADMIN_NAV = [
  { to: '/subadmin', labelKey: 'overview', icon: LayoutDashboard, end: true },
  { to: '/subadmin/orders', labelKey: 'myOrdersTitle', icon: ShoppingBag },
  { to: '/subadmin/customers', labelKey: 'myCustomersTitle', icon: Users },
  { to: '/subadmin/products', labelKey: 'products', icon: Package },
];

function SubadminShell() {
  const { profile } = useAuth();
  return (
    <DashboardLayout
      navItems={SUBADMIN_NAV}
      roleLabelKey="roleSubadmin"
      storeUrl={profile?.slug ? `/s/${profile.slug}` : '/'}
    />
  );
}

export default function App() {
  return (
    <Routes>
      {/* Shared Login */}
      <Route path="/login" element={<LoginPage />} />

      {/* Main Admin Portal */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRole="main_admin">
            <DashboardLayout
              navItems={ADMIN_NAV}
              roleLabelKey="roleMainAdmin"
              storeUrl="/"
            />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminOverviewPage />} />
        <Route path="products" element={<AdminProductsPage />} />
        <Route path="subadmins" element={<AdminSubadminsPage />} />
        <Route path="orders" element={<AdminOrdersPage />} />
        <Route path="customers" element={<AdminCustomersPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
      </Route>

      {/* Isolated Subadmin Portal */}
      <Route
        path="/subadmin"
        element={
          <ProtectedRoute allowedRole="subadmin">
            <SubadminShell />
          </ProtectedRoute>
        }
      >
        <Route index element={<SubadminOverviewPage />} />
        <Route path="orders" element={<SubadminOrdersPage />} />
        <Route path="customers" element={<SubadminCustomersPage />} />
        <Route path="products" element={<SubadminProductsPage />} />
      </Route>

      {/* Primary Storefront (Orders go to Main Admin) */}
      <Route path="/" element={<StorefrontLayout />}>
        <Route index element={<HomePage />} />
        <Route path="shop" element={<ShopPage />} />
        <Route path="product/:slug" element={<ProductDetailPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="order-confirmation" element={<OrderConfirmationPage />} />
      </Route>

      {/* Subadmin Storefront Links (Same master catalog, orders attributed to subadmin) */}
      <Route path="/s/:subadminSlug" element={<StorefrontLayout />}>
        <Route index element={<HomePage />} />
        <Route path="shop" element={<ShopPage />} />
        <Route path="product/:slug" element={<ProductDetailPage />} />
        <Route path="checkout" element={<CheckoutPage />} />
        <Route path="order-confirmation" element={<OrderConfirmationPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
