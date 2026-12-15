CREATE OR REPLACE FUNCTION public.quest_state (
  p_room uuid
)
  RETURNS jsonb
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO ''
  AS $function$
declare r public.quest_rooms; d jsonb; who text; partner text; k text;
begin
 select * into r from public.quest_rooms where id=p_room;
 if not found or auth.uid() is null or (r.host<>auth.uid() and r.guest is distinct from auth.uid()) then raise exception 'This room is private. Use your invitation and original browser.'; end if;
 who:=case when r.host=auth.uid() then 'chirayu' else 'chavi' end;
 partner:=case when who='chirayu' then 'chavi' else 'chirayu' end;
 d:=r.data;
 -- Never send a partner's sealed data to the browser, including via Realtime.
 for k in select jsonb_object_keys(d#>array['submissions',partner]) loop
  if not (d#>array['submissions',who] ? k) and k not like 'riddle:%' and k not like 'bingo:%' then
   d:=d#-array['submissions',partner,k];
  end if;
 end loop;
 if who='chavi' and (d->>'stage')::int<8 then d:=jsonb_set(d,'{settings,messages}','[]'::jsonb); end if;
 d:=d||jsonb_build_object('serverNow',floor(extract(epoch from clock_timestamp())*1000),'role',who,'members',case when r.guest is null then jsonb_build_array('chirayu') else jsonb_build_array('chirayu','chavi') end);
 if who='chirayu' then d:=d||jsonb_build_object('invite',r.invite); end if;
 return d;
end; $function$;

GRANT EXECUTE ON FUNCTION "public"."quest_state"(uuid) TO "anon", "authenticated";

GRANT EXECUTE ON FUNCTION "public"."quest_state"(uuid) TO "service_role";

REVOKE ALL ON FUNCTION "public"."quest_state"(uuid) FROM PUBLIC;

REVOKE ALL ON FUNCTION "public"."quest_state"(uuid) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."quest_state"(uuid) TO "postgres";
