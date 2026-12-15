CREATE TABLE `app_content_settings` (
	`key` varchar(64) NOT NULL,
	`content` text NOT NULL,
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `app_content_settings_key` PRIMARY KEY(`key`)
);
