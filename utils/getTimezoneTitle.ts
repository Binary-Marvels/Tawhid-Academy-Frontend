/* eslint-disable no-restricted-syntax */

import { timeZoneOptionModel } from "./calenderDropdownOptions.utils";

// helper to find and format timezone
 const getTimezoneTitle = (tz: string) => {
  if (!tz) return '';

  // search directly at top level
  let found = timeZoneOptionModel?.find((opt) => opt?.value?.startsWith(tz));

  // if not found, search children (like for Egypt, USA, Canada, Australia)
  if (!found) {
    for (const parent of timeZoneOptionModel) {
      if (parent?.children) {
        const child = parent?.children?.find((c) => c?.value?.startsWith(tz));
        if (child) {
          found = child;
          break;
        }
      }
    }
  }

  if (!found) return tz; // fallback to just "Asia/Karachi"

  // remove the trailing " - (Country)" part if present
  return found?.title?.replace(/\s*-\s*\([^)]*\)/, '');
};

// helper to extract ONLY abbreviation like (PKT)
export const getTimezoneAbbreviation = (tz: string) => {
  if (!tz) return '';

  // search top-level
  let found = timeZoneOptionModel?.find((opt) => opt?.value?.startsWith(tz));

  // search children if needed
  if (!found) {
    for (const parent of timeZoneOptionModel) {
      if (parent?.children) {
        const child = parent.children.find((c) => c.value.startsWith(tz));
        if (child) {
          found = child;
          break;
        }
      }
    }
  }

  if (!found) return '';

  // extract abbreviation inside parentheses → (PKT)
  const match = found?.title?.match(/\(([^)]+)\)/);
  return match ? `(${match[1]})` : '';
};

export const getTimezoneFullName = (tz: string) => {
  if (!tz) return '';

  let found = timeZoneOptionModel?.find((opt) => opt?.value?.startsWith(tz));

  if (!found) {
    for (const parent of timeZoneOptionModel) {
      if (parent?.children) {
        const child = parent?.children?.find((c) => c?.value?.startsWith(tz));
        if (child) {
          found = child;
          break;
        }
      }
    }
  }

  if (!found) return '';

  // FIX:
  // remove "- (PKT)" or " - (anything)"
  return found.title
    .replace(/-\s*\([^)]*\)/, '') // remove "- (PKT)"
    .replace(/\([^)]*\)/, '') // fallback: remove "(PKT)" alone
    .trim();
};

export default getTimezoneTitle;
