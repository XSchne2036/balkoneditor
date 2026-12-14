import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { useLocation, useNavigate } from 'react-router-dom';
const SessionContext = createContext<{ user: User | null; loading: boolean; error: string | null }>({ user: null, loading: true, error: null });
export function CustomerSession({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate(); const location = useLocation();
  useEffect(() => {
    let alive = true; let revision = 0;
    async function validate() {
      const current = ++revision;
      const { data, error } = await supabase.auth.getUser();
      if (alive && current === revision) { setUser(data.user); setLoading(false); setError(error && error.name !== 'AuthSessionMissingError' ? error.message : null); }
    }
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') navigate('/reset-password' + window.location.hash, { replace: true });
      if (!session) { revision++; setUser(null); setLoading(false); setError(null); }
      else queueMicrotask(validate);
    });
    void validate();
    return () => { alive = false; revision++; subscription.unsubscribe(); };
  }, [navigate]);
  useEffect(() => {
    if (location.pathname === '/' && location.hash.includes('type=recovery')) navigate('/reset-password' + location.hash, { replace: true });
    else if (user && location.pathname === '/' && sessionStorage.getItem('customer-auth-return') === '1') { sessionStorage.removeItem('customer-auth-return'); navigate('/kunden', { replace: true }); }
  }, [user, location.pathname, location.hash, navigate]);
  return <SessionContext.Provider value={{ user, loading, error }}>{children}</SessionContext.Provider>;
}
export const useCustomerSession = () => useContext(SessionContext);
