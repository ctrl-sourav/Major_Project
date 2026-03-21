const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const userRoutes = require("./routes/userRoutes");
const farmerRoutes = require("./routes/farmerRoutes");
const distributorRoutes = require("./routes/distributorRoutes");
const retailerRoutes = require("./routes/retailerRoutes");
const verifyRoutes = require("./routes/verifyRoutes");
const adminRoutes = require("./routes/adminRoutes");

const { authMiddleware, roleMiddleware } = require("./middleware/authMiddleware");

app.use("/api/users", userRoutes);
app.use("/api/verify", verifyRoutes);

app.use("/api/farmer", authMiddleware, roleMiddleware(["FARMER"]), farmerRoutes);
app.use("/api/distributor", authMiddleware, roleMiddleware(["DISTRIBUTOR"]), distributorRoutes);
app.use("/api/retailer", authMiddleware, roleMiddleware(["RETAILER"]), retailerRoutes);
app.use("/api/admin", authMiddleware, roleMiddleware(["ADMIN"]), adminRoutes);

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.error(err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
