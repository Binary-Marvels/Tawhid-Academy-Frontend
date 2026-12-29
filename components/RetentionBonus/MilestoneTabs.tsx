/* eslint-disable max-len */
/* eslint-disable react/require-default-props */
/* eslint-disable no-nested-ternary */
import React, { useMemo, useState } from 'react';
import {
 Input, Modal, Pagination, Select,
} from 'antd';
import type { Journey, JourneyStatus, RetentionOverview } from '../../services/retentionBonus';
import {
  STATUS_META, fmtDate, fmtMonth, initials, milestoneParts, money,
} from './retentionUtils';

const PAGE_SIZE = 10;

const STATUS_FILTERS: { value: string; label: string; match: JourneyStatus[] }[] = [
  { value: 'ALL', label: 'All statuses', match: [] },
  { value: 'IN_PROGRESS', label: 'In progress', match: ['IN_PROGRESS', 'NOT_STARTED'] },
  { value: 'PAUSED', label: 'Paused', match: ['PAUSED'] },
  { value: 'PENDING_APPROVAL', label: 'Awaiting approval', match: ['PENDING_APPROVAL'] },
  { value: 'APPROVED', label: 'Approved', match: ['APPROVED'] },
  { value: 'ON_HOLD', label: 'On hold', match: ['ON_HOLD'] },
  { value: 'PAID', label: 'Paid', match: ['PAID'] },
  { value: 'REJECTED', label: 'Not approved', match: ['REJECTED'] },
  { value: 'ENDED', label: 'Ended', match: ['ENDED'] },
];

const ORDER: Record<string, number> = {
  IN_PROGRESS: 0, PAUSED: 1, NOT_STARTED: 2, PENDING_APPROVAL: 3, APPROVED: 4, ON_HOLD: 5, PAID: 6, REJECTED: 7, ENDED: 8,
};

const reached = (j: Journey) => !!j.bonus || !!j.reachedAt;

const milestoneText = (j: Journey, startDate?: string): [string, string] => {
  const b = j.bonus;
  switch (j.status) {
    case 'NOT_STARTED':
      return [startDate ? `Starts ${fmtDate(startDate)}` : 'Starts soon', 'Counting begins'];
    case 'PAUSED':
      return ['Paused for holiday', 'Completed months preserved'];
    case 'ENDED':
      return [j.stayEnd ? `Left ${fmtDate(j.stayEnd)}` : 'Classes ended', 'Milestone not reached'];
    case 'PENDING_APPROVAL':
      return [`Reached ${fmtDate(j.reachedAt)}`, 'Awaiting review'];
    case 'APPROVED':
      return ['Next payroll', 'Lessons complete · review passed'];
    case 'ON_HOLD':
      return ['On hold', b?.note || 'Under review'];
    case 'REJECTED':
      return ['Not approved', b?.note || 'Contact admin for details'];
    case 'PAID':
      return [`Paid · ${fmtMonth(b?.payrollMonth)}`, `Added to ${fmtMonth(b?.payrollMonth)} payroll`];
    default:
      return [fmtMonth(j.estimatedCompletion), 'Estimated completion'];
  }
};

function Progress({ journey }: { journey: Journey }) {
  const parts = milestoneParts(journey.requiredDays);
  const done = reached(journey)
    ? parts.segments
    : Math.min(parts.segments, Math.floor(journey.countedDays / parts.perSegment));
  return (
    <div>
      <div className="flex gap-[5px] mb-[6px]">
        {Array.from({ length: parts.segments }, (_, i) => (
          <span key={i} className={`h-[6px] w-[35px] rounded-full ${i < done ? 'bg-[#0E8C7B]' : 'bg-[#E3EAE8]'}`} />
        ))}
      </div>
      <p className="text-[13px] text-[#5D6E6A]">
        {parts.months ? `${done} of ${parts.segments} completed` : `${journey.countedDays} of ${journey.requiredDays} days`}
      </p>
    </div>
  );
}

function StatusPill({ status }: { status: JourneyStatus }) {
  const meta = STATUS_META[status] || STATUS_META.IN_PROGRESS;
  return <span className={`inline-block rounded-[6px] px-[10px] py-[6px] text-[13px] whitespace-nowrap ${meta.className}`}>{meta.label}</span>;
}

function Avatar({ name }: { name: string }) {
  return (
    <span className="shrink-0 flex items-center justify-center w-[40px] h-[40px] rounded-[8px] bg-[#E6F0EC] text-[#0E6E62] text-[13px] font-bold">
      {initials(name)}
    </span>
  );
}

function DetailsModal({
  journey,
  overview,
  onClose,
}: {
  journey: Journey | null;
  overview: RetentionOverview;
  onClose: () => void;
}) {
  if (!journey) return null;
  const symbol = journey.bonus?.currencySymbol || overview.rule?.currencySymbol;
  const amount = journey.bonus?.amount ?? overview.rule?.amount ?? 0;
  const [line1, line2] = milestoneText(journey, overview.rule?.startDate);
  const rows: [string, string][] = [
    ['First class with you', fmtDate(journey.firstClass)],
    ['Counting from', fmtDate(journey.countedFrom)],
    ['Days counted', `${journey.countedDays} of ${journey.requiredDays}`],
    ['Holiday days (paused)', `${journey.pausedDays}`],
    ['Milestone reached', journey.reachedAt ? fmtDate(journey.reachedAt) : `Estimated ${fmtDate(journey.estimatedCompletion)}`],
    ['Bonus', money(symbol, amount)],
  ];
  if (journey.bonus?.reviewedAt) rows.push(['Reviewed on', fmtDate(journey.bonus.reviewedAt)]);
  if (journey.bonus?.payrollMonth) rows.push(['Payroll', fmtMonth(journey.bonus.payrollMonth)]);
  if (journey.bonus?.note) rows.push(['Note', journey.bonus.note]);
  if (!journey.reachedAt && !journey.estimatedCompletion) rows.splice(4, 1);

  return (
    <Modal open onCancel={onClose} footer={null} centered width={520}>
      <div className="flex items-center gap-[12px] mb-[18px] pr-[24px]">
        <Avatar name={journey.name} />
        <div className="min-w-0">
          <p className="text-[17px] font-bold text-[#0F2A27]">{journey.name}</p>
          <p className="text-[13px] text-[#5D6E6A]">{journey.courses.join(' · ') || '-'}</p>
        </div>
        <span className="ml-auto"><StatusPill status={journey.status} /></span>
      </div>
      <div className="rounded-[10px] bg-[#F6F8F7] px-[16px] py-[14px] mb-[14px]">
        <Progress journey={journey} />
        <p className="text-[14px] font-semibold text-[#0F2A27] mt-[10px]">{line1}</p>
        <p className="text-[13px] text-[#5D6E6A]">{line2}</p>
      </div>
      {rows.map(([label, value]) => (
        <div key={label} className="border-0 flex justify-between gap-[16px] py-[10px] border-b border-[#EDF1F0] last:border-0 text-[14px] border-solid">
          <span className="text-[#5D6E6A]">{label}</span>
          <span className="font-semibold text-[#0F2A27] text-right">{value}</span>
        </div>
      ))}
    </Modal>
  );
}

function MilestoneTabs({ overview }: { overview: RetentionOverview }) {
  const [tab, setTab] = useState<'milestones' | 'payments'>('milestones');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [page, setPage] = useState(1);
  const [payPage, setPayPage] = useState(1);
  const [details, setDetails] = useState<Journey | null>(null);
  const symbol = overview.rule?.currencySymbol;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const match = STATUS_FILTERS.find((f) => f.value === status)?.match || [];
    return overview.journeys
      .filter((j) => (!q || j.name.toLowerCase().includes(q)) && (!match.length || match.includes(j.status)))
      .sort((a, b) => (ORDER[a.status] ?? 9) - (ORDER[b.status] ?? 9)
        || (b.countedDays - a.countedDays) || a.name.localeCompare(b.name));
  }, [overview.journeys, search, status]);

  const payments = useMemo(
    () => overview.journeys
      .filter((j) => j.bonus)
      .sort((a, b) => (b.bonus!.reachedAt || '').localeCompare(a.bonus!.reachedAt || '')),
    [overview.journeys],
  );

  const pageRows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const payRows = payments.slice((payPage - 1) * PAGE_SIZE, payPage * PAGE_SIZE);
  const tabClass = (active: boolean) => `bg-transparent border-0 border-b-[3px] px-0 pb-[12px] mr-[30px] text-[15px] cursor-pointer ${
    active ? 'border-[#0E8C7B] text-[#0E8C7B] font-bold' : 'border-transparent text-[#5D6E6A]'
  }`;

  return (
    <div className="mt-[30px]">
      <div className="border-0 flex border-b border-[#DDE5E3] mb-[24px] border-solid">
        <button type="button" className={tabClass(tab === 'milestones')} onClick={() => setTab('milestones')}>Student milestones</button>
        <button type="button" className={tabClass(tab === 'payments')} onClick={() => setTab('payments')}>Payment history</button>
      </div>

      <div className="bg-white rounded-[14px] border border-[#E3EAE8] overflow-hidden border-solid">
        {tab === 'milestones' ? (
          <>
            <div className="flex items-start justify-between gap-[14px] flex-wrap px-[26px] pt-[28px] pb-[24px]">
              <div>
                <h3 className="text-[18px] font-bold text-[#0F2A27] mb-[8px]">Every student has a journey</h3>
                <p className="text-[13px] text-[#5D6E6A]">
                  {`Track the first ${milestoneParts(overview.rule?.requiredDays || 90).words} for each student.`}
                </p>
              </div>
              <div className="flex gap-[10px] flex-wrap">
                <Input
                  allowClear
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                  placeholder="Search student..."
                  className="w-[200px] h-[42px]"
                />
                <Select
                  value={status}
                  onChange={(v) => { setStatus(v); setPage(1); }}
                  options={STATUS_FILTERS.map(({ value, label }) => ({ value, label }))}
                  className="w-[170px] h-[42px]"
                />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left border-collapse">
                <thead>
                  <tr className="bg-[#F6F8F7] text-[12px] text-[#4F6662]">
                    <th className="px-[26px] py-[14px] font-semibold">Student</th>
                    <th className="px-[12px] py-[14px] font-semibold">Paid teaching months</th>
                    <th className="px-[12px] py-[14px] font-semibold">Milestone bonus</th>
                    <th className="px-[12px] py-[14px] font-semibold">Milestone / payout</th>
                    <th className="px-[12px] py-[14px] font-semibold">Status</th>
                    <th className="px-[12px] py-[14px]" aria-label="actions" />
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((j) => {
                    const [line1, line2] = milestoneText(j, overview.rule?.startDate);
                    return (
                      <tr key={j.studentId} className="border-0 border-t border-[#EDF1F0] border-solid">
                        <td className="px-[26px] py-[18px]">
                          <div className="flex items-center gap-[14px]">
                            <Avatar name={j.name} />
                            <div className="min-w-0">
                              <p className="text-[14px] font-bold text-[#0F2A27]">{j.name}</p>
                              <p className="text-[12px] text-[#5D6E6A] truncate max-w-[220px]">{j.courses.join(' · ') || '-'}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-[12px] py-[18px]"><Progress journey={j} /></td>
                        <td className="px-[12px] py-[18px] text-[14px] font-bold text-[#0F2A27] whitespace-nowrap">
                          {money(j.bonus?.currencySymbol || symbol, j.bonus?.amount ?? overview.rule?.amount ?? 0)}
                        </td>
                        <td className="px-[12px] py-[18px]">
                          <p className="text-[14px] text-[#0F2A27]">{line1}</p>
                          <p className="text-[13px] text-[#5D6E6A] max-w-[230px] truncate">{line2}</p>
                        </td>
                        <td className="px-[12px] py-[18px]"><StatusPill status={j.status} /></td>
                        <td className="px-[12px] py-[18px]">
                          <button
                            type="button"
                            onClick={() => setDetails(j)}
                            className="bg-transparent border-0 p-0 text-[#0E8C7B] text-[14px] cursor-pointer hover:underline whitespace-nowrap"
                          >
                            View details
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {!pageRows.length && (
                    <tr>
                      <td colSpan={6} className="px-[26px] py-[40px] text-center text-[14px] text-[#5D6E6A]">
                        No students found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            {filtered.length > PAGE_SIZE && (
              <div className="border-0 flex justify-end px-[26px] py-[16px] border-t border-[#EDF1F0] border-solid">
                <Pagination current={page} pageSize={PAGE_SIZE} total={filtered.length} onChange={setPage} showSizeChanger={false} />
              </div>
            )}
          </>
        ) : (
          <>
            <div className="px-[26px] pt-[28px] pb-[24px]">
              <h3 className="text-[18px] font-bold text-[#0F2A27] mb-[8px]">Payment history</h3>
              <p className="text-[13px] text-[#5D6E6A]">Every bonus you have earned, with its approval and payroll.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left border-collapse">
                <thead>
                  <tr className="bg-[#F6F8F7] text-[12px] text-[#4F6662]">
                    <th className="px-[26px] py-[14px] font-semibold">Student</th>
                    <th className="px-[12px] py-[14px] font-semibold">Milestone reached</th>
                    <th className="px-[12px] py-[14px] font-semibold">Bonus</th>
                    <th className="px-[12px] py-[14px] font-semibold">Payroll</th>
                    <th className="px-[12px] py-[14px] font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {payRows.map((j) => (
                    <tr key={j.studentId} className="border-0 border-t border-[#EDF1F0] text-[14px] border-solid">
                      <td className="px-[26px] py-[16px]">
                        <div className="flex items-center gap-[14px]">
                          <Avatar name={j.name} />
                          <p className="font-bold text-[#0F2A27]">{j.name}</p>
                        </div>
                      </td>
                      <td className="px-[12px] py-[16px] text-[#2C3E3B]">{fmtDate(j.bonus!.reachedAt)}</td>
                      <td className="px-[12px] py-[16px] font-bold text-[#0F2A27]">{money(j.bonus!.currencySymbol, j.bonus!.amount)}</td>
                      <td className="px-[12px] py-[16px] text-[#2C3E3B]">
                        {j.bonus!.payrollMonth ? fmtMonth(j.bonus!.payrollMonth) : j.status === 'APPROVED' ? 'Next payroll' : '-'}
                      </td>
                      <td className="px-[12px] py-[16px]"><StatusPill status={j.status} /></td>
                    </tr>
                  ))}
                  {!payRows.length && (
                    <tr>
                      <td colSpan={5} className="px-[26px] py-[40px] text-center text-[14px] text-[#5D6E6A]">
                        No bonuses yet. They appear here once a student reaches the milestone.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            {payments.length > PAGE_SIZE && (
              <div className="border-0 flex justify-end px-[26px] py-[16px] border-t border-[#EDF1F0] border-solid">
                <Pagination current={payPage} pageSize={PAGE_SIZE} total={payments.length} onChange={setPayPage} showSizeChanger={false} />
              </div>
            )}
          </>
        )}
      </div>

      <DetailsModal journey={details} overview={overview} onClose={() => setDetails(null)} />
    </div>
  );
}

export default MilestoneTabs;
