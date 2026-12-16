import { getDeliveryZonesService, getDeliveryZoneByIdService, createDeliveryZoneService, updateDeliveryZoneService } from "../../services/admin/deliveryZones.service.js";

export const getDeliveryZones = async (req, res) => {
    const deliveryZones = await getDeliveryZonesService();
    res.status(200).json({ success: true, deliveryZones });
}

export const getDeliveryZoneById = async (req, res) => {
    const deliveryZoneId = req.params.id;
    const deliveryZone = await getDeliveryZoneByIdService(deliveryZoneId);
    res.status(200).json({ success: true, deliveryZone });
}

export const createDeliveryZone = async (req, res) => {
    const deliveryZone = await createDeliveryZoneService(req.body ?? {});
    res.status(201).json({ success: true, deliveryZone });
}

export const updateDeliveryZone = async (req, res) => {
    const deliveryZoneId = req.params.id;
    const deliveryZone = await updateDeliveryZoneService(deliveryZoneId, req.body ?? {});
    res.status(200).json({ success: true, deliveryZone });
}

