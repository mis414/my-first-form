/********************************************************
 FRONTEND JAVASCRIPT
*********************************************************/


// 1. BACKEND API URL

const API_URL =
  "https://script.google.com/macros/s/AKfycbzEE4wZhIcox0u_Tu0U-XH-tQO5ndOtQyZEuZIaSVUfYkG1cATeNCrzKOWU8JyPfHW1gQ/exec";


// 2. SELECT PRODUCT CARD

function selectProduct(card) {

  // Remove previous selection
  document.querySelectorAll(".product-card")
    .forEach(item => {
      item.classList.remove("selected");
    });

  // Select clicked card
  card.classList.add("selected");

  // Put selected product into form
  document.getElementById("product").value =
    card.dataset.product;

}


// 3. HANDLE FORM SUBMISSION

document.getElementById("enquiryForm")
  .addEventListener("submit", async function(event) {

    event.preventDefault();

    const button = document.getElementById("submitBtn");

    const status = document.getElementById("status");


    // 4. COLLECT FORM DATA

    const formData = {

      name: document.getElementById("name").value.trim(),

      phone: document.getElementById("phone").value.trim(),

      email: document.getElementById("email").value.trim(),

      city: document.getElementById("city").value.trim(),

      product: document.getElementById("product").value,

      requirement:
        document.getElementById("requirement").value.trim(),

      source: "GitHub Website"

    };


    // 5. CHECK API URL

    if (API_URL.includes("PASTE_YOUR")) {

      status.className = "status error";

      status.textContent =
        "Please configure the Apps Script API URL.";

      return;

    }


    // 6. DISABLE BUTTON

    button.disabled = true;

    button.textContent = "Submitting...";

    status.className = "status";

    status.textContent = "";


    try {

      // 7. SEND DATA TO BACKEND

      await fetch(API_URL, {

        method: "POST",

        mode: "no-cors",

        headers: {

          "Content-Type": "text/plain;charset=utf-8"

        },

        body: JSON.stringify(formData)

      });


      // 8. EXPLAIN RESPONSE LIMITATION

      status.className = "status warning";

      status.textContent =
        "Your request was sent. Please verify the record in the database before treating it as submitted.";

      // Reset the form only after the request was sent
      document.getElementById("enquiryForm").reset();

      document.querySelectorAll(".product-card")
        .forEach(item => {
          item.classList.remove("selected");
        });


    } catch (error) {

      status.className = "status error";

      status.textContent =
        "Unable to send the request. Please check your connection and try again.";

      console.error(error);

    } finally {

      button.disabled = false;

      button.textContent = "Submit Enquiry";

    }

  });