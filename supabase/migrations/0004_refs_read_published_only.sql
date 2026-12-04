-- refs_read never filtered on status, unlike veh_read — a draft reference
-- zone (an admin still editing a VIN etch-location entry, not yet ready for
-- investigators) was readable by any active member anyway. Match veh_read's
-- published-gate pattern.

drop policy if exists refs_read on vehicle_references;
create policy refs_read on vehicle_references for select using ((status = 'published' and is_active_member()) or is_admin());
