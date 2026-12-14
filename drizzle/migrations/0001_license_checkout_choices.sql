ALTER TABLE public.licenses ADD COLUMN renewal text NOT NULL DEFAULT 'end' CHECK (renewal IN ('end','monthly'));
ALTER TABLE public.licenses ADD COLUMN billing_country text NOT NULL DEFAULT 'DE';
ALTER TABLE public.licenses ADD COLUMN approval_url text;
