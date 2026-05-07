const Delivery = require("../models/Delivery");
const { DELIVERY_STATUSES } = require("../models/Delivery");

const requiredFields = [
  "senderName",
  "receiverName",
  "pickupLocation",
  "dropoffLocation",
  "packageWeight",
  "droneId",
];

function validateCreate(body) {
  const missing = requiredFields.filter((k) => body[k] === undefined || body[k] === "");
  if (missing.length) {
    return `Missing required fields: ${missing.join(", ")}`;
  }
  const w = Number(body.packageWeight);
  if (Number.isNaN(w) || w < 0) {
    return "packageWeight must be a non-negative number";
  }
  if (body.deliveryStatus && !DELIVERY_STATUSES.includes(body.deliveryStatus)) {
    return `deliveryStatus must be one of: ${DELIVERY_STATUSES.join(", ")}`;
  }
  return null;
}

function validateUpdate(body) {
  if (body.packageWeight !== undefined) {
    const w = Number(body.packageWeight);
    if (Number.isNaN(w) || w < 0) {
      return "packageWeight must be a non-negative number";
    }
  }
  if (body.deliveryStatus && !DELIVERY_STATUSES.includes(body.deliveryStatus)) {
    return `deliveryStatus must be one of: ${DELIVERY_STATUSES.join(", ")}`;
  }
  return null;
}

exports.createDelivery = async (req, res) => {
  try {
    const err = validateCreate(req.body);
    if (err) return res.status(400).json({ message: err });

    const doc = await Delivery.create({
      senderName: req.body.senderName,
      receiverName: req.body.receiverName,
      pickupLocation: req.body.pickupLocation,
      dropoffLocation: req.body.dropoffLocation,
      packageWeight: Number(req.body.packageWeight),
      droneId: req.body.droneId,
      deliveryStatus: req.body.deliveryStatus || "pending",
      user: req.user._id,
    });

    res.status(201).json(doc);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.getDeliveries = async (req, res) => {
  try {
    const list = await Delivery.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(list);
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
};

exports.getDeliveryById = async (req, res) => {
  try {
    const doc = await Delivery.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!doc) {
      return res.status(404).json({ message: "Delivery not found" });
    }
    res.json(doc);
  } catch (e) {
    if (e.name === "CastError") {
      return res.status(400).json({ message: "Invalid delivery id" });
    }
    res.status(500).json({ message: e.message });
  }
};

exports.updateDelivery = async (req, res) => {
  try {
    const err = validateUpdate(req.body);
    if (err) return res.status(400).json({ message: err });

    const allowed = [
      "senderName",
      "receiverName",
      "pickupLocation",
      "dropoffLocation",
      "packageWeight",
      "droneId",
      "deliveryStatus",
    ];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) {
        updates[key] =
          key === "packageWeight" ? Number(req.body.packageWeight) : req.body[key];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "No valid fields to update" });
    }

    const doc = await Delivery.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!doc) {
      return res.status(404).json({ message: "Delivery not found" });
    }
    res.json(doc);
  } catch (e) {
    if (e.name === "CastError") {
      return res.status(400).json({ message: "Invalid delivery id" });
    }
    res.status(500).json({ message: e.message });
  }
};

exports.deleteDelivery = async (req, res) => {
  try {
    const doc = await Delivery.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!doc) {
      return res.status(404).json({ message: "Delivery not found" });
    }
    res.json({ message: "Delivery deleted", id: doc._id });
  } catch (e) {
    if (e.name === "CastError") {
      return res.status(400).json({ message: "Invalid delivery id" });
    }
    res.status(500).json({ message: e.message });
  }
};
