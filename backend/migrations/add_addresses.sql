-- Migration script to create addresses table
-- Run this SQL in your MySQL database

CREATE TABLE IF NOT EXISTS `addresss` (
    `addressId` INT AUTO_INCREMENT PRIMARY KEY,
    `email` VARCHAR(255) NOT NULL,
    `fullName` VARCHAR(255) NOT NULL,
    `phoneNumber` VARCHAR(12) NOT NULL,
    `city` VARCHAR(45) NOT NULL,
    `tower` VARCHAR(45) NOT NULL,
    `villages` VARCHAR(255) NOT NULL,
    `is_default` BOOLEAN DEFAULT FALSE,
    INDEX `idx_address_email` (`email`),
    FOREIGN KEY (`email`) REFERENCES `users`(`email`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add is_default column if not exists
-- ALTER TABLE `addresss` ADD COLUMN `is_default` BOOLEAN DEFAULT FALSE AFTER `villages`;
