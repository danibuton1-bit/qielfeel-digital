create or replace function public.increment_gift_view(_slug text)
returns void language sql security definer set search_path = public as $$
  update public.gifts set view_count = view_count + 1 where slug = _slug
$$;
revoke execute on function public.increment_gift_view(text) from public, anon, authenticated;
grant execute on function public.increment_gift_view(text) to service_role;

create or replace function public.admin_stats()
returns json language sql stable security invoker set search_path = public as $$
  select json_build_object(
    'gifts', (select count(*) from public.gifts),
    'views', (select coalesce(sum(view_count), 0) from public.gifts),
    'replies', (select count(*) from public.gift_replies)
  )
$$;
revoke execute on function public.admin_stats() from public, anon;
grant execute on function public.admin_stats() to authenticated, service_role;