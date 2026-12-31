/* eslint-disable no-nested-ternary */
/* eslint-disable react/require-default-props */
import React from 'react';
import {
 Image, Input, Modal, Popover, message,
} from 'antd';
import { CloseOutlined, CheckCircleFilled } from '@ant-design/icons';
import { useMutation, useQuery, useQueryClient } from 'react-query';
import {
  getReferralById,
  Referral,
  convertReferredStudent,
  rejectReferredStudent,
} from '../../../services/referFriend';
import { getLoginUser } from '../../../utils/loginUser';

interface ReferrerDetailsModalProps {
  open: boolean;
  referral: Referral | null;
  onClose: () => void;
}

type GroupVariant = 'converted' | 'contacted' | 'nonConverted';

const VARIANT_STYLES: Record<GroupVariant, { box: React.CSSProperties; dot: string }> = {
  converted: {
    box: {
      background: 'rgba(34, 197, 94, 0.05)',
      border: '1px solid rgba(34, 197, 94, 0.2)',
      boxSizing: 'border-box',
    },
    dot: '#22C55E',
  },
  contacted: {
    box: {
      background: 'rgba(255, 149, 0, 0.05)',
      border: '1px solid rgba(255, 149, 0, 0.2)',
      boxSizing: 'border-box',
    },
    dot: '#FF9500',
  },
  nonConverted: {
    box: {
      background: 'rgba(245, 0, 0, 0.05)',
      border: '1px solid rgba(245, 0, 0, 0.2)',
      boxSizing: 'border-box',
    },
    dot: '#F50000',
  },
};

const getStatus = (s: any) => String(s?.status ?? '').toUpperCase();

function DetailField({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex-1 flex flex-col gap-[8px]">
      <span className="text-[15px] text-black" style={{ opacity: 0.9 }}>
        {label}
      </span>
      <div
        className="flex items-center px-[15px] py-[10px] rounded-[5px]"
        style={{
          background: 'rgba(217, 217, 217, 0.15)',
          border: '1px solid rgba(142, 142, 147, 0.2)',
          minHeight: 42,
          boxSizing: 'border-box',
        }}
      >
        <span className="text-[14px]" style={{ color: '#5D5D65' }}>
          {value}
        </span>
      </div>
    </div>
  );
}

function VerticalDots({ color }: { color: string }) {
  return (
    <svg width="4" height="16" viewBox="0 0 4 16" fill={color} aria-hidden="true">
      <circle cx="2" cy="2" r="1.5" />
      <circle cx="2" cy="8" r="1.5" />
      <circle cx="2" cy="14" r="1.5" />
    </svg>
  );
}

function ContactedActions({
  referredStudentId,
  referralId,
  color,
}: {
  referredStudentId: number;
  referralId?: number;
  color: string;
}) {
  const queryClient = useQueryClient();
  const [popoverOpen, setPopoverOpen] = React.useState(false);

  const onSuccess = (msg: string) => {
    message.success(msg);
    setPopoverOpen(false);
    queryClient.invalidateQueries(['get-referral-by-id', referralId]);
  };
  const onError = (err: any) => {
    message.error(err?.response?.data?.message || 'Something went wrong');
  };

  const convertMutation = useMutation(() => convertReferredStudent(referredStudentId), {
    onSuccess: () => onSuccess('Student marked as converted'),
    onError,
  });
  const rejectMutation = useMutation(() => rejectReferredStudent(referredStudentId), {
    onSuccess: () => onSuccess('Student marked as non-converted'),
    onError,
  });

  const busy = convertMutation.isLoading || rejectMutation.isLoading;

  return (
    <Popover
      open={popoverOpen}
      onOpenChange={setPopoverOpen}
      trigger="click"
      placement="bottomRight"
      content={(
        <div className="flex flex-col gap-[6px] min-w-[170px]">
          <button
            type="button"
            disabled={busy}
            onClick={() => convertMutation.mutate()}
            className="text-left text-[14px] px-[10px] py-[8px] rounded-[5px] border-none cursor-pointer bg-transparent hover:bg-[rgba(34,197,94,0.1)] disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ color: '#22C55E' }}
          >
            {convertMutation.isLoading ? 'Updating...' : 'Mark as Converted'}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => rejectMutation.mutate()}
            className="text-left text-[14px] px-[10px] py-[8px] rounded-[5px] border-none cursor-pointer bg-transparent hover:bg-[rgba(245,0,0,0.08)] disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ color: '#F50000' }}
          >
            {rejectMutation.isLoading ? 'Updating...' : 'Mark as Non-Converted'}
          </button>
        </div>
      )}
    >
      <button
        type="button"
        title="Change status"
        className="flex items-center justify-center w-full h-full cursor-pointer border-none bg-transparent"
      >
        <VerticalDots color={color} />
      </button>
    </Popover>
  );
}

function StudentField({
  index,
  name,
  age,
  variant,
  referedStudentId,
  referralId,
}: {
  index: number;
  name: string;
  age: number;
  variant: GroupVariant;
  referedStudentId?: number;
  referralId?: number;
}) {
  const { loginUserRole } = getLoginUser();
  const { box, dot } = VARIANT_STYLES[variant];

  return (
    <div className="flex items-center gap-[15px] flex-1 min-w-0">
      <span
        className="flex items-center justify-center w-[26px] h-[26px] rounded-full text-white text-[14px] leading-[16px] font-bold shrink-0"
        style={{ background: '#F1AB16' }}
      >
        {index}
      </span>
      <div
        className="flex-1 min-w-0 h-[45px] flex items-center px-[15px] py-[10px] rounded-[5px]"
        style={box}
      >
        <span className="text-[14px] leading-[16px] truncate" style={{ color: '#5D5D65' }}>
          {name || '-'}
        </span>
      </div>
      <div
        className="min-w-[60px] h-[45px] flex items-center justify-center px-[10px] rounded-[5px] shrink-0"
        style={box}
      >
        <span className="text-[14px] leading-[16px] whitespace-nowrap" style={{ color: '#5D5D65' }}>
          {`Age: ${age ?? '-'}`}
        </span>
      </div>
      {loginUserRole !== 'STUDENT' && (
        <div
          className="w-[45px] h-[45px] flex items-center justify-center rounded-[5px] shrink-0"
          style={box}
        >
          {variant === 'converted' ? (
            <CheckCircleFilled style={{ color: dot, fontSize: 20 }} />
          ) : variant === 'contacted' ? (
            <ContactedActions
              referredStudentId={referedStudentId as number}
              referralId={referralId}
              color={dot}
            />
          ) : (
            <a
              href={`/create-account?referedStudentId=${referedStudentId}`}
              target="_blank"
              rel="noopener noreferrer"
              title="Create student account"
              className="flex items-center justify-center w-full h-full cursor-pointer"
            >
              <Image
                src="/assets/icons/stud-converted.svg"
                alt="not converted"
                preview={false}
                height={24}
                width={24}
              />
            </a>
          )}
        </div>
      )}
    </div>
  );
}

function StudentGroup({
  title,
  students,
  variant,
  loading,
  referralId,
}: {
  title: string;
  students: any[];
  variant: GroupVariant;
  loading: boolean;
  referralId?: number;
}) {
  return (
    <div className="flex flex-col gap-[12px] w-full">
      <span className="px-[4px] text-[17px] leading-[18px] text-black" style={{ opacity: 0.9 }}>
        {title}
      </span>

      {students.length > 0 ? (
        <div
          className="referrer-students grid grid-cols-1 tabletminSm:grid-cols-2 gap-x-[15px] gap-y-[12px]"
          style={{ opacity: loading ? 0.6 : 1 }}
        >
          {students.map((student: any, i: number) => (
            <StudentField
              key={student.id ?? i}
              index={i + 1}
              name={student.StudentName}
              age={student.age}
              variant={variant}
              referedStudentId={student.id}
              referralId={referralId}
            />
          ))}
        </div>
      ) : (
        <span className="px-[4px] text-[14px]" style={{ color: '#5D5D65' }}>
          No students found
        </span>
      )}
    </div>
  );
}

function ReferrerDetailsModal({ open, referral, onClose }: ReferrerDetailsModalProps) {
  const { loginUserRole } = getLoginUser();
  const isStudent = loginUserRole === 'STUDENT';
  const {
    data: referralDetail,
    isLoading,
    isRefetching,
  }: any = useQuery(
    ['get-referral-by-id', referral?.id],
    () => getReferralById(referral?.id as number),
    {
      enabled: open && !!referral?.id,
      keepPreviousData: true,
    },
  );

  const students: any[] = referralDetail?.ReferredStudents ?? [];
  const convertedStudents = students.filter((s) => getStatus(s) === 'ENROLLED');
  const contactedStudents = students.filter((s) => getStatus(s) === 'CONTACTED');
  const nonConvertedStudents = students.filter((s) => {
    const status = getStatus(s);
    return status === 'PENDING' || status === 'REJECTED';
  });

  const studentsLoading = isLoading || isRefetching;

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      closable={false}
      width={1017}
      centered
      style={{ maxWidth: '95vw' }}
      styles={{
        body: { padding: '32px 24px', margin: '32px 0' },
        content: { borderRadius: '12px', padding: 0 },
      }}
    >
      <div className="flex items-center justify-between w-full mb-[20px]">
        <span className="font-medium text-[22px] text-black">Referrer Details</span>
        <button
          type="button"
          onClick={onClose}
          className="flex items-center justify-center w-[32px] h-[32px] rounded-[8px] border-none cursor-pointer"
          style={{ background: 'rgba(241, 171, 22, 0.15)' }}
        >
          <CloseOutlined style={{ color: '#F1AB16', fontSize: 14 }} />
        </button>
      </div>

      {referral && (
        <div className="flex flex-col gap-[20px]">
          <div className="flex flex-col tabletminSm:flex-row gap-[15px]">
            <DetailField
              label="Referrer Name"
              value={referralDetail?.Referrer?.guardianName || '-'}
            />
            <DetailField
              label="Guardian Name (Client referring to)"
              value={referralDetail?.RefralGuardianName?.trim() || '-'}
            />
          </div>
          {!isStudent && (
            <div className="flex flex-col tabletminSm:flex-row gap-[15px]">
              <DetailField
                label="Phone Number"
                value={referralDetail?.RefralGuardianNumber ?? '-'}
              />
              <DetailField label="Email" value={referralDetail?.RefralGuardianEmail || '-'} />
            </div>
          )}

          <div className="flex flex-col tabletminSm:flex-row gap-[15px]">
            <DetailField
              label="Number of Students"
              value={referralDetail?.RefralStudentsNumber ?? '-'}
            />
            <div className="flex-1 tabletminSm:block hidden" />
          </div>

          {/* Students List */}
          <div className="flex flex-col gap-[30px]">
            <StudentGroup
              title="Converted Students"
              students={convertedStudents}
              variant="converted"
              loading={studentsLoading}
              referralId={referral?.id}
            />
            <StudentGroup
              title="Contacted Students"
              students={contactedStudents}
              variant="contacted"
              loading={studentsLoading}
              referralId={referral?.id}
            />
            <StudentGroup
              title="Non-Converted Students"
              students={nonConvertedStudents}
              variant="nonConverted"
              loading={studentsLoading}
              referralId={referral?.id}
            />
          </div>

          <div className="flex flex-col gap-[12px]">
            <span className="text-[15px] text-black" style={{ opacity: 0.9 }}>
              Comment
            </span>
            <Input.TextArea
              disabled
              value={referralDetail?.comment}
              rows={4}
              placeholder="Comment"
              className="flex items-center px-[15px] py-[10px] rounded-[5px]"
              style={{
                background: 'rgba(217, 217, 217, 0.15)',
                border: '1px solid rgba(142, 142, 147, 0.2)',
                borderRadius: 5,
                minHeight: 42,
                boxSizing: 'border-box',
                color: 'rgb(93, 93, 101)',
              }}
            />
          </div>
        </div>
      )}
    </Modal>
  );
}

export default ReferrerDetailsModal;
