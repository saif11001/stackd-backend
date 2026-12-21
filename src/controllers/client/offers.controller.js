import { getOffersService, getOfferByIdService } from "../../services/client/offers.service.js";

export const getOffers = async (req, res) => {
    const offers = await getOffersService();
    res.status(200).json({ success: true, offers });
};

export const getOfferById = async (req, res) => {
    const offerId = req.params.id;
    const offer = await getOfferByIdService(offerId);
    res.status(200).json({ success: true, offer });
};