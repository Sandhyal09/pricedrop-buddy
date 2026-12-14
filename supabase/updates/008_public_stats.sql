-- Update 8: totals for the home page ("money recovered so far").
-- Run once in Supabase → SQL Editor. Safe to run again.
--
-- Returns three totals across all users and nothing else: no names, no items,
-- no single purchase. Anyone may call it, including logged-out visitors.

create or replace function public.public_stats()
returns table (recovered numeric, claims bigint, tracked bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select
    coalesce(sum(p.claimed_amount) filter (where p.status = 'claimed'), 0)::numeric(12, 2) as recovered,
    count(*) filter (where p.status = 'claimed' and p.claimed_amount > 0) as claims,
    count(*) as tracked
  from public.purchases p;
$$;

revoke all on function public.public_stats() from public;
grant execute on function public.public_stats() to anon, authenticated;

-- Check: should return one row of three numbers.
select * from public.public_stats();
