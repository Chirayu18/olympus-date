CREATE OR REPLACE FUNCTION public.quest_member (
  p_room uuid
)
  RETURNS boolean
  LANGUAGE sql
  STABLE
  SECURITY DEFINER
  SET search_path TO ''
  AS $function$
 select exists(select 1 from public.quest_rooms where id=p_room and (host=auth.uid() or guest=auth.uid()));
$function$;

GRANT EXECUTE ON FUNCTION "public"."quest_member"(uuid) TO "anon", "authenticated";

GRANT EXECUTE ON FUNCTION "public"."quest_member"(uuid) TO "service_role";

REVOKE ALL ON FUNCTION "public"."quest_member"(uuid) FROM PUBLIC;

REVOKE ALL ON FUNCTION "public"."quest_member"(uuid) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."quest_member"(uuid) TO "postgres";
