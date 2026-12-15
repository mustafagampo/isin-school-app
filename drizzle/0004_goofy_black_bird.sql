CREATE TABLE `album_views` (
	`id` int AUTO_INCREMENT NOT NULL,
	`albumId` varchar(128) NOT NULL,
	`viewedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `album_views_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `album_views_album_idx` ON `album_views` (`albumId`,`viewedAt`);