-- 曲テーブル（bands 作成後に適用）
-- Supabase SQL Editor で実行してください

create table if not exists public.songs (
  id uuid primary key default gen_random_uuid(),
  band_id uuid not null references public.bands(id) on delete cascade,
  title text not null,
  created_at timestamptz not null default now()
);

create index if not exists songs_band_id_idx on public.songs (band_id);
create unique index if not exists songs_band_id_title_uidx on public.songs (band_id, title);

alter table public.songs enable row level security;

drop policy if exists "songs_select_own" on public.songs;
create policy "songs_select_own"
  on public.songs for select
  using (
    exists (
      select 1 from public.bands b
      where b.id = songs.band_id and b.user_id = auth.uid()
    )
  );

drop policy if exists "songs_insert_own" on public.songs;
create policy "songs_insert_own"
  on public.songs for insert
  with check (
    exists (
      select 1 from public.bands b
      where b.id = songs.band_id and b.user_id = auth.uid()
    )
  );

drop policy if exists "songs_update_own" on public.songs;
create policy "songs_update_own"
  on public.songs for update
  using (
    exists (
      select 1 from public.bands b
      where b.id = songs.band_id and b.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.bands b
      where b.id = songs.band_id and b.user_id = auth.uid()
    )
  );

drop policy if exists "songs_delete_own" on public.songs;
create policy "songs_delete_own"
  on public.songs for delete
  using (
    exists (
      select 1 from public.bands b
      where b.id = songs.band_id and b.user_id = auth.uid()
    )
  );
