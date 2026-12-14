/*
  Warnings:

  - You are about to drop the `orderitemorder` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[orderItemId,ingredientId]` on the table `OrderItemIngredient` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[orderId,sideItemId]` on the table `OrderSideItem` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `ingredientId` to the `OrderItemIngredient` table without a default value. This is not possible if the table is not empty.
  - Added the required column `orderItemId` to the `OrderItemIngredient` table without a default value. This is not possible if the table is not empty.
  - Added the required column `unitPrice` to the `OrderItemIngredient` table without a default value. This is not possible if the table is not empty.
  - Added the required column `orderId` to the `OrderSideItem` table without a default value. This is not possible if the table is not empty.
  - Added the required column `sideItemId` to the `OrderSideItem` table without a default value. This is not possible if the table is not empty.
  - Added the required column `unitPrice` to the `OrderSideItem` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `order` MODIFY `discount` DECIMAL(10, 2) NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE `orderitemingredient` ADD COLUMN `ingredientId` VARCHAR(191) NOT NULL,
    ADD COLUMN `orderItemId` VARCHAR(191) NOT NULL,
    ADD COLUMN `quantity` INTEGER NOT NULL DEFAULT 1,
    ADD COLUMN `unitPrice` DECIMAL(10, 2) NOT NULL;

-- AlterTable
ALTER TABLE `ordersideitem` ADD COLUMN `orderId` VARCHAR(191) NOT NULL,
    ADD COLUMN `quantity` INTEGER NOT NULL DEFAULT 1,
    ADD COLUMN `sideItemId` VARCHAR(191) NOT NULL,
    ADD COLUMN `unitPrice` DECIMAL(10, 2) NOT NULL;

-- DropTable
DROP TABLE `orderitemorder`;

-- CreateTable
CREATE TABLE `OrderItem` (
    `id` VARCHAR(191) NOT NULL,
    `quantity` INTEGER NOT NULL DEFAULT 1,
    `unitPrice` DECIMAL(10, 2) NOT NULL,
    `orderId` VARCHAR(191) NOT NULL,
    `productSizeId` VARCHAR(191) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `OrderItemIngredient_orderItemId_ingredientId_key` ON `OrderItemIngredient`(`orderItemId`, `ingredientId`);

-- CreateIndex
CREATE UNIQUE INDEX `OrderSideItem_orderId_sideItemId_key` ON `OrderSideItem`(`orderId`, `sideItemId`);

-- AddForeignKey
ALTER TABLE `OrderItem` ADD CONSTRAINT `OrderItem_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `Order`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OrderItem` ADD CONSTRAINT `OrderItem_productSizeId_fkey` FOREIGN KEY (`productSizeId`) REFERENCES `ProductSize`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OrderItemIngredient` ADD CONSTRAINT `OrderItemIngredient_orderItemId_fkey` FOREIGN KEY (`orderItemId`) REFERENCES `OrderItem`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OrderItemIngredient` ADD CONSTRAINT `OrderItemIngredient_ingredientId_fkey` FOREIGN KEY (`ingredientId`) REFERENCES `Ingredient`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OrderSideItem` ADD CONSTRAINT `OrderSideItem_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `Order`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OrderSideItem` ADD CONSTRAINT `OrderSideItem_sideItemId_fkey` FOREIGN KEY (`sideItemId`) REFERENCES `SideItem`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
