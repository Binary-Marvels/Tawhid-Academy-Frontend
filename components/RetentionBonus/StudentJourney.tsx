/* eslint-disable max-len */
/* eslint-disable react/require-default-props */
/* eslint-disable no-nested-ternary */
import React, { useMemo, useState } from 'react';
import { Modal, Select } from 'antd';
import dayjs from 'dayjs';
import type { MonthMovement, RetentionOverview } from '../../services/retentionBonus';
import { fmtDate } from './retentionUtils';

const CHART_MONTHS = 7;

function JourneyCard({
  label,
  value,
  note,
  tone,
  highlight,
}: {
  label: string;
  value: number;
  note: string;
  tone?: 'teal' | 'red';
  highlight?: boolean;
}) {
  const color = tone === 'teal' ? 'text-[#0E8C7B]' : tone === 'red' ? 'text-[#B5655A]' : 'text-[#0F2A27]';
  return (
    <div
      className={`bg-white rounded-[12px] border border-[#E3EAE8] px-[22px] py-[30px] ${
        highlight ? 'border-t-[3px] border-t-[#0E8C7B]' : ''
      } border-solid`}
    >
      <p className="text-[14px] text-[#4A5A57] mb-[16px]">{label}</p>
      <p className={`text-[28px] font-bold leading-none mb-[22px] ${color}`}>{value}</p>
      <p className="text-[13px] text-[#5D6E6A]">{note}</p>
    </div>
  );
}

function StudentJourney({ overview }: { overview: RetentionOverview }) {
  const {
 assignment, months, since, today,
} = overview;
  const years = useMemo(
    () => Array.from(new Set(months.map((m) => m.month.slice(0, 4)))).sort((a, b) => b.localeCompare(a)),
    [months],
  );
  const [year, setYear] = useState(years[0]);
  const [dropsOf, setDropsOf] = useState<MonthMovement | null>(null);

  const chart = months.slice(-CHART_MONTHS);
  const maxDrops = Math.max(1, ...chart.map((m) => m.dropped));
  const thisMonth = today.slice(0, 7);
  const active = assignment.currentlyAssigned - assignment.onLeave;
  const rows = months.filter((m) => m.month.startsWith(year || ''));

  return (
    <div className="mt-[44px]">
      <div className="flex items-start justify-between gap-[16px] flex-wrap mb-[22px]">
        <div>
          <p className="text-[12px] font-semibold tracking-[0.18em] text-[#4F6662] mb-[10px]">TEACHER&apos;S STUDENT JOURNEY</p>
          <h2 className="text-[20px] font-bold text-[#0F2A27] mb-[8px]">Assignments &amp; monthly drops</h2>
          <p className="text-[14px] text-[#5D6E6A]">A complete view from your first day at Tawhid Academy.</p>
        </div>
        <span className="rounded-[6px] bg-[#E3EEEA] px-[12px] py-[8px] text-[13px] text-[#3E5A55]">
          {`Since ${fmtDate(since)}`}
        </span>
      </div>

      <div className="grid grid-cols-4 tabletlg:grid-cols-2 mobilelg:!grid-cols-1 gap-[18px] mb-[22px]">
        <JourneyCard
          label="Total assigned · since day 1"
          value={assignment.totalAssigned}
          note={`Unique students since ${fmtDate(since)}`}
          highlight
        />
        <JourneyCard
          label="Currently assigned"
          value={assignment.currentlyAssigned}
          note={`${active} active · ${assignment.onLeave} on holiday`}
          tone="teal"
        />
        <JourneyCard
          label="Dropped this month"
          value={assignment.droppedThisMonth}
          note={`${dayjs(today).format('MMMM YYYY')} · month to date`}
        />
        <JourneyCard
          label="Total dropped · all time"
          value={assignment.totalDropped}
          note="Confirmed withdrawals since joining"
          tone="red"
        />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] tabletlg:grid-cols-1 gap-[22px] items-start">
        <div className="bg-white rounded-[12px] border border-[#E3EAE8] px-[22px] py-[24px] border-solid">
          <h3 className="text-[18px] font-bold text-[#0F2A27] mb-[8px]">Students dropped each month</h3>
          <p className="text-[13px] text-[#5D6E6A] mb-[30px]">Counted by the date the student left.</p>
          <div className="flex items-end justify-between gap-[10px] h-[170px] px-[14px] mobile:px-0">
            {chart.map((m) => {
              const current = m.month === thisMonth;
              const height = m.dropped ? Math.max(18, (m.dropped / maxDrops) * 120) : 3;
              return (
                <div key={m.month} className="flex-1 flex flex-col items-center justify-end h-full min-w-0">
                  <span className="text-[13px] font-semibold text-[#9B5D52] mb-[8px]">{m.dropped}</span>
                  <span
                    className={`w-full max-w-[36px] rounded-t-[3px] ${current ? 'bg-[#BF776B]' : 'bg-[#E7B8AE]'}`}
                    style={{ height }}
                  />
                  <span className="text-[12px] text-[#5D6E6A] mt-[10px]">{dayjs(`${m.month}-01`).format('MMM')}</span>
                </div>
              );
            })}
          </div>
          <p className="text-[13px] text-[#5D6E6A] mt-[24px]">Holiday pauses and teacher transfers are excluded from drop counts.</p>
        </div>

        <div className="bg-white rounded-[12px] border border-[#E3EAE8] overflow-hidden border-solid">
          <div className="flex items-start justify-between gap-[12px] px-[24px] pt-[24px] pb-[20px]">
            <div>
              <h3 className="text-[18px] font-bold text-[#0F2A27] mb-[8px]">Monthly student movement</h3>
              <p className="text-[13px] text-[#5D6E6A]">All months since joining, including months with no drops.</p>
            </div>
            <Select
              value={year}
              onChange={setYear}
              options={years.map((y) => ({ value: y, label: y }))}
              className="w-[82px] h-[42px] shrink-0"
            />
          </div>
          <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
            <table className="w-full min-w-[560px] text-left border-collapse">
              <thead className="sticky top-0 z-[1]">
                <tr className="bg-[#F6F8F7] text-[12px] text-[#4F6662] font-semibold">
                  <th className="px-[24px] py-[13px] font-semibold">Month</th>
                  <th className="px-[12px] py-[13px] font-semibold">Newly assigned</th>
                  <th className="px-[12px] py-[13px] font-semibold">Total assigned to date</th>
                  <th className="px-[12px] py-[13px] font-semibold">Dropped</th>
                  <th className="px-[12px] py-[13px]" aria-label="actions" />
                </tr>
              </thead>
              <tbody>
                {rows.map((m) => (
                  <tr key={m.month} className="border-0 border-t border-[#EDF1F0] text-[14px] border-solid">
                    <td className="px-[24px] py-[19px] font-bold text-[#0F2A27] whitespace-nowrap">
                      {dayjs(`${m.month}-01`).format('MMM YYYY')}
                    </td>
                    <td className="px-[12px] py-[19px] text-[#2C3E3B]">{m.newlyAssigned}</td>
                    <td className="px-[12px] py-[19px] text-[#2C3E3B]">{m.totalAssigned}</td>
                    <td className={`px-[12px] py-[19px] font-semibold ${m.dropped ? 'text-[#B5655A]' : 'text-[#2C3E3B]'}`}>
                      {m.dropped}
                    </td>
                    <td className="px-[12px] py-[19px]">
                      <button
                        type="button"
                        onClick={() => setDropsOf(m)}
                        className="bg-transparent border-0 p-0 text-[#0E8C7B] text-[14px] cursor-pointer hover:underline whitespace-nowrap"
                      >
                        View drops
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <p className="text-[13px] text-[#5D6E6A] mt-[22px]">
        Total assigned counts unique students ever assigned to this teacher, including students who later left.
        Returning students keep their original assignment date. Monthly drops count confirmed withdrawals in that month.
      </p>

      <Modal
        open={!!dropsOf}
        onCancel={() => setDropsOf(null)}
        footer={null}
        centered
        title={dropsOf ? `Drops in ${dayjs(`${dropsOf.month}-01`).format('MMMM YYYY')}` : ''}
      >
        {dropsOf && !dropsOf.drops.length && (
          <p className="text-[14px] text-[#5D6E6A] py-[16px]">No students left this month.</p>
        )}
        {dropsOf?.drops.map((d) => (
          <div key={`${d.studentId}-${d.date}`} className="border-0 py-[12px] border-b border-[#EDF1F0] last:border-0 border-solid">
            <div className="flex items-center justify-between gap-[10px]">
              <p className="text-[14px] font-bold text-[#0F2A27]">{d.name}</p>
              <p className="text-[13px] text-[#5D6E6A] whitespace-nowrap">{fmtDate(d.date)}</p>
            </div>
            {!!d.courses.length && <p className="text-[12px] text-[#5D6E6A] mt-[2px]">{d.courses.join(' · ')}</p>}
            {d.reason && <p className="text-[13px] text-[#2C3E3B] mt-[6px]">{d.reason}</p>}
          </div>
        ))}
      </Modal>
    </div>
  );
}

export default StudentJourney;
