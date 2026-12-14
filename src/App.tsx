import { useEffect } from 'react';
import { useLanguage } from '@/lib/i18n';
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import MrErmin from "./pages/MrErmin";
import ConfiguratorPage from "./pages/Configurator";
import AdminPage from "./pages/Admin";
import NotFound from "./pages/NotFound";
import Datenschutz from "./pages/Datenschutz";
import LegalPage from "./pages/LegalPage";
import SiteLayout from "./components/legal/SiteLayout";
import CookieConsent from "./components/consent/CookieConsent";


import LicenseOrder from './pages/LicenseOrder';
import CustomerDashboard from './pages/CustomerDashboard';
import CustomerPreview from './pages/CustomerPreview';
import CustomerAuth from './pages/CustomerAuth';
import ResetPassword from './pages/ResetPassword';
import { CustomerSession } from './components/customer/CustomerSession';

const queryClient = new QueryClient();

const App = () => {
  const language = useLanguage((s) => s.language);
  useEffect(() => { document.documentElement.lang = language; }, [language]);
  return (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <CustomerSession>
        <Routes>
          <Route element={<SiteLayout />}>
          <Route path="/" element={<MrErmin />} />
          <Route path="/classic" element={<Index />} />

          <Route path="/c/:manufacturer/:preset" element={<ConfiguratorPage />} />
          <Route path="/lizenz" element={<LicenseOrder />} />
          <Route path="/kunden" element={<CustomerDashboard />} />
          <Route path="/kunden/vorschau" element={<CustomerPreview />} />
          <Route path="/anmelden" element={<CustomerAuth />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/datenschutz" element={<Datenschutz />} />
          <Route path="/impressum" element={<LegalPage kind="imprint" />} />
          <Route path="/agb" element={<LegalPage kind="terms" />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
        <CookieConsent />
      </CustomerSession>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
  );
};

export default App;
