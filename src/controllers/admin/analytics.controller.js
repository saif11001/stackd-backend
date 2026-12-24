import { getTodayAnalyticsService, getWeeklyAnalyticsService, getProductsAnalyticsService, getStockAnalyticsService } from "../../services/admin/analytics.service.js";

export const getTodayAnalytics = async (req, res) => {
    const analytics = await getTodayAnalyticsService();
    res.status(200).json({ success: true, analytics });
};

export const getWeeklyAnalytics = async (req, res) => {
    const analytics = await getWeeklyAnalyticsService();
    res.status(200).json({ success: true, analytics });
};

export const getProductsAnalytics = async (req, res) => {
    const analytics = await getProductsAnalyticsService(req.query);
    res.status(200).json({ success: true, analytics });
};

export const getStockAnalytics = async (req, res) => {
    const analytics = await getStockAnalyticsService();
    res.status(200).json({ success: true, analytics });
};