/*
  Warnings:

  - You are about to drop the column `coast` on the `ingredient` table. All the data in the column will be lost.
  - You are about to drop the column `size` on the `productsize` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[productId,sizes]` on the table `ProductSize` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `cost` to the `Ingredient` table without a default value. This is not possible if the table is not empty.
  - Added the required column `sizes` to the `ProductSize` table without a default value. This is not possible if the table is not empty.
  - Made the column `productId` on table `productsize` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE `productsize` DROP FOREIGN KEY `ProductSize_productId_fkey`;

-- DropIndex
DROP INDEX `ProductSize_productId_size_key` ON `productsize`;

-- AlterTable
ALTER TABLE `ingredient` DROP COLUMN `coast`,
    ADD COLUMN `cost` DECIMAL(10, 2) NOT NULL;

-- AlterTable
ALTER TABLE `productsize` DROP COLUMN `size`,
    ADD COLUMN `sizes` ENUM('SINGLE', 'DOUBLE', 'TRIPLE') NOT NULL,
    MODIFY `productId` VARCHAR(191) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX `ProductSize_productId_sizes_key` ON `ProductSize`(`productId`, `sizes`);

-- AddForeignKey
ALTER TABLE `ProductSize` ADD CONSTRAINT `ProductSize_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
