import dayjs from 'dayjs';
import type { BonusStatus, BonusTerms, JourneyStatus } from '../../services/retentionBonus';

export const BONUS_STAFF_ROLES = ['ADMIN', 'HR'];

// Rs 500, EGP 97.39, £ 1.41, ₦ 2,523
export const money = (symbol: string | undefined, amount: number | null | undefined) => {
  const value = (amount || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
  return `${symbol || 'Rs'} ${value}`;
};

const WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];

/** 90 days -> 3 months; anything not in whole months is shown in days */
export const milestoneParts = (requiredDays: number) => {
  const months = requiredDays % 30 === 0 ? requiredDays / 30 : 0;
  if (months > 0 && months <= 12) {
    return {
      months,
      segments: months,
      perSegment: 30,
      short: `${months} paid month${months === 1 ? '' : 's'}`,
      long: `${months} paid teaching month${months === 1 ? '' : 's'}`,
      title: `${WORDS[months]} month${months === 1 ? '' : 's'}`,
      words: `${WORDS[months].toLowerCase()} paid teaching month${months === 1 ? '' : 's'}`,
    };
  }
  const segments = 3;
  return {
    months: 0,
    segments,
    perSegment: requiredDays / segments,
    short: `${requiredDays} days`,
    long: `${requiredDays} teaching days`,
    title: `${requiredDays} days`,
    words: `${requiredDays} teaching days`,
  };
};

export const ruleText = (rule: BonusTerms | null) => {
  const days = rule?.requiredDays || 90;
  const parts = milestoneParts(days);
  // no rate yet: show the rupee amount
  const local = rule && rule.amount !== null;
  const amount = local ? money(rule!.currencySymbol, rule!.amount) : money('Rs', rule?.baseAmount ?? 500);
  const converted = !!rule && rule.currency !== 'PKR';
  // "Equal to Rs 500 at the current exchange rate"
  let baseNote = '';
  if (converted && rule!.fixedLocalAmount) baseNote = `Fixed amount for ${rule!.ruleCountry}`;
  else if (converted) baseNote = `Equal to ${money('Rs', rule!.baseAmount)}${local ? ' at the current exchange rate' : ''}`;
  return {
    ...parts,
    amount,
    converted,
    baseNote,
  };
};

export const STATUS_META: Record<JourneyStatus, { label: string; className: string }> = {
  NOT_STARTED: { label: 'Starts soon', className: 'bg-[#EEF2F3] text-[#5E6E73]' },
  IN_PROGRESS: { label: 'In progress', className: 'bg-[#EAF0F4] text-[#4F6B7D]' },
  PAUSED: { label: 'Paused', className: 'bg-[#FDF3DC] text-[#9A6B12]' },
  ENDED: { label: 'Ended', className: 'bg-[#F3ECEA] text-[#9B5D52]' },
  PENDING_APPROVAL: { label: 'Awaiting approval', className: 'bg-[#E8F1FB] text-[#2D6A9F]' },
  APPROVED: { label: 'Approved', className: 'bg-[#E3F4EC] text-[#1F7A55]' },
  ON_HOLD: { label: 'On hold', className: 'bg-[#FDF3DC] text-[#9A6B12]' },
  REJECTED: { label: 'Not approved', className: 'bg-[#F9E6E3] text-[#A4483B]' },
  PAID: { label: 'Paid', className: 'bg-[#DDF1EC] text-[#0F6E62]' },
};

export const BONUS_STATUSES: BonusStatus[] = ['PENDING_APPROVAL', 'APPROVED', 'ON_HOLD', 'REJECTED', 'PAID'];

export const fmtDate = (value?: string | null) => (value ? dayjs(value).format('D MMM YYYY') : '-');
export const fmtMonth = (value?: string | null) => (value ? dayjs(`${value.slice(0, 7)}-01`).format('MMM YYYY') : '-');

export const initials = (name: string) => name
  .split(' ')
  .filter(Boolean)
  .slice(0, 2)
  .map((w) => w[0]?.toUpperCase())
  .join('') || '?';
