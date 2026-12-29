/* eslint-disable max-len */
import countryOptions from './countryOptions';

const formatCountryName = (country: string) => {
  if (!country) return '--';

  // 1. Insert space before capital letters (handles "unitedKingdom" -> "united Kingdom")
  const withSpaces = country?.replace(/([a-z])([A-Z])/g, '$1 $2');

  // 2. Split into words and capitalize first letter of each
  return withSpaces
    ?.split(' ')
    ?.map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};

export const getCountryCode = (country?: string) => countryOptions.find((item) => item.value === country)?.code;

export default formatCountryName;
