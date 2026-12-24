import express from "express";
import { getReservations, getReservationById, updateReservation } from "../../controllers/admin/reservations.controller.js";
import { idValidator } from "../../validation/common.js";
import { listReservationsValidator, updateReservationValidator } from "../../validation/reservations.validator.js";

const router = express.Router();

router.get('/', listReservationsValidator, getReservations);

router.get('/:id', idValidator, getReservationById);

router.patch('/:id', updateReservationValidator, updateReservation);

export default router;