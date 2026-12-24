import express from "express";
import { getSideItems, getSideItemById, createSideItem, updateSideItem } from "../../controllers/admin/sideItems.controller.js";
import { idValidator } from "../../validation/common.js";
import { createSideItemValidator, updateSideItemValidator } from "../../validation/sideItems.validator.js";

const router = express.Router();

router.get('/', getSideItems);

router.get('/:id', idValidator, getSideItemById);

router.post('/', createSideItemValidator, createSideItem);

router.patch('/:id', updateSideItemValidator, updateSideItem);

export default router;