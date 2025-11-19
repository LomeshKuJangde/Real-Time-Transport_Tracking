document
  .getElementById("login-form")
  .addEventListener("submit", async function (event) {
    event.preventDefault(); // Stop the form from reloading the page

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const errorMessage = document.getElementById("error-message");

    try {
      // Send the data to our server's /login endpoint
      const response = await fetch("/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: email, password: password }),
      });

      if (response.ok) {
        // If login is successful, redirect to the dashboard page.
        window.location.href = "/dashboard.html";
      } else {
        // If the server responds with an error, display the error message.
        const data = await response.json();
        errorMessage.textContent = data.message;
        errorMessage.style.color = "#D8000C";
      }
    } catch (error) {
      // This catches network errors, etc.
      console.error("Error during login:", error);
      errorMessage.textContent = "An error occurred. Please try again.";
      errorMessage.style.color = "#D8000C";
    }
  });
