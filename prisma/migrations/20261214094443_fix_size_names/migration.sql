/*
  Warnings:

  - You are about to drop the column `sizes` on the `productsize` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[productId,size]` on the table `ProductSize` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `size` to the `ProductSize` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE `productsize` DROP FOREIGN KEY `ProductSize_productId_fkey`;

-- DropIndex
DROP INDEX `ProductSize_productId_sizes_key` ON `productsize`;

-- AlterTable
ALTER TABLE `productsize` DROP COLUMN `sizes`,
    ADD COLUMN `size` ENUM('SINGLE', 'DOUBLE', 'TRIPLE') NOT NULL;

-- CreateTable
CREATE TABLE `SideItem` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `type` ENUM('FRIES', 'DRINK', 'COMBO') NOT NULL,
    `size` ENUM('ONE_SIZE', 'SMALL', 'MEDIUM', 'LARGE') NOT NULL DEFAULT 'ONE_SIZE',
    `price` DECIMAL(10, 2) NOT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,

    UNIQUE INDEX `SideItem_name_size_key`(`name`, `size`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `ProductSize_productId_size_key` ON `ProductSize`(`productId`, `size`);

-- AddForeignKey
ALTER TABLE `ProductSize` ADD CONSTRAINT `ProductSize_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
