import { Router } from "express";
import { eventController } from "./event.controller";
import authMiddleware from "../../middlewares/auth";
import { USER_ROLE } from "../../types";

const router = Router();

router.post(
  "/",
  authMiddleware(USER_ROLE.organizer),
  eventController.createEvent,
);

router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getSingleEvent);

export const eventRoute = router;
