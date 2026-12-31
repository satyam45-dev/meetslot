// Node and Chrome still list India under its old name
const modernName = (zone: string) =>
  zone === "Asia/Calcutta" ? "Asia/Kolkata" : zone;

export type TimezoneOption = {
  value: string; // "Asia/Kolkata"
  label: string; // the same, with spaces instead of "_"
  offset: string; // "GMT+5:30", only for display because it can change
  country: string; // "India"
  searchText: string; // everything the user can search by
};

// Lowercase and without accents, so "turkiye" finds "Türkiye"
export const toSearchText = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

// Common names that are not in the official country name
const otherNames: Record<string, string> = {
  US: "USA",
  GB: "UK England Scotland Wales Britain",
  AE: "UAE",
  TR: "Turkey",
  CZ: "Czech Republic",
  CI: "Ivory Coast",
  NL: "Holland",
};

const currentOffset = (zone: string) =>
  new Intl.DateTimeFormat("en-US", { timeZone: zone, timeZoneName: "shortOffset" })
    .formatToParts()
    .find((part) => part.type === "timeZoneName")?.value ?? "";

export const timezoneOption = (
  zone: string,
  country = "",
  extraNames = "",
): TimezoneOption => {
  const label = zone.replaceAll("_", " ");
  const offset = currentOffset(zone);
  return {
    value: zone,
    label,
    offset,
    country,
    searchText: toSearchText(`${label} ${offset} ${country} ${extraNames}`),
  };
};

// Every timezone with its country, from the data built into Node.
// Only call this on the server: some browsers don't have getTimeZones().
export const listTimezones = () => {
  const countryName = new Intl.DisplayNames("en", {
    type: "region",
    fallback: "none",
  });
  const letters = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
  const options = new Map([["UTC", timezoneOption("UTC")]]);

  // Try every two-letter code, because there is no built-in list of countries
  for (const code of letters.flatMap((a) => letters.map((b) => a + b))) {
    const country = countryName.of(code);
    if (!country) continue;

    const locale = new Intl.Locale("und", { region: code }) as Intl.Locale & {
      getTimeZones(): string[] | undefined;
    };
    for (const zone of (locale.getTimeZones() ?? []).map(modernName)) {
      if (!options.has(zone)) {
        options.set(zone, timezoneOption(zone, country, otherNames[locale.region!]));
      }
    }
  }

  return [...options.values()].sort((a, b) => a.value.localeCompare(b.value));
};

export const browserTimezone = () =>
  modernName(Intl.DateTimeFormat().resolvedOptions().timeZone);

export const isTimezone = (zone: string) => {
  // Fixed offsets like "+05:30" are not allowed: they ignore daylight saving
  if (!/^[A-Za-z]/.test(zone)) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: zone });
    return true;
  } catch {
    return false;
  }
};
