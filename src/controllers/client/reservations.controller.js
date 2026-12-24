import { createReservationService, payReservationService, trackReservationService, cancelReservationService } from "../../services/client/reservations.service.js";

export const createReservation = async (req, res) => {
    const reservation = await createReservationService(req.body ?? {});
    res.status(201).json({ success: true, reservation });
};

export const payReservation = async (req, res) => {
    const reservation = await payReservationService(req.body ?? {});
    res.status(200).json({ success: true, reservation });
};

export const trackReservation = async (req, res) => {
    const reservation = await trackReservationService(req.body ?? {});
    res.status(200).json({ success: true, reservation });
};

export const cancelReservation = async (req, res) => {
    const reservation = await cancelReservationService(req.body ?? {});
    res.status(200).json({ success: true, reservation });
};