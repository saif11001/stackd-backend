import { getReservationsService, getReservationByIdService, updateReservationService } from "../../services/admin/reservations.service.js";

export const getReservations = async (req, res) => {
    const reservations = await getReservationsService(req.query);
    res.status(200).json({ success: true, reservations });
};

export const getReservationById = async (req, res) => {
    const reservationId = req.params.id;
    const reservation = await getReservationByIdService(reservationId);
    res.status(200).json({ success: true, reservation });
};

export const updateReservation = async (req, res) => {
    const reservationId = req.params.id;
    const reservation = await updateReservationService(reservationId, req.body ?? {});
    res.status(200).json({ success: true, reservation });
};