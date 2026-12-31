-- CodexMarket MTA:SA Database Schema
create table if not exists users (
  id text primary key,
  discord_id text unique not null,
  username text not null,
  avatar text,
  role text not null default 'user', -- 'user' | 'admin'
  created_at timestamptz not null default now()
);

create table if not exists products (
  id text primary key,
  name text not null,
  slug text unique not null,
  category text not null default 'MTA', -- 'MTA' | 'MTAX'
  tag text not null default 'Productos',
  price numeric(10,2) not null,
  old_price numeric(10,2),
  discount_pct int default 0,
  badge text,
  description text not null,
  video_url text,
  download_url text,
  is_offer boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists coupons (
  code text primary key,
  discount_pct int not null check (discount_pct > 0 and discount_pct <= 90),
  active boolean not null default true,
  uses int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists plans (
  id text primary key,
  name text not null,
  monthly_price numeric(10,2) not null,
  description text not null,
  script_ids jsonb not null default '[]'::jsonb,
  active boolean not null default true
);

create table if not exists orders (
  id text primary key,
  user_id text not null,
  discord_id text not null,
  items jsonb not null,
  total numeric(10,2) not null,
  discount numeric(10,2) not null default 0,
  coupon_code text,
  payment_method text not null default 'PayPal',
  paypal_email text not null default 'contacto.rdmanuel@gmail.com',
  paypal_order_id text,
  status text not null default 'PAID',
  created_at timestamptz not null default now()
);

create table if not exists licenses (
  id text primary key,
  user_id text not null,
  product_id text not null,
  product_name text not null,
  category text not null default 'MTA',
  server_ip text not null default '',
  server_port text not null default '22003',
  updated_at timestamptz not null default now()
);

create table if not exists subscriptions (
  id text primary key,
  user_id text not null,
  plan_id text not null,
  plan_name text not null,
  monthly_price numeric(10,2) not null,
  status text not null default 'ACTIVE',
  renews_at timestamptz not null,
  months_active int not null default 1
);

create table if not exists reviews (
  id text primary key,
  user_id text not null,
  username text not null,
  rating int not null check (rating between 1 and 5),
  comment text not null,
  created_at timestamptz not null default now()
);

create table if not exists settings (
  id int primary key default 1,
  discord_webhook_url text default '',
  paypal_email text not null default 'contacto.rdmanuel@gmail.com',
  discord_invite text not null default 'https://discord.gg/cFWFFSZKM',
  updated_at timestamptz not null default now()
);
