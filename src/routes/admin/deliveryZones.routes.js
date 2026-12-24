import express from "express";
import { getDeliveryZones, getDeliveryZoneById, createDeliveryZone, updateDeliveryZone } from "../../controllers/admin/deliveryZones.controller.js";
import { idValidator } from "../../validation/common.js";
import { createDeliveryZoneValidator, updateDeliveryZoneValidator } from "../../validation/deliveryZones.validator.js";

const router = express.Router();

router.get('/', getDeliveryZones);

router.get('/:id', idValidator, getDeliveryZoneById);

router.post('/', createDeliveryZoneValidator, createDeliveryZone);

router.patch('/:id', updateDeliveryZoneValidator, updateDeliveryZone);

export default router;