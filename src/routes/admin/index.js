import express from "express";

import { protect } from "../../middlewares/auth.middleware.js";

import authRoutes from "./auth.routes.js";
import ingredientsRoutes from "./ingredients.routes.js";
import productsRoutes from "./products.routes.js";
import deliveryZonesRoutes from "./deliveryZones.routes.js";
import sideItemsRoutes from "./sideItems.routes.js";
import couponsRoutes from "./coupons.routes.js";
import offersRoutes from "./offers.routes.js";
import ordersRoutes from "./orders.routes.js";
import stockRoutes from "./stock.routes.js";
import reviewsRoutes from "./reviews.routes.js";
import branchesRoutes from "./branches.routes.js";
import reservationsRoutes from "./reservations.routes.js";
import analyticsRoutes from "./analytics.routes.js";

const router = express.Router();

router.use('/auth', authRoutes);

router.use(protect);

router.use('/ingredients', ingredientsRoutes);

router.use('/products', productsRoutes);

router.use('/delivery-zones', deliveryZonesRoutes);

router.use('/side-items', sideItemsRoutes);

router.use('/coupons', couponsRoutes);

router.use('/offers', offersRoutes);

router.use('/orders', ordersRoutes);

router.use('/stock', stockRoutes);

router.use('/reviews', reviewsRoutes);

router.use('/branches', branchesRoutes);

router.use('/reservations', reservationsRoutes);

router.use('/analytics', analyticsRoutes);

export default router;