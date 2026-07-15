import { Router } from "express";
import {
  createOrder,
  deleteOrder,
  getOrderById,
  getOrders,
  updateOrder,
} from "../controllers/order.controller.js";

const router = Router();

router.route("/").get(getOrders).post(createOrder);
router.route("/:id").get(getOrderById).patch(updateOrder).delete(deleteOrder);

export default router;
