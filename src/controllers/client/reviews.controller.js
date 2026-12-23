import { createReviewService, getReviewsService } from "../../services/client/reviews.service.js";

export const getReviews = async (req, res) => {
    const reviews = await getReviewsService();
    res.status(200).json({ success: true, reviews });
};

export const createReview = async (req, res) => {
    const review = await createReviewService(req.body ?? {});
    res.status(201).json({ success: true, review });
};