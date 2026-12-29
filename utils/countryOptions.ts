type CountryOption = {
  value: string;
  label: string;
  code: string;
};

const countryOptions: CountryOption[] = [
  { value: 'unitedStates', label: 'United States', code: 'us' },
  { value: 'unitedKingdom', label: 'United Kingdom', code: 'gb' },
  { value: 'unitedArabEmirates', label: 'United Arab Emirates', code: 'ae' },
  { value: 'newZealand', label: 'New Zealand', code: 'nz' },
  { value: 'Canada', label: 'Canada', code: 'ca' },
  { value: 'Australia', label: 'Australia', code: 'au' },
  { value: 'Ireland', label: 'Ireland', code: 'ie' },
  { value: 'Scotland', label: 'Scotland', code: 'gb-sct' },
  { value: 'Nigeria', label: 'Nigeria', code: 'ng' },
  { value: 'Pakistan', label: 'Pakistan', code: 'pk' },
  { value: 'India', label: 'India', code: 'in' },
  { value: 'Indonesia', label: 'Indonesia', code: 'id' },
  { value: 'Malasia', label: 'Malaysia', code: 'my' },
  { value: 'Denmark', label: 'Denmark', code: 'dk' },
  { value: 'Sweden', label: 'Sweden', code: 'se' },
  { value: 'Japan', label: 'Japan', code: 'jp' },
  { value: 'Egypt', label: 'Egypt', code: 'eg' },
];
export default countryOptions;
