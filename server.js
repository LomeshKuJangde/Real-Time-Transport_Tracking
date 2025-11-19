// server.js
const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./user"); // Import the User model
const Bus = require("./bus"); // Import the new Bus model
const Driver = require("./Driver"); // Import the new Driver model
const BusCoach = require("./BusCoach");
const Route = require("./Route"); // Import the Route model
const Stop = require("./Stop");
const Notification = require("./Notification");
const Settings = require("./Settings");

const app = express();
const PORT = 3000;

// --- DATABASE CONNECTION ---
// IMPORTANT: Replace this with your actual connection string from MongoDB Atlas
const MONGO_URI =
  "mongodb+srv://myAdminUser:Admin@cluster0.hze36wp.mongodb.net/transportApp?retryWrites=true&w=majority&appName=Cluster0";
// Note: I added the database name 'transportApp' to your connection string.

mongoose
  .connect(MONGO_URI)
  .then(() => console.log("Successfully connected to MongoDB Atlas!"))
  .catch((error) => console.error("Error connecting to MongoDB Atlas:", error));
// --- END DATABASE CONNECTION ---

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));

// --- LOGIN API ENDPOINT (Unchanged) ---
// --- FINAL LOGIN API ENDPOINT ---
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Find the user by email in the database
    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password." });
    }

    // 2. Compare the submitted password with the hashed password in the database
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid email or password." });
    }

    // 3. If everything is correct, send a success response
    res.json({ success: true, message: "Login successful!" });
  } catch (error) {
    console.error("Login error:", error);
    res
      .status(500)
      .json({ success: false, message: "An internal server error occurred." });
  }
});
// --- END LOGIN API ENDPOINT ---

// --- BUS MANAGEMENT API ENDPOINTS (New) ---

// GET: Fetch all buses
app.get("/api/buses", async (req, res) => {
  try {
    const buses = await Bus.find();
    res.json(buses);
  } catch (error) {
    res.status(500).json({ message: "Error fetching buses", error });
  }
});

// POST: Add a new bus
app.post("/api/buses", async (req, res) => {
  try {
    // Create a new Bus object with all the data from the form
    const newBus = new Bus({
      registrationNumber: req.body.registrationNumber,
      fleetCategory: req.body.fleetCategory,
      model: req.body.model,
      busCoach: req.body.busCoach,
      fuelType: req.body.fuelType,
      emissionStandards: req.body.emissionStandards,
      chassisNo: req.body.chassisNo,
      engineNo: req.body.engineNo,
      registrationExpiryDate: req.body.registrationExpiryDate,
      busColor: req.body.busColor,
      apiUrl: req.body.apiUrl,
      apiUsername: req.body.apiUsername,
      apiPassword: req.body.apiPassword,
    });

    await newBus.save();
    res.status(201).json({ message: "Bus added successfully!", bus: newBus });
  } catch (error) {
    // This is good practice to keep, as it logs any unexpected errors.
    console.error("Error adding bus:", error);

    // Handle specific errors, like duplicate entries
    if (error.code === 11000) {
      return res.status(400).json({
        message:
          "A bus with that Registration No., Chassis No., or Engine No. already exists.",
      });
    }

    // Generic error for anything else
    res
      .status(500)
      .json({ message: "An unexpected error occurred while adding the bus." });
  }
});

// --- END BUS MANAGEMENT API ---

// DELETE: Remove a bus by its ID
app.delete("/api/buses/:id", async (req, res) => {
  try {
    const busId = req.params.id;
    const deletedBus = await Bus.findByIdAndDelete(busId);

    if (!deletedBus) {
      return res.status(404).json({ message: "Bus not found." });
    }

    res.json({ message: "Bus deleted successfully." });
  } catch (error) {
    console.error("Error deleting bus:", error);
    res.status(500).json({ message: "Error deleting bus" });
  }
});

// GET: Fetch a single bus by its ID
app.get("/api/buses/:id", async (req, res) => {
  try {
    const bus = await Bus.findById(req.params.id);
    if (!bus) {
      return res.status(404).json({ message: "Bus not found" });
    }
    res.json(bus);
  } catch (error) {
    console.error("Error fetching single bus:", error);
    res.status(500).json({ message: "Error fetching bus data" });
  }
});

// PUT: Update a bus by its ID
app.put("/api/buses/:id", async (req, res) => {
  try {
    const busId = req.params.id;
    const updatedData = req.body;

    const updatedBus = await Bus.findByIdAndUpdate(busId, updatedData, {
      new: true,
    });

    if (!updatedBus) {
      return res.status(404).json({ message: "Bus not found" });
    }
    res.json({ message: "Bus updated successfully!", bus: updatedBus });
  } catch (error) {
    console.error("Error updating bus:", error);
    res.status(500).json({ message: "Error updating bus" });
  }
});

// --- BUS COACH MANAGEMENT API ENDPOINTS (New) ---

// POST: Add a new bus coach
app.post("/api/bus-coaches", async (req, res) => {
  try {
    const newCoach = new BusCoach({
      name: req.body.name,
      description: req.body.description,
    });
    await newCoach.save();
    res.status(201).json(newCoach);
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ message: "A bus coach with that name already exists." });
    }
    res.status(500).json({ message: "Error adding bus coach" });
  }
});

// GET: Fetch all bus coaches
app.get("/api/bus-coaches", async (req, res) => {
  try {
    const coaches = await BusCoach.find().sort({ createdAt: -1 });
    res.json(coaches);
  } catch (error) {
    res.status(500).json({ message: "Error fetching bus coaches" });
  }
});

// DELETE: Remove a bus coach by its ID
app.delete("/api/bus-coaches/:id", async (req, res) => {
  try {
    const deletedCoach = await BusCoach.findByIdAndDelete(req.params.id);
    if (!deletedCoach) {
      return res.status(404).json({ message: "Bus coach not found." });
    }
    res.json({ message: "Bus coach deleted successfully." });
  } catch (error) {
    res.status(500).json({ message: "Error deleting bus coach" });
  }
});

// --- DASHBOARD STATS API ENDPOINT (New) ---

app.get("/api/dashboard-stats", async (req, res) => {
  try {
    // Count the total number of documents in the Bus collection
    const totalBuses = await Bus.countDocuments();

    // Count the total number of documents in the Driver collection
    const totalDrivers = await Driver.countDocuments();

    // For now, we'll use a static number for bus stops.
    // We'll make this dynamic when we build the Route Management feature.
    const totalStops = 45; // Placeholder

    // Send all the stats back as a single JSON object
    res.json({
      totalBuses,
      totalDrivers,
      totalStops,
    });
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    res.status(500).json({ message: "Error fetching dashboard stats" });
  }
});

// POST: Add a new driver
app.post("/api/drivers", async (req, res) => {
  try {
    const newDriver = new Driver(req.body); // Directly use req.body
    await newDriver.save();
    res
      .status(201)
      .json({ message: "Driver added successfully!", driver: newDriver });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        message: "A driver with that Phone or License No. already exists.",
      });
    }
    console.error("Error adding driver:", error);
    res.status(500).json({ message: "Error adding driver" });
  }
});

// GET: Fetch all drivers
app.get("/api/drivers", async (req, res) => {
  try {
    const drivers = await Driver.find().sort({ createdAt: -1 });
    res.json(drivers);
  } catch (error) {
    res.status(500).json({ message: "Error fetching drivers", error });
  }
});

// GET: Fetch a single driver by ID
app.get("/api/drivers/:id", async (req, res) => {
  try {
    const driver = await Driver.findById(req.params.id);
    if (!driver) {
      return res.status(404).json({ message: "Driver not found" });
    }
    res.json(driver);
  } catch (error) {
    console.error("Error fetching single driver:", error);
    res.status(500).json({ message: "Error fetching driver data" });
  }
});

// PUT: Update a driver by ID
app.put("/api/drivers/:id", async (req, res) => {
  try {
    const updatedDriver = await Driver.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    if (!updatedDriver)
      return res.status(404).json({ message: "Driver not found" });
    res.json({
      message: "Driver updated successfully!",
      driver: updatedDriver,
    });
  } catch (error) {
    res.status(500).json({ message: "Error updating driver" });
  }
});

// DELETE: Remove a driver by ID
app.delete("/api/drivers/:id", async (req, res) => {
  try {
    const deletedDriver = await Driver.findByIdAndDelete(req.params.id);
    if (!deletedDriver)
      return res.status(404).json({ message: "Driver not found." });
    res.json({ message: "Driver deleted successfully." });
  } catch (error) {
    res.status(500).json({ message: "Error deleting driver" });
  }
});

// --- ROUTE MANAGEMENT API ENDPOINTS ---

// POST: Add a new route
app.post("/api/routes", async (req, res) => {
  try {
    const newRoute = new Route({
      routeId: req.body.routeId,
      startLocation: req.body.startLocation,
      endLocation: req.body.endLocation,
      stops: req.body.stops, // Expecting an array of Stop IDs
      distance: req.body.distance,
      estimatedTime: req.body.estimatedTime,
    });
    await newRoute.save();
    res
      .status(201)
      .json({ message: "Route created successfully!", route: newRoute });
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ message: "A route with this ID already exists." });
    }
    console.error(error);
    res.status(500).json({ message: "Error adding route" });
  }
});

// GET: Fetch all routes (and populate stop names)
app.get("/api/routes", async (req, res) => {
  try {
    // .populate('stops') replaces the Stop IDs with the actual Stop data (names, etc.)
    const routes = await Route.find().populate("stops").sort({ createdAt: -1 });
    res.json(routes);
  } catch (error) {
    res.status(500).json({ message: "Error fetching routes" });
  }
});

// DELETE: Remove a route
app.delete("/api/routes/:id", async (req, res) => {
  try {
    await Route.findByIdAndDelete(req.params.id);
    res.json({ message: "Route deleted successfully." });
  } catch (error) {
    res.status(500).json({ message: "Error deleting route" });
  }
});

// --- STOP MANAGEMENT API ENDPOINTS ---

app.post("/api/stops", async (req, res) => {
  try {
    const newStop = new Stop({
      name: req.body.name,
      address: req.body.address,
    });
    await newStop.save();
    res.status(201).json(newStop);
  } catch (error) {
    res.status(500).json({ message: "Error adding stop" });
  }
});

app.get("/api/stops", async (req, res) => {
  try {
    const stops = await Stop.find().sort({ createdAt: -1 });
    res.json(stops);
  } catch (error) {
    res.status(500).json({ message: "Error fetching stops" });
  }
});

app.delete("/api/stops/:id", async (req, res) => {
  try {
    await Stop.findByIdAndDelete(req.params.id);
    res.json({ message: "Stop deleted successfully." });
  } catch (error) {
    res.status(500).json({ message: "Error deleting stop" });
  }
});

// --- NOTIFICATION API ENDPOINTS ---

// POST: Send a new notification
app.post("/api/notifications", async (req, res) => {
  try {
    const newNotification = new Notification({
      title: req.body.title,
      message: req.body.message,
      priority: req.body.priority,
    });
    await newNotification.save();
    res.status(201).json({
      message: "Notification sent successfully!",
      notification: newNotification,
    });
  } catch (error) {
    res.status(500).json({ message: "Error sending notification" });
  }
});

// GET: Fetch notification history
app.get("/api/notifications", async (req, res) => {
  try {
    const notifications = await Notification.find()
      .sort({ sentAt: -1 })
      .limit(20);
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: "Error fetching notifications" });
  }
});

// --- SETTINGS API ENDPOINTS ---

// GET: Fetch the current settings
app.get("/api/settings", async (req, res) => {
  try {
    // Try to find the one and only settings document
    let settings = await Settings.findOne();
    // If it doesn't exist yet, create a default one
    if (!settings) {
      settings = new Settings();
      await settings.save();
    }
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: "Error fetching settings" });
  }
});

// POST: Update settings
app.post("/api/settings", async (req, res) => {
  try {
    // Update the existing document (upsert: true creates it if missing)
    const settings = await Settings.findOneAndUpdate({}, req.body, {
      new: true,
      upsert: true,
    });
    res.json({ message: "Settings updated successfully!", settings });
  } catch (error) {
    res.status(500).json({ message: "Error updating settings" });
  }
});

// --- ADMIN MANAGEMENT API ENDPOINTS ---

// GET: Fetch all admins (exclude passwords for security)
app.get("/api/admins", async (req, res) => {
  try {
    const admins = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });
    res.json(admins);
  } catch (error) {
    res.status(500).json({ message: "Error fetching admins" });
  }
});

// POST: Add a new admin
app.post("/api/admins", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "User with this email already exists." });
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newAdmin = new User({
      email,
      password: hashedPassword,
    });

    await newAdmin.save();
    res.status(201).json({ message: "Admin added successfully!" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error adding admin" });
  }
});

// DELETE: Remove an admin
app.delete("/api/admins/:id", async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "Admin deleted successfully." });
  } catch (error) {
    res.status(500).json({ message: "Error deleting admin" });
  }
});

// --- CHANGE PASSWORD API ---

app.post("/api/change-password", async (req, res) => {
  const { email, currentPassword, newPassword } = req.body;

  try {
    // 1. Find the user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    // 2. Verify current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res
        .status(400)
        .json({ message: "Current password is incorrect." });
    }

    // 3. Hash the new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // 4. Update database
    user.password = hashedPassword;
    await user.save();

    res.json({ message: "Password changed successfully!" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error changing password" });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
  console.log(">>>>>> DRIVER-FIX-V1 SERVER IS RUNNING <<<<<<"); // Add this line
});
