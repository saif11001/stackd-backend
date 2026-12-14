/*
  Warnings:

  - Added the required column `unitCost` to the `OrderItem` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `orderitem` ADD COLUMN `unitCost` DECIMAL(10, 2) NOT NULL;
