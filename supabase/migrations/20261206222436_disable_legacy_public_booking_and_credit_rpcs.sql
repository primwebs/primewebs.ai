do $$
begin
  if to_regprocedure('public.submit_booking(text,text,date,time without time zone,text,text,text,text)') is not null then
    execute 'revoke execute on function public.submit_booking(text,text,date,time without time zone,text,text,text,text) from public, anon, authenticated';
    execute 'grant execute on function public.submit_booking(text,text,date,time without time zone,text,text,text,text) to service_role';
  end if;
  if to_regprocedure('public.spend_credits(integer,text,text)') is not null then
    execute 'revoke execute on function public.spend_credits(integer,text,text) from public, anon, authenticated';
    execute 'grant execute on function public.spend_credits(integer,text,text) to service_role';
  end if;
end $$;
