import { pool } from "../../config/db";
import AppError from "../../utils/AppError";
import type { IEvent } from "./event.interface";

const createEventIntoDB = async (payload: IEvent, organizerId: number) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  if (
    typeof total_seats !== "number" ||
    !Number.isInteger(total_seats) ||
    total_seats <= 0
  ) {
    throw new AppError(400, "total_seats must be a positive integer (> 0)");
  }

  if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
    throw new AppError(400, "price must be a non-negative number (>= 0)");
  }

  const event = await pool.query(
    `
      INSERT INTO events (
        title,
        description,
        category,
        date,
        location,
        total_seats,
        available_seats,
        price,
        organizer_id
      )
      VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
      RETURNING *
    `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizerId,
    ],
  );

  return event.rows[0];
};

const getAllEventsFromDB = async () => {
  const events = await pool.query(`
      SELECT * FROM events
    `);

  return events.rows;
};

const getSingleEventsFromDB = async (id: string) => {
  if (!/^\d+$/.test(id) || Number(id) <= 0) {
    throw new AppError(400, "Invalid event id");
  }

  const event = await pool.query(
    `
      SELECT 
        e.id,
        e.title,
        e.description,
        e.category,
        e.date,
        e.location,
        e.total_seats,
        e.available_seats,
        e.price,
        e.organizer_id,
        json_build_object(
          'id', u.id,
          'name', u.name,
          'email', u.email
        ) AS organizer,
        e.created_at,
        e.updated_at
      FROM events e 
      JOIN users u ON e.organizer_id = u.id 
      WHERE e.id = $1
    `,
    [id],
  );

  if (event.rowCount === 0) {
    throw new AppError(404, "Event not found");
  }

  return event.rows[0];
};

export const eventService = {
  createEventIntoDB,
  getAllEventsFromDB,
  getSingleEventsFromDB,
};
