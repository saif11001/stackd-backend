import express from "express";
import { getOffers, getOfferById } from "../../controllers/client/offers.controller.js";
import { idValidator } from "../../validation/common.js";

const router = express.Router();

router.get('/', getOffers);

router.get('/:id', idValidator, getOfferById);

export default router;