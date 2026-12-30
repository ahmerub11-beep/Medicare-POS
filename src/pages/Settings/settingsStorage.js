import { useCallback, useState } from "react";

export const DEFAULT_SETTINGS = {
  pharmacy: {
    name: "",
    phone: "",
    email: "",
    address: "",
    currency: "USD",
  },
  receipt: {
    heading: "",
    footer: "Thank you for your purchase.",
    showContact: true,
    showTax: true,
  },
  tax: {
    enabled: false,
    name: "Sales tax",
    rate: 0,
    taxId: "",
  },
};

const STORAGE_PREFIX = "medicare.settings.";
const BACKUP_FORMAT = "medicare-settings";
const BACKUP_VERSION = 1;

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isValidSettings(section, value) {
  if (!isRecord(value)) return false;

  if (section === "pharmacy") {
    return ["name", "phone", "email", "address", "currency"].every((key) => typeof value[key] === "string");
  }
  if (section === "receipt") {
    return typeof value.heading === "string"
      && typeof value.footer === "string"
      && typeof value.showContact === "boolean"
      && typeof value.showTax === "boolean";
  }
  return typeof value.enabled === "boolean"
    && typeof value.name === "string"
    && Number.isFinite(value.rate)
    && value.rate >= 0
    && value.rate <= 100
    && typeof value.taxId === "string";
}

export function useBrowserSetting(section) {
  const defaults = DEFAULT_SETTINGS[section];
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_PREFIX}${section}`);
      if (saved === null) return { value: defaults, error: "" };
      const parsed = JSON.parse(saved);
      if (!isValidSettings(section, parsed)) throw new Error("Saved settings have an unexpected format.");
      return { value: { ...defaults, ...parsed }, error: "" };
    } catch (error) {
      return { value: defaults, error: error.message || "Unable to read saved settings." };
    }
  });

  const setValue = useCallback((value) => {
    setState((current) => ({ ...current, value }));
  }, []);

  const save = useCallback((value) => {
    try {
      if (!isValidSettings(section, value)) throw new Error("Settings contain invalid values.");
      localStorage.setItem(`${STORAGE_PREFIX}${section}`, JSON.stringify(value));
      setState({ value, error: "" });
      return true;
    } catch (error) {
      setState((current) => ({ ...current, error: error.message || "Unable to save settings." }));
      return false;
    }
  }, [section]);

  return [state.value, setValue, save, state.error];
}

export function createSettingsBackup() {
  const settings = {};
  Object.keys(DEFAULT_SETTINGS).forEach((section) => {
    const saved = localStorage.getItem(`${STORAGE_PREFIX}${section}`);
    const value = saved === null ? DEFAULT_SETTINGS[section] : JSON.parse(saved);
    if (!isValidSettings(section, value)) throw new Error(`The saved ${section} settings are invalid.`);
    settings[section] = { ...DEFAULT_SETTINGS[section], ...value };
  });

  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    settings,
  };
}

export function restoreSettingsBackup(backup) {
  if (!isRecord(backup) || backup.format !== BACKUP_FORMAT || backup.version !== BACKUP_VERSION || !isRecord(backup.settings)) {
    throw new Error("This is not a supported Medicare settings backup.");
  }

  const values = {};
  Object.keys(DEFAULT_SETTINGS).forEach((section) => {
    const value = backup.settings[section];
    if (!isValidSettings(section, value)) throw new Error(`The ${section} settings in this file are invalid.`);
    values[section] = { ...DEFAULT_SETTINGS[section], ...value };
  });

  Object.entries(values).forEach(([section, value]) => {
    localStorage.setItem(`${STORAGE_PREFIX}${section}`, JSON.stringify(value));
  });
}
