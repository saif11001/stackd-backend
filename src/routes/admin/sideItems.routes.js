import express from "express";
import { getSideItems, getSideItemById, createSideItem, updateSideItem } from "../../controllers/admin/sideItems.controller.js";

const router = express.Router();

router.get('/', getSideItems);

router.get('/:id', getSideItemById);

router.post('/', createSideItem);

router.patch('/:id', updateSideItem);

export default router;