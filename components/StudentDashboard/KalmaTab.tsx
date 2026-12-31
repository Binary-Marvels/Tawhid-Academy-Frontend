import {
 Button, Empty, Pagination, Spin,
} from 'antd';
import { CheckCircleOutlined } from '@ant-design/icons';
import React, { useEffect, useMemo, useState } from 'react';
import { useQuery } from 'react-query';
import { useRouter } from 'next/router';
import dayjs from 'dayjs';
import useStudentStore from '../../store/studentStore';
import {
  getKalmasByStudentId,
  getRecentlyCompletedKalmas,
  getKalmaStats,
} from '../../services/kalma.service';
import { getLoginUser } from '../../utils/loginUser';
import KalmaStatusCard, { KalmaCardStatus } from './Cards/KalmaStatusCard';
import ReportPanel from './Cards/ReportPanel';

const TAKE = 8;

const PAGE_SIZE_OPTIONS = ['8', '16', '24', '48'];

const RECENTLY_COMPLETED_TAKE = 6;

const TABS: {
  key: KalmaCardStatus;
  label: string;
  accent: string;
}[] = [
  {
    key: 'COMPLETED',
    label: 'Completed',
    accent: '#13B23B',
  },
  {
    key: 'ASSIGNED',
    label: 'In Progress',
    accent: '#FFB725',
  },
];

function getCardStatus(rawStatus: string | undefined): KalmaCardStatus {
  return rawStatus === 'COMPLETED' ? 'COMPLETED' : 'ASSIGNED';
}

interface KalmaTabItem {
  key: number;
  title: string;
  point?: number;
  imageSrc: string;
  status: KalmaCardStatus;
  date: string;
  completedAt?: string;
}

function KalmaTab() {
  const router = useRouter();

  const { loginUserRole, loginUserData } = getLoginUser();

  const selectedStudentId = useStudentStore((state: any) => state.selectedStudentId);

  const startDate = useStudentStore((state: any) => state.studentStatStartDate);

  const endDate = useStudentStore((state: any) => state.studentStatEndDate);

  const [activeTab, setActiveTab] = useState<KalmaCardStatus>('COMPLETED');

  const [currentPage, setCurrentPage] = useState(1);

  const [pageSize, setPageSize] = useState(TAKE);

  const studentId = loginUserRole === 'STUDENT' ? loginUserData?.id : selectedStudentId;

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, startDate, endDate]);

  const mapKalmaItem = (item: any): KalmaTabItem => {
    const attempt = item?.KalmaAttempts?.[0];
    const status = getCardStatus(attempt?.status);
    const imageSrc = item?.Image?.url
      ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/${item.Image.url.replace(/\\/g, '/')}`
      : '/assets/icons/dua.svg';
    const isCompleted = attempt?.status === 'COMPLETED';
    const dateToShow = isCompleted ? attempt?.completedAt || attempt?.updatedAt : null;
    const formatDate = dateToShow ? dayjs(dateToShow).format('ddd DD-MMM-YYYY') : '--';
    const formatTime = dateToShow ? dayjs(dateToShow).format('hh:mm A') : '--';

    return {
      key: item?.id,
      title: item?.title,
      point: item?.point,
      imageSrc,
      status,
      date: dateToShow ? dayjs(dateToShow).format('ddd DD MMMM YY hh:mmA') : '--',
      completedAt: dateToShow ? `${formatDate} ${formatTime}` : '--',
    };
  };

  const { data, isLoading, isFetching } = useQuery(
    ['get-kalmas-by-student-id', studentId, startDate, endDate, activeTab],
    () => getKalmasByStudentId({
        startDate,
        endDate,
        studentId,
        status: activeTab,
      }),
    { enabled: !!studentId, keepPreviousData: true },
  );

  // backend sends the full list for the active status; paginate on the client
  const allItems: KalmaTabItem[] = useMemo(() => (data?.kalmas ?? []).map(mapKalmaItem), [data]);

  const pagedItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;

    return allItems.slice(start, start + pageSize);
  }, [allItems, currentPage, pageSize]);

  const loading = isLoading || isFetching;

  const handlePagination = (page: number, size: number) => {
    setCurrentPage(page);
    setPageSize(size);
  };

  const { data: recentlyCompletedData } = useQuery(
    ['get-recently-completed-kalmas', studentId, startDate, endDate],
    () => getRecentlyCompletedKalmas({
        studentId,
        take: RECENTLY_COMPLETED_TAKE,
        startDate,
        endDate,
      }),
    { enabled: !!studentId },
  );

  const recentlyCompleted = useMemo(
    () => (recentlyCompletedData?.kalmas ?? []).map((item: any) => {
        const imageSrc = item?.Image?.url
          ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/${item.Image.url.replace(/\\/g, '/')}`
          : '/assets/icons/dua.svg';
        const dateToShow = item?.completedAt ?? item?.updatedAt;

        return {
          id: item?.attemptId ?? item?.id,
          title: item?.title,
          imageSrc,
          date: dateToShow ? dayjs(dateToShow).format('ddd DD MMMM YY hh:mmA') : '--',
        };
      }),
    [recentlyCompletedData],
  );

  const { data: kalmaStatsData } = useQuery(
    ['get-kalma-stats', studentId, startDate, endDate],
    () => getKalmaStats({
        studentId,
        startDate,
        endDate,
      }),
    {
      enabled: !!studentId,
    },
  );

  // tab badges from the by-student list response
  const kalmaCounts = data?.kalmaCounts;

  const counts = {
    COMPLETED: kalmaCounts?.completed ?? 0,

    ASSIGNED: kalmaCounts?.assigned ?? 0,
  };

  // report panel from the stats endpoint
  const totalKalmas = kalmaStatsData?.totalKalmas ?? 0;
  const completedKalmas = kalmaStatsData?.completedKalmas ?? 0;
  const lastCompletedKalma = kalmaStatsData?.lastCompletedKalmas;
  const lastCompletedDate = lastCompletedKalma?.completedAt ?? lastCompletedKalma?.updatedAt;

  const reportData = {
    overallPercent: totalKalmas ? Math.round((completedKalmas / totalKalmas) * 100) : 0,
    completedCount: completedKalmas,
    totalCount: totalKalmas,
    inProgressCount: kalmaStatsData?.assignedKalmas ?? 0,
    pointsEarned: kalmaStatsData?.totalPoints ?? 0,
    lastCompleted: lastCompletedKalma
      ? {
          title: lastCompletedKalma.title,
          date: lastCompletedDate ? dayjs(lastCompletedDate).format('ddd DD MMMM YY hh:mmA') : '--',
        }
      : undefined,
  };

  return (
    <div className="w-full min-h-[calc(100vh-320px)] flex flex-col gap-4">
      {/* ================= MAIN CONTENT ================= */}

      <div className="w-full flex-1 min-h-0 flex flex-col minTabletlg:flex-row gap-4 items-start">
        {/* ================= LEFT SIDE ================= */}

        <div className="flex-1 min-w-0 w-full flex flex-col gap-4">
          {/* ================= TABS ================= */}

          <div className="w-full flex items-center gap-[15px] flex-wrap">
            {TABS.map((tab) => {
              const isActive = tab.key === activeTab;

              return (
                <Button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className="!flex !flex-col !justify-center !items-center !rounded-[10px] !shrink-0 !shadow-none"
                  style={{
                    minWidth: 180,
                    height: 45,
                    padding: '16px 32px',
                    background: isActive ? '#FFFFFF' : '#F9F8F8',
                    border: `1px solid ${isActive ? tab.accent : '#D5D5D5'}`,
                  }}
                >
                  <div className="flex items-center gap-[10px]">
                    <span
                      className="text-[18px] leading-[16px] font-medium whitespace-nowrap"
                      style={{
                        fontFamily: 'Roboto, sans-serif',
                        color: isActive ? tab.accent : '#5C5E64',
                      }}
                    >
                      {tab.label}
                    </span>

                    <span
                      className="w-[22px] h-[22px] rounded-full flex items-center justify-center text-[14px] font-medium shrink-0"
                      style={{
                        background: isActive ? `${tab.accent}26` : '#E6E6E6',

                        border: `1px solid ${isActive ? tab.accent : '#C3B9B9'}`,

                        color: isActive ? tab.accent : '#5C5E64',
                      }}
                    >
                      {counts[tab.key]}
                    </span>
                  </div>
                </Button>
              );
            })}
          </div>

          {/* ================= KALMAS ================= */}

          <div className="flex-1 min-h-0">
            {loading && (
              <div className="flex justify-center items-center py-10">
                <Spin size="large" />
              </div>
            )}

            {!loading && allItems.length === 0 && (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description={`No ${TABS.find((tab) => tab.key === activeTab)?.label} Kalma's`}
                style={{
                  padding: '48px 0',
                }}
              />
            )}

            {!loading && allItems.length > 0 && (
              <>
                {/* ================= KALMA CARDS ================= */}

                <div className="grid grid-cols-1 tabletminSm:grid-cols-2 lgDesktopMin:grid-cols-4 gap-4 w-full">
                  {pagedItems.map((item) => (
                    <KalmaStatusCard
                      key={item.key}
                      title={item.title}
                      imageSrc={item.imageSrc}
                      points={item.point}
                      date={item.date}
                      status={item.status}
                      onAction={() => router.push(`/kalmas/view-kalma?id=${item.key}&&student=true`)}
                    />
                  ))}
                </div>

                {/* ================= PAGINATION ================= */}

                <div className="w-full flex justify-end pt-4">
                  <Pagination
                    current={currentPage}
                    pageSize={pageSize}
                    total={allItems.length}
                    showSizeChanger
                    pageSizeOptions={PAGE_SIZE_OPTIONS}
                    showTotal={(total) => `${total} items`}
                    onChange={handlePagination}
                  />
                </div>
              </>
            )}
          </div>
        </div>

        {/* ================= REPORT PANEL ================= */}

        <div className="w-full minTabletlg:w-[350px] minTabletlg:max-w-[400px] shrink-0">
          <ReportPanel
            itemLabel="Kalma's"
            recentHeading="Recently Completed"
            emptyRecentText="No completed Kalma's yet"
            {...reportData}
            recentlyCompleted={recentlyCompleted}
          />
        </div>
      </div>

      {/* ================= BOTTOM INFORMATION BOX ================= */}

      <div
        className="w-full mt-auto flex items-center gap-4 rounded-[10px] px-5 py-[27px]"
        style={{
          background: 'rgba(241, 171, 22, 0.05)',
          border: '1px solid rgba(134, 134, 134, 0.2)',
        }}
      >
        {/* ICON */}
        <div
          className="shrink-0 rounded-full flex items-center justify-center"
          style={{
            width: 80,
            height: 80,
            background: 'rgba(241, 171, 22, 0.1)',
          }}
        >
          <CheckCircleOutlined
            style={{
              fontSize: 38,
              color: '#F1AB16',
            }}
          />
        </div>

        {/* TEXT */}
        <div className="flex flex-col gap-[8px] min-w-0">
          <h3
            className="m-0 font-bold text-[20px] leading-[16px]"
            style={{
              color: '#F1AB16',
              fontFamily: 'Roboto, sans-serif',
            }}
          >
            Keep learning your Kalma&apos;s daily
          </h3>

          <p
            className="m-0 font-normal text-[18px] leading-[16px]"
            style={{
              color: '#F1AB16',
              fontFamily: 'Roboto, sans-serif',
            }}
          >
            It brings you peace of mind and closeness to Allah
          </p>
        </div>
      </div>
    </div>
  );
}

export default KalmaTab;
