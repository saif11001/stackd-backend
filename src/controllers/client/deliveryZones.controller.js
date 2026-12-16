import { getDeliveryZonesService, getDeliveryZoneByIdService } from "../../services/client/deliveryZones.service.js";

export const getDeliveryZones = async (req, res) => {
    const deliveryZones = await getDeliveryZonesService();
    res.status(200).json({ success: true, deliveryZones });
};

export const getDeliveryZoneById = async (req, res) => {
    const deliveryZoneId = req.params.id;
    const deliveryZone = await getDeliveryZoneByIdService(deliveryZoneId);
    res.status(200).json({ success: true, deliveryZone });
};