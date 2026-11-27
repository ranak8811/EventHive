import express, { type Request, type Response } from "express";
import config from "./config";

const app = express();

app.get("/", (req: Request, res: Response) => {
  console.log("event hive");
});

app.listen(config.port, () => {
  console.log(`Server is running on port ${config.port}`);
});
