import express from "express";
import { getOrders, getOrderById, updateOrderStatus } from "../../controllers/admin/orders.controller.js";

const router = express.Router();

router.get('/', getOrders);

router.get('/:id', getOrderById);

router.patch('/:id/status', updateOrderStatus);

export default router;