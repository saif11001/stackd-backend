import express from "express";
import { getDeliveryZones, getDeliveryZoneById, createDeliveryZone, updateDeliveryZone } from "../../controllers/admin/deliveryZones.controller.js";

const router = express.Router();

router.get('/', getDeliveryZones)

router.get("/:id", getDeliveryZoneById)

router.post("/", createDeliveryZone)

router.patch("/:id", updateDeliveryZone)

export default router;