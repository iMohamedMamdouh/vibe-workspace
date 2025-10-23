-- Fix Foreign Key constraints to allow session deletion with sales
USE VibeWorkspaceDB;

-- First, let's check what foreign key constraints exist
SHOW CREATE TABLE Sales;

-- Drop existing foreign key constraint (replace with actual constraint name)
-- ALTER TABLE Sales DROP FOREIGN KEY FK_Sales_Sessions_SessionId;

-- Add new foreign key constraint with CASCADE delete
ALTER TABLE Sales 
ADD CONSTRAINT FK_Sales_Sessions_SessionId 
FOREIGN KEY (SessionId) REFERENCES Sessions(Id) 
ON DELETE CASCADE;
