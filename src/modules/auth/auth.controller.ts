import type { Request, Response } from "express";
import responseFormat from "../../utils/responseFormat";

const createUser = async (req: Request, res: Response) => {
  console.log(req.body);

  responseFormat(res, {
    statusCode: 200,
    success: true,
    message: "User signed up successfully",
    data: "for test",
  });
};

export const userController = {
  createUser,
};
