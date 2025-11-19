document.addEventListener("DOMContentLoaded", () => {
  // Setup all event listeners for the dashboard
  setupEventListeners();

  // Fetch initial data for the dashboard stats
  updateDashboardStats();

  // Set the default view to the main dashboard page
  showSection("dashboard");
});

function setupEventListeners() {
  // --- Main Listeners ---
  const logoutButton = document.getElementById("logout-button");
  if (logoutButton) {
    logoutButton.addEventListener("click", () => {
      window.location.href = "/";
    });
  }

  // --- Sidebar Navigation ---
  document.querySelectorAll(".sidebar-nav .nav-item").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const parentLi = link.parentElement;
      if (parentLi.classList.contains("nav-dropdown")) {
        parentLi.classList.toggle("open");
      } else {
        const sectionId = link.getAttribute("href").substring(1);
        showSection(sectionId);
      }
    });
  });

  // --- Form Submission Listeners ---
  const addBusForm = document.getElementById("add-bus-form");
  if (addBusForm) {
    addBusForm.addEventListener("submit", (e) => {
      e.preventDefault();
      addNewBus();
    });
  }
  const addCoachForm = document.getElementById("add-coach-form");
  if (addCoachForm) {
    addCoachForm.addEventListener("submit", (e) => {
      e.preventDefault();
      addNewBusCoach();
    });
  }
  const addDriverForm = document.getElementById("add-driver-form");
  if (addDriverForm) {
    addDriverForm.addEventListener("submit", (e) => {
      e.preventDefault();
      addNewDriver();
    });
  }

  // --- Add Stop Form Listener (Copy this into setupEventListeners) ---
  const addStopForm = document.getElementById("add-stop-form");
  if (addStopForm) {
    addStopForm.addEventListener("submit", (e) => {
      e.preventDefault();
      addNewStop();
    });
  }

  // --- Action Button Listeners ---
  const busListBody = document.getElementById("bus-list-body");
  if (busListBody) {
    busListBody.addEventListener("click", (event) => {
      if (event.target.closest(".btn-delete"))
        handleDeleteBus(event.target.closest(".btn-delete"));
      if (event.target.closest(".btn-edit"))
        handleEditBus(event.target.closest(".btn-edit"));
    });
  }
  const coachListBody = document.getElementById("coach-list-body");
  if (coachListBody) {
    coachListBody.addEventListener("click", (event) => {
      if (event.target.closest(".btn-delete-coach"))
        handleDeleteBusCoach(event.target.closest(".btn-delete-coach"));
    });
  }
  const driverListBody = document.getElementById("driver-list-body");
  if (driverListBody) {
    driverListBody.addEventListener("click", (event) => {
      if (event.target.closest(".btn-delete-driver"))
        handleDeleteDriver(event.target.closest(".btn-delete-driver"));
      if (event.target.closest(".btn-edit-driver"))
        handleEditDriver(event.target.closest(".btn-edit-driver"));
    });
  }

  // --- Broadcast Form Listener ---
  const broadcastForm = document.getElementById("broadcast-form");
  if (broadcastForm) {
    broadcastForm.addEventListener("submit", (e) => {
      e.preventDefault();
      sendBroadcast();
    });

    // Add this inside setupEventListeners
    document
      .getElementById("settings-form")
      ?.addEventListener("submit", (e) => {
        e.preventDefault();
        saveSettings();
      });
  }

  document.getElementById("add-admin-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    addNewAdmin();
  });

  document.getElementById("admin-list-body")?.addEventListener("click", (e) => {
    if (e.target.closest(".btn-delete-admin"))
      handleDeleteAdmin(e.target.closest(".btn-delete-admin"));
  });

  // Add this with the other form listeners
  document
    .getElementById("change-pass-form")
    ?.addEventListener("submit", (e) => {
      e.preventDefault();
      changePassword();
    });

  // --- Edit Modal Listeners ---
  const editModal = document.getElementById("edit-bus-modal");
  if (editModal) {
    document
      .getElementById("close-modal-button")
      .addEventListener("click", () => editModal.classList.remove("visible"));
    document
      .getElementById("edit-bus-form")
      .addEventListener("submit", (e) => handleUpdateBus(e));
  }

  const editDriverModal = document.getElementById("edit-driver-modal");
  if (editDriverModal) {
    editDriverModal
      .querySelector(".close-button")
      .addEventListener("click", () =>
        editDriverModal.classList.remove("visible")
      );
    document
      .getElementById("edit-driver-form")
      .addEventListener("submit", (e) => handleUpdateDriver(e));
  }
  document.getElementById("add-route-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    addNewRoute();
  });

  document
    .getElementById("route-list-body")
    ?.addEventListener("click", (event) => {
      if (event.target.closest(".btn-delete-route"))
        handleDeleteRoute(event.target.closest(".btn-delete-route"));
    });

  // Add this line with the other form listeners
  document.getElementById("broadcast-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    sendBroadcast();
  });

  document.getElementById("settings-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    saveSettings();
  });
}

function showSection(sectionId) {
  document
    .querySelectorAll(".content-section")
    .forEach((section) => section.classList.remove("active"));
  const activeSection = document.getElementById(sectionId);
  if (activeSection) activeSection.classList.add("active");

  const activeLink = document.querySelector(`.nav-item[href="#${sectionId}"]`);
  let pageTitleText = "Dashboard";
  if (activeLink && activeLink.querySelector("span")) {
    pageTitleText = activeLink.querySelector("span").textContent;
  }
  document.getElementById("page-title").textContent = pageTitleText;
  document.getElementById("breadcrumb-current").textContent = pageTitleText;

  document
    .querySelectorAll(".sidebar-nav .nav-item")
    .forEach((link) => link.classList.remove("active"));
  if (activeLink) {
    activeLink.classList.add("active");
    const parentDropdown = activeLink.closest(".nav-dropdown");
    if (parentDropdown)
      parentDropdown.querySelector(".nav-item").classList.add("active");
  }

  if (sectionId === "bus-list") fetchAndDisplayBuses();
  if (sectionId === "bus-coach") fetchAndDisplayBusCoaches();
  if (sectionId === "driver-list") fetchAndDisplayDrivers();
  if (sectionId === "stop-management") fetchAndDisplayStops();
  if (sectionId === "route-list") fetchAndDisplayRoutes();
  if (sectionId === "add-route") populateStopDropdown(); // Fetch stops for the dropdown
  if (sectionId === "tracking") initMap();
  if (sectionId === "analytics") loadAnalytics();
  if (sectionId === "broadcast") fetchAndDisplayNotifications();
  if (sectionId === "general-settings") loadSettings();
  if (sectionId === "admin-management") fetchAndDisplayAdmins();
  if (sectionId === "change-password") changePassword();
}

// --- DATA FETCHING AND DISPLAY FUNCTIONS ---

async function updateDashboardStats() {
  try {
    const response = await fetch("/api/dashboard-stats");
    const stats = await response.json();
    document.getElementById("total-buses").textContent = stats.totalBuses;
    document.getElementById("total-drivers").textContent = stats.totalDrivers;
    document.getElementById("total-stops").textContent = stats.totalStops;
  } catch (error) {
    console.error("Error updating dashboard stats:", error);
  }
}

async function fetchAndDisplayBuses() {
  try {
    const response = await fetch("/api/buses");
    const buses = await response.json();
    const busListBody = document.getElementById("bus-list-body");
    busListBody.innerHTML = "";
    if (buses.length === 0) {
      busListBody.innerHTML =
        '<tr><td colspan="8" style="text-align:center;">No buses found.</td></tr>';
      return;
    }
    buses.forEach((bus, index) => {
      const row = document.createElement("tr");
      row.setAttribute("data-id", bus._id);
      const expiryDate = new Date(
        bus.registrationExpiryDate
      ).toLocaleDateString("en-GB");
      row.innerHTML = `
                <td>${index + 1}</td><td>${bus.registrationNumber}</td><td>${
        bus.fleetCategory
      }</td>
                <td>${bus.model}</td><td>${
        bus.busCoach
      }</td><td>${expiryDate}</td>
                <td><span class="status-badge ${
                  bus.isActive ? "status-success" : "status-danger"
                }">${bus.isActive ? "Active" : "Inactive"}</span></td>
                <td class="action-buttons">
                    <button class="btn-icon btn-edit"><i class="fas fa-pencil-alt"></i></button>
                    <button class="btn-icon btn-delete"><i class="fas fa-trash-alt"></i></button>
                </td>`;
      busListBody.appendChild(row);
    });
  } catch (error) {
    console.error("Error fetching buses:", error);
  }
}

async function fetchAndDisplayBusCoaches() {
  try {
    const response = await fetch("/api/bus-coaches");
    const coaches = await response.json();
    const coachListBody = document.getElementById("coach-list-body");
    coachListBody.innerHTML = "";
    if (coaches.length === 0) {
      coachListBody.innerHTML =
        '<tr><td colspan="5" style="text-align:center;">No bus coaches found.</td></tr>';
      return;
    }
    coaches.forEach((coach, index) => {
      const row = document.createElement("tr");
      row.setAttribute("data-id", coach._id);
      const createdDate = new Date(coach.createdAt).toLocaleDateString("en-GB");
      row.innerHTML = `
                <td>${index + 1}</td><td>${coach.name}</td><td>${
        coach.description || "N/A"
      }</td>
                <td>${createdDate}</td><td class="action-buttons"><button class="btn-icon btn-delete-coach"><i class="fas fa-trash-alt"></i></button></td>`;
      coachListBody.appendChild(row);
    });
  } catch (error) {
    console.error("Error fetching bus coaches:", error);
  }
}

async function fetchAndDisplayDrivers() {
  // We declare driverListBody here, at the top of the function
  const driverListBody = document.getElementById("driver-list-body");

  // First, check if the table body element exists on the page
  if (!driverListBody) {
    return; // Exit the function if we're not on the driver list page
  }

  try {
    const response = await fetch("/api/drivers");

    // This check handles server errors like 404 more gracefully
    if (!response.ok) {
      throw new Error(`Server responded with ${response.status}`);
    }

    const drivers = await response.json();
    driverListBody.innerHTML = "";

    if (drivers.length === 0) {
      driverListBody.innerHTML =
        '<tr><td colspan="8" style="text-align:center;">No drivers found.</td></tr>';
      return;
    }

    drivers.forEach((driver, index) => {
      const row = document.createElement("tr");
      row.setAttribute("data-id", driver._id);

      const licenseExpiry = new Date(
        driver.licenseExpiryDate
      ).toLocaleDateString("en-GB");
      const joinedDate = new Date(driver.dateOfJoining).toLocaleDateString(
        "en-GB"
      );

      row.innerHTML = `
    <td>${index + 1}</td>
    <td>${driver.fullName}</td>
    <td>${driver.phoneNumber}</td>
    <td>${driver.licenseNumber}</td>
    <td>${licenseExpiry}</td>
    <td>${joinedDate}</td>
    <td>
        <span class="status-badge status-${
          driver.status === "active" ? "success" : "warning"
        }">
            ${driver.status}
        </span>
    </td>
    <td class="action-buttons">
        <button class="btn-icon btn-edit-driver"><i class="fas fa-pencil-alt"></i></button>
        <button class="btn-icon btn-delete-driver"><i class="fas fa-trash-alt"></i></button>
    </td>
`;
      driverListBody.appendChild(row);
    });
  } catch (error) {
    console.error("Error fetching drivers:", error);
    // This line is now safe to run because driverListBody was declared at the top
    driverListBody.innerHTML =
      '<tr><td colspan="8" style="text-align:center;">Error loading drivers.</td></tr>';
  }
}

// --- ACTION AND SUBMISSION FUNCTIONS ---

async function addNewBus() {
  const busData = {
    registrationNumber: document.getElementById("registrationNumber").value,
    fleetCategory: document.getElementById("fleetCategory").value,
    model: document.getElementById("model").value,
    busCoach: document.getElementById("busCoach").value,
    fuelType: document.getElementById("fuelType").value,
    emissionStandards: document.getElementById("emissionStandards").value,
    chassisNo: document.getElementById("chassisNo").value,
    engineNo: document.getElementById("engineNo").value,
    registrationExpiryDate: document.getElementById("registrationExpiryDate")
      .value,
    busColor: document.getElementById("busColor").value,
    apiUrl: document.getElementById("apiUrl").value,
    apiUsername: document.getElementById("apiUsername").value,
    apiPassword: document.getElementById("apiPassword").value,
  };
  const formMessage = document.getElementById("bus-form-message");
  try {
    const response = await fetch("/api/buses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(busData),
    });
    const result = await response.json();
    if (!response.ok) {
      formMessage.textContent = result.message || "An error occurred.";
      formMessage.style.color = "red";
    } else {
      formMessage.textContent = "Bus added successfully!";
      formMessage.style.color = "green";
      document.getElementById("add-bus-form").reset();
      await updateDashboardStats();
    }
  } catch (error) {
    console.error("Error adding bus:", error);
  }
}

async function addNewBusCoach() {
  const name = document.getElementById("coach-name").value;
  const description = document.getElementById("coach-description").value;
  const formMessage = document.getElementById("coach-form-message");
  try {
    const response = await fetch("/api/bus-coaches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description }),
    });
    const result = await response.json();
    if (!response.ok) {
      formMessage.textContent = result.message;
      formMessage.style.color = "red";
    } else {
      formMessage.textContent = "Bus coach added successfully!";
      formMessage.style.color = "green";
      document.getElementById("add-coach-form").reset();
      await fetchAndDisplayBusCoaches();
    }
  } catch (error) {
    console.error("Error adding bus coach:", error);
  }
}

async function addNewDriver() {
  /* Placeholder */
}

async function handleDeleteBus(deleteButton) {
  const row = deleteButton.closest("tr");
  const busId = row.getAttribute("data-id");
  if (confirm("Are you sure you want to delete this bus?")) {
    try {
      const response = await fetch(`/api/buses/${busId}`, { method: "DELETE" });
      if (response.ok) {
        await fetchAndDisplayBuses();
        await updateDashboardStats();
      } else {
        alert("Failed to delete bus.");
      }
    } catch (error) {
      console.error("Error deleting bus:", error);
    }
  }
}

async function handleDeleteBusCoach(deleteButton) {
  const row = deleteButton.closest("tr");
  const coachId = row.getAttribute("data-id");
  if (confirm("Are you sure you want to delete this bus coach?")) {
    try {
      const response = await fetch(`/api/bus-coaches/${coachId}`, {
        method: "DELETE",
      });
      if (response.ok) {
        await fetchAndDisplayBusCoaches();
      } else {
        alert("Failed to delete bus coach.");
      }
    } catch (error) {
      console.error("Error deleting bus coach:", error);
    }
  }
}

async function handleEditBus(editButton) {
  const row = editButton.closest("tr");
  const busId = row.getAttribute("data-id");
  const modal = document.getElementById("edit-bus-modal");
  try {
    const response = await fetch(`/api/buses/${busId}`);
    if (!response.ok) throw new Error("Failed to fetch bus data.");
    const bus = await response.json();
    document.getElementById("edit-bus-id").value = bus._id;
    document.getElementById("edit-registrationNumber").value =
      bus.registrationNumber;
    document.getElementById("edit-fleetCategory").value = bus.fleetCategory;
    document.getElementById("edit-model").value = bus.model;
    document.getElementById("edit-busCoach").value = bus.busCoach;
    document.getElementById("edit-fuelType").value = bus.fuelType;
    document.getElementById("edit-emissionStandards").value =
      bus.emissionStandards;
    document.getElementById("edit-chassisNo").value = bus.chassisNo;
    document.getElementById("edit-engineNo").value = bus.engineNo;
    document.getElementById("edit-registrationExpiryDate").value = new Date(
      bus.registrationExpiryDate
    )
      .toISOString()
      .split("T")[0];
    document.getElementById("edit-busColor").value = bus.busColor;
    document.getElementById("edit-apiUrl").value = bus.apiUrl || "";
    document.getElementById("edit-apiUsername").value = bus.apiUsername || "";
    document.getElementById("edit-apiPassword").value = bus.apiPassword || "";
    document.getElementById("edit-isActive").value = bus.isActive;
    modal.classList.add("visible");
  } catch (error) {
    console.error("Error opening edit modal:", error);
  }
}

async function handleUpdateBus(event) {
  event.preventDefault();
  const modal = document.getElementById("edit-bus-modal");
  const busId = document.getElementById("edit-bus-id").value;
  const updatedData = {
    registrationNumber: document.getElementById("edit-registrationNumber")
      .value,
    fleetCategory: document.getElementById("edit-fleetCategory").value,
    model: document.getElementById("edit-model").value,
    busCoach: document.getElementById("edit-busCoach").value,
    fuelType: document.getElementById("edit-fuelType").value,
    emissionStandards: document.getElementById("edit-emissionStandards").value,
    chassisNo: document.getElementById("edit-chassisNo").value,
    engineNo: document.getElementById("edit-engineNo").value,
    registrationExpiryDate: document.getElementById(
      "edit-registrationExpiryDate"
    ).value,
    busColor: document.getElementById("edit-busColor").value,
    apiUrl: document.getElementById("edit-apiUrl").value,
    apiUsername: document.getElementById("edit-apiUsername").value,
    apiPassword: document.getElementById("edit-apiPassword").value,
    isActive: document.getElementById("edit-isActive").value,
  };
  try {
    const response = await fetch(`/api/buses/${busId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updatedData),
    });
    if (response.ok) {
      modal.classList.remove("visible");
      await fetchAndDisplayBuses();
    } else {
      alert("Failed to update bus.");
    }
  } catch (error) {
    console.error("Error updating bus:", error);
  }
}

async function addNewDriver() {
  const driverData = {
    fullName: document.getElementById("driver-fullName").value,
    phoneNumber: document.getElementById("driver-phoneNumber").value,
    age: document.getElementById("driver-age").value,
    licenseNumber: document.getElementById("driver-licenseNumber").value,
    licenseExpiryDate: document.getElementById("driver-licenseExpiryDate")
      .value,
    totalExperience: document.getElementById("driver-totalExperience").value,
    dateOfJoining: document.getElementById("driver-dateOfJoining").value,
    referenceNotes: document.getElementById("driver-referenceNotes").value,
    address: document.getElementById("driver-address").value,
    status: document.getElementById("driver-status").value,
  };
  const formMessage = document.getElementById("driver-form-message");

  try {
    const response = await fetch("/api/drivers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(driverData),
    });
    const result = await response.json();
    if (!response.ok) {
      formMessage.textContent = result.message || "An error occurred.";
      formMessage.style.color = "red";
    } else {
      formMessage.textContent = "Driver added successfully!";
      formMessage.style.color = "green";
      document.getElementById("add-driver-form").reset();

      // This new line refreshes the driver list
      await fetchAndDisplayDrivers();

      await updateDashboardStats();
    }
  } catch (error) {
    console.error("Error adding driver:", error);
    formMessage.textContent = "A network error occurred.";
    formMessage.style.color = "red";
  }
}

// PASTE THESE THREE NEW FUNCTIONS AT THE END OF YOUR FILE

async function handleDeleteDriver(button) {
  const row = button.closest("tr");
  const driverId = row.getAttribute("data-id");
  if (confirm("Are you sure you want to delete this driver?")) {
    try {
      const response = await fetch(`/api/drivers/${driverId}`, {
        method: "DELETE",
      });
      if (response.ok) {
        await fetchAndDisplayDrivers();
        await updateDashboardStats();
      } else {
        alert("Failed to delete driver.");
      }
    } catch (error) {
      console.error("Error deleting driver:", error);
    }
  }
}

async function handleEditDriver(button) {
  const row = button.closest("tr");
  const driverId = row.getAttribute("data-id");
  const modal = document.getElementById("edit-driver-modal");
  try {
    const response = await fetch(`/api/drivers/${driverId}`);
    if (!response.ok) throw new Error("Failed to fetch driver data.");
    const driver = await response.json();

    document.getElementById("edit-driver-id").value = driver._id;
    document.getElementById("edit-driver-fullName").value = driver.fullName;
    document.getElementById("edit-driver-phoneNumber").value =
      driver.phoneNumber;
    document.getElementById("edit-driver-age").value = driver.age;
    document.getElementById("edit-driver-licenseNumber").value =
      driver.licenseNumber;
    document.getElementById("edit-driver-licenseExpiryDate").value = new Date(
      driver.licenseExpiryDate
    )
      .toISOString()
      .split("T")[0];
    document.getElementById("edit-driver-totalExperience").value =
      driver.totalExperience;
    document.getElementById("edit-driver-dateOfJoining").value = new Date(
      driver.dateOfJoining
    )
      .toISOString()
      .split("T")[0];
    document.getElementById("edit-driver-referenceNotes").value =
      driver.referenceNotes || "";
    document.getElementById("edit-driver-address").value = driver.address;
    document.getElementById("edit-driver-status").value = driver.status;

    modal.classList.add("visible");
  } catch (error) {
    console.error("Error opening edit modal for driver:", error);
    alert("Could not load driver details for editing.");
  }
}

async function handleUpdateDriver(event) {
  event.preventDefault();
  const modal = document.getElementById("edit-driver-modal");
  const driverId = document.getElementById("edit-driver-id").value;
  const updatedData = {
    fullName: document.getElementById("edit-driver-fullName").value,
    phoneNumber: document.getElementById("edit-driver-phoneNumber").value,
    age: document.getElementById("edit-driver-age").value,
    licenseNumber: document.getElementById("edit-driver-licenseNumber").value,
    licenseExpiryDate: document.getElementById("edit-driver-licenseExpiryDate")
      .value,
    totalExperience: document.getElementById("edit-driver-totalExperience")
      .value,
    dateOfJoining: document.getElementById("edit-driver-dateOfJoining").value,
    referenceNotes: document.getElementById("edit-driver-referenceNotes").value,
    address: document.getElementById("edit-driver-address").value,
    status: document.getElementById("edit-driver-status").value,
  };

  try {
    const response = await fetch(`/api/drivers/${driverId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updatedData),
    });
    if (response.ok) {
      modal.classList.remove("visible");
      await fetchAndDisplayDrivers();
      alert("Driver updated successfully!");
    } else {
      alert("Failed to update driver.");
    }
  } catch (error) {
    console.error("Error updating driver:", error);
  }
}

// --- ROUTE MANAGEMENT FUNCTIONS ---

// 1. Populate the "Select Stops" dropdown
async function populateStopDropdown() {
  const select = document.getElementById("route-stops");
  if (!select) return;

  try {
    const response = await fetch("/api/stops");
    const stops = await response.json();
    select.innerHTML = ""; // Clear loading message

    if (stops.length === 0) {
      select.innerHTML =
        "<option disabled>No stops available. Add stops first.</option>";
      return;
    }

    stops.forEach((stop) => {
      const option = document.createElement("option");
      option.value = stop._id; // We send the ID to the server
      option.textContent = `${stop.name} (${stop.address})`;
      select.appendChild(option);
    });
  } catch (error) {
    console.error("Error loading stops:", error);
  }
}

// 2. Add a New Route
async function addNewRoute() {
  // Get selected stops from the multi-select dropdown
  const select = document.getElementById("route-stops");
  const selectedStops = Array.from(select.selectedOptions).map(
    (option) => option.value
  );

  const routeData = {
    routeId: document.getElementById("route-id").value,
    distance: document.getElementById("route-distance").value,
    estimatedTime: document.getElementById("route-time").value,
    startLocation: document.getElementById("route-start").value,
    endLocation: document.getElementById("route-end").value,
    stops: selectedStops,
  };
  const formMessage = document.getElementById("route-form-message");

  try {
    const response = await fetch("/api/routes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(routeData),
    });
    const result = await response.json();

    if (!response.ok) {
      formMessage.textContent = result.message;
      formMessage.style.color = "red";
    } else {
      formMessage.textContent = "Route created successfully!";
      formMessage.style.color = "green";
      document.getElementById("add-route-form").reset();
    }
  } catch (error) {
    console.error("Error adding route:", error);
  }
}

// 3. Fetch and Display Routes
async function fetchAndDisplayRoutes() {
  const routeListBody = document.getElementById("route-list-body");
  if (!routeListBody) return;

  try {
    const response = await fetch("/api/routes");
    const routes = await response.json();
    routeListBody.innerHTML = "";

    if (routes.length === 0) {
      routeListBody.innerHTML =
        '<tr><td colspan="6" style="text-align:center;">No routes found.</td></tr>';
      return;
    }

    routes.forEach((route) => {
      // Create a string of stop names (e.g., "Stop A → Stop B")
      // We use '?' to prevent crashing if a stop was deleted
      const stopNames = route.stops
        .map((s) => s?.name || "Unknown Stop")
        .join(" → ");

      const row = document.createElement("tr");
      row.setAttribute("data-id", route._id);
      row.innerHTML = `
                <td><strong>${route.routeId}</strong></td>
                <td>${route.startLocation} - ${route.endLocation}</td>
                <td><small>${stopNames}</small></td>
                <td>${route.distance} km</td>
                <td>${route.estimatedTime}</td>
                <td class="action-buttons">
                    <button class="btn-icon btn-delete-route" style="color: #e74c3c;"><i class="fas fa-trash-alt"></i></button>
                </td>
            `;
      routeListBody.appendChild(row);
    });
  } catch (error) {
    console.error("Error fetching routes:", error);
  }
}

// 4. Delete Route
async function handleDeleteRoute(button) {
  const row = button.closest("tr");
  const routeId = row.getAttribute("data-id");
  if (confirm("Are you sure you want to delete this route?")) {
    try {
      const response = await fetch(`/api/routes/${routeId}`, {
        method: "DELETE",
      });
      if (response.ok) fetchAndDisplayRoutes();
      else alert("Failed to delete route.");
    } catch (error) {
      console.error("Error deleting route:", error);
    }
  }
}

// --- PASTE THIS AT THE VERY END OF DASHBOARD.JS ---

// 1. Fetch and Display Stops
async function fetchAndDisplayStops() {
  const stopListBody = document.getElementById("stop-list-body");
  if (!stopListBody) return;

  // Add a delete listener if it doesn't exist yet
  if (!stopListBody.dataset.listenerAdded) {
    stopListBody.addEventListener("click", (e) => {
      if (e.target.closest(".btn-delete-stop"))
        handleDeleteStop(e.target.closest(".btn-delete-stop"));
    });
    stopListBody.dataset.listenerAdded = "true";
  }

  try {
    const response = await fetch("/api/stops");
    const stops = await response.json();
    stopListBody.innerHTML = "";

    if (stops.length === 0) {
      stopListBody.innerHTML =
        '<tr><td colspan="4" style="text-align:center;">No stops found.</td></tr>';
      return;
    }

    stops.forEach((stop, index) => {
      const row = document.createElement("tr");
      row.setAttribute("data-id", stop._id);
      row.innerHTML = `
                <td>${index + 1}</td>
                <td>${stop.name}</td>
                <td>${stop.address}</td>
                <td class="action-buttons">
                    <button class="btn-icon btn-delete-stop" style="color: #e74c3c;"><i class="fas fa-trash-alt"></i></button>
                </td>
            `;
      stopListBody.appendChild(row);
    });
  } catch (error) {
    console.error("Error fetching stops:", error);
  }
}

// 2. Add New Stop
async function addNewStop() {
  const name = document.getElementById("stop-name").value;
  const address = document.getElementById("stop-address").value;
  const formMessage = document.getElementById("stop-form-message");

  try {
    const response = await fetch("/api/stops", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, address }),
    });
    const result = await response.json();

    if (!response.ok) {
      formMessage.textContent = result.message;
      formMessage.style.color = "red";
    } else {
      formMessage.textContent = "Stop added successfully!";
      formMessage.style.color = "green";
      document.getElementById("add-stop-form").reset();
      await fetchAndDisplayStops();
      await updateDashboardStats();
    }
  } catch (error) {
    console.error("Error adding stop:", error);
  }
}

// 3. Delete Stop
async function handleDeleteStop(button) {
  const row = button.closest("tr");
  const stopId = row.getAttribute("data-id");
  if (confirm("Are you sure you want to delete this stop?")) {
    try {
      const response = await fetch(`/api/stops/${stopId}`, {
        method: "DELETE",
      });
      if (response.ok) {
        await fetchAndDisplayStops();
        await updateDashboardStats();
      } else {
        alert("Failed to delete stop.");
      }
    } catch (error) {
      console.error("Error deleting stop:", error);
    }
  }
}

// --- LIVE TRACKING FUNCTIONS ---
let map; // Global variable to hold the map instance

function initMap() {
  // If map is already initialized, just resize it (fixes display bugs)
  if (map) {
    setTimeout(() => map.invalidateSize(), 100);
    return;
  }

  // 1. Center the map on Chennamma Circle, Belagavi
  // Coordinates: [Latitude, Longitude]
  const belgaviCoords = [15.86, 74.5085];

  map = L.map("map").setView(belgaviCoords, 15); // Zoom level 15 is closer

  // Add the tile layer (This draws the streets)
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors",
  }).addTo(map);

  // --- SIMULATION: Add a dummy bus marker at the circle ---
  const busIcon = L.icon({
    iconUrl: "https://cdn-icons-png.flaticon.com/512/3448/3448339.png",
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -20],
  });

  L.marker(belgaviCoords, { icon: busIcon })
    .addTo(map)
    .bindPopup(
      "<b>Bus KA-22-F-1234</b><br>Location: Chennamma Circle<br>Status: Moving"
    )
    .openPopup();
}

// --- ANALYTICS FUNCTIONS ---

let occupancyChartInstance = null;
let driverChartInstance = null;

function loadAnalytics() {
  // 1. Bus Occupancy Chart (Bar Chart)
  const ctx1 = document.getElementById("occupancyChart").getContext("2d");

  // Destroy existing chart if it exists (prevents glitches when switching pages)
  if (occupancyChartInstance) occupancyChartInstance.destroy();

  occupancyChartInstance = new Chart(ctx1, {
    type: "bar",
    data: {
      labels: ["Route 5A", "Route 12B", "Route 8C", "Route 101", "Airport Exp"],
      datasets: [
        {
          label: "Avg. Daily Passengers",
          data: [450, 320, 180, 500, 290], // Dummy Data
          backgroundColor: "#3498db",
          borderRadius: 5,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        title: { display: true, text: "Most Popular Routes" },
      },
    },
  });

  // 2. Driver Performance Chart (Pie Chart)
  const ctx2 = document
    .getElementById("driverPerformanceChart")
    .getContext("2d");

  if (driverChartInstance) driverChartInstance.destroy();

  driverChartInstance = new Chart(ctx2, {
    type: "doughnut",
    data: {
      labels: ["On Time", "Late (< 10m)", "Very Late (> 10m)", "Breakdown"],
      datasets: [
        {
          data: [85, 10, 3, 2], // Dummy Data representing percentages
          backgroundColor: ["#2ecc71", "#f1c40f", "#e67e22", "#e74c3c"],
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        title: { display: true, text: "Fleet Punctuality Status" },
      },
    },
  });
}

// --- BROADCAST FUNCTIONS ---

async function sendBroadcast() {
  const data = {
    title: document.getElementById("notif-title").value,
    priority: document.getElementById("notif-priority").value,
    message: document.getElementById("notif-message").value,
  };
  const formMessage = document.getElementById("notif-form-message");

  try {
    const response = await fetch("/api/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await response.json();

    if (!response.ok) {
      formMessage.textContent = result.message;
      formMessage.style.color = "red";
    } else {
      formMessage.textContent = "Message sent to all drivers!";
      formMessage.style.color = "green";
      document.getElementById("broadcast-form").reset();
      await fetchAndDisplayNotifications();
    }
  } catch (error) {
    console.error("Error sending broadcast:", error);
    formMessage.textContent = "Network error occurred.";
    formMessage.style.color = "red";
  }
}

async function fetchAndDisplayNotifications() {
  const listBody = document.getElementById("notif-list-body");
  if (!listBody) return;

  try {
    const response = await fetch("/api/notifications");
    const notifications = await response.json();
    listBody.innerHTML = "";

    if (notifications.length === 0) {
      listBody.innerHTML =
        '<tr><td colspan="4" style="text-align:center;">No recent broadcasts.</td></tr>';
      return;
    }

    notifications.forEach((notif) => {
      const row = document.createElement("tr");
      const date = new Date(notif.sentAt).toLocaleString();

      let color = "black";
      if (notif.priority === "high") color = "#e67e22"; // Orange
      if (notif.priority === "emergency") color = "#e74c3c"; // Red

      row.innerHTML = `
                <td style="white-space: nowrap; color: #777; font-size: 0.9em;">${date}</td>
                <td style="color: ${color}; font-weight: bold; text-transform: capitalize;">${notif.priority}</td>
                <td><strong>${notif.title}</strong></td>
                <td>${notif.message}</td>
            `;
      listBody.appendChild(row);
    });
  } catch (error) {
    console.error("Error fetching notifications:", error);
  }
}

// --- SETTINGS FUNCTIONS ---

async function loadSettings() {
  try {
    const response = await fetch("/api/settings");
    const settings = await response.json();

    document.getElementById("set-corpName").value =
      settings.corporationName || "";
    document.getElementById("set-address").value = settings.address || "";
    document.getElementById("set-email").value = settings.contactEmail || "";
    document.getElementById("set-apiKey").value = settings.googleApiKey || "";

    // Optional: Update the sidebar title dynamically
    if (settings.corporationName) {
      document.querySelector(
        ".sidebar-header h3"
      ).innerHTML = `<i class="fas fa-bus-alt"></i> ${settings.corporationName}`;
    }
  } catch (error) {
    console.error("Error loading settings:", error);
  }
}

async function saveSettings() {
  const data = {
    corporationName: document.getElementById("set-corpName").value,
    address: document.getElementById("set-address").value,
    contactEmail: document.getElementById("set-email").value,
    googleApiKey: document.getElementById("set-apiKey").value,
  };

  const messageEl = document.getElementById("settings-message");

  try {
    const response = await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (response.ok) {
      messageEl.textContent = "Settings saved successfully!";
      messageEl.style.color = "green";
      // Reload settings to immediately update the sidebar title
      loadSettings();
    } else {
      messageEl.textContent = result.message || "Error saving settings.";
      messageEl.style.color = "red";
    }
  } catch (error) {
    console.error("Error:", error);
    messageEl.textContent = "Network error.";
    messageEl.style.color = "red";
  }
}

// --- ADMIN MANAGEMENT FUNCTIONS ---

async function fetchAndDisplayAdmins() {
  const listBody = document.getElementById("admin-list-body");
  if (!listBody) return;

  try {
    const response = await fetch("/api/admins");
    const admins = await response.json();
    listBody.innerHTML = "";

    admins.forEach((admin, index) => {
      const row = document.createElement("tr");
      row.setAttribute("data-id", admin._id);
      row.innerHTML = `
                <td>${index + 1}</td>
                <td>${admin.email}</td>
                <td><span class="status-badge status-success">Super Admin</span></td>
                <td class="action-buttons">
                    <button class="btn-icon btn-delete-admin" style="color: #e74c3c;"><i class="fas fa-trash-alt"></i></button>
                </td>
            `;
      listBody.appendChild(row);
    });
  } catch (error) {
    console.error("Error fetching admins:", error);
  }
}

async function addNewAdmin() {
  const email = document.getElementById("admin-email").value;
  const password = document.getElementById("admin-password").value;
  const messageEl = document.getElementById("admin-form-message");

  try {
    const response = await fetch("/api/admins", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (response.ok) {
      messageEl.textContent = "Admin added successfully!";
      messageEl.style.color = "green";
      document.getElementById("add-admin-form").reset();
    } else {
      messageEl.textContent = "Error: Email might already exist.";
      messageEl.style.color = "red";
    }
  } catch (error) {
    console.error("Error:", error);
  }
}

async function handleDeleteAdmin(button) {
  const row = button.closest("tr");
  const id = row.getAttribute("data-id");
  // Prevent deleting yourself! (Basic check, can be improved)
  const emailCell = row.querySelector("td:nth-child(2)").innerText;

  if (confirm(`Are you sure you want to delete ${emailCell}?`)) {
    try {
      const response = await fetch(`/api/admins/${id}`, { method: "DELETE" });
      if (response.ok) fetchAndDisplayAdmins();
      else alert("Failed to delete admin.");
    } catch (error) {
      console.error(error);
    }
  }
}

// --- CHANGE PASSWORD FUNCTION ---

async function changePassword() {
  const email = document.getElementById("cp-email").value;
  const currentPassword = document.getElementById("cp-current").value;
  const newPassword = document.getElementById("cp-new").value;
  const confirmPassword = document.getElementById("cp-confirm").value;
  const messageEl = document.getElementById("cp-message");

  // Basic Validation
  if (newPassword !== confirmPassword) {
    messageEl.textContent = "New passwords do not match!";
    messageEl.style.color = "red";
    return;
  }
  if (newPassword.length < 6) {
    messageEl.textContent = "Password must be at least 6 characters.";
    messageEl.style.color = "red";
    return;
  }

  const data = { email, currentPassword, newPassword };

  try {
    const response = await fetch("/api/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await response.json();

    if (response.ok) {
      messageEl.textContent = "Password updated! Please login again.";
      messageEl.style.color = "green";
      document.getElementById("change-pass-form").reset();
      // Optional: Redirect to login after 2 seconds
      setTimeout(() => (window.location.href = "/"), 2000);
    } else {
      messageEl.textContent = result.message;
      messageEl.style.color = "red";
    }
  } catch (error) {
    console.error(error);
    messageEl.textContent = "Network error.";
    messageEl.style.color = "red";
  }
}
