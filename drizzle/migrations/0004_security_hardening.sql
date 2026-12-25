-- Non-destructive security hardening migration:
-- 1. Revoke direct table privileges for anon/authenticated where server-only isolation applies.
-- 2. Block direct client-side INSERT/UPDATE forgery on public.scans (writes execute via service_role RPCs/server functions).
-- 3. Enforce private bucket invariant on public.file_assets and maintain updated_at timestamp.

REVOKE ALL ON public.scan_quota_claims FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.file_assets FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.analysis_jobs FROM PUBLIC, anon, authenticated;
REVOKE ALL ON public.file_upload_quota_claims FROM PUBLIC, anon, authenticated;

REVOKE INSERT, UPDATE ON public.scans FROM anon, authenticated;
DROP POLICY IF EXISTS "own insert" ON public.scans;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'file_assets_private_bucket_only'
      AND conrelid = 'public.file_assets'::regclass
  ) THEN
    ALTER TABLE public.file_assets
      ADD CONSTRAINT file_assets_private_bucket_only
      CHECK (storage_bucket = 'origin-assets');
  END IF;
END
$$;

CREATE OR REPLACE FUNCTION public.touch_file_assets_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS file_assets_touch_updated_at ON public.file_assets;
CREATE TRIGGER file_assets_touch_updated_at
BEFORE UPDATE ON public.file_assets
FOR EACH ROW EXECUTE FUNCTION public.touch_file_assets_updated_at();
