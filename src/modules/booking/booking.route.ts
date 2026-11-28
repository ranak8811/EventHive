import { Router } from "express";
import { bookingController } from "./booking.controller";
import authMiddleware from "../../middlewares/auth";
import { USER_ROLE } from "../../types";

const router = Router();

router.post(
  "/",
  authMiddleware(USER_ROLE.attendee, USER_ROLE.organizer),
  bookingController.addBooking,
);

export const bookingRoute = router;
