-- Band logo storage. Apply in Supabase SQL Editor after bands/songs/setlists.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'band-logos',
  'band-logos',
  true,
  512000,
  array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', 'image/gif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "band_logos_select_public" on storage.objects;
create policy "band_logos_select_public"
  on storage.objects for select
  using (bucket_id = 'band-logos');

drop policy if exists "band_logos_insert_own" on storage.objects;
create policy "band_logos_insert_own"
  on storage.objects for insert
  with check (
    bucket_id = 'band-logos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "band_logos_update_own" on storage.objects;
create policy "band_logos_update_own"
  on storage.objects for update
  using (
    bucket_id = 'band-logos'
    and auth.uid()::text = (storage.foldername(name))[1]
  )
  with check (
    bucket_id = 'band-logos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "band_logos_delete_own" on storage.objects;
create policy "band_logos_delete_own"
  on storage.objects for delete
  using (
    bucket_id = 'band-logos'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
