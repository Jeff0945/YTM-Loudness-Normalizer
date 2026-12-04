import { BROWSER, STORAGE_KEYS } from "../content/constants.js";
import { MessageHandler } from "../content/message-handler.js";

const enabledInput = document.getElementById("enabled");
const presetSelect = document.getElementById("preset");
const stateBadge = document.getElementById("stateBadge");
const targetValue = document.getElementById("targetValue");
const profileLabel = document.getElementById("profileLabel");

const customTargetSection = document.getElementById("customTargetSection");
const targetDbSlider = document.getElementById("targetDb");
const targetDbNumber = document.getElementById("targetDbNumber");
const saveCustomButton = document.getElementById("saveCustom");
const statusEl = document.getElementById("status");

let settings;

function renderSettings() {
  enabledInput.checked = settings.enabled;
  presetSelect.value = settings.preset;

  stateBadge.textContent = settings.enabled ? "ON" : "OFF";
  stateBadge.dataset.enabled = String(settings.enabled);

  targetValue.textContent = settings.targetDb.toFixed(1);
  profileLabel.textContent = `${settings.preset} profile`;

  customTargetSection.hidden = settings.preset !== "custom";

  targetDbSlider.value = String(settings.customTargetDb);
  targetDbNumber.value = String(settings.customTargetDb);
}

function setBusy(busy) {
  enabledInput.disabled = busy;
  presetSelect.disabled = busy;
  targetDbSlider.disabled = busy;
  targetDbNumber.disabled = busy;
  saveCustomButton.disabled = busy;
}

async function saveSetting(key, value, successMessage) {
  setBusy(true);
  statusEl.textContent = "";

  try {
    await BROWSER.storage.local.set({ [key]: value });

    if (key === STORAGE_KEYS.NORMALIZATION_ENABLED) {
      settings.enabled = value;
    } else if (key === STORAGE_KEYS.TARGET_PRESET) {
      settings.preset = value;
      settings.targetDb = MessageHandler.resolveTargetDb(value, settings.customTargetDb);
    } else if (key === STORAGE_KEYS.CUSTOM_TARGET_DB) {
      settings.customTargetDb = value;

      if (settings.preset === "custom") {
        settings.targetDb = value;
      }
    }

    renderSettings();
    statusEl.textContent = successMessage;
    return true;
  } catch {
    renderSettings();
    statusEl.textContent = "Could not save settings.";
    return false;
  } finally {
    setBusy(false);
  }
}

function normalizeTargetDb(raw) {
  const value = Number(raw);

  if (!Number.isFinite(value)) {
    return null;
  }

  return MessageHandler.normalizeTargetDb(value);
}

function syncCustomInputsFromSlider() {
  targetDbNumber.value = targetDbSlider.value;
  statusEl.textContent = "Unsaved custom target.";
}

function syncCustomInputsFromNumber() {
  targetDbSlider.value = targetDbNumber.value;
  statusEl.textContent = "Unsaved custom target.";
}

async function saveCustomTarget() {
  const value = normalizeTargetDb(targetDbNumber.value);

  if (value === null) {
    statusEl.textContent = "Enter a valid target.";
    return;
  }

  targetDbSlider.value = String(value);
  targetDbNumber.value = String(value);

  await saveSetting(STORAGE_KEYS.CUSTOM_TARGET_DB, value, "Custom target saved.");
}

enabledInput.addEventListener("change", () => {
  void saveSetting(
    STORAGE_KEYS.NORMALIZATION_ENABLED,
    enabledInput.checked,
    enabledInput.checked ? "Normalization enabled." : "Normalization disabled."
  );
});

presetSelect.addEventListener("change", () => {
  const preset = MessageHandler.sanitizePreset(presetSelect.value);

  presetSelect.value = preset;

  void saveSetting(STORAGE_KEYS.TARGET_PRESET, preset, "Profile saved.");
});

targetDbSlider.addEventListener("input", syncCustomInputsFromSlider);
targetDbNumber.addEventListener("input", syncCustomInputsFromNumber);

targetDbNumber.addEventListener("blur", () => {
  const value = normalizeTargetDb(targetDbNumber.value);

  if (value === null) {
    return;
  }

  targetDbSlider.value = String(value);
  targetDbNumber.value = String(value);
});

targetDbNumber.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    void saveCustomTarget();
  }
});

saveCustomButton.addEventListener("click", () => {
  void saveCustomTarget();
});

async function initialize() {
  setBusy(true);

  try {
    settings = await MessageHandler.loadUserSettings();
    renderSettings();
  } catch {
    statusEl.textContent = "Could not load settings.";
  } finally {
    setBusy(false);
  }
}

void initialize();
