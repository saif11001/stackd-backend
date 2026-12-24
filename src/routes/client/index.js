import express from "express";

import ingredientsRoutes from './ingredients.routes.js';
import productsRoutes from './products.routes.js';
import deliveryZonesRoutes from './deliveryZones.routes.js';
import sideItemsRoutes from './sideItems.routes.js';
import couponsRoutes from './coupons.routes.js';
import offersRoutes from './offers.routes.js';
import ordersRoutes from './orders.routes.js';
import reviewsRoutes from './reviews.routes.js';
import branchesRoutes from './branches.routes.js';
import reservationsRoutes from './reservations.routes.js';

const router = express.Router();

router.use('/ingredients', ingredientsRoutes);

router.use('/products', productsRoutes);

router.use('/delivery-zones', deliveryZonesRoutes);

router.use('/side-items', sideItemsRoutes);

router.use('/coupons', couponsRoutes);

router.use('/offers', offersRoutes);

router.use('/orders', ordersRoutes);

router.use('/reviews', reviewsRoutes);

router.use('/branches', branchesRoutes);

router.use('/reservations', reservationsRoutes);

export default router;