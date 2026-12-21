-- バンドテーブル（コード上の利用カラムに合わせた定義）
-- Supabase SQL Editor で実行してください（setlists より先に適用）

create table if not exists public.bands (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  logo_url text,
  genre text,
  created_at timestamptz not null default now()
);

create unique index if not exists bands_user_id_uidx on public.bands (user_id);
create index if not exists bands_user_id_idx on public.bands (user_id);

alter table public.bands enable row level security;

drop policy if exists "bands_select_own" on public.bands;
create policy "bands_select_own"
  on public.bands for select
  using (auth.uid() = user_id);

drop policy if exists "bands_insert_own" on public.bands;
create policy "bands_insert_own"
  on public.bands for insert
  with check (auth.uid() = user_id);

drop policy if exists "bands_update_own" on public.bands;
create policy "bands_update_own"
  on public.bands for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "bands_delete_own" on public.bands;
create policy "bands_delete_own"
  on public.bands for delete
  using (auth.uid() = user_id);
