import express from "express";
import { getStock, updateStock, getStockLogs } from "../../controllers/admin/stock.controller.js";
import { updateStockValidator, stockLogsValidator } from "../../validation/stock.validator.js";

const router = express.Router();

router.get('/', getStock);

router.post('/', updateStockValidator, updateStock);

router.get('/logs', stockLogsValidator, getStockLogs);

export default router;