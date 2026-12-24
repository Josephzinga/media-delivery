-- Synchronisation du schéma avec le modèle Prisma actuel (sans réinitialisation)

-- AlterTable
ALTER TABLE "Page" DROP COLUMN IF EXISTS "publishAt",
DROP COLUMN IF EXISTS "unpublishAt";

-- AlterTable
ALTER TABLE "Realisation" ALTER COLUMN "sortOrder" DROP NOT NULL;

-- Conversion du résumé Service (TEXT -> JSONB Tiptap) en conservant les textes existants
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'Service'
      AND column_name = 'summary'
      AND data_type = 'text'
  ) THEN
    ALTER TABLE "Service"
      ALTER COLUMN "summary" TYPE JSONB
      USING CASE
        WHEN "summary" IS NULL OR btrim("summary") = '' THEN NULL
        ELSE jsonb_build_object(
          'type', 'doc',
          'content', jsonb_build_array(
            jsonb_build_object(
              'type', 'paragraph',
              'content', jsonb_build_array(
                jsonb_build_object('type', 'text', 'text', "summary")
              )
            )
          )
        )
      END;
  END IF;
END $$;
