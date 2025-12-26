-- SQL script to manually add OTP verification fields to users table
-- Run this if you prefer to add columns manually instead of using Sequelize sync

ALTER TABLE `users` 
ADD COLUMN `isVerified` BOOLEAN DEFAULT FALSE COMMENT 'Email verification status' AFTER `isActive`,
ADD COLUMN `otp` VARCHAR(255) NULL COMMENT 'OTP for email verification' AFTER `isVerified`,
ADD COLUMN `otpExpiry` DATETIME NULL COMMENT 'OTP expiration time' AFTER `otp`;

-- Verify the columns were added
-- DESCRIBE users;

