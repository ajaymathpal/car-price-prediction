const companySelect = document.getElementById("company");
const modelSelect = document.getElementById("car_model");
const yearSelect = document.querySelector("select[name='year']");
const fuelSelect = document.querySelector("select[name='fuel_type']");
const kmsInput = document.querySelector("input[name='kms_driven']");
const resultDiv = document.getElementById("result");
const form = document.getElementById("predictionForm");

function resetFormFields() {
    modelSelect.innerHTML = `<option value="" selected disabled hidden>Select Model</option>`;
    yearSelect.value = "";
    fuelSelect.value = "";
    kmsInput.value = "";
    resultDiv.innerHTML = "";
}

companySelect.addEventListener("change", async () => {
    resetFormFields();
    if (!companySelect.value) return;

    modelSelect.innerHTML = `<option>Loading...</option>`;

    const response = await fetch(`/get_models/${companySelect.value}`);
    const models = await response.json();

    modelSelect.innerHTML = `<option value="" selected disabled hidden>Select Model</option>`;
    models.forEach(model => {
        const option = document.createElement("option");
        option.value = model;
        option.textContent = model;
        modelSelect.appendChild(option);
    });
});

function formatINR(value) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    }).format(value);
}

/* ⭐ PRICE COUNT-UP ANIMATION ⭐ */
function animatePrice(element, start, end, duration = 1200) {
    let startTime = null;

    function animation(currentTime) {
        if (!startTime) startTime = currentTime;
        const progress = Math.min((currentTime - startTime) / duration, 1);

        const currentValue = Math.floor(progress * (end - start) + start);
        element.textContent = formatINR(currentValue);

        if (progress < 1) {
            requestAnimationFrame(animation);
        } else {
            element.textContent = formatINR(end);
        }
    }

    requestAnimationFrame(animation);
}

form.addEventListener("submit", async e => {
    e.preventDefault();

    resultDiv.innerHTML = `
        <div class="price-box">
            <div class="price-label">Analyzing market data…</div>
            <div class="price-value">₹0</div>
        </div>
    `;

    const response = await fetch("/predict", {
        method: "POST",
        body: new FormData(form)
    });

    const data = await response.json();

    if (!data.price) {
        resultDiv.innerHTML = `
            <div class="price-error">
                ⚠ Unable to estimate price for this configuration
            </div>
        `;
        return;
    }

    const priceElement = document.querySelector(".price-value");

    // 🔥 Animate ₹0 → Predicted Price
    animatePrice(priceElement, 0, Math.round(data.price));
});
