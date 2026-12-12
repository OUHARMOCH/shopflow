import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { RequireAuth } from '@/auth/RequireAuth';
import { PageLoader } from '@/components/Feedback';
import { Layout } from '@/components/Layout';

// Chaque page est chargée à la demande : le premier affichage reste léger.
const HomePage = lazy(() => import('@/pages/HomePage'));
const CatalogPage = lazy(() => import('@/pages/CatalogPage'));
const ProductPage = lazy(() => import('@/pages/ProductPage'));
const CartPage = lazy(() => import('@/pages/CartPage'));
const CheckoutPage = lazy(() => import('@/pages/CheckoutPage'));
const OrderPage = lazy(() => import('@/pages/OrderPage'));
const AccountPage = lazy(() => import('@/pages/AccountPage'));
const LoginPage = lazy(() => import('@/pages/LoginPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="catalogue" element={<CatalogPage />} />
          <Route path="produits/:id" element={<ProductPage />} />
          <Route path="panier" element={<CartPage />} />
          <Route path="connexion" element={<LoginPage />} />
          <Route path="commande" element={<RequireAuth><CheckoutPage /></RequireAuth>} />
          <Route path="commandes/:id" element={<RequireAuth><OrderPage /></RequireAuth>} />
          <Route path="compte" element={<RequireAuth><AccountPage /></RequireAuth>} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
