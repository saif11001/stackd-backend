import express from "express";
import { getDeliveryZones, getDeliveryZoneById } from "../../controllers/client/deliveryZones.controller.js";

const router = express.Router();

router.get('/', getDeliveryZones);

router.get('/:id', getDeliveryZoneById);

export default router;