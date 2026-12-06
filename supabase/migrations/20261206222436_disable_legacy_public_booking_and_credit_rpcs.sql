revoke execute on function public.submit_booking(text,text,date,time without time zone,text,text,text,text) from public, anon, authenticated;
grant execute on function public.submit_booking(text,text,date,time without time zone,text,text,text,text) to service_role;
revoke execute on function public.spend_credits(integer,text,text) from public, anon, authenticated;
grant execute on function public.spend_credits(integer,text,text) to service_role;
