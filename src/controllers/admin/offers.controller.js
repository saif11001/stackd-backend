import { getOffersService, getOfferByIdService, createOfferService, updateOfferService } from "../../services/admin/offers.service.js";

export const getOffers = async (req, res) => {
    const offers = await getOffersService();
    res.status(200).json({ success: true, offers });
};

export const getOfferById = async (req, res) => {
    const offerId = req.params.id;
    const offer = await getOfferByIdService(offerId);
    res.status(200).json({ success: true, offer });
};

export const createOffer = async (req, res) => {
    const offer = await createOfferService(req.body ?? {});
    res.status(201).json({ success: true, offer });
};

export const updateOffer = async (req, res) => {
    const offerId = req.params.id;
    const offer = await updateOfferService(offerId, req.body ?? {});
    res.status(200).json({ success: true, offer });
};