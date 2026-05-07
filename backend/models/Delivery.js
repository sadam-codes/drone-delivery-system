const mongoose = require("mongoose");

const DELIVERY_STATUSES = [
  "pending",
  "assigned",
  "in_transit",
  "delivered",
  "cancelled",
];

const deliverySchema = new mongoose.Schema(
  {
    senderName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    receiverName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    pickupLocation: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    dropoffLocation: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    packageWeight: {
      type: Number,
      required: true,
      min: 0,
    },
    droneId: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    deliveryStatus: {
      type: String,
      enum: DELIVERY_STATUSES,
      default: "pending",
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

deliverySchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("Delivery", deliverySchema);
module.exports.DELIVERY_STATUSES = DELIVERY_STATUSES;
