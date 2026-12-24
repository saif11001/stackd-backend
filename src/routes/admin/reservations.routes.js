import express from "express";
import { getReservations, getReservationById, updateReservation } from "../../controllers/admin/reservations.controller.js";

const router = express.Router();

router.get('/', getReservations);

router.get('/:id', getReservationById);

router.patch('/:id', updateReservation);

export default router;