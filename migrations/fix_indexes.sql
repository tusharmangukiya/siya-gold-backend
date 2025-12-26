-- SQL script to fix "Too many keys" error by removing redundant indexes
-- Run this if you're getting the "Too many keys specified; max 64 keys allowed" error
-- 
-- IMPORTANT: 
-- 1. First, check existing indexes: SHOW INDEXES FROM product_reviews;
-- 2. Identify redundant indexes (those on foreign key columns)
-- 3. Run the DROP INDEX commands below (adjust index names if needed)
-- 4. Restart your server

-- Check existing indexes first
SHOW INDEXES FROM product_reviews;
SHOW INDEXES FROM products;

-- Drop redundant indexes from product_reviews table
-- (Foreign keys already create indexes automatically)
-- Note: Adjust index names based on what you see from SHOW INDEXES
-- Common names: product_reviews_product_id, product_reviews_user_id, or auto-generated names

-- Example (uncomment and adjust index names as needed):
-- ALTER TABLE `product_reviews` DROP INDEX `product_reviews_product_id`;
-- ALTER TABLE `product_reviews` DROP INDEX `product_reviews_user_id`;

-- Drop redundant index from products table
-- (Foreign key on category_id already creates an index)
-- Example (uncomment and adjust index name as needed):
-- ALTER TABLE `products` DROP INDEX `products_category_id`;

-- After dropping indexes, verify:
-- SHOW INDEXES FROM product_reviews;
-- SHOW INDEXES FROM products;

