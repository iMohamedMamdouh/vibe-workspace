-- Fix cascade delete for sales when deleting sessions
USE VibeWorkspaceDB;

-- Drop existing foreign key constraint
ALTER TABLE Sales DROP FOREIGN KEY IF EXISTS FK_Sales_Sessions_SessionId;

-- Add new foreign key with CASCADE delete
ALTER TABLE Sales 
ADD FOREIGN KEY (SessionId) REFERENCES Sessions(Id) 
ON DELETE CASCADE;

-- Verify the change
SHOW CREATE TABLE Sales;
