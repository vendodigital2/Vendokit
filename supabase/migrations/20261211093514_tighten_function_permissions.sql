alter function public.guard_profile_update() set search_path=public;
revoke all on function public.handle_new_user() from public,anon,authenticated;
revoke all on function public.is_admin() from public,anon;
grant execute on function public.is_admin() to authenticated;
revoke all on function public.grant_free_purchase(uuid) from public,anon;
grant execute on function public.grant_free_purchase(uuid) to authenticated;
