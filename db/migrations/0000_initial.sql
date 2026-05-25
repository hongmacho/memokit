CREATE TABLE `notes` (
  `id` text PRIMARY KEY NOT NULL,
  `title` text NOT NULL,
  `content` text DEFAULT '' NOT NULL,
  `is_pinned` integer DEFAULT false NOT NULL,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `tags` (
  `id` text PRIMARY KEY NOT NULL,
  `name` text NOT NULL,
  `color` text DEFAULT '#6366f1' NOT NULL,
  `created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tags_name_unique` ON `tags` (`name`);
--> statement-breakpoint
CREATE TABLE `note_tags` (
  `note_id` text NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
  `tag_id` text NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (`note_id`, `tag_id`)
);
