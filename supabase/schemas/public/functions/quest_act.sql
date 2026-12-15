CREATE OR REPLACE FUNCTION public.quest_act (
  p_room   uuid,
  p_action jsonb
)
  RETURNS void
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO ''
  AS $function$
declare r public.quest_rooms; d jsonb; who text; partner text; typ text:=p_action->>'type'; k text:=p_action->>'key'; v jsonb:=p_action->'value'; c jsonb; ms bigint:=floor(extract(epoch from clock_timestamp())*1000); elapsed bigint; n int; expected_stage int; prefix text; i int; answer text; correct boolean; totals int[]:=array_fill(0,array[11]); best int:=1; j int;
begin
 select * into r from public.quest_rooms where id=p_room for update;
 if not found or auth.uid() is null or (r.host<>auth.uid() and r.guest is distinct from auth.uid()) then raise exception 'This room is private.'; end if;
 who:=case when r.host=auth.uid() then 'chirayu' else 'chavi' end;
 partner:=case when who='chirayu' then 'chavi' else 'chirayu' end;
 if typ<>'submit' and who<>'chirayu' then raise exception 'Only Chipku can steer the quest.'; end if;
 if octet_length(p_action::text)>4500000 then raise exception 'This keepsake is too large.'; end if;
 d:=r.data;
 case typ
 when 'submit' then
  expected_stage:=case when k='claim' then 1 when k='character' then 2 when k='bingo:0' then 3 when k ~ '^trivia:[0-9]+$' then 4 when k in ('scavenger','music','drawing','hearts') or k ~ '^riddle:[0-2]$' then 5 when k='bingo:1' or k ~ '^seaTrivia:[0-9]+$' then 7 else -1 end;
  if expected_stage<>(d->>'stage')::int then raise exception 'This activity is not open in the shared quest. Host previews do not change the live chapter.'; end if;
  if d#>array['submissions',who] ? k and k not like 'bingo:%' and k not like 'riddle:%' then raise exception 'Your answer is already sealed. Chipku can replay this activity from settings.'; end if;
  if k='claim' then
   if jsonb_typeof(v)<>'array' or jsonb_array_length(v)<>(case when d#>'{settings,quiz}' is null then 13 else jsonb_array_length(d#>'{settings,quiz}') end) then raise exception 'Complete every claiming question.'; end if;
   for i in 0..jsonb_array_length(v)-1 loop
    n:=(v->>i)::int;
    if n<0 or n>=(case when d#>'{settings,quiz}' is null then 4 else jsonb_array_length(d#>array['settings','quiz',i::text,'options']) end) then raise exception 'Invalid claiming answer.'; end if;
   end loop;
   for i in 0..jsonb_array_length(v)-1 loop
    n:=(v->>i)::int;
    for j in 1..11 loop totals[j]:=totals[j]+coalesce((d#>>array['settings','quiz',i::text,'options',n::text,'weights',(j-1)::text])::int,0); end loop;
   end loop;
   for j in 2..11 loop if totals[j]>totals[best] then best:=j; end if; end loop;
   v:=jsonb_build_object('answers',v,'parent',(array['Zeus','Poseidon','Athena','Apollo','Aphrodite','Ares','Hermes','Hephaestus','Demeter','Dionysus','Hades'])[best]);
  elsif k='character' then
   if jsonb_typeof(v)<>'object' or length(v->>'name') not between 1 and 70 or not(v ?& array['weapon','ability','flaw','companion','nickname','title','giftNickname','giftAbility','giftTitle']) or octet_length(v::text)>6000 then raise exception 'Invalid character card.'; end if;
  elsif k like 'bingo:%' then
   if jsonb_typeof(v)<>'array' or jsonb_array_length(v)>16 then raise exception 'Invalid bingo card.'; end if;
   for n in select value::text::int from jsonb_array_elements(v) loop if n<0 or n>15 then raise exception 'Invalid bingo square.'; end if; end loop;
  elsif k ~ '^(trivia|seaTrivia):[0-9]+$' then
   prefix:=split_part(k,':',1);i:=split_part(k,':',2)::int;
   if i<>coalesce((d#>>array['cursors',prefix])::int,0) then raise exception 'That question is not open.'; end if;
   if (v::text)::int < -1 or (v::text)::int > 20 then raise exception 'Invalid trivia answer.'; end if;
  elsif k='hearts' then
   if jsonb_typeof(v)<>'array' or jsonb_array_length(v)<>5 then raise exception 'The letter needs five thoughts or skips.'; end if;
   for i in 0..4 loop if jsonb_typeof(v->i) not in ('string','null') or length(v->>i)>3000 then raise exception 'Please keep each thought under 3000 characters.'; end if; end loop;
  elsif k='drawing' then
   if jsonb_typeof(v)<>'string' or (v#>>'{}') not like 'data:image/png;base64,%' or octet_length(v::text)>2000000 then raise exception 'Invalid drawing.'; end if;
  elsif k='scavenger' then
   if jsonb_typeof(v->'items')<>'array' or jsonb_array_length(v->'items')<>3 or jsonb_typeof(v->'photos')<>'array' or jsonb_array_length(v->'photos')>3 then raise exception 'Find three treasures before sealing the hunt.'; end if;
   for answer in select value#>>'{}' from jsonb_array_elements(v->'photos') loop if answer not like 'data:image/jpeg;base64,%' or length(answer)>1400000 then raise exception 'Invalid scavenger photo.'; end if; end loop;
  elsif k='music' then
   if jsonb_typeof(v->'song')<>'string' or length(v->>'song')>160 then raise exception 'Invalid song keepsake.'; end if;
  elsif k like 'riddle:%' then
   i:=split_part(k,':',2)::int;answer:=lower(trim(v->>'answer'));
   correct:=case when i=0 then regexp_replace(answer,'^(a |the )','')='light' when i=1 then answer in ('a','chest a') else answer in ('1','one','1 drachma','one drachma') end;
   v:=jsonb_build_object('answer',left(answer,100),'correct',coalesce(correct,false));
  end if;
  d:=jsonb_set(d,array['submissions',who,k],v);
  d:=jsonb_set(d,array['ready',who],(select coalesce(jsonb_agg(key),'[]'::jsonb) from jsonb_object_keys(d#>array['submissions',who]) as key));
 when 'stage' then
  n:=(v::text)::int;if n<0 or n>9 then raise exception 'Unknown chapter.'; end if;
  d:=jsonb_set(d,'{stage}',to_jsonb(n));d:=jsonb_set(d,'{unlocked}',to_jsonb(greatest(n,(d->>'unlocked')::int)));
  if n=9 and not(d ? 'completedAt') then d:=d||jsonb_build_object('completedAt',clock_timestamp()); end if;
 when 'cursor' then
  if k not in ('trivia','seaTrivia') then raise exception 'Unknown trivia round.'; end if;
  i:=coalesce((d#>>array['cursors',k])::int,0);n:=(v::text)::int;
  if n<>i+1 or not(d#>'{submissions,chirayu}' ? (k||':'||i)) or not(d#>'{submissions,chavi}' ? (k||':'||i)) then raise exception 'Wait for both answers before opening the next question.'; end if;
  d:=jsonb_set(d,array['cursors',k],v);
 when 'clock' then
  if k !~ '^(movie[01]|scavenger|music|drawing|trivia:[0-9]+|seaTrivia:[0-9]+)$' then raise exception 'Unknown clock.'; end if;
  c:=coalesce(d#>array['clocks',k],'{"elapsed":0,"running":false,"started":null}'::jsonb);
  elapsed:=coalesce((c->>'elapsed')::bigint,0);
  if c->>'running'='true' then elapsed:=elapsed+greatest(0,ms-(c->>'started')::bigint); end if;
  case v#>>'{}'
   when 'reset' then c:='{"elapsed":0,"running":false,"started":null}'::jsonb;
   when 'start' then c:=jsonb_build_object('elapsed',0,'started',ms+5000,'running',true);
   when 'pause' then c:=jsonb_build_object('elapsed',elapsed,'started',null,'running',false);
   when 'resume' then c:=jsonb_build_object('elapsed',elapsed,'started',ms,'running',true);
   else raise exception 'Unknown clock action.';
  end case;
  d:=jsonb_set(d,array['clocks',k],c);
 when 'fragment' then
  if (d->>'stage')::int<>5 or k not in ('poseidon','athena','apollo','zeus','aphrodite') then raise exception 'Unknown trial fragment.'; end if;
  prefix:=case k when 'poseidon' then 'scavenger' when 'apollo' then 'music' when 'zeus' then 'drawing' when 'aphrodite' then 'hearts' else null end;
  if prefix is not null and (not(d#>'{submissions,chirayu}' ? prefix) or not(d#>'{submissions,chavi}' ? prefix)) then raise exception 'Both heroes must complete the trial.'; end if;
  if k='athena' then for i in 0..2 loop if not(coalesce((d#>>array['submissions','chirayu','riddle:'||i,'correct'])::boolean,false) or coalesce((d#>>array['submissions','chavi','riddle:'||i,'correct'])::boolean,false)) then raise exception 'The temple has unopened locks.'; end if; end loop; end if;
  if not(d->'fragments' ? k) then d:=jsonb_set(d,'{fragments}',(d->'fragments')||to_jsonb(k)); end if;
 when 'settings' then
  if jsonb_typeof(v->'messages')<>'array' or jsonb_array_length(v->'messages')>8 or jsonb_typeof(v->'durations')<>'object' or octet_length(v::text)>100000 then raise exception 'Invalid host settings.'; end if;
  for prefix in select jsonb_object_keys(v->'durations') loop n:=(v#>>array['durations',prefix])::int;if n<0 or n>3600 then raise exception 'Duration must be 0–3600 seconds.'; end if; end loop;
  d:=jsonb_set(d,'{settings}',v);
 when 'replay' then
  if k not in ('claim','character','trivia:','seaTrivia:','scavenger','riddle:','music','drawing','hearts','bingo:') then raise exception 'Unknown replay activity.'; end if;
  foreach who in array array['chirayu','chavi'] loop
   for prefix in select jsonb_object_keys(d#>array['submissions',who]) loop if starts_with(prefix,k) then d:=d#-array['submissions',who,prefix]; end if; end loop;
   d:=jsonb_set(d,array['ready',who],(select coalesce(jsonb_agg(key),'[]'::jsonb) from jsonb_object_keys(d#>array['submissions',who]) as key));
  end loop;
  if k in ('trivia:','seaTrivia:') then d:=jsonb_set(d,array['cursors',rtrim(k,':')],'0'::jsonb); end if;
  prefix:=case k when 'scavenger' then 'poseidon' when 'riddle:' then 'athena' when 'music' then 'apollo' when 'drawing' then 'zeus' when 'hearts' then 'aphrodite' else null end;
  if prefix is not null then d:=jsonb_set(d,'{fragments}',(d->'fragments')-prefix); end if;
 when 'reset' then d:=public.quest_initial(r.id,d->'settings');
 else raise exception 'Unknown quest action.';
 end case;
 d:=jsonb_set(d,'{revision}',to_jsonb((r.data->>'revision')::int+1));
 update public.quest_rooms set data=d where id=p_room;
 update public.quest_updates set revision=revision+1 where id=p_room;
end; $function$;

GRANT EXECUTE ON FUNCTION "public"."quest_act"(uuid, jsonb) TO "anon", "authenticated";

GRANT EXECUTE ON FUNCTION "public"."quest_act"(uuid, jsonb) TO "service_role";

REVOKE ALL ON FUNCTION "public"."quest_act"(uuid, jsonb) FROM PUBLIC;

REVOKE ALL ON FUNCTION "public"."quest_act"(uuid, jsonb) FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."quest_act"(uuid, jsonb) TO "postgres";
