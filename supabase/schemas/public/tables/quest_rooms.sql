CREATE TABLE "public"."quest_rooms" (
  "id"         uuid                     NOT NULL DEFAULT gen_random_uuid(),
  "host"       uuid                     NOT NULL,
  "guest"      uuid,
  "invite"     text                     NOT NULL,
  "data"       jsonb                    NOT NULL,
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "quest_rooms_guest_fkey" FOREIGN KEY (guest) REFERENCES auth.users(id) ON DELETE SET NULL,
  CONSTRAINT "quest_rooms_host_fkey" FOREIGN KEY (host) REFERENCES auth.users(id) ON DELETE CASCADE,
  CONSTRAINT "quest_rooms_pkey" PRIMARY KEY (id)
);

ALTER TABLE "public"."quest_rooms"
  ENABLE ROW LEVEL SECURITY;

CREATE INDEX quest_rooms_host_idx ON public.quest_rooms USING btree (host);

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."quest_rooms" TO "service_role";

REVOKE ALL ON TABLE "public"."quest_rooms" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."quest_rooms" TO "postgres";

REVOKE ALL ON TABLE "public"."quest_rooms" FROM "anon", "authenticated";
