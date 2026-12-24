import express from "express";
import { getTodayAnalytics, getWeeklyAnalytics, getProductsAnalytics, getStockAnalytics } from "../../controllers/admin/analytics.controller.js";

const router = express.Router();

router.get('/today', getTodayAnalytics);

router.get('/weekly', getWeeklyAnalytics);

router.get('/products', getProductsAnalytics);

router.get('/stock', getStockAnalytics);

export default router;