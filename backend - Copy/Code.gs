const SHEET_NAME = "Leads";

function doPost(e) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) {
    return acknowledgement(false, "The system is busy. Please try again.", "");
  }

  try {
    const p = (e && e.parameter) ? e.parameter : {};
    const data = validatePayload(p);
    if (!data.valid) return acknowledgement(false, data.message, "");

    const sheet = getOrCreateSheet();
    const lastRow = sheet.getLastRow();
    if (lastRow > 1 && sheet.getRange(2, 1, lastRow - 1, 20).getValues().some(row => row[1] === data.value.submissionId)) {
      return acknowledgement(true, "Duplicate submission prevented.", data.value.submissionId);
    }

    sheet.appendRow([
      new Date(),
      data.value.submissionId,
      data.value.fullName,
      data.value.email,
      data.value.phone,
      data.value.suburb,
      data.value.selectedService,
      data.value.projectSize,
      data.value.propertyType,
      data.value.projectComplexity,
      data.value.timeline,
      data.value.estimatedMin,
      data.value.estimatedMax,
      data.value.contactMethod,
      data.value.consultationDate,
      data.value.consultationTime,
      data.value.additionalMessage,
      data.value.marketingConsent,
      data.value.leadSource,
      "New"
    ]);

    return acknowledgement(true, "Lead saved.", data.value.submissionId);
  } catch (error) {
    console.error(error);
    return acknowledgement(false, "A server error prevented saving the lead.", "");
  } finally {
    lock.releaseLock();
  }
}

function validatePayload(p) {
  if (p.honeypot) return { valid: false, message: "Spam protection rejected the submission." };
  const requiredText = ["submissionId", "fullName", "email", "phone", "suburb", "selectedService", "projectSize", "propertyType", "projectComplexity", "timeline", "contactMethod"];
  for (const key of requiredText) {
    if (!p[key] || String(p[key]).trim() === "") return { valid: false, message: "Required fields are missing." };
  }
  if (String(p.submissionId).length > 100 || String(p.fullName).length > 100 || String(p.email).length > 150 || String(p.phone).length > 30 || String(p.suburb).length > 100) {
    return { valid: false, message: "One or more fields exceed the allowed length." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(p.email))) return { valid: false, message: "The email address is invalid." };
  if (String(p.additionalMessage || "").length > 600 || String(p.consultationTime || "").length > 30) {
    return { valid: false, message: "One or more fields exceed the allowed length." };
  }

  const min = Number(p.estimatedMin);
  const max = Number(p.estimatedMax);
  if (!Number.isFinite(min) || !Number.isFinite(max) || min < 0 || max < min || max > 100000) {
    return { valid: false, message: "The estimate values are invalid." };
  }

  return {
    valid: true,
    value: {
      submissionId: clean(p.submissionId, 100),
      fullName: clean(p.fullName, 100),
      email: clean(p.email, 150),
      phone: clean(p.phone, 30),
      suburb: clean(p.suburb, 100),
      selectedService: clean(p.selectedService, 100),
      projectSize: clean(p.projectSize, 50),
      propertyType: clean(p.propertyType, 50),
      projectComplexity: clean(p.projectComplexity, 50),
      timeline: clean(p.timeline, 50),
      estimatedMin: min,
      estimatedMax: max,
      contactMethod: clean(p.contactMethod, 30),
      consultationDate: clean(p.consultationDate || "", 10),
      consultationTime: clean(p.consultationTime || "", 30),
      additionalMessage: clean(p.additionalMessage || "", 600),
      marketingConsent: p.marketingConsent === "Yes" ? "Yes" : "No",
      leadSource: clean(p.leadSource || "Unofficial redesign demo", 100)
    }
  };
}

function clean(value, maxLength) {
  return String(value).replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, maxLength);
}

function getOrCreateSheet() {
  const spreadsheet = SpreadsheetApp.getActive();
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = spreadsheet.insertSheet(SHEET_NAME);
  const headers = [
    "Timestamp", "Submission ID", "Full Name", "Email", "Phone", "Suburb/Postcode",
    "Selected Service", "Project Size", "Property Type", "Project Complexity", "Timeline",
    "Estimated Minimum Price", "Estimated Maximum Price", "Preferred Contact Method",
    "Preferred Consultation Date", "Preferred Consultation Time", "Additional Message",
    "Marketing Consent", "Lead Source", "Lead Status"
  ];
  if (sheet.getLastRow() === 0) sheet.appendRow(headers);
  return sheet;
}

function acknowledgement(success, message, submissionId) {
  const payload = JSON.stringify({ type: "LEAD_ACK", success: success, message: message, submissionId: submissionId });
  const html = "<!doctype html><html><body><script>window.top.postMessage(" + payload + ", '*');</script></body></html>";
  return HtmlService.createHtmlOutput(html).setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
