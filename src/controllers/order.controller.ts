import type { Request, Response } from "express";
import Order from "../models/Order.model.js";
import Product from "../models/Product.model.js";
import Table from "../models/Table.model.js";

export const createOrder = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { table, items, paymentMethod, notes } = req.body;

    const productIds = items.map((item: { product: string }) => item.product);

    const products = await Product.find({
      _id: { $in: productIds },
    });

    const orderItems = items.map(
      (item: { product: string; quantity: number }) => {
        const product = products.find((p) => p._id.toString() === item.product);

        if (!product) {
          throw new Error("Product not found");
        }

        return {
          product: product._id,
          quantity: item.quantity,
          price: product.price,
        };
      },
    );
   await Table.findByIdAndUpdate(table, {
  status: "occupied",
});
const lastOrder = await Order.findOne().sort({
  orderNumber: -1,
});
const orderNumber = lastOrder
  ? lastOrder.orderNumber + 1
  : 1;
    const order = await Order.create({
      orderNumber,
      table,
      items: orderItems,
      paymentMethod,
      notes,
    });
 

    const populatedOrder = await order.populate(["table", "items.product"]);

    res.status(201).json(populatedOrder);
  } catch (error) {
      console.error(error);
    res.status(400).json({
      message: "Failed to create order",
      error,
    });
  }
};

export const getOrders = async (req: Request, res: Response): Promise<void> => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      Order.find()
        .populate("table")
        .populate("items.product")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),

      Order.countDocuments(),
    ]);

    res.status(200).json({
      data: orders,
      total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch orders",
      error,
    });
  }
};

export const getOrderById = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("table")
      .populate("items.product");

    if (!order) {
      res.status(404).json({ message: "Order not found" });
      return;
    }

    res.status(200).json(order);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch order", error });
  }
};

export const updateOrder = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const order = await Order.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate("table")
      .populate("items.product");

    if (!order) {
      res.status(404).json({ message: "Order not found" });
      return;
    }

    res.status(200).json(order);
  } catch (error) {
    res.status(400).json({ message: "Failed to update order", error });
  }
};

export const deleteOrder = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const order = await Order.findByIdAndDelete(req.params.id);

    if (!order) {
      res.status(404).json({ message: "Order not found" });
      return;
    }

    res.status(200).json({ message: "Order deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete order", error });
  }
};
