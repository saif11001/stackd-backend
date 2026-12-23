import { getReviewsService, getReviewByIdService, updateReviewService } from "../../services/admin/reviews.service.js";

export const getReviews = async (req, res) => {
    const reviews = await getReviewsService(req.query.isVisible);
    res.status(200).json({ success: true, reviews });
};

export const getReviewById = async (req, res) => {
    const reviewId = req.params.id;
    const review = await getReviewByIdService(reviewId);
    res.status(200).json({ success: true, review });
};

export const updateReview = async (req, res) => {
    const reviewId = req.params.id;
    const review = await updateReviewService(reviewId, req.body ?? {});
    res.status(200).json({ success: true, review });
};