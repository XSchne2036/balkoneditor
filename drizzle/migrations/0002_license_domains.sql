ALTER TABLE public.licenses ADD COLUMN domains text[] NOT NULL DEFAULT '{}';
ALTER TABLE public.licenses ADD CONSTRAINT licenses_max_three_domains CHECK (cardinality(domains) <= 3);