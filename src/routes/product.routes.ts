import { Router } from "express";
import {
  createProduct,
  deleteProduct,
  getProductById,
  getProducts,
  updateProduct,
} from "../controllers/product.controller.js";
import upload from "../middleware/upload.js";

const router = Router();

router.route("/").get(getProducts).post(upload.single("image"),createProduct);
router.route("/:id").get(getProductById).patch(updateProduct).delete(deleteProduct);

export default router;
