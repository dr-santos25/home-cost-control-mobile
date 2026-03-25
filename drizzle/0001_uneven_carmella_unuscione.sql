CREATE TABLE `family_members` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`monthly_income` decimal(10,2) DEFAULT '0',
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `family_members_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`product_id` int,
	`type` enum('ending_soon','purchase_time','price_increase') NOT NULL,
	`product_type` varchar(255) NOT NULL,
	`message` text NOT NULL,
	`read` int NOT NULL DEFAULT 0,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `products` (
	`id` int AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`product_type` varchar(255) NOT NULL,
	`brand` varchar(255) NOT NULL,
	`category` enum('alimento','limpeza','higiene','outros') NOT NULL,
	`price` decimal(10,2) NOT NULL,
	`quantity` decimal(10,2) NOT NULL,
	`unit` enum('kg','g','litro','ml','unidade','pacote') NOT NULL,
	`store` varchar(255) NOT NULL,
	`purchase_date` date NOT NULL,
	`start_date` date,
	`end_date` date,
	`observations` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `products_id` PRIMARY KEY(`id`)
);
