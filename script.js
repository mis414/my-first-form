/********************************************************
 CONFIGURATION
********************************************************/

const API_URL = "https://script.google.com/macros/s/AKfycbzEE4wZhIcox0u_Tu0U-XH-tQO5ndOtQyZEuZIaSVUfYkG1cATeNCrzKOWU8JyPfHW1gQ/exec";


/********************************************************
 ELEMENT REFERENCES
********************************************************/

const leadSource = document.getElementById("leadSource");
const employeeBox = document.getElementById("employeeBox");
const employeeCode = document.getElementById("employeeCode");
const employeeName = document.getElementById("employeeName");
const employeeStatus = document.getElementById("employeeStatus");
const form = document.getElementById("enquiryForm");
const submitBtn = document.getElementById("submitBtn");
const formStatus = document.getElementById("formStatus");

let employeeVerified = false;
let lookupRequestNumber = 0;


/********************************************************
 PRODUCT CARD SELECTION
********************************************************/

function selectProduct(card) {

  // Remove previous selection highlight
  document.querySelectorAll(".product-image")
    .forEach(item => item.classList.remove("selected"));

  // Highlight clicked card
  card.classList.add("selected");

  // Auto-fill Product Type dropdown
  document.getElementById("product").value =
    card.dataset.product;

}


/********************************************************
 SHOW / HIDE EMPLOYEE SECTION
********************************************************/

leadSource.addEventListener("change", function() {

  const isEmployeeReference =
    leadSource.value === "Employee Reference";

  employeeBox.style.display =
    isEmployeeReference ? "block" : "none";

  employeeCode.required = isEmployeeReference;

  if (!isEmployeeReference) {
    clearEmployeeDetails();
  }

});


/********************************************************
 CLEAR EMPLOYEE DETAILS
********************************************************/

function clearEmployeeDetails() {

  lookupRequestNumber++;

  employeeCode.value = "";
  employeeName.value = "";
  employeeStatus.textContent = "";

  employeeVerified = false;

}


/********************************************************
 EMPLOYEE LOOKUP (debounced)
********************************************************/

let lookupTimer = null;

employeeCode.addEventListener("input", function() {

  clearTimeout(lookupTimer);

  employeeName.value = "";
  employeeStatus.textContent = "";
  employeeVerified = false;

  const code = employeeCode.value.trim();

  if (!code) return;

  lookupTimer = setTimeout(function() {
    lookupEmployee(code);
  }, 500);

});


/********************************************************
 FETCH EMPLOYEE FROM APPS SCRIPT (JSONP)
********************************************************/

function lookupEmployee(code) {

  const requestNumber = ++lookupRequestNumber;

  employeeStatus.textContent = "Checking employee code...";

  const callbackName =
    "employeeCallback_" +
    Date.now() + "_" +
    Math.floor(Math.random() * 100000);

  const script = document.createElement("script");

  let completed = false;

  function cleanup() {

    if (script.parentNode) {
      script.parentNode.removeChild(script);
    }

    try {
      delete window[callbackName];
    } catch (e) {
      window[callbackName] = undefined;
    }

  }

  const timeout = setTimeout(function() {

    if (completed) return;

    completed = true;
    cleanup();

    if (requestNumber === lookupRequestNumber) {
      employeeStatus.textContent =
        "Unable to verify employee. Please try again.";
    }

  }, 10000);


  window[callbackName] = function(response) {

    if (completed) return;

    completed = true;
    clearTimeout(timeout);
    cleanup();

    // Ignore stale response if user changed the code
    if (requestNumber !== lookupRequestNumber) return;

    if (response.success) {

      employeeCode.value = response.employeeCode;
      employeeName.value = response.employeeName;

      employeeStatus.textContent =
        "Employee verified successfully.";

      employeeVerified = true;

    } else {

      employeeName.value = "";

      employeeStatus.textContent =
        response.message || "Employee not found.";

      employeeVerified = false;

    }

  };


  const url =
    API_URL +
    "?action=lookupEmployee" +
    "&code=" + encodeURIComponent(code) +
    "&callback=" + encodeURIComponent(callbackName);

  script.src = url;

  script.onerror = function() {

    if (completed) return;

    completed = true;
    clearTimeout(timeout);
    cleanup();

    if (requestNumber === lookupRequestNumber) {
      employeeStatus.textContent =
        "Employee lookup failed. Please try again.";
    }

  };

  document.body.appendChild(script);

}


/********************************************************
 FORM SUBMISSION
********************************************************/

form.addEventListener("submit", async function(event) {

  event.preventDefault();

  const selectedSource = leadSource.value;

  // Validate employee reference
  if (selectedSource === "Employee Reference") {

    if (!employeeCode.value.trim()) {
      alert("Please enter employee code.");
      employeeCode.focus();
      return;
    }

    if (!employeeVerified || !employeeName.value.trim()) {
      alert("Please enter a valid employee code and wait for verification.");
      employeeCode.focus();
      return;
    }

  }

  const formData = {

    name: document.getElementById("name").value.trim(),

    phone: document.getElementById("phone").value.trim(),

    email: document.getElementById("email").value.trim(),

    city: document.getElementById("city").value.trim(),

    product: document.getElementById("product").value,

    requirement: document.getElementById("requirement").value.trim(),

    leadSource: selectedSource,

    employeeCode:
      selectedSource === "Employee Reference"
        ? employeeCode.value.trim()
        : ""

  };


  submitBtn.disabled = true;
  submitBtn.textContent = "Submitting...";

  formStatus.textContent = "Sending enquiry...";


  try {

    await fetch(API_URL, {

      method: "POST",

      mode: "no-cors",

      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },

      body: JSON.stringify(formData)

    });


    // no-cors does not expose the Apps Script response.
    // This only confirms the browser sent the request.

    formStatus.textContent =
      "Request sent. Please verify the enquiry in the database.";

    form.reset();

    // Clear product card selection
    document.querySelectorAll(".product-image")
      .forEach(item => item.classList.remove("selected"));

    // Hide employee section and clear details
    employeeBox.style.display = "none";
    clearEmployeeDetails();

  } catch (error) {

    formStatus.textContent =
      "Unable to send the request. Please try again.";

  } finally {

    submitBtn.disabled = false;
    submitBtn.textContent = "Submit Enquiry";

  }

});