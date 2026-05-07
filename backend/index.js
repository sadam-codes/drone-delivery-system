require("dotenv").config();
const express = require("express");
const connectDB = require("./config/db");

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is not set in environment");
  process.exit(1);
}

connectDB();

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "Delivery Management API",
    auth: {
      register: "POST /api/auth/register",
      login: "POST /api/auth/login",
    },
    deliveries: {
      note: "All delivery routes require Authorization: Bearer <token>",
      create: "POST /api/deliveries",
      list: "GET /api/deliveries",
      getOne: "GET /api/deliveries/:id",
      update: "PUT /api/deliveries/:id",
      delete: "DELETE /api/deliveries/:id",
    },
  });
});

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/deliveries", require("./routes/deliveryRoutes"));

app.use((err, req, res, next) => {
  res.status(500).json({ message: err.message || "Server error" });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
