import express from "express";
import { getStock, updateStock, getStockLogs } from "../../controllers/admin/stock.controller.js";

const router = express.Router();

router.get('/', getStock);

router.post('/', updateStock);

router.get('/logs', getStockLogs);

export default router;