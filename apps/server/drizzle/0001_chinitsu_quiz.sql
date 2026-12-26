CREATE TABLE `chinitsu_answer` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`question_id` text NOT NULL,
	`answer` text NOT NULL,
	`is_correct` integer NOT NULL,
	`answered_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`question_id`) REFERENCES `chinitsu_question`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `chinitsu_answer_question_id_idx` ON `chinitsu_answer` (`question_id`);--> statement-breakpoint
CREATE TABLE `chinitsu_question` (
	`id` text PRIMARY KEY NOT NULL,
	`kind` text NOT NULL,
	`tehai` text NOT NULL,
	`furo` text NOT NULL
);
