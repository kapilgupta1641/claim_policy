
const dns = require("dns");
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./config/swagger");
const policyRoutes = require("./routes/policyRoutes");
const userPolicyRoutes = require("./routes/userPolicyRoutes");
const claimRoutes = require("./routes/claimRoutes");


dns.setServers(["8.8.8.8", "8.8.4.4"]);

const app = express();

app.use(cors());
app.use(express.json());

// Swagger documentation
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/policies", policyRoutes);
app.use("/api/user-policies", userPolicyRoutes);
app.use("/api/claims", claimRoutes);


// Home route
app.get("/", (req, res) => {
  res.send("Claim Policy Backend is Running!");
});

// Frontend connection test
app.get("/api/test", (req, res) => {
  res.json({
    message: "Frontend connected to Backend successfully!",
  });
});

// MongoDB Atlas connection
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB Atlas Connected Successfully!");

    app.listen(process.env.PORT || 5000, () => {
      console.log(`Server running on port ${process.env.PORT || 5000}`);
    });
  })
  .catch((error) => {
    console.log("ERROR NAME:", error.name);
    console.log("ERROR MESSAGE:", error.message);
    console.log("ERROR REASON:", error.reason);
    console.log("ERROR SERVERS:", error.reason?.servers);
  });
