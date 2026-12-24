import express from "express";
import { getSideItems, getSideItemById } from "../../controllers/client/sideItems.controller.js";
import { idValidator } from "../../validation/common.js";

const router = express.Router();

router.get('/', getSideItems);

router.get('/:id', idValidator, getSideItemById);

export default router;