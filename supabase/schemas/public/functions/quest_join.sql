CREATE OR REPLACE FUNCTION public.quest_join (
  p_room   uuid,
  p_invite text
)
  RETURNS void
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO ''
  AS $function$
declare r public.quest_rooms;
begin
 if auth.uid() is null then raise exception 'Sign in anonymously first.'; end if;
 select * into r from public.quest_rooms where id=p_room for update;
 if not found or r.invite<>p_invite then raise exception 'The invitation is invalid.'; end if;
 if r.host=auth.uid() then raise exception 'Open Chickni’s invitation in a different browser or private window. This browser holds the host identity.'; end if;
 if r.guest is not null and r.guest<>auth.uid() then raise exception 'Chickni has already joined from another browser. Return using her original browser, or ask Chipku to create a fresh room.'; end if;
 update public.quest_rooms set guest=auth.uid() where id=p_room;
 update public.quest_updates set revision=revision+1 where id=p_room;
end; $function$;

GRANT EXECUTE ON FUNCTION "public"."quest_join"(uuid, text) TO "anon", "authenticated";

GRANT EXECUTE ON FUNCTION "public"."quest_join"(uuid, text) TO "service_role";

REVOKE ALL ON FUNCTION "public"."quest_join"(uuid, text) FROM PUBLIC;

REVOKE ALL ON FUNCTION "public"."quest_join"(uuid, text) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."quest_join"(uuid, text) TO "postgres";
