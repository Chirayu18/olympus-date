CREATE OR REPLACE FUNCTION public.quest_initial (
  p_id       uuid,
  p_settings jsonb
)
  RETURNS jsonb
  LANGUAGE sql
  SECURITY DEFINER
  SET search_path TO ''
  AS $function$
 select jsonb_build_object('id',p_id,'stage',0,'unlocked',0,'revision',0,'createdAt',clock_timestamp(),
 'settings',p_settings,'clocks','{}'::jsonb,'cursors','{}'::jsonb,'fragments','[]'::jsonb,
 'submissions',jsonb_build_object('chirayu','{}'::jsonb,'chavi','{}'::jsonb),
 'ready',jsonb_build_object('chirayu','[]'::jsonb,'chavi','[]'::jsonb),'members',jsonb_build_array('chirayu'));
$function$;

GRANT EXECUTE ON FUNCTION "public"."quest_initial"(uuid, jsonb) TO "anon", "authenticated";

GRANT EXECUTE ON FUNCTION "public"."quest_initial"(uuid, jsonb) TO "service_role";

REVOKE ALL ON FUNCTION "public"."quest_initial"(uuid, jsonb) FROM PUBLIC;

REVOKE ALL ON FUNCTION "public"."quest_initial"(uuid, jsonb) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."quest_initial"(uuid, jsonb) TO "postgres";
