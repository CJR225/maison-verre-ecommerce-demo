CREATE TABLE "bag_items" (
	"guest_id" uuid NOT NULL,
	"product_id" integer NOT NULL,
	"quantity" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "bag_items_guest_id_product_id_pk" PRIMARY KEY("guest_id","product_id"),
	CONSTRAINT "bag_items_quantity_check" CHECK ("bag_items"."quantity" > 0)
);
--> statement-breakpoint
CREATE TABLE "saved_items" (
	"guest_id" uuid NOT NULL,
	"product_id" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "saved_items_guest_id_product_id_pk" PRIMARY KEY("guest_id","product_id")
);
--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN "details" text[] DEFAULT '{}' NOT NULL;--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN "care" text[] DEFAULT '{}' NOT NULL;--> statement-breakpoint
ALTER TABLE "bag_items" ADD CONSTRAINT "bag_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "saved_items" ADD CONSTRAINT "saved_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;