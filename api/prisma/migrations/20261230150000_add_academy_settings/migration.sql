-- CreateTable
CREATE TABLE "academy_settings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "default_due_day_start" INTEGER NOT NULL DEFAULT 1,
    "default_due_day_end" INTEGER NOT NULL DEFAULT 5,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "academy_settings_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "academy_settings_singleton_chk" CHECK ("id" = 1),
    CONSTRAINT "academy_settings_due_days_chk" CHECK ("default_due_day_start" >= 1 AND "default_due_day_end" <= 28 AND "default_due_day_start" <= "default_due_day_end")
);

INSERT INTO "academy_settings" ("id", "default_due_day_start", "default_due_day_end", "updated_at")
VALUES (1, 1, 5, CURRENT_TIMESTAMP)
ON CONFLICT ("id") DO NOTHING;
