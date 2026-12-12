CREATE TABLE "dish_photo" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"menu_item_id" text NOT NULL,
	"data" "bytea" NOT NULL,
	"content_type" text NOT NULL,
	"width" integer NOT NULL,
	"height" integer NOT NULL,
	"byte_size" integer NOT NULL,
	"uploaded_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "menu_item" ADD COLUMN "photo_id" uuid;--> statement-breakpoint
ALTER TABLE "dish_photo" ADD CONSTRAINT "dish_photo_menu_item_id_menu_item_id_fk" FOREIGN KEY ("menu_item_id") REFERENCES "public"."menu_item"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "dish_photo" ADD CONSTRAINT "dish_photo_uploaded_by_user_id_fk" FOREIGN KEY ("uploaded_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "dish_photo_menu_item_idx" ON "dish_photo" USING btree ("menu_item_id");--> statement-breakpoint
ALTER TABLE "menu_item" ADD CONSTRAINT "menu_item_photo_id_dish_photo_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."dish_photo"("id") ON DELETE set null ON UPDATE no action;