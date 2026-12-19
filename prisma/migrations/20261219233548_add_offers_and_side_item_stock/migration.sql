-- DropForeignKey
ALTER TABLE `offer` DROP FOREIGN KEY `Offer_productSizeId_fkey`;

-- DropForeignKey
ALTER TABLE `orderoffer` DROP FOREIGN KEY `OrderOffer_orderId_fkey`;

-- DropForeignKey
ALTER TABLE `stocklog` DROP FOREIGN KEY `StockLog_ingredientId_fkey`;

-- DropIndex
DROP INDEX `Offer_productSizeId_fkey` ON `offer`;

-- DropIndex
DROP INDEX `OrderOffer_orderId_offerId_key` ON `orderoffer`;

-- AlterTable
ALTER TABLE `offer` DROP COLUMN `bundlePrice`,
    DROP COLUMN `buyQuantity`,
    DROP COLUMN `freeQuantity`,
    DROP COLUMN `productSizeId`,
    ADD COLUMN `allowCoupon` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    ADD COLUMN `daysOfWeek` JSON NULL,
    ADD COLUMN `endTime` VARCHAR(191) NULL,
    ADD COLUMN `maxUses` INTEGER NULL,
    ADD COLUMN `maxUsesPerDay` INTEGER NULL,
    ADD COLUMN `oncePerPhone` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `startTime` VARCHAR(191) NULL,
    ADD COLUMN `updatedAt` DATETIME(3) NOT NULL,
    ADD COLUMN `usedCount` INTEGER NOT NULL DEFAULT 0,
    MODIFY `type` ENUM('TIMED', 'BUY_GET', 'QUANTITY') NOT NULL;

-- AlterTable
ALTER TABLE `orderoffer` DROP COLUMN `discountAmount`,
    DROP COLUMN `timesApplied`,
    ADD COLUMN `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    ADD COLUMN `offerItemId` VARCHAR(191) NULL,
    ADD COLUMN `quantity` INTEGER NOT NULL DEFAULT 1,
    ADD COLUMN `title` VARCHAR(191) NOT NULL,
    ADD COLUMN `unitCost` DECIMAL(10, 2) NOT NULL,
    ADD COLUMN `unitDiscount` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    ADD COLUMN `unitGiftCost` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    ADD COLUMN `unitPrice` DECIMAL(10, 2) NOT NULL;

-- AlterTable
ALTER TABLE `ordersideitem` ADD COLUMN `unitCost` DECIMAL(10, 2) NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE `sideitem` ADD COLUMN `cost` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    ADD COLUMN `lowStockAlert` INTEGER NOT NULL DEFAULT 10,
    ADD COLUMN `stock` INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE `stocklog` ADD COLUMN `sideItemId` VARCHAR(191) NULL,
    MODIFY `ingredientId` VARCHAR(191) NULL;

-- CreateTable
CREATE TABLE `SideItemComponent` (
    `id` VARCHAR(191) NOT NULL,
    `quantity` INTEGER NOT NULL DEFAULT 1,
    `comboId` VARCHAR(191) NOT NULL,
    `componentId` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `SideItemComponent_comboId_componentId_key`(`comboId`, `componentId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `OfferItem` (
    `id` VARCHAR(191) NOT NULL,
    `quantity` INTEGER NOT NULL DEFAULT 1,
    `discountType` ENUM('PERCENT', 'FIXED') NULL,
    `discountValue` DECIMAL(10, 2) NULL,
    `offerId` VARCHAR(191) NOT NULL,
    `productSizeId` VARCHAR(191) NOT NULL,
    `sideItemId` VARCHAR(191) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `OfferGift` (
    `id` VARCHAR(191) NOT NULL,
    `quantity` INTEGER NOT NULL DEFAULT 1,
    `offerId` VARCHAR(191) NOT NULL,
    `productSizeId` VARCHAR(191) NULL,
    `sideItemId` VARCHAR(191) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `Offer_isActive_expiresAt_idx` ON `Offer`(`isActive`, `expiresAt`);

-- CreateIndex
CREATE INDEX `OrderOffer_orderId_idx` ON `OrderOffer`(`orderId`);

-- CreateIndex
CREATE INDEX `OrderOffer_offerId_createdAt_idx` ON `OrderOffer`(`offerId`, `createdAt`);

-- CreateIndex
CREATE INDEX `StockLog_sideItemId_createdAt_idx` ON `StockLog`(`sideItemId`, `createdAt`);

-- AddForeignKey
ALTER TABLE `SideItemComponent` ADD CONSTRAINT `SideItemComponent_comboId_fkey` FOREIGN KEY (`comboId`) REFERENCES `SideItem`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `SideItemComponent` ADD CONSTRAINT `SideItemComponent_componentId_fkey` FOREIGN KEY (`componentId`) REFERENCES `SideItem`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OfferItem` ADD CONSTRAINT `OfferItem_offerId_fkey` FOREIGN KEY (`offerId`) REFERENCES `Offer`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OfferItem` ADD CONSTRAINT `OfferItem_productSizeId_fkey` FOREIGN KEY (`productSizeId`) REFERENCES `ProductSize`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OfferItem` ADD CONSTRAINT `OfferItem_sideItemId_fkey` FOREIGN KEY (`sideItemId`) REFERENCES `SideItem`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OfferGift` ADD CONSTRAINT `OfferGift_offerId_fkey` FOREIGN KEY (`offerId`) REFERENCES `Offer`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OfferGift` ADD CONSTRAINT `OfferGift_productSizeId_fkey` FOREIGN KEY (`productSizeId`) REFERENCES `ProductSize`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OfferGift` ADD CONSTRAINT `OfferGift_sideItemId_fkey` FOREIGN KEY (`sideItemId`) REFERENCES `SideItem`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OrderOffer` ADD CONSTRAINT `OrderOffer_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `Order`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OrderOffer` ADD CONSTRAINT `OrderOffer_offerItemId_fkey` FOREIGN KEY (`offerItemId`) REFERENCES `OfferItem`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `StockLog` ADD CONSTRAINT `StockLog_ingredientId_fkey` FOREIGN KEY (`ingredientId`) REFERENCES `Ingredient`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `StockLog` ADD CONSTRAINT `StockLog_sideItemId_fkey` FOREIGN KEY (`sideItemId`) REFERENCES `SideItem`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;