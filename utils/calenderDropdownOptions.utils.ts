export type TimeZoneOption = {
  value: string;
  title: string;
  selectable?: boolean;
  children?: TimeZoneOption[];
};

export type TimeChildern = {
  value: string;
  title: string;
};

export type RepeatOption = {
  value: string;
  label: string;
  key: number;
};

export const timeZoneOption: TimeZoneOption[] = [
  // Pakistan Time Zones
  {
    value: 'Asia/Karachi-1',
    title: 'Pakistan Standard Time (PKT)',
  },

  // {
  //   value: 'Pakistan',
  //   title: 'Pakistan',
  //   selectable: false,
  //   children: [
  //     {
  //       value: 'Asia/Karachi-1',
  //       title: 'Pakistan Standard Time (PKT)',
  //     },
  //   ],
  // },

  // UK Time Zones
  {
    value: 'Europe/London-1',
    title: 'Greenwich Mean Time (GMT)',
  },
  {
    value: 'Europe/Paris-1',
    title: 'Central European Summer Time (CEST) - (France)',
  },
  // {
  //   value: 'UK',
  //   title: 'UK',
  //   selectable: false,
  //   children: [
  //     {
  //       value: 'Europe/London-1',
  //       title: 'Greenwich Mean Time (GMT)',
  //     },
  //   ],
  // },
  // UAE Time Zones
  {
    value: 'Asia/Dubai-1',
    title: 'Gulf Standard Time (GST)',
  },
  {
    value: 'Asia/Riyadh-1',
    title: 'Arabian Standard Time (KSA)',
  },
  // Japan Time Zones
  {
    value: 'Asia/Tokyo-1',
    title: 'Japan Standard Time (JST)',
  },
  // {
  //   value: 'UAE',
  //   title: 'UAE',
  //   selectable: false,
  //   children: [
  //     {
  //       value: 'Asia/Dubai-1',
  //       title: 'Gulf Standard Time (GST)',
  //     },
  //   ],
  // },
  // Egypt Time Zones
  {
    value: 'Egypt',
    title: 'Egypt',
    selectable: false,
    children: [
      {
        value: 'Africa/Cairo-1',
        title: 'Eastern European Time (EET)',
      },
      {
        value: 'Africa/Cairo-2',
        title: 'Eastern European Summer Time (EEST)',
      },
    ],
  },
  // Ireland Time Zones
  {
    value: 'Europe/Dublin-2',
    title: 'Irish Standard Time (IST)',
  },
  // {
  //   value: 'Ireland',
  //   title: 'Ireland',
  //   selectable: false,
  //   children: [
  //     {
  //       value: 'Europe/Dublin-2',
  //       title: 'Irish Standard Time (IST)',
  //     },
  //   ],
  // },

  // USA Time Zones
  {
    value: 'USA',
    title: 'USA',
    selectable: false,
    children: [
      {
        value: 'America/New_York-1',
        title: 'Eastern Time Zone (ET)',
      },
      {
        value: 'America/Chicago-2',
        title: 'Central Time Zone (CT)',
      },
      {
        value: 'America/Denver-3',
        title: 'Mountain Time Zone (MT)',
      },
      {
        value: 'America/Los_Angeles-4',
        title: 'Pacific Time Zone (PT)',
      },
      {
        value: 'America/Anchorage-5',
        title: 'Alaska Time Zone (AKT)',
      },
      {
        value: 'Pacific/Honolulu-6',
        title: 'Hawaii-Aleutian Time Zone (HAT)',
      },
    ],
  },

  // Canada Time Zones
  {
    value: 'Canada',
    title: 'Canada',
    selectable: false,
    children: [
      {
        value: 'America/Vancouver-1',
        title: 'Pacific Time Zone (PT)',
      },
      {
        value: 'America/Edmonton-2',
        title: 'Mountain Time Zone (MT)',
      },
      {
        value: 'America/Winnipeg-3',
        title: 'Central Time Zone (CT)',
      },
      {
        value: 'America/Toronto-4',
        title: 'Eastern Time Zone (ET)',
      },
      {
        value: 'America/Halifax-5',
        title: 'Atlantic Time Zone (AT)',
      },
      {
        value: 'America/St_Johns-6',
        title: 'Newfoundland Time Zone (NT)',
      },
    ],
  },

  // Australia Time Zones
  {
    value: 'Australia',
    title: 'Australia',
    selectable: false,
    children: [
      {
        value: 'Australia/Perth-1',
        title: 'Australian Western Time (AWST) - (Australia)',
      },
      {
        value: 'Australia/Adelaide-2',
        title: 'Australian Central Time (ACST) - (Australia)',
      },
      {
        value: 'Australia/Sydney-3',
        title: 'Australian Eastern Time (AEST) - (Australia)',
      },
    ],
  },

  // New Zealand Time Zones
  {
    value: 'NewZealand',
    title: 'New Zealand',
    selectable: false,
    children: [
      {
        value: 'Pacific/Auckland-1',
        title: 'New Zealand Standard Time (NZST) - (New Zealand)',
      },
      {
        value: 'Pacific/Chatham-2',
        title: 'Chatham Island Time (CHAST) - (New Zealand)',
      },
    ],
  },
];

// FOR MODLES
export const timeZoneOptionModel: TimeZoneOption[] = [
  // Pakistan Time Zones
  {
    value: 'Asia/Karachi-1',
    title: 'Pakistan Standard Time (PKT) - (Pakistan)',
  },

  // {
  //   value: 'Pakistan',
  //   title: 'Pakistan',
  //   selectable: false,
  //   children: [
  //     {
  //       value: 'Asia/Karachi-1',
  //       title: 'Pakistan Standard Time (PKT)',
  //     },
  //   ],
  // },

  // UK Time Zones
  {
    value: 'Europe/London-1',
    title: 'Greenwich Mean Time (GMT) - (UK)',
  },
  {
    value: 'Europe/Paris-1',
    title: 'Central European Summer Time (CEST) - (France)',
  },
  // {
  //   value: 'UK',
  //   title: 'UK',
  //   selectable: false,
  //   children: [
  //     {
  //       value: 'Europe/London-1',
  //       title: 'Greenwich Mean Time (GMT)',
  //     },
  //   ],
  // },
  // UAE Time Zones
  {
    value: 'Asia/Dubai-1',
    title: 'Gulf Standard Time (GST) - (UAE)',
  },
  {
    value: 'Asia/Riyadh-1',
    title: 'Arabian Standard Time (KSA) - (Saudi Arabia)',
  },
  // Japan Time Zones
  {
    value: 'Asia/Tokyo-1',
    title: 'Japan Standard Time (JST)',
  },
  // {
  //   value: 'UAE',
  //   title: 'UAE',
  //   selectable: false,
  //   children: [
  //     {
  //       value: 'Asia/Dubai-1',
  //       title: 'Gulf Standard Time (GST)',
  //     },
  //   ],
  // },
  // Egypt Time Zones
  {
    value: 'Egypt',
    title: 'Egypt',
    selectable: false,
    children: [
      {
        value: 'Africa/Cairo-1',
        title: 'Eastern European Time (EET) - (Egypt)',
      },
      {
        value: 'Africa/Cairo-2',
        title: 'Eastern European Summer Time (EEST) - (Egypt)',
      },
    ],
  },
  // Ireland Time Zones
  {
    value: 'Europe/Dublin-2',
    title: 'Irish Standard Time (IST) - (Ireland)',
  },
  // {
  //   value: 'Ireland',
  //   title: 'Ireland',
  //   selectable: false,
  //   children: [
  //     {
  //       value: 'Europe/Dublin-2',
  //       title: 'Irish Standard Time (IST)',
  //     },
  //   ],
  // },

  // USA Time Zones
  {
    value: 'USA',
    title: 'USA',
    selectable: false,
    children: [
      {
        value: 'America/New_York-1',
        title: 'Eastern Time Zone (ET) - (USA)',
      },
      {
        value: 'America/Chicago-2',
        title: 'Central Time Zone (CT) - (USA)',
      },
      {
        value: 'America/Denver-3',
        title: 'Mountain Time Zone (MT) - (USA)',
      },
      {
        value: 'America/Los_Angeles-4',
        title: 'Pacific Time Zone (PT) - (USA)',
      },
      {
        value: 'America/Anchorage-5',
        title: 'Alaska Time Zone (AKT) - (USA)',
      },
      {
        value: 'Pacific/Honolulu-6',
        title: 'Hawaii-Aleutian Time Zone (HAT) - (USA)',
      },
    ],
  },

  // Canada Time Zones
  {
    value: 'Canada',
    title: 'Canada',
    selectable: false,
    children: [
      {
        value: 'America/Vancouver-1',
        title: 'Pacific Time Zone (PT) - (Canada)',
      },
      {
        value: 'America/Edmonton-2',
        title: 'Mountain Time Zone (MT) - (Canada)',
      },
      {
        value: 'America/Winnipeg-3',
        title: 'Central Time Zone (CT) - (Canada)',
      },
      {
        value: 'America/Toronto-4',
        title: 'Eastern Time Zone (ET) - (Canada)',
      },
      {
        value: 'America/Halifax-5',
        title: 'Atlantic Time Zone (AT) - (Canada)',
      },
      {
        value: 'America/St_Johns-6',
        title: 'Newfoundland Time Zone (NT) - (Canada)',
      },
    ],
  },

  // Australia Time Zones
  {
    value: 'Australia',
    title: 'Australia',
    selectable: false,
    // children: [
    //   {
    //     value: 'Australia/Perth-1',
    //     title: 'Australian Western Standard Time (AWST) - (Australia)',
    //   },
    //   {
    //     value: 'Australia/Adelaide-2',
    //     title: 'Australian Central Standard Time (ACST) - (Australia)',
    //   },
    //   {
    //     value: 'Australia/Sydney-3',
    //     title: 'Australian Eastern Standard Time (AEST) - (Australia)',
    //   },
    //   {
    //     value: 'Australia/Perth-4',
    //     title: 'Australian Western Daylight Time (AWDT) - (Australia)',
    //   },
    //   {
    //     value: 'Australia/Adelaide-5',
    //     title: 'Australian Central Daylight Time (ACDT) - (Australia)',
    //   },
    //   {
    //     value: 'Australia/Sydney-6',
    //     title: 'Australian Eastern Daylight Time (AEDT) - (Australia)',
    //   },
    // ],
    children: [
      {
        value: 'Australia/Perth-1',
        title: 'Australian Western Time (AWST) - (Australia)',
      },
      {
        value: 'Australia/Adelaide-2',
        title: 'Australian Central Time (ACST) - (Australia)',
      },
      {
        value: 'Australia/Sydney-3',
        title: 'Australian Eastern Time (AEST) - (Australia)',
      },
    ],
  },

  // New Zealand Time Zones
  {
    value: 'NewZealand',
    title: 'New Zealand',
    selectable: false,
    children: [
      {
        value: 'Pacific/Auckland-1',
        title: 'New Zealand Standard Time (NZST) - (New Zealand)',
      },
      {
        value: 'Pacific/Chatham-2',
        title: 'Chatham Island Time (CHAST) - (New Zealand)',
      },
    ],
  },
];

export const repeatOption: RepeatOption[] = [
  {
    value: 'Daily',
    label: 'Daily',
    key: 1,
  },
  {
    value: 'Weekly',
    label: 'Weekly',
    key: 2,
  },
  {
    value: 'Monthly',
    label: 'Monthly',
    key: 3,
  },
  {
    value: 'Yearly',
    label: 'Yearly',
    key: 4,
  },
  {
    value: 'Custom',
    label: 'Custom',
    key: 5,
  },
  {
    value: 'no-repeat',
    label: 'No Repeat',
    key: 6,
  },
];

export const customRepeatOption: RepeatOption[] = [
  {
    value: 'Weekly',
    label: 'Weekly',
    key: 1,
  },
  {
    value: 'Monthly',
    label: 'Monthly',
    key: 2,
  },
  {
    value: 'Yearly',
    label: 'Yearly',
    key: 3,
  },
  {
    value: 'no-repeat',
    label: 'No Repeat',
    key: 4,
  },
];

export const slotType: RepeatOption[] = [
  {
    label: 'Free',
    value: 'FREE',
    key: 9,
  },
  {
    label: 'Regular',
    value: 'REGULAR',
    key: 1,
  },
  {
    label: 'Demo',
    value: 'DEMO',
    key: 2,
  },
  {
    label: 'Cover up',
    value: 'COVER_UP',
    key: 3,
  },
  {
    label: 'Training',
    value: 'TRAINING',
    key: 4,
  },
  {
    label: 'Interview',
    value: 'INTERVIEW',
    key: 5,
  },
  {
    label: 'Meeting',
    value: 'MEETING',
    key: 6,
  },
  {
    label: 'Break',
    value: 'BREAK',
    key: 7,
  },
  {
    label: 'Leave',
    value: 'LEAVE',
    key: 8,
  },
  {
    label: 'Not Available',
    value: 'NOT_AVAILABLE',
    key: 10,
  },
  {
    label: 'Ramadan Break',
    value: 'RAMADAN_BREAK',
    key: 11,
  },
];

// Summary filters can also look up student leave, which is never created
// from the add-slot forms that share `slotType`.
export const summarySlotType: RepeatOption[] = [
  ...slotType.slice(0, slotType.findIndex((s) => s.value === 'LEAVE') + 1),
  { label: 'Student on leave', value: 'STUDENT_ON_LEAVE', key: 12 },
  ...slotType.slice(slotType.findIndex((s) => s.value === 'LEAVE') + 1),
];

export const UpdateslotType: RepeatOption[] = [
  {
    label: 'Regular',
    value: 'REGULAR',
    key: 1,
  },
  {
    label: 'Demo',
    value: 'DEMO',
    key: 2,
  },
  {
    label: 'Cover up',
    value: 'COVER_UP',
    key: 3,
  },
  {
    label: 'Training',
    value: 'TRAINING',
    key: 4,
  },
  {
    label: 'Interview',
    value: 'INTERVIEW',
    key: 5,
  },
  {
    label: 'Meeting',
    value: 'MEETING',
    key: 6,
  },
  {
    label: 'Break',
    value: 'BREAK',
    key: 7,
  },
  {
    label: 'Teacher on leave',
    value: 'TEACHER_ON_LEAVE',
    key: 8,
  },
  {
    label: 'Student on leave',
    value: 'STUDENT_ON_LEAVE',
    key: 9,
  },
  {
    label: 'Leave',
    value: 'LEAVE',
    key: 10,
  },
  {
    label: 'Free',
    value: 'FREE',
    key: 11,
  },
  {
    label: 'Ramadan Break',
    value: 'RAMADAN_BREAK',
    key: 12,
  },
];

export const status: RepeatOption[] = [
  {
    label: 'Scheduled',
    value: 'SCHEDULED',
    key: 1,
  },
  {
    label: 'Complete',
    value: 'COMPLETE',
    key: 2,
  },
  {
    label: 'Student  no show',
    value: 'STUDENT_NO_SHOW',
    key: 3,
  },
  {
    label: 'Teacher no show',
    value: 'TEACHER_NO_SHOW',
    key: 4,
  },
  {
    label: 'Incomplete',
    value: 'INCOMPLETE',
    key: 5,
  },
  {
    label: 'Unavailable',
    value: 'UNAVAILABLE',
    key: 6,
  },
  {
    label: 'Ramadan Break',
    value: 'RAMADAN_BREAK',
    key: 7,
  },
  {
    label: 'Ramadan Off',
    value: 'RAMADAN_OFF',
    key: 8,
  },
];

export const currencies = [
  { value: 'USD', label: 'United States Dollar (USD)' },
  { value: 'GBP', label: 'British Pound (GBP)' },
  { value: 'AED', label: 'United Arab Emirates Dirham (AED)' },
  { value: 'CAD', label: 'Canadian Dollar (CAD)' },
  { value: 'AUD', label: 'Australian Dollar (AUD)' },
  { value: 'EUR', label: 'Euro (EUR)' }, // Assuming Euro for Ireland
  { value: 'NGN', label: 'Nigerian Naira (NGN)' },
  { value: 'PKR', label: 'Pakistani Rupee (PKR)' },
  { value: 'INR', label: 'Indian Rupee (INR)' },
  { value: 'IDR', label: 'Indonesian Rupiah (IDR)' },
  { value: 'MYR', label: 'Malaysian Ringgit (MYR)' },
  { value: 'SEK', label: 'Swedish Krona (SEK)' },
  { value: 'DKK', label: 'Danish Kroner (DDK)' },
  { value: 'ZN', label: 'New Zealand Dollar (ZN)' },
];
