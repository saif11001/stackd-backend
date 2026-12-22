-- CreateTable
CREATE TABLE `ReviewItem` (
    `id` VARCHAR(191) NOT NULL,
    `rating` INTEGER NOT NULL,
    `reviewId` VARCHAR(191) NOT NULL,
    `productId` VARCHAR(191) NOT NULL,

    INDEX `ReviewItem_productId_idx`(`productId`),
    UNIQUE INDEX `ReviewItem_reviewId_productId_key`(`reviewId`, `productId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `ReviewItem` ADD CONSTRAINT `ReviewItem_reviewId_fkey` FOREIGN KEY (`reviewId`) REFERENCES `Review`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ReviewItem` ADD CONSTRAINT `ReviewItem_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
