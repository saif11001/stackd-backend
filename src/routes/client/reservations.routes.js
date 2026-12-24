import express from "express";
import { createReservation, payReservation, trackReservation, cancelReservation } from "../../controllers/client/reservations.controller.js";
import { createLimiter, trackLimiter } from "../../middlewares/rateLimit.middleware.js";
import {
    createReservationValidator,
    payReservationValidator,
    trackReservationValidator,
    cancelReservationValidator,
} from "../../validation/reservations.validator.js";

const router = express.Router();

router.post('/', createLimiter, createReservationValidator, createReservation);

router.post('/pay', trackLimiter, payReservationValidator, payReservation);

router.post('/track', trackLimiter, trackReservationValidator, trackReservation);

router.post('/cancel', trackLimiter, cancelReservationValidator, cancelReservation);

export default router;