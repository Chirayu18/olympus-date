-- Quest rooms: tables, private RPCs and the Realtime revision feed. Applied by `supabase db push`.
-- All private data is behind RPCs; Realtime carries a revision number only.
create table public.quest_rooms (
 id uuid primary key default gen_random_uuid(),
 host uuid not null references auth.users(id) on delete cascade,
 guest uuid references auth.users(id) on delete set null,
 invite text not null,
 data jsonb not null,
 created_at timestamptz not null default now()
);
create index quest_rooms_host_idx on public.quest_rooms(host);
create table public.quest_updates (
 id uuid primary key references public.quest_rooms(id) on delete cascade,
 revision integer not null default 0
);
alter table public.quest_rooms enable row level security;
alter table public.quest_updates enable row level security;
revoke all on public.quest_rooms from anon, authenticated;
revoke all on public.quest_updates from anon, authenticated;
grant select on public.quest_updates to authenticated;

create function public.quest_member(p_room uuid) returns boolean
language sql stable security definer set search_path = '' as $$
 select exists(select 1 from public.quest_rooms where id=p_room and (host=auth.uid() or guest=auth.uid()));
$$;
revoke all on function public.quest_member(uuid) from public;
grant execute on function public.quest_member(uuid) to authenticated;
create policy quest_revision_members on public.quest_updates for select to authenticated using (public.quest_member(id));

create function public.quest_initial(p_id uuid,p_settings jsonb) returns jsonb
language sql security definer set search_path = '' as $$
 select jsonb_build_object('id',p_id,'stage',0,'unlocked',0,'revision',0,'createdAt',clock_timestamp(),
 'settings',p_settings,'clocks','{}'::jsonb,'cursors','{}'::jsonb,'fragments','[]'::jsonb,
 'submissions',jsonb_build_object('chirayu','{}'::jsonb,'chavi','{}'::jsonb),
 'ready',jsonb_build_object('chirayu','[]'::jsonb,'chavi','[]'::jsonb),'members',jsonb_build_array('chirayu'));
$$;
revoke all on function public.quest_initial(uuid,jsonb) from public;

create function public.quest_create() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare rid uuid:=gen_random_uuid(); token text:=replace(gen_random_uuid()::text||gen_random_uuid()::text,'-',''); settings jsonb;
begin
 if auth.uid() is null then raise exception 'Sign in anonymously first.'; end if;
 if (select count(*) from public.quest_rooms where host=auth.uid())>=10 then raise exception 'Room limit reached. Reuse one of your existing rooms.'; end if;
 settings:=$defaults${"messages":["Unlimited hugs. No expiry date. Redeemable the moment we reunite.","Being your Chipku is my favourite full-time occupation.","Professional ragebaiting. Amateur attempts at staying mad at you.","Next quest: a new city, two terrible navigators, and your hand in mine.","Every goodbye is one day closer to our next airport hug.","In our little squirrel and chick universe, you are always home.","A slow morning together. No time zones. No countdown to goodbye.","I promise to keep choosing our adventures, especially the ordinary ones."],"durations":{"scavenger":30,"music":60,"drawing":120,"trivia":0},"quiz":[{"question":"A mysterious package arrives at your cabin. It is humming. You…","options":[{"text":"Check who might be missing it before touching it.","weights":[0,0,0,0,2,0,0,0,3,0,0]},{"text":"Work out the pattern in the hum.","weights":[0,0,3,0,0,0,0,2,0,0,0]},{"text":"Open it outside. Adventure has arrived.","weights":[0,0,0,0,0,2,3,0,0,0,0]},{"text":"Listen: perhaps it is trying to tell you something.","weights":[0,0,0,3,0,0,0,0,0,0,2]}]},{"question":"Your quest partner freezes halfway across a rope bridge. What happens next?","options":[{"text":"I stay beside them, for as long as it takes.","weights":[0,3,0,0,0,0,0,0,2,0,0]},{"text":"I make them laugh, then we take one step.","weights":[0,0,0,0,0,0,3,0,0,2,0]},{"text":"I find a safer route using what we have.","weights":[0,0,2,0,0,0,0,3,0,0,0]},{"text":"I tell them I believe in them. Loudly.","weights":[3,0,0,0,2,0,0,0,0,0,0]}]},{"question":"One free afternoon at camp. Where do you disappear?","options":[{"text":"A quiet corner with someone I trust.","weights":[0,0,0,0,2,0,0,0,0,0,3]},{"text":"Somewhere with a project and no instructions.","weights":[0,0,2,0,0,0,0,3,0,0,0]},{"text":"Wherever the music and terrible dancing are.","weights":[0,0,0,2,0,0,0,0,0,3,0]},{"text":"Beyond the path, just to see what is there.","weights":[0,3,0,0,0,0,2,0,0,0,0]}]},{"question":"Your cabin wins a surprise prize. You choose…","options":[{"text":"A feast everyone can come to.","weights":[0,0,0,0,0,0,0,0,3,2,0]},{"text":"A secret passage to anywhere.","weights":[0,0,0,0,0,0,3,0,0,0,2]},{"text":"A chance to learn from a legendary hero.","weights":[0,0,3,0,0,2,0,0,0,0,0]},{"text":"A night beneath a sky that tells stories.","weights":[2,0,0,3,0,0,0,0,0,0,0]}]},{"question":"Someone underestimates your partner. Your response?","options":[{"text":"A very calm, devastatingly precise correction.","weights":[0,0,3,0,0,0,0,0,0,0,2]},{"text":"Stand up for them immediately.","weights":[2,0,0,0,0,3,0,0,0,0,0]},{"text":"Remind my partner who they are in private.","weights":[0,0,0,0,3,0,0,0,2,0,0]},{"text":"Let our next achievement do the talking.","weights":[0,2,0,0,0,0,0,3,0,0,0]}]},{"question":"A magic mirror shows your happiest future. What catches your eye?","options":[{"text":"The people gathered around our table.","weights":[0,0,0,0,2,0,0,0,3,0,0]},{"text":"All the places we have been together.","weights":[0,2,0,0,0,0,3,0,0,0,0]},{"text":"Something beautiful we made ourselves.","weights":[0,0,0,2,0,0,0,3,0,0,0]},{"text":"The fearless person I have become.","weights":[3,0,0,0,0,2,0,0,0,0,0]}]},{"question":"A monster blocks the road but looks utterly exhausted. You…","options":[{"text":"Ask what is wrong. There might be another story.","weights":[0,0,0,0,3,0,0,0,2,0,0]},{"text":"Study what it is protecting.","weights":[0,0,3,0,0,0,0,0,0,0,2]},{"text":"Offer a distraction and slip past.","weights":[0,0,0,0,0,0,3,0,0,2,0]},{"text":"Face it honestly and offer a fair bargain.","weights":[2,0,0,0,0,3,0,0,0,0,0]}]},{"question":"Your partner has had a terrible day. Your instinct?","options":[{"text":"Make their favourite comfort food.","weights":[0,0,0,0,0,0,0,2,3,0,0]},{"text":"Listen without trying to fill the silence.","weights":[0,2,0,0,0,0,0,0,0,0,3]},{"text":"Find one ridiculous thing to laugh about.","weights":[0,0,0,0,0,0,2,0,0,3,0]},{"text":"Make a little surprise just for them.","weights":[0,0,0,3,2,0,0,0,0,0,0]}]},{"question":"The Oracle offers you a gift. You pick…","options":[{"text":"The courage to begin again.","weights":[3,0,0,0,0,2,0,0,0,0,0]},{"text":"The ability to hear what is left unsaid.","weights":[0,3,0,0,2,0,0,0,0,0,0]},{"text":"The wisdom to choose the right question.","weights":[0,0,3,0,0,0,0,0,0,0,2]},{"text":"The skill to make broken things beautiful.","weights":[0,0,0,2,0,0,0,3,0,0,0]}]},{"question":"Your ideal victory celebration includes…","options":[{"text":"A truly chaotic group photograph.","weights":[0,0,0,0,0,0,2,0,0,3,0]},{"text":"A quiet “we did it” and a very long hug.","weights":[0,0,0,0,3,0,0,0,0,0,2]},{"text":"Watching the sunrise after an impossible night.","weights":[0,2,0,3,0,0,0,0,0,0,0]},{"text":"Planning the next impossible thing.","weights":[3,0,2,0,0,0,0,0,0,0,0]}]},{"question":"What would your friends secretly recruit you for?","options":[{"text":"Turning a disaster into a workable plan.","weights":[0,0,3,0,0,0,0,2,0,0,0]},{"text":"Being brave when everyone is scared.","weights":[2,0,0,0,0,3,0,0,0,0,0]},{"text":"Making someone feel they belong.","weights":[0,0,0,0,2,0,0,0,3,0,0]},{"text":"Making a boring day legendary.","weights":[0,0,0,0,0,0,3,0,0,2,0]}]},{"question":"You can leave one thing at camp for future demigods. It is…","options":[{"text":"A map with the dangerous parts marked.","weights":[0,3,2,0,0,0,0,0,0,0,0]},{"text":"A garden that always has something to share.","weights":[0,0,0,2,0,0,0,0,3,0,0]},{"text":"A box of stories, jokes, and terrible advice.","weights":[0,0,0,0,0,0,2,0,0,3,0]},{"text":"A promise carved into stone: you are not alone.","weights":[0,0,0,0,0,2,0,0,0,0,3]}]},{"question":"On a quest, which small moment means the most?","options":[{"text":"Their hand finding mine without looking.","weights":[0,2,0,0,3,0,0,0,0,0,0]},{"text":"The first time our impossible plan works.","weights":[0,0,2,0,0,0,0,3,0,0,0]},{"text":"Laughing so hard we forget to be afraid.","weights":[0,0,0,2,0,0,0,0,0,3,0]},{"text":"Knowing I would choose them again.","weights":[2,0,0,0,0,0,0,0,0,0,3]}]}],"trivia":[{"question":"At the beginning of the 2010 film, which museum teacher turns out to be a Fury?","options":["Mrs Dodds","Mr Brunner","Gabe","Luke"],"answer":0,"explanation":"Mrs Dodds attacks Percy during the museum trip."},{"question":"What is Mr Brunner’s true identity?","options":["A satyr","Chiron, a centaur","Hermes in disguise","A cyclops"],"answer":1,"explanation":"Mr Brunner is Chiron, the centaur who trains demigods."},{"question":"Who is Annabeth’s divine parent?","options":["Hera","Artemis","Athena","Aphrodite"],"answer":2,"explanation":"Annabeth is a daughter of Athena."},{"question":"What everyday object transforms into Percy’s sword?","options":["A watch","A pen","A key","A necklace"],"answer":1,"explanation":"Chiron gives Percy a pen that becomes a sword."},{"question":"Why does Percy set out for the Underworld?","options":["To find a new cabin","To rescue his mother","To steal the Fleece","To visit a casino"],"answer":1,"explanation":"Hades has taken Sally; Percy wants to bring her back."},{"question":"What do the trio collect to escape the Underworld?","options":["Three green pearls","Four silver coins","A golden apple","An enchanted sail"],"answer":0,"explanation":"The film quest takes them to three locations for Persephone’s pearls."},{"question":"Where do they find a pearl in Nashville?","options":["A recording studio","The Parthenon replica","A train station","A riverboat"],"answer":1,"explanation":"A pearl is on the crown of the Athena statue in Nashville’s Parthenon."},{"question":"What defeats the Hydra in the film?","options":["A lightning strike","A bronze net","Medusa’s severed head","A flood"],"answer":2,"explanation":"Grover uses Medusa’s head to turn the Hydra to stone."},{"question":"What makes the trio lose track of time in Las Vegas?","options":["A magical hourglass","Lotus flowers at the casino","A dream from Zeus","Hermes’s shoes"],"answer":1,"explanation":"The lotus flowers keep casino guests distracted while days pass."},{"question":"Where is Zeus’s lightning bolt concealed?","options":["Inside Luke’s shield","Inside a pearl","In Grover’s pipes","Under Athena’s statue"],"answer":0,"explanation":"The bolt is hidden inside the shield Luke gave Percy."},{"question":"Who stays behind when there are too few pearls?","options":["Sally","Annabeth","Percy","Grover"],"answer":3,"explanation":"Grover stays behind so Sally can leave with Percy and Annabeth."},{"question":"Who is revealed to be the lightning thief?","options":["Chiron","Luke","Grover","Poseidon"],"answer":1,"explanation":"Luke stole the bolt to turn the gods against each other."}],"seaTrivia":[{"question":"Who is Tyson to Percy?","options":["His half-brother","His teacher","His uncle","His cabin counsellor"],"answer":0,"explanation":"Tyson is also a son of Poseidon."},{"question":"What threatens the camp’s magical protection?","options":["A broken trident","Thalia’s poisoned tree","A missing chariot","A stolen sword"],"answer":1,"explanation":"Poisoning Thalia’s tree weakens the camp barrier."},{"question":"Which magical object can heal the tree?","options":["The Golden Fleece","Zeus’s shield","A lotus flower","Hermes’s sandals"],"answer":0,"explanation":"The quest is to recover the Golden Fleece."},{"question":"Who guards the Fleece on the island?","options":["Medusa","Polyphemus","Chiron","Atlas"],"answer":1,"explanation":"Polyphemus is the cyclops guarding the Fleece."}]}$defaults$::jsonb;
 insert into public.quest_rooms(id,host,invite,data) values(rid,auth.uid(),token,public.quest_initial(rid,settings));
 insert into public.quest_updates(id) values(rid);
 return jsonb_build_object('id',rid,'invite',token);
end; $$;

create function public.quest_join(p_room uuid,p_invite text) returns void
language plpgsql security definer set search_path = '' as $$
declare r public.quest_rooms;
begin
 if auth.uid() is null then raise exception 'Sign in anonymously first.'; end if;
 select * into r from public.quest_rooms where id=p_room for update;
 if not found or r.invite<>p_invite then raise exception 'The invitation is invalid.'; end if;
 if r.host=auth.uid() then raise exception 'Open Chickni’s invitation in a different browser or private window. This browser holds the host identity.'; end if;
 if r.guest is not null and r.guest<>auth.uid() then raise exception 'Chickni has already joined from another browser. Return using her original browser, or ask Chipku to create a fresh room.'; end if;
 update public.quest_rooms set guest=auth.uid() where id=p_room;
 update public.quest_updates set revision=revision+1 where id=p_room;
end; $$;

create function public.quest_state(p_room uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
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
end; $$;

create function public.quest_act(p_room uuid,p_action jsonb) returns void
language plpgsql security definer set search_path = '' as $$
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
end; $$;

revoke all on function public.quest_create() from public;
revoke all on function public.quest_join(uuid,text) from public;
revoke all on function public.quest_state(uuid) from public;
revoke all on function public.quest_act(uuid,jsonb) from public;
grant execute on function public.quest_create() to authenticated;
grant execute on function public.quest_join(uuid,text) to authenticated;
grant execute on function public.quest_state(uuid) to authenticated;
grant execute on function public.quest_act(uuid,jsonb) to authenticated;

-- Realtime sends revision changes. Polling also repairs a missed event after reconnect.
do $$ begin
 if exists(select 1 from pg_publication where pubname='supabase_realtime') and not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and tablename='quest_updates' and schemaname='public') then
  alter publication supabase_realtime add table public.quest_updates;
 end if;
end $$;
