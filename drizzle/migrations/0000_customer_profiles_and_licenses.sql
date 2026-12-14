CREATE TABLE public.profiles (
 id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 company_name text NOT NULL DEFAULT '',
 website text NOT NULL DEFAULT '',
 primary_color text NOT NULL DEFAULT '#167D8D' CHECK (primary_color ~ '^#[0-9A-Fa-f]{6}$'),
 logo_path text,
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY profiles_select ON public.profiles FOR SELECT TO authenticated USING (id = (select auth.uid()));
CREATE POLICY profiles_insert ON public.profiles FOR INSERT TO authenticated WITH CHECK (id = (select auth.uid()));
CREATE POLICY profiles_update ON public.profiles FOR UPDATE TO authenticated USING (id = (select auth.uid())) WITH CHECK (id = (select auth.uid()) AND (logo_path IS NULL OR split_part(logo_path, '/', 1) = (select auth.uid())::text));
CREATE FUNCTION public.create_customer_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ BEGIN INSERT INTO public.profiles(id) VALUES (NEW.id) ON CONFLICT DO NOTHING; RETURN NEW; END; $$;
REVOKE EXECUTE ON FUNCTION public.create_customer_profile() FROM public, anon, authenticated;
CREATE TRIGGER create_customer_profile AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.create_customer_profile();
CREATE TABLE public.licenses (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 plan text NOT NULL CHECK (plan IN ('standard','pro')),
 status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','active','cancelled','expired')),
 environment text NOT NULL DEFAULT 'sandbox' CHECK (environment IN ('sandbox','live')),
 provider_subscription_id text UNIQUE,
 embed_key uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX licenses_user_created_idx ON public.licenses(user_id, created_at DESC);
GRANT SELECT ON public.licenses TO authenticated;
GRANT ALL ON public.licenses TO service_role;
ALTER TABLE public.licenses ENABLE ROW LEVEL SECURITY;
CREATE POLICY licenses_select ON public.licenses FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY company_logos_select ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'company-logos' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY company_logos_insert ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'company-logos' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY company_logos_delete ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'company-logos' AND (storage.foldername(name))[1] = (select auth.uid())::text);
