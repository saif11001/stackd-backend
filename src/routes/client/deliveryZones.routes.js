import express from "express";
import { getDeliveryZones, getDeliveryZoneById } from "../../controllers/client/deliveryZones.controller.js";
import { idValidator } from "../../validation/common.js";

const router = express.Router();

router.get('/', getDeliveryZones);

router.get('/:id', idValidator, getDeliveryZoneById);

export default router;