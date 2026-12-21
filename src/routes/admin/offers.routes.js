import express from "express";
import { getOffers, getOfferById, createOffer, updateOffer } from "../../controllers/admin/offers.controller.js";

const router = express.Router();

router.get('/', getOffers);

router.get('/:id', getOfferById);

router.post('/', createOffer);

router.patch('/:id', updateOffer);

export default router;