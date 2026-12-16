import express from "express";
import { getSideItems, getSideItemById } from "../../controllers/client/sideItems.controller.js";

const router = express.Router();

router.get('/', getSideItems);

router.get('/:id', getSideItemById);

export default router;