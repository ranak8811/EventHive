import bcrypt from "bcryptjs";
import type { IUser } from "./auth.interface";
import { pool } from "../../config/db";

const createUserInDB = async (payload: IUser) => {
  const { name, email, password, role } = payload;

  const hashedPass = bcrypt.hash(password, 10);

  const user = await pool.query(
    `
        INSERT INTO users(name, email, password, role) 
        VALUES ($1, $2, $3, COALESCE($4, 'attendee'))
      `,
    [name, email, hashedPass, role],
  );

  return user;
};

export const authService = {
  createUserInDB,
};
