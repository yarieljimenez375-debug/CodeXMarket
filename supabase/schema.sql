create table if not exists public.products (
 id uuid primary key default gen_random_uuid(),
 name text not null,
 category text default 'FiveM',
 description text default '',
 price numeric(10,2) default 0,
 download_url text,
 file_url text,
 image_url text,
 published boolean not null default false,
 created_at timestamptz not null default now()
);
alter table public.products enable row level security;
-- Reads/writes are performed server-side using SUPABASE_SERVICE_ROLE_KEY.
-- Never expose the service role key in NEXT_PUBLIC_* variables.
create policy "deny direct client access" on public.products for all using (false) with check (false);