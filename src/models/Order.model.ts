import { Schema, model, Types, type InferSchemaType } from "mongoose";

const orderItemSchema = new Schema(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { id: false },
);

const orderSchema = new Schema(
  {
    orderNumber: {
      type: Number,
      unique: true,
      required: true,
    },
    table: {
      type: Schema.Types.ObjectId,
      ref: "Table",
      required: true,
    },
    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator(items: unknown[]) {
          return items.length > 0;
        },
        message: "Order must contain at least one item",
      },
    },
    totalPrice: {
      type: Number,
      min: 0,
      default: 0,
    },
    status: {
      type: String,
      enum: ["pending", "preparing", "completed"],
      default: "pending",
    },
    notes: {
      type: String,
      trim: true,
      default: "",
    },
    paymentMethod: {
      type: String,
      enum: ["cash", "visa", "instapay", "vodafoneCash" , "Apple Pay"],
      required: true,
    },
  },

  { timestamps: true },
);

orderSchema.pre("validate", function calculateTotalPrice() {
  this.totalPrice = this.items.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );
});

export type OrderDocument = InferSchemaType<typeof orderSchema> & {
  table: Types.ObjectId;
};

const Order = model("Order", orderSchema);

export default Order;
