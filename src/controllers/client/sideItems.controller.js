import { getSideItemsService, getSideItemByIdService } from "../../services/client/sideItems.service.js";

export const getSideItems = async (req, res) => {
    const sideItems = await getSideItemsService();
    res.status(200).json({ success: true, sideItems });
};

export const getSideItemById = async (req, res) => {
    const sideItemId = req.params.id;
    const sideItem = await getSideItemByIdService(sideItemId);
    res.status(200).json({ success: true, sideItem });
};