import express from "express";
import { createOrder, trackOrder } from "../../controllers/client/orders.controller.js";

const router = express.Router();

router.post('/', createOrder);

router.post('/track', trackOrder);

export default router;