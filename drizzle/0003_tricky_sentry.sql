CREATE TABLE `social_comments` (
	`id` varchar(64) NOT NULL,
	`platform` enum('youtube','facebook') NOT NULL,
	`targetId` varchar(255) NOT NULL,
	`userId` int NOT NULL,
	`userName` varchar(320) NOT NULL,
	`userEmail` varchar(320),
	`parentId` varchar(64),
	`body` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `social_comments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `social_comments_target_created_idx` ON `social_comments` (`targetId`,`createdAt`);
--> statement-breakpoint
CREATE TABLE `social_likes` (
	`id` int AUTO_INCREMENT NOT NULL,
	`platform` enum('youtube','facebook') NOT NULL,
	`targetId` varchar(255) NOT NULL,
	`userId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `social_likes_id` PRIMARY KEY(`id`),
	CONSTRAINT `social_likes_user_target_unique` UNIQUE(`platform`,`targetId`,`userId`)
);
