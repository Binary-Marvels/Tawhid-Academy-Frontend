/* eslint-disable max-len */
/* eslint-disable react/require-default-props */
/* eslint-disable no-nested-ternary */
import React, { useState } from 'react';
import { Modal } from 'antd';
import type { RetentionOverview } from '../../services/retentionBonus';
import { fmtDate, money, ruleText } from './retentionUtils';

const PATH_STEPS = ['Build a connection', 'Keep progressing'];

export function BonusRulesModal({
  open,
  onClose,
  overview,
}: {
  open: boolean;
  onClose: () => void;
  overview?: RetentionOverview;
}) {
  const rule = overview?.rule || null;
  const t = ruleText(rule);
  const pauses = rule?.pauseSlotTypes?.length
    ? 'Approved holiday breaks pause progress; completed months are preserved.'
    : 'Completed months are preserved.';
  const rows = [
    ['Qualifying milestone', t.long],
    ['Bonus per student', t.converted ? t.amount : `${t.amount} fixed`],
    ...(t.converted ? [['Worked out as', t.baseNote]] : []),
    ['Payment timing', 'Next payroll after approval'],
  ];
  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={530}
      centered
      closeIcon={(
        <span className="flex items-center justify-center w-[30px] h-[30px] rounded-full border-2 border-[#0F2A27] text-[#0F2A27] text-[18px] leading-none bg-white border-solid">
          ×
        </span>
      )}
      className="[&_.ant-modal-close]:!w-[30px] [&_.ant-modal-close]:!h-[30px] [&_.ant-modal-close]:!top-[22px] [&_.ant-modal-close]:!right-[22px] [&_.ant-modal-content]:!rounded-[16px] [&_.ant-modal-content]:!p-[26px]"
    >
      <div className="px-[6px] pt-[6px] pb-[2px]">
        <p className="text-[12px] font-semibold tracking-[0.16em] text-[#5D7470] mb-[6px]">RETENTION BONUS RULES</p>
        <h2 className="text-[24px] font-bold text-[#0F2A27] mb-[12px] leading-tight">
          {`${t.title}. ${t.amount}.`}
        </h2>
        <p className="text-[15px] text-[#2C3E3B] leading-[1.6] mb-[10px]">
          {`Earn a separate ${t.amount} bonus once each student completes their first ${t.words} with you.`}
        </p>
        <div>
          {rows.map(([label, value]) => (
            <div key={label} className="border-0 flex items-center justify-between gap-[12px] py-[15px] border-b border-[#E5ECEA] text-[14px] border-solid">
              <span className="text-[#2C3E3B]">{label}</span>
              <span className="font-bold text-[#0F2A27] text-right">{value}</span>
            </div>
          ))}
        </div>
        <p className="text-[13px] text-[#6D7F7B] leading-[1.6] mt-[20px]">
          {`The ${t.months ? 'last month' : 'milestone'} must be completed with lesson records complete and the teaching review satisfactory.`}
        </p>
        <p className="text-[13px] text-[#6D7F7B] leading-[1.6] mt-[14px]">
          {`${pauses} One bonus is paid per student, at their first ${t.months ? `${t.months}-month` : `${rule?.requiredDays || 90}-day`} milestone.`}
          {rule?.startDate ? ` Counting starts on ${fmtDate(rule.startDate)}.` : ''}
        </p>
        {t.converted && !rule?.fixedLocalAmount && (
          <p className="text-[13px] text-[#6D7F7B] leading-[1.6] mt-[14px]">
            {`Your bonus is ${money('Rs', rule?.baseAmount ?? 500)} converted to ${rule?.currency}. The amount is fixed on the day your student reaches the milestone, so later rate changes do not change it.`}
          </p>
        )}
      </div>
    </Modal>
  );
}

function StatCard({
  label,
  value,
  note,
  accent,
}: {
  label: string;
  value: string;
  note: string;
  accent?: boolean;
}) {
  return (
    <div className="bg-white rounded-[12px] border border-[#E3EAE8] px-[24px] py-[24px] border-solid">
      <p className="text-[14px] text-[#4A5A57] mb-[14px]">{label}</p>
      <p className={`text-[28px] font-bold leading-none mb-[16px] ${accent ? 'text-[#F1AB16]' : 'text-[#0F2A27]'}`}>{value}</p>
      <p className="text-[13px] text-[#5D6E6A]">{note}</p>
    </div>
  );
}

function RetentionHero({ overview }: { overview: RetentionOverview }) {
  const [rulesOpen, setRulesOpen] = useState(false);
  const { rule, summary } = overview;
  const t = ruleText(rule);
  const symbol = rule?.currencySymbol;
  const heroAmount = rule && rule.amount !== null ? rule.amount : rule?.baseAmount ?? 500;
  const steps = Array.from({ length: t.segments }, (_, i) => {
    const last = i === t.segments - 1;
    return {
      title: t.months ? `Month ${i + 1}` : `Step ${i + 1}`,
      text: last ? `Unlock ${t.amount}` : PATH_STEPS[i] || 'Keep progressing',
      last,
    };
  });
  const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

  return (
    <>
      <div className="flex items-start justify-between gap-[16px] flex-wrap mb-[30px]">
        <div>
          <p className="text-[12px] font-semibold tracking-[0.2em] text-[#4F6662] mb-[8px]">EARNINGS &amp; REWARDS</p>
          <h1 className="text-[28px] mobile:text-[22px] font-bold text-[#0F2A27] leading-tight mb-[12px]">
            Your dedication deserves a reward.
          </h1>
          <p className="text-[15px] text-[#5D6E6A]">Keep students learning. Reach their milestone. Earn your bonus.</p>
        </div>
        <button
          type="button"
          onClick={() => setRulesOpen(true)}
          className="h-[44px] px-[18px] rounded-[8px] border border-[#D9E2E0] bg-white text-[14px] text-[#0F2A27] cursor-pointer hover:border-[#F1AB16] border-solid"
        >
          Bonus rules
        </button>
      </div>

      <div className="relative overflow-hidden rounded-[16px] bg-[#083D37] px-[34px] mobile:px-[20px] py-[38px] mb-[24px] flex items-center gap-[30px] tabletlg:flex-col tabletlg:items-stretch">
        <span className="pointer-events-none absolute left-[42%] top-[-150px] w-[310px] h-[310px] rounded-full border-[40px] border-[#ffffff0d] border-solid" />
        <div className="relative flex-1 min-w-0">
          <p className="text-[12px] font-bold tracking-[0.18em] text-[#8FD3BC] mb-[18px]">STUDENT RETENTION BONUS</p>
          <h2 className="text-[26px] mobile:text-[21px] font-semibold text-white leading-[1.35] mb-[18px]">
            {`${t.title} of learning.`}
            <br />
            One rewarding milestone.
          </h2>
          <p className="flex items-baseline gap-[10px] text-white mb-[16px]">
            <span className="text-[20px] text-[#D5E7E2]">{rule && rule.amount !== null ? symbol : 'Rs'}</span>
            <span className="text-[54px] mobile:text-[44px] font-bold leading-none">{heroAmount.toLocaleString('en-US', { maximumFractionDigits: 2 })}</span>
            <span className="text-[20px] text-[#D5E7E2]">/ student</span>
          </p>
          {t.converted && <p className="text-[13px] text-[#8FD3BC] -mt-[6px] mb-[14px]">{t.baseNote}</p>}
          <p className="text-[14px] text-[#D5E7E2] leading-[1.6] max-w-[380px]">
            {`Earn a fixed bonus once your student completes ${t.words} with you.`}
          </p>
        </div>
        <div className="relative flex-1 min-w-0 rounded-[12px] border border-[#ffffff1f] bg-[#ffffff0d] px-[24px] py-[26px] border-solid">
          <div className="flex items-center justify-between mb-[26px]">
            <p className="text-[14px] font-bold text-white">The path to your bonus</p>
            <p className="text-[13px] text-[#B5CFC9]">{t.short}</p>
          </div>
          <div className="grid gap-[8px]" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
            {steps.map((s) => (
              <div key={s.title} className="min-w-0">
                <span className={`block h-[6px] rounded-full mb-[18px] ${s.last ? 'bg-[#E9C46A]' : 'bg-[#5BBE98]'}`} />
                <p className="text-[13px] font-bold text-white mb-[8px]">{s.title}</p>
                <p className="text-[12px] text-[#B5CFC9]">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-4 tabletlg:grid-cols-2 mobilelg:!grid-cols-1 gap-[18px]">
        <StatCard
          label="Total bonuses earned"
          value={money(symbol, summary.totalEarned)}
          note={`${plural(summary.milestonesCompleted, 'student milestone', 'student milestones')} completed`}
        />
        <StatCard
          label="Next payroll"
          value={money(symbol, summary.nextPayroll)}
          note={`${plural(summary.approvedCount, 'bonus', 'bonuses')} approved`}
          accent
        />
        <StatCard
          label="Students in progress"
          value={`${summary.inProgress}`}
          note={t.months
            ? `${summary.withinMonth} one paid month away`
            : `${summary.withinMonth} within 30 days`}
        />
        <StatCard
          label="Bonuses paid"
          value={money(symbol, summary.paidTotal)}
          note={`${plural(summary.paidCount, 'bonus', 'bonuses')} received`}
        />
      </div>

      <BonusRulesModal open={rulesOpen} onClose={() => setRulesOpen(false)} overview={overview} />
    </>
  );
}

export default RetentionHero;
