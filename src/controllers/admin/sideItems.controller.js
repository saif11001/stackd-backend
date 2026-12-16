import { getSideItemsService, getSideItemByIdService, createSideItemService, updateSideItemService } from "../../services/admin/sideItems.service.js";

export const getSideItems = async (req, res) => {
    const sideItems = await getSideItemsService();
    res.status(200).json({ success: true, sideItems });
};

export const getSideItemById = async (req, res) => {
    const sideItemId = req.params.id;
    const sideItem = await getSideItemByIdService(sideItemId);
    res.status(200).json({ success: true, sideItem });
};

export const createSideItem = async (req, res) => {
    const sideItem = await createSideItemService(req.body ?? {});
    res.status(201).json({ success: true, sideItem });
};

export const updateSideItem = async (req, res) => {
    const sideItemId = req.params.id;
    const sideItem = await updateSideItemService(sideItemId, req.body ?? {});
    res.status(200).json({ success: true, sideItem });
};