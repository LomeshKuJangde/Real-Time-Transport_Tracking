// addAdmin.js
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./user");

// Paste the SAME connection string you used in server.js
const MONGO_URI =
  "mongodb+srv://myAdminUser:Admin@cluster0.hze36wp.mongodb.net/transportApp?retryWrites=true&w=majority&appName=Cluster0";

const createAdmin = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("Connected to DB for seeding...");

    // Check if an admin already exists
    const existingAdmin = await User.findOne({ email: "admin@example.com" });
    if (existingAdmin) {
      console.log("Admin user already exists.");
      return;
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash("password123", salt);

    // Create the new admin user
    const adminUser = new User({
      email: "admin@example.com",
      password: hashedPassword,
    });

    await adminUser.save();
    console.log("Admin user created successfully!");
  } catch (error) {
    console.error("Error creating admin user:", error);
  } finally {
    // Disconnect from the database
    mongoose.disconnect();
    console.log("Disconnected from DB.");
  }
};

createAdmin();
