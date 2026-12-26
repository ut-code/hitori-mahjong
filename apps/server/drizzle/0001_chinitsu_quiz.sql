CREATE TABLE `chinitsu_quiz` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`kind` text NOT NULL,
	`tehai` text NOT NULL,
	`answer` text,
	`is_correct` integer,
	`created_at` integer NOT NULL,
	`answered_at` integer,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `chinitsu_quiz_user_id_idx` ON `chinitsu_quiz` (`user_id`,`kind`);