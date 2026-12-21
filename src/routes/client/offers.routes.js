import express from "express";
import { getOfferById, getOffers } from "../../controllers/client/offers.controller.js";

const router = express.Router();

router.get('/', getOffers);

router.get('/:id', getOfferById);

export default router;