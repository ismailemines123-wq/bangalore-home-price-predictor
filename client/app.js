const API_BASE_URL = "";

const form = document.getElementById("predict-form");
const sqftInput = document.getElementById("sqft");
const bhkSelect = document.getElementById("bhk");
const bathSelect = document.getElementById("bath");
const locationSelect = document.getElementById("location");
const submitBtn = document.getElementById("submit-btn");
const btnText = submitBtn.querySelector(".btn-text");
const spinner = submitBtn.querySelector(".spinner");
const resultBox = document.getElementById("result");
const resultValue = document.getElementById("result-value");
const banner = document.getElementById("banner");

function showBanner(message) {
  banner.textContent = message;
  banner.hidden = false;
}

function hideBanner() {
  banner.hidden = true;
  banner.textContent = "";
}

function setFieldError(fieldId, message) {
  const el = document.getElementById(fieldId);
  const errorEl = document.getElementById(`${fieldId}-error`);
  if (el) el.classList.add("invalid");
  if (errorEl) errorEl.textContent = message;
}

function clearFieldErrors() {
  document.querySelectorAll(".error-msg").forEach((el) => (el.textContent = ""));
  document.querySelectorAll(".invalid").forEach((el) => el.classList.remove("invalid"));
}

function capitalizeWords(str) {
  return str
    .split(" ")
    .map((word) => (word.length ? word[0].toUpperCase() + word.slice(1) : word))
    .join(" ");
}

function setLoading(isLoading) {
  submitBtn.disabled = isLoading;
  spinner.hidden = !isLoading;
  btnText.textContent = isLoading ? "Calcul en cours..." : "Estimer le prix";
}

async function loadLocations() {
  try {
    const response = await fetch(`${API_BASE_URL}/get_location_names`);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    const locations = [...data.locations].sort((a, b) => a.localeCompare(b));

    locationSelect.innerHTML = '<option value="" disabled selected>Choisir un quartier</option>';
    for (const loc of locations) {
      const option = document.createElement("option");
      option.value = loc;
      option.textContent = capitalizeWords(loc);
      locationSelect.appendChild(option);
    }
    locationSelect.disabled = false;
  } catch (err) {
    locationSelect.innerHTML = '<option value="" selected>Indisponible</option>';
    showBanner(
      "Impossible de charger la liste des quartiers. Vérifiez que le serveur Flask est démarré sur " +
        API_BASE_URL +
        "."
    );
  }
}

function validateForm() {
  clearFieldErrors();
  let isValid = true;

  const sqft = Number(sqftInput.value);
  if (!sqftInput.value || sqft <= 0) {
    setFieldError("sqft", "Entrez une surface valide (> 0).");
    isValid = false;
  }

  if (!bhkSelect.value) {
    setFieldError("bhk", "Sélectionnez un nombre de chambres.");
    isValid = false;
  }

  if (!bathSelect.value) {
    setFieldError("bath", "Sélectionnez un nombre de salles de bain.");
    isValid = false;
  }

  if (!locationSelect.value) {
    setFieldError("location", "Sélectionnez un quartier.");
    isValid = false;
  }

  return isValid;
}

function formatPrice(lakhs) {
  return `₹ ${lakhs.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} Lakh`;
}

async function handleSubmit(event) {
  event.preventDefault();
  hideBanner();
  resultBox.hidden = true;

  if (!validateForm()) {
    return;
  }

  const formData = new FormData();
  formData.append("total_sqft", sqftInput.value);
  formData.append("bhk", bhkSelect.value);
  formData.append("bath", bathSelect.value);
  formData.append("location", locationSelect.value);

  setLoading(true);
  try {
    const response = await fetch(`${API_BASE_URL}/predict_home_price`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    resultValue.textContent = formatPrice(data.estimated_price);
    resultBox.hidden = false;
  } catch (err) {
    showBanner(
      "Erreur lors de la communication avec le serveur. Vérifiez que l'API Flask est bien lancée."
    );
  } finally {
    setLoading(false);
  }
}

form.addEventListener("submit", handleSubmit);
document.addEventListener("DOMContentLoaded", loadLocations);

if (document.readyState !== "loading") {
  loadLocations();
}
