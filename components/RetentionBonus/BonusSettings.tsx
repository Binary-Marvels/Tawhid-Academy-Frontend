/* eslint-disable max-len */
/* eslint-disable react/require-default-props */
/* eslint-disable no-nested-ternary */
import React, { useEffect, useState } from 'react';
import {
  Button, DatePicker, Input, InputNumber, Select, Spin, Switch, message,
} from 'antd';
import dayjs from 'dayjs';
import { useMutation, useQuery, useQueryClient } from 'react-query';
import {
  RetentionRule, getRetentionRules, refreshRetentionRates, saveRetentionRates, saveRetentionRules,
} from '../../services/retentionBonus';
import countryOptions from '../../utils/countryOptions';
import { fmtDate, money } from './retentionUtils';

const keyOf = (country: string) => country.toLowerCase().replace(/[^a-z]/g, '');

const PAUSE_OPTIONS = [
  { value: 'STUDENT_ON_LEAVE', label: 'Student on leave' },
  { value: 'RAMADAN_BREAK', label: 'Ramadan break' },
  { value: 'TEACHER_ON_LEAVE', label: 'Teacher on leave' },
  { value: 'LEAVE', label: 'Leave' },
];

const showError = (err: any) => {
  message.error(err?.response?.data?.message || 'Something went wrong');
};

function BonusSettings({ canEdit }: { canEdit: boolean }) {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery('retentionRules', getRetentionRules, { refetchOnWindowFocus: false });
  const [rules, setRules] = useState<RetentionRule[]>([]);
  // currency -> manual rate typed by admin (null: automatic)
  const [manual, setManual] = useState<Record<string, number | null>>({});
  useEffect(() => {
    if (!data) return;
    setRules(data.rules);
    setManual(Object.fromEntries(data.rates.map((r) => [r.currency, r.manual ? r.ratePerPkr : null])));
  }, [data]);

  const refreshAll = () => {
    queryClient.invalidateQueries('retentionRules');
    queryClient.invalidateQueries('retentionOverview');
  };
  const save = useMutation(saveRetentionRules, {
    onSuccess: (res) => { message.success(res?.message || 'Saved'); refreshAll(); },
    onError: showError,
  });
  const saveRates = useMutation(saveRetentionRates, {
    onSuccess: (res) => { message.success(res?.message || 'Saved'); refreshAll(); },
    onError: showError,
  });
  const refresh = useMutation(refreshRetentionRates, {
    onSuccess: (res) => { message.success(res?.message || 'Updated'); refreshAll(); },
    onError: showError,
  });

  const set = (i: number, patch: Partial<RetentionRule>) => setRules((list) => list.map((r, k) => (k === i ? { ...r, ...patch } : r)));
  const currencies = data?.currencies || {};
  const rates = data?.rates || [];
  const rateOf = (currency: string) => rates.find((r) => r.currency === currency);
  const defaultRule = rules.find((r) => r.country === 'Default');
  // countries without their own row: Default amount and days, converted
  const others = countryOptions.filter((c) => !rules.some((r) => keyOf(r.country) === keyOf(c.value)));
  // what Rs X is in a country's currency today
  const preview = (country: string, rupees: number) => {
    const cur = currencies[keyOf(country)];
    if (!cur || cur.currency === 'PKR') return money('Rs', rupees);
    const rate = rateOf(cur.currency);
    return rate ? money(cur.symbol, rupees * rate.ratePerPkr) : `${cur.currency} (no rate yet)`;
  };

  if (isLoading) return <div className="flex justify-center py-[60px]"><Spin /></div>;

  return (
    <div>
      <p className="text-[14px] text-[#5D6E6A] mb-[16px]">
        The bonus is set in Pakistani rupees. Teachers in other countries get the same amount converted to their own currency
        at the exchange rate on the day the milestone is reached (rates update automatically). A country with its own row
        below uses that row; any other country uses the Default row. Teachers with no country set are paid in rupees.
        Changes apply to milestones reached from now on; bonuses already earned keep their amount.
      </p>
      <div className="overflow-x-auto bg-white rounded-[12px] border border-[#E3EAE8] border-solid">
        <table className="w-full min-w-[1100px] text-left border-collapse text-[14px]">
          <thead>
            <tr className="bg-[#F6F8F7] text-[12px] text-[#4F6662]">
              {['Country', 'Bonus (Rs)', 'Teacher gets', 'Fixed local amount', 'Days required', 'Counting starts', 'Pauses on', 'Active', ''].map((h) => (
                <th key={h} className="px-[12px] py-[12px] font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rules.map((r, i) => {
              const isDefault = r.country === 'Default';
              const cur = currencies[keyOf(r.country)];
              const canFix = !isDefault && !!cur && cur.currency !== 'PKR';
              return (
                <tr key={r.id || `new-${i}`} className="border-0 border-t border-[#EDF1F0] border-solid">
                  <td className="px-[12px] py-[10px]">
                    {isDefault ? (
                      <Input value="Default" disabled className="w-[170px]" />
                    ) : (
                      <Select
                        showSearch
                        value={r.country || undefined}
                        placeholder="Country"
                        disabled={!canEdit}
                        optionFilterProp="label"
                        onChange={(v) => set(i, { country: v, fixedLocalAmount: null })}
                        className="w-[170px]"
                        options={countryOptions
                          .filter((c) => keyOf(c.value) === keyOf(r.country) || !rules.some((x) => keyOf(x.country) === keyOf(c.value)))
                          .map((c) => ({ value: c.value, label: c.label }))}
                      />
                    )}
                  </td>
                  <td className="px-[12px] py-[10px]">
                    <InputNumber min={0} value={r.amount} disabled={!canEdit} onChange={(v) => set(i, { amount: Number(v) || 0 })} className="w-[100px]" />
                  </td>
                  <td className="px-[12px] py-[10px] whitespace-nowrap font-semibold text-[#0F2A27]">
                    {isDefault
                      ? 'Converted'
                      : r.fixedLocalAmount
                        ? money(cur?.symbol, r.fixedLocalAmount)
                        : r.country ? preview(r.country, r.amount) : '-'}
                  </td>
                  <td className="px-[12px] py-[10px]">
                    {canFix ? (
                      <InputNumber
                        min={0}
                        value={r.fixedLocalAmount ?? undefined}
                        placeholder="Convert"
                        addonBefore={cur?.currency}
                        disabled={!canEdit}
                        onChange={(v) => set(i, { fixedLocalAmount: v === null || v === undefined ? null : Number(v) })}
                        className="w-[150px]"
                      />
                    ) : <span className="text-[12px] text-[#8A9B97]">-</span>}
                  </td>
                  <td className="px-[12px] py-[10px]">
                    <InputNumber min={1} precision={0} value={r.requiredDays} disabled={!canEdit} onChange={(v) => set(i, { requiredDays: Number(v) || 1 })} className="w-[80px]" />
                  </td>
                  <td className="px-[12px] py-[10px]">
                    <DatePicker
                      allowClear={false}
                      value={dayjs(r.startDate.slice(0, 10))}
                      disabled={!canEdit}
                      onChange={(v) => v && set(i, { startDate: v.format('YYYY-MM-DD') })}
                      className="w-[135px]"
                    />
                  </td>
                  <td className="px-[12px] py-[10px]">
                    <Select
                      mode="multiple"
                      value={r.pauseSlotTypes}
                      disabled={!canEdit}
                      onChange={(v) => set(i, { pauseSlotTypes: v })}
                      options={PAUSE_OPTIONS}
                      className="min-w-[190px]"
                    />
                  </td>
                  <td className="px-[12px] py-[10px]">
                    <Switch checked={r.active} disabled={!canEdit} onChange={(v) => set(i, { active: v })} />
                  </td>
                  <td className="px-[12px] py-[10px]">
                    {canEdit && !isDefault && (
                      <Button danger size="small" onClick={() => setRules((list) => list.filter((_, k) => k !== i))}>Remove</Button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {defaultRule && !!others.length && (
        <div className="mt-[16px] bg-white rounded-[12px] border border-solid border-[#E3EAE8] px-[16px] py-[14px]">
          <p className="text-[13px] font-semibold text-[#0F2A27] mb-[8px]">
            {`Other countries (Default row): ${money('Rs', defaultRule.amount)} converted, after ${defaultRule.requiredDays} days`}
          </p>
          <div className="flex flex-wrap gap-[8px]">
            {others.map((c) => (
              <span key={c.value} className="rounded-[6px] bg-[#F1F5F4] px-[10px] py-[4px] text-[12px] text-[#3E5A55]">
                {`${c.label} · ${preview(c.value, defaultRule.amount)}`}
              </span>
            ))}
          </div>
        </div>
      )}
      {canEdit && (
        <div className="flex gap-[10px] mt-[16px]">
          <Button
            onClick={() => setRules((list) => [...list, {
              country: '',
              amount: defaultRule?.amount ?? 500,
              fixedLocalAmount: null,
              requiredDays: defaultRule?.requiredDays ?? 90,
              startDate: defaultRule?.startDate ?? '2027-01-01',
              pauseSlotTypes: defaultRule?.pauseSlotTypes ?? ['STUDENT_ON_LEAVE'],
              active: true,
            }])}
          >
            Add country
          </Button>
          <Button type="primary" className="!bg-[#0E8C7B]" loading={save.isLoading} onClick={() => save.mutate(rules)}>
            Save rules
          </Button>
        </div>
      )}

      <div className="flex items-end justify-between gap-[12px] flex-wrap mt-[34px] mb-[12px]">
        <div>
          <h3 className="text-[17px] font-bold text-[#0F2A27]">Exchange rates</h3>
          <p className="text-[13px] text-[#5D6E6A]">
            Updated automatically every 12 hours. Type a rate to lock it; clear it to go back to the automatic rate.
          </p>
        </div>
        {canEdit && (
          <div className="flex gap-[8px]">
            <Button loading={refresh.isLoading} onClick={() => refresh.mutate()}>Refresh rates now</Button>
            <Button
              type="primary"
              className="!bg-[#0E8C7B]"
              loading={saveRates.isLoading}
              onClick={() => saveRates.mutate(rates.map((r) => ({ currency: r.currency, ratePerPkr: manual[r.currency] ?? null })))}
            >
              Save rates
            </Button>
          </div>
        )}
      </div>
      <div className="overflow-x-auto bg-white rounded-[12px] border border-[#E3EAE8] border-solid">
        <table className="w-full min-w-[820px] text-left border-collapse text-[14px]">
          <thead>
            <tr className="bg-[#F6F8F7] text-[12px] text-[#4F6662]">
              {['Currency', '1 PKR =', `${money('Rs', defaultRule?.amount ?? 500)} =`, 'Rate date', 'Source', 'Manual rate (1 PKR =)'].map((h) => (
                <th key={h} className="px-[12px] py-[12px] font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rates.map((r) => {
              const symbol = Object.values(currencies).find((c) => c.currency === r.currency)?.symbol || r.currency;
              return (
                <tr key={r.currency} className="border-0 border-t border-[#EDF1F0] border-solid">
                  <td className="px-[12px] py-[10px] font-semibold text-[#0F2A27]">{r.currency}</td>
                  <td className="px-[12px] py-[10px]">{r.ratePerPkr.toLocaleString('en-US', { maximumFractionDigits: 6 })}</td>
                  <td className="px-[12px] py-[10px] font-semibold">{money(symbol, (defaultRule?.amount ?? 500) * r.ratePerPkr)}</td>
                  <td className="px-[12px] py-[10px]">{fmtDate(r.rateDate)}</td>
                  <td className="px-[12px] py-[10px]">
                    <span className={`rounded-[6px] px-[8px] py-[3px] text-[12px] ${r.manual ? 'bg-[#FDF3DC] text-[#9A6B12]' : 'bg-[#E3F4EC] text-[#1F7A55]'}`}>
                      {r.manual ? 'Manual' : r.source === 'seed' ? 'Starting rate' : 'Automatic'}
                    </span>
                  </td>
                  <td className="px-[12px] py-[10px]">
                    <InputNumber
                      min={0}
                      step={0.0001}
                      value={manual[r.currency] ?? undefined}
                      placeholder="Automatic"
                      disabled={!canEdit}
                      onChange={(v) => setManual((m) => ({ ...m, [r.currency]: v === null || v === undefined ? null : Number(v) }))}
                      className="w-[150px]"
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default BonusSettings;
