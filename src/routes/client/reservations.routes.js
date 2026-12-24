import express from "express";
import { createReservation, payReservation, trackReservation, cancelReservation } from "../../controllers/client/reservations.controller.js";

const router = express.Router();

router.post('/', createReservation);

router.post('/pay', payReservation);

router.post('/track', trackReservation);

router.post('/cancel', cancelReservation);

export default router;