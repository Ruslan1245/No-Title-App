-- memberships (and payments/login_activity) only ever got a `for select`
-- policy in 0001_init.sql, unlike every other admin-managed table
-- (profiles_admin, veh_admin_write, refs_admin_write, ...). That meant
-- admin approval could never actually activate a membership: the upsert
-- in approveUser() was silently rejected by RLS, so approved users kept
-- membership.status = 'none' and is_active_member() stayed false forever,
-- hiding all vehicles from them.

create policy mem_admin on memberships for all using (is_admin()) with check (is_admin());
create policy pay_admin on payments for all using (is_admin()) with check (is_admin());
create policy login_admin on login_activity for all using (is_admin()) with check (is_admin());

-- Backfill: anyone already approved before this fix has no active membership
-- row (the approveUser() upsert was silently rejected by RLS), so they still
-- see zero vehicles. Activate a membership for them now, one-time.
insert into memberships (user_id, plan, status, current_period_end)
select p.id, 'monthly', 'active', now() + interval '30 days'
from profiles p
left join memberships m on m.user_id = p.id
where p.verification_status = 'approved'
  and coalesce(m.status, 'none') <> 'active'
on conflict (user_id) do update set status = 'active', current_period_end = excluded.current_period_end;
