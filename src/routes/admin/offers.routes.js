import express from "express";
import { getOffers, getOfferById, createOffer, updateOffer } from "../../controllers/admin/offers.controller.js";
import { idValidator } from "../../validation/common.js";
import { createOfferValidator, updateOfferValidator } from "../../validation/offers.validator.js";

const router = express.Router();

router.get('/', getOffers);

router.get('/:id', idValidator, getOfferById);

router.post('/', createOfferValidator, createOffer);

router.patch('/:id', updateOfferValidator, updateOffer);

export default router;