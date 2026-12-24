import express from "express";
import { getTodayAnalytics, getWeeklyAnalytics, getProductsAnalytics, getStockAnalytics } from "../../controllers/admin/analytics.controller.js";
import { productsAnalyticsValidator } from "../../validation/analytics.validator.js";

const router = express.Router();

router.get('/today', getTodayAnalytics);

router.get('/weekly', getWeeklyAnalytics);

router.get('/products', productsAnalyticsValidator, getProductsAnalytics);

router.get('/stock', getStockAnalytics);

export default router;