-- Fix session deletion with sales
USE VibeWorkspaceDB;

-- First, check the current foreign key constraints
SHOW CREATE TABLE Sales;

-- Drop the existing foreign key constraint (replace with actual name from above)
-- ALTER TABLE Sales DROP FOREIGN KEY FK_Sales_Sessions_SessionId;

-- Add new foreign key with CASCADE delete
ALTER TABLE Sales 
ADD FOREIGN KEY (SessionId) REFERENCES Sessions(Id) 
ON DELETE CASCADE;
