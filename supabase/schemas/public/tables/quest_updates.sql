CREATE TABLE "public"."quest_updates" (
  "id"       uuid    NOT NULL,
  "revision" integer NOT NULL DEFAULT 0,
  CONSTRAINT "quest_updates_id_fkey" FOREIGN KEY (id) REFERENCES public.quest_rooms(id) ON DELETE CASCADE,
  CONSTRAINT "quest_updates_pkey" PRIMARY KEY (id)
);

ALTER TABLE "public"."quest_updates"
  ENABLE ROW LEVEL SECURITY;

CREATE POLICY "quest_revision_members" ON "public"."quest_updates"
  FOR SELECT
  TO "authenticated"
  USING (public.quest_member(id));

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."quest_updates" TO "service_role";

REVOKE ALL ON TABLE "public"."quest_updates" FROM "authenticated";

GRANT SELECT ON TABLE "public"."quest_updates" TO "authenticated";

REVOKE ALL ON TABLE "public"."quest_updates" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."quest_updates" TO "postgres";

REVOKE ALL ON TABLE "public"."quest_updates" FROM "anon";
