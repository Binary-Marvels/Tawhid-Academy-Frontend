/* eslint-disable max-len */
/* eslint-disable react/require-default-props */
/* eslint-disable no-nested-ternary */
import React, { useState } from 'react';
import {
  Button, DatePicker, Input, Modal, Select, Table, message,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import { useMutation, useQuery, useQueryClient } from 'react-query';
import { DayjsType as Dayjs } from '../../store/teacherStore.interface';
import {
  StaffBonus, getRetentionBonuses, syncRetentionBonuses, updateRetentionBonuses,
} from '../../services/retentionBonus';
import {
  BONUS_STATUSES, STATUS_META, fmtDate, fmtMonth, money,
} from './retentionUtils';
import formatCountryName from '../../utils/formatCountryName';

type Action = 'APPROVE' | 'HOLD' | 'REJECT' | 'PAY' | 'UNPAY';

const ACTION_LABEL: Record<Action, string> = {
  APPROVE: 'Approve',
  HOLD: 'Put on hold',
  REJECT: 'Reject',
  PAY: 'Mark as paid',
  UNPAY: 'Undo payment',
};

const ALLOWED: Record<Action, string[]> = {
  APPROVE: ['PENDING_APPROVAL', 'ON_HOLD', 'REJECTED'],
  HOLD: ['PENDING_APPROVAL', 'APPROVED'],
  REJECT: ['PENDING_APPROVAL', 'ON_HOLD', 'APPROVED'],
  PAY: ['APPROVED'],
  UNPAY: ['PAID'],
};

const fullName = (p: { firstName: string; lastName: string }) => `${p.firstName || ''} ${p.lastName || ''}`.trim();

function StaffBonuses({ onViewTeacher }: { onViewTeacher: (teacherId: number) => void }) {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [status, setStatus] = useState<string>('PENDING_APPROVAL');
  const [search, setSearch] = useState('');
  const [month, setMonth] = useState<Dayjs | null>(null);
  const [selected, setSelected] = useState<number[]>([]);
  const [dialog, setDialog] = useState<{ action: Action; ids: number[] } | null>(null);
  const [note, setNote] = useState('');
  const [payroll, setPayroll] = useState<Dayjs>(dayjs());

  const params = {
    skip: (page - 1) * pageSize,
    take: pageSize,
    ...(status !== 'ALL' ? { status } : {}),
    ...(search.trim() ? { search: search.trim() } : {}),
    ...(month ? { month: month.format('YYYY-MM') } : {}),
  };
  const { data, isLoading, isFetching } = useQuery(
    ['retentionBonuses', params],
    () => getRetentionBonuses(params),
    { keepPreviousData: true, refetchOnWindowFocus: false },
  );

  const refresh = () => {
    queryClient.invalidateQueries('retentionBonuses');
    queryClient.invalidateQueries('retentionOverview');
  };
  const update = useMutation(updateRetentionBonuses, {
    onSuccess: (res) => {
      message.success(res?.skipped ? `${res.message} (${res.skipped} skipped)` : res?.message || 'Updated');
      setDialog(null);
      setSelected([]);
      setNote('');
      refresh();
    },
    onError: (err: any) => {
      message.error(err?.response?.data?.message || 'Something went wrong');
    },
  });
  const sync = useMutation(syncRetentionBonuses, {
    onSuccess: (res) => {
      message.success(res?.message || 'Up to date');
      refresh();
    },
    onError: (err: any) => {
      message.error(err?.response?.data?.message || 'Something went wrong');
    },
  });

  const openAction = (action: Action, ids: number[]) => {
    setNote('');
    setPayroll(dayjs());
    setDialog({ action, ids });
  };
  const submit = () => {
    if (!dialog) return;
    update.mutate({
      ids: dialog.ids,
      action: dialog.action,
      ...(note.trim() || dialog.action === 'APPROVE' ? { note: note.trim() } : {}),
      ...(dialog.action === 'PAY' ? { payrollMonth: payroll.format('YYYY-MM') } : {}),
    });
  };

  const rows = data?.bonuses || [];
  const selectedRows = rows.filter((r) => selected.includes(r.id));
  const bulk = (Object.keys(ALLOWED) as Action[]).filter(
    (a) => a !== 'UNPAY' && selectedRows.length && selectedRows.every((r) => ALLOWED[a].includes(r.status)),
  );

  const columns: ColumnsType<StaffBonus> = [
    {
      title: 'Teacher',
      key: 'teacher',
      render: (_, r) => (
        <button
          type="button"
          className="bg-transparent border-0 p-0 text-left text-[#F1AB16] font-semibold cursor-pointer hover:underline"
          onClick={() => onViewTeacher(r.teacherId)}
        >
          {fullName(r.Teacher)}
          <span className="block text-[12px] font-normal text-[#5D6E6A]">{r.Teacher.country ? formatCountryName(r.Teacher.country) : 'No country'}</span>
        </button>
      ),
    },
    { title: 'Student', key: 'student', render: (_, r) => fullName(r.Student) },
    {
      title: 'Milestone reached',
      key: 'reached',
      render: (_, r) => (
        <span>
          {fmtDate(r.reachedAt)}
          <span className="block text-[12px] text-[#5D6E6A]">{`${r.requiredDays} days from ${fmtDate(r.countedFrom)}`}</span>
        </span>
      ),
    },
    {
      title: 'Bonus',
      key: 'amount',
      render: (_, r) => (
        <span className="whitespace-nowrap">
          <span className="font-semibold">{r.currencySymbol === r.currency ? money(r.currencySymbol, r.amount) : `${money(r.currencySymbol, r.amount)} ${r.currency}`}</span>
          {r.currency !== 'PKR' && (
            <span className="block text-[12px] text-[#5D6E6A]">{`= ${money('Rs', r.baseAmount)}`}</span>
          )}
        </span>
      ),
    },
    {
      title: 'Status',
      key: 'status',
      render: (_, r) => (
        <span>
          <span className={`inline-block rounded-[6px] px-[10px] py-[4px] text-[12px] whitespace-nowrap ${STATUS_META[r.status].className}`}>
            {STATUS_META[r.status].label}
          </span>
          {r.payrollMonth && <span className="block text-[12px] text-[#5D6E6A] mt-[4px]">{`Payroll ${fmtMonth(r.payrollMonth)}`}</span>}
          {r.note && <span className="block text-[12px] text-[#5D6E6A] mt-[4px] max-w-[200px]">{r.note}</span>}
        </span>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, r) => (
        <div className="flex gap-[6px] flex-wrap">
          {(Object.keys(ALLOWED) as Action[])
            .filter((a) => ALLOWED[a].includes(r.status))
            .map((a) => (
              <Button
                key={a}
                size="small"
                danger={a === 'REJECT'}
                type={a === 'APPROVE' || a === 'PAY' ? 'primary' : 'default'}
                className={a === 'APPROVE' || a === 'PAY' ? '!bg-[#F1AB16]' : ''}
                onClick={() => openAction(a, [r.id])}
              >
                {ACTION_LABEL[a]}
              </Button>
            ))}
        </div>
      ),
    },
  ];

  const totals = data?.totals || [];
  const totalFor = (s: string) => totals.filter((t) => t.status === s);

  return (
    <div>
      <div className="grid grid-cols-4 tabletlg:grid-cols-2 mobilelg:!grid-cols-1 gap-[14px] mb-[20px]">
        {(['PENDING_APPROVAL', 'APPROVED', 'ON_HOLD', 'PAID'] as const).map((s) => {
          const list = totalFor(s);
          const count = list.reduce((a, t) => a + t.count, 0);
          return (
            <button
              type="button"
              key={s}
              onClick={() => { setStatus(s); setPage(1); setSelected([]); }}
              className={`text-left bg-white rounded-[12px] border px-[18px] py-[16px] cursor-pointer ${
                status === s ? 'border-[#F1AB16]' : 'border-[#E3EAE8]'
              } border-solid`}
            >
              <p className="text-[13px] text-[#4A5A57] mb-[8px]">{STATUS_META[s].label}</p>
              <p className="text-[22px] font-bold text-[#0F2A27]">{count}</p>
              <p className="text-[12px] text-[#5D6E6A] mt-[4px]">
                {list.length ? list.map((t) => money(t.currencySymbol, t.amount)).join(' + ') : '-'}
              </p>
            </button>
          );
        })}
      </div>

      <div className="flex gap-[10px] flex-wrap items-center mb-[14px]">
        <Input
          allowClear
          placeholder="Search teacher or student..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="w-[240px] h-[40px]"
        />
        <Select
          value={status}
          onChange={(v) => { setStatus(v); setPage(1); setSelected([]); }}
          className="w-[180px] h-[40px]"
          options={[{ value: 'ALL', label: 'All statuses' }, ...BONUS_STATUSES.map((s) => ({ value: s, label: STATUS_META[s].label }))]}
        />
        <DatePicker
          picker="month"
          value={month}
          onChange={(v) => { setMonth(v); setPage(1); }}
          placeholder="Reached in month"
          className="h-[40px]"
        />
        <div className="ml-auto flex gap-[8px] flex-wrap">
          {bulk.map((a) => (
            <Button key={a} onClick={() => openAction(a, selected)} danger={a === 'REJECT'}>
              {`${ACTION_LABEL[a]} (${selected.length})`}
            </Button>
          ))}
          <Button loading={sync.isLoading} onClick={() => sync.mutate()}>Check milestones now</Button>
        </div>
      </div>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={rows}
        loading={isLoading || isFetching}
        scroll={{ x: 980 }}
        rowSelection={{ selectedRowKeys: selected, onChange: (keys) => setSelected(keys as number[]) }}
        pagination={{
          current: page,
          pageSize,
          total: data?.count || 0,
          showSizeChanger: true,
          pageSizeOptions: [10, 20, 50, 100],
          onChange: (p, size) => { setPage(p); setPageSize(size); setSelected([]); },
        }}
      />

      <Modal
        open={!!dialog}
        onCancel={() => setDialog(null)}
        onOk={submit}
        okText={dialog ? ACTION_LABEL[dialog.action] : ''}
        confirmLoading={update.isLoading}
        okButtonProps={{
          danger: dialog?.action === 'REJECT',
          disabled: (dialog?.action === 'HOLD' || dialog?.action === 'REJECT') && !note.trim(),
          className: dialog?.action === 'REJECT' ? '' : '!bg-[#F1AB16]',
        }}
        title={dialog ? `${ACTION_LABEL[dialog.action]} ${dialog.ids.length} bonus${dialog.ids.length === 1 ? '' : 'es'}` : ''}
        centered
      >
        {dialog?.action === 'PAY' && (
          <div className="mb-[14px]">
            <p className="text-[13px] text-[#4A5A57] mb-[6px]">Payroll month</p>
            <DatePicker picker="month" value={payroll} allowClear={false} onChange={(v) => v && setPayroll(v)} className="w-full" />
          </div>
        )}
        {dialog?.action !== 'PAY' && dialog?.action !== 'UNPAY' && (
          <>
            <p className="text-[13px] text-[#4A5A57] mb-[6px]">
              {dialog?.action === 'APPROVE' ? 'Note for the teacher (optional)' : 'Reason (the teacher sees this)'}
            </p>
            <Input.TextArea rows={3} value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} />
          </>
        )}
        {dialog?.action === 'UNPAY' && <p>This moves the bonus back to Approved so it can be paid again.</p>}
      </Modal>
    </div>
  );
}

export default StaffBonuses;
