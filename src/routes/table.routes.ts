import { Router } from "express";
import {
  createTable,
  deleteTable,
  getTableById,
  getTables,
} from "../controllers/table.controller.js";

const router = Router();

router.route("/").get(getTables).post(createTable);
router.route("/:id").get(getTableById).delete(deleteTable);

export default router;
