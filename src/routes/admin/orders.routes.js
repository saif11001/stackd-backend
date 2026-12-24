import express from "express";
import { getOrders, getOrderById, updateOrderStatus } from "../../controllers/admin/orders.controller.js";
import { idValidator } from "../../validation/common.js";
import { listOrdersValidator, updateOrderStatusValidator } from "../../validation/orders.validator.js";

const router = express.Router();

router.get('/', listOrdersValidator, getOrders);

router.get('/:id', idValidator, getOrderById);

router.patch('/:id/status', updateOrderStatusValidator, updateOrderStatus);

export default router;