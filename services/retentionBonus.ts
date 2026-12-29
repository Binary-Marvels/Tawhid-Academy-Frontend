/* eslint-disable max-len */
/* eslint-disable implicit-arrow-linebreak */
import { axios } from '../utils/axios';

export type BonusStatus = 'PENDING_APPROVAL' | 'APPROVED' | 'ON_HOLD' | 'REJECTED' | 'PAID';
export type JourneyStatus = 'NOT_STARTED' | 'IN_PROGRESS' | 'PAUSED' | 'ENDED' | BonusStatus;

export interface RetentionRule {
  id?: number;
  country: string;
  // in Pakistani rupees
  amount: number;
  // optional fixed amount in the country's own currency
  fixedLocalAmount: number | null;
  requiredDays: number;
  startDate: string;
  pauseSlotTypes: string[];
  active: boolean;
}

/** what a teacher is paid: the Rs amount converted to their currency */
export interface BonusTerms {
  ruleId: number;
  ruleCountry: string;
  baseAmount: number;
  currency: string;
  currencySymbol: string;
  exchangeRate: number | null;
  rateDate: string | null;
  rateSource: string | null;
  amount: number | null;
  fixedLocalAmount: boolean;
  requiredDays: number;
  startDate: string;
  pauseSlotTypes: string[];
  active: boolean;
}

export interface ExchangeRate {
  currency: string;
  ratePerPkr: number;
  manual: boolean;
  source: string;
  rateDate: string;
  updatedAt: string;
}

export interface JourneyBonus {
  id: number;
  amount: number;
  currency: string;
  currencySymbol: string;
  status: BonusStatus;
  reachedAt: string;
  reviewedAt: string | null;
  payrollMonth: string | null;
  paidAt: string | null;
  note: string | null;
}

export interface Journey {
  studentId: number;
  studentUserId: number;
  name: string;
  username: string | null;
  courses: string[];
  firstClass: string;
  stayStart: string;
  stayEnd: string | null;
  countedFrom: string | null;
  countedDays: number;
  pausedDays: number;
  requiredDays: number;
  reachedAt: string | null;
  estimatedCompletion: string | null;
  onLeaveNow: boolean;
  active: boolean;
  status: JourneyStatus;
  bonus: JourneyBonus | null;
}

export interface Drop {
  studentId: number;
  name: string;
  date: string;
  reason: string | null;
  courses: string[];
}

export interface MonthMovement {
  month: string;
  newlyAssigned: number;
  totalAssigned: number;
  dropped: number;
  drops: Drop[];
}

export interface RetentionOverview {
  teacher: { id: number; userId: number; name: string; country: string | null };
  rule: BonusTerms | null;
  missingRate: boolean;
  today: string;
  since: string;
  journeys: Journey[];
  drops: Drop[];
  months: MonthMovement[];
  assignment: {
    totalAssigned: number;
    currentlyAssigned: number;
    onLeave: number;
    droppedThisMonth: number;
    totalDropped: number;
  };
  summary: {
    totalEarned: number;
    milestonesCompleted: number;
    nextPayroll: number;
    approvedCount: number;
    inProgress: number;
    withinMonth: number;
    paidTotal: number;
    paidCount: number;
  };
}

export interface StaffBonus {
  id: number;
  teacherId: number;
  studentId: number;
  country: string;
  currency: string;
  currencySymbol: string;
  amount: number;
  baseAmount: number;
  exchangeRate: number;
  requiredDays: number;
  countedFrom: string;
  reachedAt: string;
  status: BonusStatus;
  note: string | null;
  reviewedAt: string | null;
  payrollMonth: string | null;
  paidAt: string | null;
  Teacher: { id: number; firstName: string; lastName: string; country: string | null };
  Student: { id: number; firstName: string; lastName: string };
  ReviewedBy: { id: number; username: string } | null;
}

export const getRetentionOverview = async (teacherId?: number | null) =>
  axios
    .get('/retention-bonus/overview', { params: teacherId ? { teacherId } : {} })
    .then((res) => res.data as RetentionOverview);

export const getRetentionBonuses = async (params: {
  skip: number;
  take: number;
  status?: string;
  search?: string;
  month?: string;
  teacherId?: number;
}) =>
  axios
    .get('/retention-bonus/bonuses', { params })
    .then((res) => res.data as {
      bonuses: StaffBonus[];
      count: number;
      totals: { status: BonusStatus; currency: string; currencySymbol: string; amount: number; count: number }[];
    });

export const updateRetentionBonuses = async (body: {
  ids: number[];
  action: 'APPROVE' | 'HOLD' | 'REJECT' | 'PAY' | 'UNPAY';
  note?: string;
  payrollMonth?: string;
}) => axios.patch('/retention-bonus/bonuses', body).then((res) => res.data);

export const getRetentionRules = async () =>
  axios.get('/retention-bonus/rules').then((res) => res.data as {
    rules: RetentionRule[];
    // country key ("unitedkingdom") -> the currency that country is paid in
    currencies: Record<string, { currency: string; symbol: string }>;
    baseCurrency: string;
    rates: ExchangeRate[];
  });

export const saveRetentionRates = async (rates: { currency: string; ratePerPkr: number | null }[]) =>
  axios.put('/retention-bonus/rates', { rates }).then((res) => res.data);

export const refreshRetentionRates = async () =>
  axios.post('/retention-bonus/rates/refresh').then((res) => res.data);

export const saveRetentionRules = async (rules: RetentionRule[]) =>
  axios.put('/retention-bonus/rules', { rules }).then((res) => res.data);

export const syncRetentionBonuses = async () =>
  axios.post('/retention-bonus/sync').then((res) => res.data);

export const getRetentionTeachers = async (params: { search?: string; skip?: number; take?: number }) =>
  axios
    .get('/retention-bonus/teachers', { params })
    .then((res) => res.data as {
      teachers: { id: number; firstName: string; lastName: string; country: string | null }[];
      count: number;
    });
