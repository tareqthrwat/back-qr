import { Schema, model, type InferSchemaType } from "mongoose";

const tableSchema = new Schema(
  {
    number: {
      type: Number,
      required: true,
      unique: true,
    },
    // qrCode: {
    //   type: String,
    //   required: true,
    //   trim: true,
    // },
    status: {
      type: String,
      enum: ["available", "occupied"],
      default: "available",
    },
  },
  { timestamps: true },
);

export type TableDocument = InferSchemaType<typeof tableSchema>;

const Table = model("Table", tableSchema);

export default Table;
