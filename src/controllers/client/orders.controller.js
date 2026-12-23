import { createOrderService, trackOrderService } from "../../services/client/orders.service.js";

export const createOrder = async (req, res) => {
    const order = await createOrderService(req.body ?? {});
    res.status(201).json({ success: true, order });
};

export const trackOrder = async (req, res) => {
    const order = await trackOrderService(req.body ?? {});
    res.status(200).json({ success: true, order });
};