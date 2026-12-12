ALTER TABLE "menu_item" ADD COLUMN "show_on_website" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "menu_item" ADD COLUMN "signature" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "menu_item" ADD COLUMN "photo" text;--> statement-breakpoint
ALTER TABLE "menu_item" ADD COLUMN "copy" jsonb;--> statement-breakpoint
CREATE UNIQUE INDEX "menu_item_one_signature_per_category" ON "menu_item" USING btree ("category") WHERE "menu_item"."signature";