create type public.app_role as enum ('admin', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create table public.gifts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  edit_token text not null,
  template_id text not null,
  theme text not null default 'lilac',
  sender_name text not null default '',
  recipient_name text not null default '',
  title text not null default '',
  message text not null default '',
  closing_message text not null default '',
  photos jsonb not null default '[]'::jsonb,
  song_url text not null default '',
  intro text not null default 'template',
  lock_type text not null default 'none',
  lock_question text not null default '',
  lock_answer_hash text not null default '',
  view_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index gifts_created_at_idx on public.gifts (created_at desc);
grant select, delete on public.gifts to authenticated;
grant all on public.gifts to service_role;
alter table public.gifts enable row level security;
create policy "Admins read gifts" on public.gifts for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete gifts" on public.gifts for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create table public.gift_replies (
  id uuid primary key default gen_random_uuid(),
  gift_id uuid not null references public.gifts(id) on delete cascade,
  sender_name text not null default '',
  message text not null,
  created_at timestamptz not null default now()
);
create index gift_replies_gift_id_idx on public.gift_replies (gift_id, created_at desc);
grant select, delete on public.gift_replies to authenticated;
grant all on public.gift_replies to service_role;
alter table public.gift_replies enable row level security;
create policy "Admins read replies" on public.gift_replies for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete replies" on public.gift_replies for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create table public.template_settings (
  template_id text primary key,
  is_visible boolean not null default true,
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.template_settings to authenticated;
grant all on public.template_settings to service_role;
alter table public.template_settings enable row level security;
create policy "Admins read template settings" on public.template_settings for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins insert template settings" on public.template_settings for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update template settings" on public.template_settings for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));