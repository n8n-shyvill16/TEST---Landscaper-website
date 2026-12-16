(() => {
  "use strict";

  // Add your deployed Google Apps Script web app URL here.
  const CONFIG = {
    appsScriptUrl: "https://script.google.com/macros/s/AKfycbyVtPJLonQ3j_RDZicloHShl0JejJtumXbI7WHDV8F_E4pnWs4wG1P2NXyZd3XiO8AiIA/exec",
    demoMode: false,
    minSubmitIntervalMs: 3000
  };

  // Easy-to-update illustrative pricing. These values do not represent actual business prices.
  const PRICING = {
    base: { "General Garden Clean-up": 180, "Hedging, Topiary & Pruning": 220, "Weed Control & Lawn Care": 160, "Mulching, Planting & Fertilising": 240 },
    size: { "Small": 1, "Medium": 1.35, "Large": 1.8, "Extra large": 2.35 },
    property: { "Residential": 1, "Commercial": 1.25, "Strata / shared": 1.15 },
    complexity: { "Low": 0.9, "Medium": 1.1, "High": 1.45 },
    timeline: { "As soon as possible": 1.12, "Within 2–4 weeks": 1.05, "Within 1–3 months": 1, "Flexible": 1 }
  };

  const form = document.getElementById("quote-form");
  if (!form) return;

  const steps = [...form.querySelectorAll(".form-step")];
  const nextButton = document.getElementById("next-button");
  const backButton = document.getElementById("back-button");
  const submitButton = document.getElementById("submit-button");
  const errorElement = document.getElementById("form-error");
  const progressBar = document.getElementById("progress-bar");
  const stepLabel = document.getElementById("step-label");
  const progressTitle = document.getElementById("progress-title");
  const estimateRange = document.getElementById("estimate-range");
  const estimateSummary = document.getElementById("estimate-summary");
  const leadSummary = document.getElementById("lead-summary");
  let currentStep = 1;
  let submitting = false;
  let lastSubmitAttempt = 0;
  let pendingFrame = null;
  let pendingSubmissionId = "";
  let acknowledgementTimeout = null;

  document.getElementById("year").textContent = new Date().getFullYear();

  const menuToggle = document.querySelector(".menu-toggle");
  const mainNav = document.getElementById("main-nav");
  menuToggle?.addEventListener("click", () => {
    const open = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
  });
  mainNav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
  }));

  document.querySelectorAll(".service-select").forEach(button => {
    button.addEventListener("click", () => {
      const service = button.dataset.service;
      const radio = form.querySelector(`input[name="selectedService"][value="${CSS.escape(service)}"]`);
      if (radio) radio.checked = true;
      document.getElementById("quote").scrollIntoView({ behavior: "smooth" });
    });
  });

  document.querySelectorAll('a[href="#quote"]').forEach(link => {
    link.addEventListener("click", event => {
      event.preventDefault();
      document.getElementById("quote").scrollIntoView({ behavior: "smooth" });
    });
  });

  function formatCurrency(value) {
    return new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD", maximumFractionDigits: 0 }).format(value);
  }

  function getValue(name) {
    const field = form.elements[name];
    return field ? field.value.trim() : "";
  }

  function calculateEstimate() {
    const service = getValue("selectedService");
    const size = getValue("projectSize");
    const property = getValue("propertyType");
    const complexity = getValue("complexity");
    const timeline = getValue("timeline");
    const base = PRICING.base[service] || 180;
    const middle = base * (PRICING.size[size] || 1) * (PRICING.property[property] || 1) * (PRICING.complexity[complexity] || 1) * (PRICING.timeline[timeline] || 1);
    const minimum = Math.round(middle * 0.85 / 10) * 10;
    const maximum = Math.round(middle * 1.25 / 10) * 10;
    estimateRange.textContent = `${formatCurrency(minimum)} – ${formatCurrency(maximum)}`;
    estimateSummary.innerHTML = `<strong>${service || "Selected service"}</strong><br>${size || "Size not selected"} · ${property || "Property not selected"} · ${complexity || "Complexity not selected"}`;
    leadSummary.innerHTML = `<strong>Request summary</strong><br>${service} · ${size} · ${property}<br>${complexity} complexity · ${timeline}<br><strong>Estimate:</strong> ${formatCurrency(minimum)} – ${formatCurrency(maximum)}`;
    return { minimum, maximum };
  }

  function validateStep(stepNumber) {
    errorElement.textContent = "";
    const step = steps.find(item => Number(item.dataset.step) === stepNumber);
    if (!step) return true;
    const requiredFields = [...step.querySelectorAll("[required]")];

    for (const field of requiredFields) {
      if (field.type === "radio") {
        if (!step.querySelector(`input[name="${field.name}"]:checked`)) {
          errorElement.textContent = "Please select an option to continue.";
          field.focus();
          return false;
        }
      } else if (!field.value.trim()) {
        errorElement.textContent = "Please complete all required fields.";
        field.focus();
        return false;
      } else if (!field.validity.valid) {
        errorElement.textContent = field.type === "email" ? "Please enter a valid email address." : "Please check this field and try again.";
        field.focus();
        return false;
      }
    }
    return true;
  }

  function showStep(stepNumber) {
    currentStep = stepNumber;
    steps.forEach(step => step.classList.toggle("active", Number(step.dataset.step) === stepNumber));
    const titles = ["Choose a service", "Project details", "Estimate", "Contact details"];
    stepLabel.textContent = `Step ${stepNumber} of 4`;
    progressTitle.textContent = titles[stepNumber - 1];
    progressBar.style.width = `${stepNumber * 25}%`;
    backButton.hidden = stepNumber === 1;
    nextButton.hidden = stepNumber === 4;
    submitButton.hidden = stepNumber !== 4;
    errorElement.textContent = "";
    if (stepNumber === 3) calculateEstimate();
    if (stepNumber === 4) calculateEstimate();
  }

  nextButton.addEventListener("click", () => {
    if (!validateStep(currentStep)) return;
    if (currentStep < 4) showStep(currentStep + 1);
  });

  backButton.addEventListener("click", () => {
    if (currentStep > 1) showStep(currentStep - 1);
  });

  function submissionPayload() {
    const estimate = calculateEstimate();
    return {
      submissionId: (globalThis.crypto?.randomUUID ? crypto.randomUUID() : `lead-${Date.now()}-${Math.random().toString(16).slice(2)}`),
      fullName: getValue("fullName"),
      email: getValue("email"),
      phone: getValue("phone"),
      suburb: getValue("suburb"),
      selectedService: getValue("selectedService"),
      projectSize: getValue("projectSize"),
      propertyType: getValue("propertyType"),
      projectComplexity: getValue("complexity"),
      timeline: getValue("timeline"),
      estimatedMin: estimate.minimum,
      estimatedMax: estimate.maximum,
      contactMethod: getValue("contactMethod"),
      consultationDate: getValue("consultationDate"),
      consultationTime: getValue("consultationTime"),
      additionalMessage: getValue("additionalMessage"),
      marketingConsent: form.elements.marketingConsent.checked ? "Yes" : "No",
      leadSource: "Unofficial redesign demo",
      honeypot: getValue("website")
    };
  }

  function setSubmitting(value) {
    submitting = value;
    submitButton.disabled = value;
    submitButton.querySelector(".button-text").textContent = value ? "Submitting…" : "Submit My Quote Request";
  }

  window.addEventListener("message", event => {
    if (!CONFIG.appsScriptUrl || !pendingFrame || event.source !== pendingFrame.contentWindow) return;
    if (!event.origin || event.origin === "null") return;
    const responseOrigin = new URL(event.origin);
    const isGoogleusercontentOrigin = responseOrigin.protocol === "https:" &&
      (responseOrigin.hostname === "googleusercontent.com" || responseOrigin.hostname.endsWith(".googleusercontent.com"));
    const isAppsScriptOrigin = responseOrigin.origin === new URL(CONFIG.appsScriptUrl).origin ||
      isGoogleusercontentOrigin;
    if (!isAppsScriptOrigin) return;
    let acknowledgement = event.data;
    if (typeof acknowledgement === "string") {
      try {
        acknowledgement = JSON.parse(acknowledgement);
      } catch {
        return;
      }
    }
    if (!acknowledgement || acknowledgement.type !== "LEAD_ACK" || acknowledgement.submissionId !== pendingSubmissionId) return;
    window.clearTimeout(acknowledgementTimeout);
    acknowledgementTimeout = null;
    if (acknowledgement.success) {
      sessionStorage.setItem("quote-submitted", acknowledgement.submissionId);
      window.location.href = "thank-you.html?saved=1";
    } else {
      setSubmitting(false);
      errorElement.textContent = acknowledgement.message || "Submission could not be saved. Please check the Leads sheet before retrying.";
      pendingFrame.remove();
      pendingFrame = null;
    }
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    if (currentStep !== 4) {
      errorElement.textContent = "Please complete each step using Continue before submitting.";
      return;
    }
    for (let stepNumber = 1; stepNumber <= 4; stepNumber += 1) {
      if (!validateStep(stepNumber)) {
        showStep(stepNumber);
        validateStep(stepNumber);
        return;
      }
    }
    const now = Date.now();
    if (submitting) return;
    if (now - lastSubmitAttempt < CONFIG.minSubmitIntervalMs) {
      errorElement.textContent = "Please wait a moment before trying again.";
      return;
    }
    lastSubmitAttempt = now;
    const payload = submissionPayload();
    if (payload.honeypot) {
      errorElement.textContent = "Unable to submit this request.";
      return;
    }
    setSubmitting(true);

    if (CONFIG.demoMode || !CONFIG.appsScriptUrl) {
      window.setTimeout(() => {
        window.location.href = "thank-you.html?demo=1";
      }, 500);
      return;
    }

    pendingSubmissionId = payload.submissionId;
    pendingFrame = document.createElement("iframe");
    pendingFrame.name = `quote-ack-${payload.submissionId}`;
    pendingFrame.title = "Form submission acknowledgement";
    pendingFrame.style.display = "none";
    document.body.appendChild(pendingFrame);

    const hiddenForm = document.createElement("form");
    hiddenForm.method = "POST";
    hiddenForm.action = CONFIG.appsScriptUrl;
    hiddenForm.target = pendingFrame.name;
    Object.entries(payload).forEach(([key, value]) => {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = key;
      input.value = String(value);
      hiddenForm.appendChild(input);
    });
    document.body.appendChild(hiddenForm);
    acknowledgementTimeout = window.setTimeout(() => {
      if (!pendingFrame) return;
      setSubmitting(false);
      errorElement.textContent = "We couldn't confirm whether this request was saved. Check the Leads sheet before retrying to avoid a duplicate.";
      pendingFrame.remove();
      pendingFrame = null;
      pendingSubmissionId = "";
      acknowledgementTimeout = null;
    }, 20000);
    hiddenForm.submit();
  });

  showStep(1);
})();
