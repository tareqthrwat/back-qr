import type { Request, Response } from "express";
import Table from "../models/Table.model.js";

export const createTable = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { number } = req.body;

    const table = await Table.create({
      number,
      status: "available",
    });
    res.status(201).json(table);
  } catch (error) {
    res.status(400).json({ message: "Failed to create table", error });
  }
};

export const getTables = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const skip = (page - 1) * limit;

    const [tables, total] = await Promise.all([
      Table.find().sort({ number: 1 }).skip(skip).limit(limit),
      Table.countDocuments(),
    ]);

    res.status(200).json({
      data: tables,
      total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch tables",
      error,
    });
  }
};

export const getTableById = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const table = await Table.findById(req.params.id);

    if (!table) {
      res.status(404).json({ message: "Table not found" });
      return;
    }

    res.status(200).json(table);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch table", error });
  }
};
export const deleteTable = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const table = await Table.findByIdAndDelete(req.params.id);

    if (!table) {
      res.status(404).json({ message: "Table not found" });
      return;
    }

    res.status(200).json({ message: "Table deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete table", error });
  }
};
