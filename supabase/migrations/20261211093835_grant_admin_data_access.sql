grant select,insert,update,delete on public.categories,public.products,public.product_assets to authenticated;
grant select,insert,update,delete on public.custom_orders,public.custom_order_files,public.custom_order_messages,public.coupons,public.reviews,public.site_settings,public.notifications to authenticated;
grant select,insert,update,delete on public.profiles to authenticated;
grant select,insert,update,delete on public.orders,public.order_items,public.payments,public.purchases,public.referrals,public.analytics_events,public.audit_log,public.product_download_events to authenticated;