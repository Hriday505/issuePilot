CREATE TABLE "issue_triage" (
	"id" serial PRIMARY KEY NOT NULL,
	"issue_id" integer NOT NULL,
	"version" text NOT NULL,
	"summary" text NOT NULL,
	"category" text NOT NULL,
	"labels" jsonb NOT NULL,
	"needs_more_info" boolean NOT NULL,
	"model_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "issue_triage" ADD CONSTRAINT "issue_triage_issue_id_issues_id_fk" FOREIGN KEY ("issue_id") REFERENCES "public"."issues"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "issue_triage_issue_version_idx" ON "issue_triage" USING btree ("issue_id","version");