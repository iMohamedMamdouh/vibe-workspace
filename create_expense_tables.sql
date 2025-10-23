-- Create ExpenseCategories table
CREATE TABLE IF NOT EXISTS `ExpenseCategories` (
    `Id` int NOT NULL AUTO_INCREMENT,
    `Name` varchar(100) NOT NULL,
    `CreatedDate` datetime(6) NOT NULL,
    PRIMARY KEY (`Id`),
    UNIQUE KEY `IX_ExpenseCategories_Name` (`Name`)
) CHARACTER SET utf8mb4;

-- Create Expenses table
CREATE TABLE IF NOT EXISTS `Expenses` (
    `Id` int NOT NULL AUTO_INCREMENT,
    `CategoryId` int NOT NULL,
    `Description` varchar(200) NOT NULL,
    `Amount` decimal(10,2) NOT NULL,
    `Date` datetime(6) NOT NULL,
    `Notes` varchar(500) NULL,
    `CreatedBy` int NOT NULL,
    `CreatedDate` datetime(6) NOT NULL,
    PRIMARY KEY (`Id`),
    KEY `IX_Expenses_CategoryId` (`CategoryId`),
    CONSTRAINT `FK_Expenses_ExpenseCategories_CategoryId` FOREIGN KEY (`CategoryId`) REFERENCES `ExpenseCategories` (`Id`) ON DELETE RESTRICT
) CHARACTER SET utf8mb4;

-- Insert default expense categories
INSERT IGNORE INTO `ExpenseCategories` (`Name`, `CreatedDate`) VALUES
('Rent', NOW()),
('Electricity Bill', NOW()),
('Internet Bill', NOW()),
('Supplies', NOW()),
('Maintenance', NOW()),
('Others', NOW());
