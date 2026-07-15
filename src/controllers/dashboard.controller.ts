import type { Request, Response } from "express";
import Order from "../models/Order.model.js";
import Product from "../models/Product.model.js";
import Table from "../models/Table.model.js";

export const getDashboardStats = async (
  _req: Request,
  res: Response,
): Promise<void> => {
  try {
    const [tablesCount, productsCount, ordersCount, activeOrders, revenue] =
      await Promise.all([
        Table.countDocuments(),
        Product.countDocuments(),
        Order.countDocuments(),
        Order.countDocuments({
          status: {
            $in: ["pending", "preparing"],
          },
        }),
        Order.aggregate<{ totalRevenue: number }>([
          {
            $match: {
              status: "completed",
            },
          },

          {
            $group: {
              _id: null,
              totalRevenue: {
                $sum: "$totalPrice",
              },
            },
          },
        ]),
      ]);

    res.status(200).json({
      tablesCount,
      productsCount,
      ordersCount,
      activeOrders,
      totalRevenue: revenue[0]?.totalRevenue ?? 0,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch dashboard stats", error });
  }
};
export const getRecentOrders = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 5;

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
      message: "Failed to fetch recent orders",
      error,
    });
  }
};
