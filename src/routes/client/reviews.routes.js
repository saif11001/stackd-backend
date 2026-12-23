import express from "express";
import { createReview, getReviews } from "../../controllers/client/reviews.controller.js";

const router = express.Router();

router.get('/', getReviews);

router.post('/', createReview);

export default router;