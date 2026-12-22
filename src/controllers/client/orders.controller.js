import { createOrderService } from "../../services/client/orders.service.js";

export const createOrder = async (req, res) => {
    const order = await createOrderService(req.body ?? {});
    res.status(201).json({ success: true, order });
};