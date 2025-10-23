-- Fix cascade delete for sessions
USE VibeWorkspaceDB;

-- Check current foreign key constraints
SHOW CREATE TABLE Sales;

-- Drop existing foreign key if it exists
ALTER TABLE Sales DROP FOREIGN KEY IF EXISTS FK_Sales_Sessions_SessionId;

-- Add new foreign key with CASCADE delete
ALTER TABLE Sales 
ADD FOREIGN KEY (SessionId) REFERENCES Sessions(Id) 
ON DELETE CASCADE;
