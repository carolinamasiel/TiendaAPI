ALTER TABLE public.productos
  ADD COLUMN IF NOT EXISTS imagen text,
  ADD COLUMN IF NOT EXISTS activo boolean NOT NULL DEFAULT true;
