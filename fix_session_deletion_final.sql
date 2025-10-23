-- Fix session deletion with sales - Final Solution
USE VibeWorkspaceDB;

-- Step 1: Check current foreign key constraints
SHOW CREATE TABLE Sales;

-- Step 2: Drop the existing foreign key constraint
-- Replace 'FK_Sales_Sessions_SessionId' with the actual constraint name from Step 1
ALTER TABLE Sales DROP FOREIGN KEY FK_Sales_Sessions_SessionId;

-- Step 3: Add new foreign key with CASCADE delete
ALTER TABLE Sales 
ADD FOREIGN KEY (SessionId) REFERENCES Sessions(Id) 
ON DELETE CASCADE;

-- Step 4: Verify the change
SHOW CREATE TABLE Sales;
