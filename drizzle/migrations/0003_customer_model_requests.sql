CREATE TABLE public.model_requests (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 company_name text NOT NULL CHECK (char_length(company_name) BETWEEN 1 AND 120),
 contact_name text NOT NULL CHECK (char_length(contact_name) BETWEEN 1 AND 120),
 contact_email text NOT NULL CHECK (char_length(contact_email) BETWEEN 3 AND 254),
 contact_phone text NOT NULL CHECK (char_length(contact_phone) BETWEEN 5 AND 40),
 download_url text NOT NULL CHECK (char_length(download_url) <= 2000 AND download_url ~ '^https://[^[:space:]]+$'),
 notes text NOT NULL DEFAULT '' CHECK (char_length(notes) <= 2000),
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.model_requests TO authenticated;
GRANT ALL ON public.model_requests TO service_role;
ALTER TABLE public.model_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY model_requests_select ON public.model_requests FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY model_requests_insert ON public.model_requests FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE INDEX model_requests_user_created_idx ON public.model_requests (user_id, created_at DESC, id DESC);