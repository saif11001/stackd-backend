import { getOrdersService, getOrderByIdService, updateOrderStatusService } from "../../services/admin/orders.service.js";

export const getOrders = async (req, res) => {
    const orders = await getOrdersService(req.query.status);
    res.status(200).json({ success: true, orders });
};

export const getOrderById = async (req, res) => {
    const orderId = req.params.id;
    const order = await getOrderByIdService(orderId);
    res.status(200).json({ success: true, order });
};

export const updateOrderStatus = async (req, res) => {
    const orderId = req.params.id;
    const order = await updateOrderStatusService(orderId, req.body ?? {}, req.admin.id);
    res.status(200).json({ success: true, order });
};