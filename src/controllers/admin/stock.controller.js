import { getStockService, updateStockService, getStockLogsService } from "../../services/admin/stock.service.js";

export const getStock = async (req, res) => {
    const stock = await getStockService();
    res.status(200).json({ success: true, stock });
};

export const updateStock = async (req, res) => {
    const item = await updateStockService(req.body ?? {}, req.admin.id);
    res.status(200).json({ success: true, item });
};

export const getStockLogs = async (req, res) => {
    const logs = await getStockLogsService(req.query);
    res.status(200).json({ success: true, logs });
};
