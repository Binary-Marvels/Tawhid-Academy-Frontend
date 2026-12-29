/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react/require-default-props */
import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import {
 Button, Spin, Empty, Image, Input,
} from 'antd';
import { useInfiniteQuery, useQuery } from 'react-query';
import { CheckOutlined, LeftOutlined, SearchOutlined } from '@ant-design/icons';
import { getKalmas, getKalmasByStudentId, KalmaItem } from '../../../services/kalma.service';
import { baseurl } from '../../../utils/axios';
import { getLoginUser } from '../../../utils/loginUser';
import useStudentStore from '../../../store/studentStore';

const ARABIC_STYLE: React.CSSProperties = {
  fontFamily: 'Amiri, serif',
  direction: 'rtl',
};

const DETAIL_BOX_STYLE: React.CSSProperties = {
  background: 'rgba(255, 183, 37, 0.07)',
  border: '1px solid #FFB725',
};

const TAKE = 10;

function ViewKalma() {
  const router = useRouter();
  const isStudent = router.query.student;
  const { loginUserRole, loginUserData } = getLoginUser();
  const selectedStudentId = useStudentStore((state: any) => state.selectedStudentId);
  const studentId = loginUserRole === 'STUDENT' ? loginUserData?.id : selectedStudentId;
  const [tabSelectedId, setTabSelectedId] = useState<number | undefined>(undefined);
  const [arabicFontSize, setArabicFontSize] = useState<number>(22);
  // How many student items are currently revealed (client-side "pagination")
  const [visibleCount, setVisibleCount] = useState<number>(TAKE);
  const [searchText, setSearchText] = useState<string>('');
  const [search, setSearch] = useState<string>('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchText.trim());
      setVisibleCount(TAKE);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchText]);

  const handleZoomIn = () => setArabicFontSize((prev: any) => Math.min(prev + 4, 60));
  const handleZoomOut = () => setArabicFontSize((prev: any) => Math.max(prev - 4, 14));

  const forStudent = loginUserRole === 'STUDENT' || isStudent === 'true';

  // Non-student: server-side paginated infinite query (unchanged behavior)
  const {
    data: infiniteData,
    isLoading: isInfiniteLoading,
    fetchNextPage,
    hasNextPage: hasNextPageInfinite,
    isFetchingNextPage,
  } = useInfiniteQuery(
    ['get-all-kalmas', studentId, search],
    ({ pageParam = 0 }) => getKalmas({ skip: pageParam, take: TAKE, search: search || undefined }),
    {
      enabled: !forStudent,
      refetchOnWindowFocus: false,
      keepPreviousData: true,
      getNextPageParam: (lastPage, allPages) => {
        const currentItems = lastPage?.kalmas || [];

        if (currentItems.length < TAKE) {
          return undefined;
        }

        return allPages.length * TAKE;
      },
    },
  );

  // Student: fetch the full list once, "Load More" just reveals more of it locally
  const {
    data: studentData,
    isLoading: isStudentLoading,
  } = useQuery(
    ['get-all-kalmas-student', studentId],
    () => getKalmasByStudentId({ studentId }),
    {
      enabled: forStudent && !!studentId,
      refetchOnWindowFocus: false,
    },
  );

  const isLoading = forStudent ? isStudentLoading : isInfiniteLoading;

  const allStudentItems: KalmaItem[] = studentData?.kalmas ?? [];
  const matchingStudentItems = search
    ? allStudentItems.filter((item) => (
      (item.title || '').toLowerCase().includes(search.toLowerCase())
    ))
    : allStudentItems;

  const items: KalmaItem[] = forStudent
    ? matchingStudentItems.slice(0, visibleCount)
    : (infiniteData?.pages?.flatMap((page) => page?.kalmas || []) ?? []);

  const hasNextPage = forStudent
    ? visibleCount < matchingStudentItems.length
    : hasNextPageInfinite;

  const handleLoadMore = () => {
    if (forStudent) {
      setVisibleCount((prev) => prev + TAKE);
    } else {
      fetchNextPage();
    }
  };

  const routerId = Array.isArray(router.query.id) ? router.query.id[0] : router.query.id;

  // Tab mode: state is source of truth. Set default to first item when data loads.
  useEffect(() => {
    if (items.length && tabSelectedId === undefined) {
      setTabSelectedId(items[0].id);
    }
  }, [items.length, tabSelectedId]);

  // Page mode: URL is source of truth — derive selectedId directly from routerId
  const pageId = routerId ? Number(routerId) : items[0]?.id;
  const selectedId = pageId;

  const selected = items.find((k) => k.id === selectedId) ?? items[0];

  const listRef = useRef<HTMLDivElement>(null);
  const activeIndex = items.findIndex((k) => k.id === selectedId);

  useEffect(() => {
    const container = listRef.current;
    if (!container || activeIndex < 0) return;
    const itemTop = activeIndex * 88;
    const itemBottom = itemTop + 74;
    const { scrollTop, clientHeight } = container;
    if (itemTop < scrollTop || itemBottom > scrollTop + clientHeight) {
      container.scrollTop = itemTop - (clientHeight - 74) / 2;
    }
  }, [activeIndex]);

  const handleSelect = (id: number) => {
    router.replace(`/kalmas/view-kalma?id=${id}`, undefined, {
      shallow: true,
      scroll: false,
    });
  };

  if (isLoading) {
    return (
      <div className="w-full h-full flex justify-center items-center py-10">
        <Spin />
      </div>
    );
  }

  if (!items.length && !search) {
    return (
      <div className="w-full h-full flex justify-center items-center py-10">
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Kalma's Found" />
      </div>
    );
  }

  const listItems = items.map((kalma, index) => {
    const isActive = kalma.id === selectedId;
    const isDone = kalma.KalmaAttempts?.[0]?.status === 'COMPLETED';
    let arabicColor = isActive ? '#5C5E64' : '#FFB725';
    let cardBackground = '#FFFFFF';
    let cardBorder = '#E5E3E3';
    if (isActive) {
      cardBackground = 'rgba(255, 183, 37, 0.10)';
      cardBorder = '#FFB725';
    }
    if (isDone) {
      cardBackground = 'rgba(0, 210, 0, 0.12)';
      cardBorder = '#00D200';
      arabicColor = '#000000';
    }
    return (
      <Button
        key={kalma.id}
        onClick={() => handleSelect(kalma.id)}
        className="w-full shrink-0 rounded-[10px] flex items-center justify-between cursor-pointer text-left transition-all duration-150 outline-none focus:outline-none"
        style={{
          height: '74px',
          padding: '12px 17px',
          background: cardBackground,
          border: `1px solid ${cardBorder}`,
          boxShadow: isActive ? `0 0 0 2px ${isDone ? '#00D200' : '#FFB725'}55` : 'none',
        }}
      >
        <div className="flex items-center gap-[15px] min-w-0 flex-1">
          <div
            className="shrink-0 rounded-[5px] flex items-center justify-center"
            style={{
              width: '40px',
              height: '39px',
              background: isDone ? '#00D200' : '#FFB725',
            }}
          >
            {isDone ? (
              <CheckOutlined title="Completed" aria-label="Completed" className="!text-white !text-[20px]" />
            ) : (
              <span
                style={{
                  fontFamily: 'Roboto, sans-serif',
                  fontWeight: 500,
                  fontSize: '20px',
                  color: '#fff',
                  lineHeight: 1,
                }}
              >
                {forStudent ? allStudentItems.findIndex((x) => x.id === kalma.id) + 1 : index + 1}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-[7px] min-w-0">
            <p
              className="m-0 truncate"
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontWeight: 400,
                fontSize: '14px',
                lineHeight: '17px',
                color: '#000',
              }}
            >
              {kalma.title}
            </p>
            <p
              className="m-0 truncate"
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontWeight: 400,
                fontSize: '12px',
                lineHeight: '15px',
                color: '#858585',
              }}
            >
              {kalma.arabic}
            </p>
          </div>
        </div>

        <p
          className="m-0 ml-3 shrink-0 truncate"
          style={{
            ...ARABIC_STYLE,
            fontWeight: 700,
            fontSize: '18px',
            lineHeight: '35px',
            color: arabicColor,
            maxWidth: '140px',
            textAlign: 'right',
          }}
        >
          {kalma.arabic}
        </p>
      </Button>
    );
  });

  const zoomControls = (
    <div className="flex items-center justify-end gap-2">
      <Button
        onClick={handleZoomOut}
        className="w-8 h-8 rounded-full flex items-center justify-center !text-white font-bold text-lg leading-none transition-opacity hover:opacity-80 active:opacity-60"
        style={{
          background: 'linear-gradient(94.19deg, #FBB540 12.55%, #F79029 95.97%)',
          border: 'none',
          cursor: 'pointer',
        }}
        title="Zoom Out"
      >
        −
      </Button>
      <span
        className="text-xs font-medium text-[#858585]"
        style={{ fontFamily: 'Montserrat, sans-serif', minWidth: '36px', textAlign: 'center' }}
      >
        {arabicFontSize}
        px
      </span>
      <Button
        onClick={handleZoomIn}
        className="w-8 h-8 rounded-full flex items-center justify-center !text-white font-bold text-lg leading-none transition-opacity hover:opacity-80 active:opacity-60"
        style={{
          background: 'linear-gradient(94.19deg, #FBB540 12.55%, #F79029 95.97%)',
          border: 'none',
          cursor: 'pointer',
        }}
        title="Zoom In"
      >
        +
      </Button>
    </div>
  );

  const text = selected?.arabic || '';

  const match = text.match(/^([\u0600-\u06FF\sًٌٍَُِّْ،؛؟]+)(.*)$/);

  const arabicText = match?.[1]?.trim() || '';
  const englishText = match?.[2]?.trim() || '';

  const detailContent = selected && (
    <div className="flex flex-col gap-[25px]">
      <h2
        className="m-0"
        style={{
          fontFamily: 'Roboto, sans-serif',
          fontWeight: 500,
          fontSize: '24px',
          lineHeight: '1.3',
          color: '#2F2F2F',
        }}
      >
        {selected.title}
      </h2>

      <div className="relative w-full">
        <Image
          src={
            selected?.Image?.url
              ? `${baseurl()}/${selected.Image.url.replace(/\\/g, '/')}`
              : '/assets/icons/dua.svg'
          }
          alt={selected.title}
          width={190}
          height={190}
          preview={false}
          wrapperStyle={{
            float: 'left',
            marginRight: '16px',
            marginBottom: '10px',
            shapeOutside: 'margin-box',
          }}
          style={{ borderRadius: '10px', objectFit: 'cover' }}
          className="shrink-0"
        />

        <p
          className="m-0 w-full break-words font-bold text-[#2B3032] text-right"
          style={{ ...ARABIC_STYLE, fontSize: `${arabicFontSize}px`, lineHeight: '1.8' }}
        >
          {arabicText}
        </p>

        {englishText && (
          <p
            className="m-0 w-full break-words font-bold text-[#2B3032] text-left"
            style={{ ...ARABIC_STYLE, fontSize: `${arabicFontSize}px`, lineHeight: '1.8' }}
          >
            {englishText}
          </p>
        )}

        <div style={{ clear: 'both' }} />
      </div>

      <p
        className="m-0"
        style={{
          fontFamily: 'Montserrat, sans-serif',
          fontWeight: 400,
          fontSize: '15px',
          lineHeight: '24px',
          color: '#5C5E64',
        }}
      >
        {selected.translation}
      </p>
    </div>
  );

  const bismillahHeader = (
    <div
      className="w-full shrink-0 flex items-center justify-center relative overflow-hidden"
      style={{
        height: '110px',
        background: 'linear-gradient(94.19deg, #FBB540 12.55%, #F79029 95.97%)',
      }}
    >
      <LeftOutlined
        className="absolute top-[45px] left-3 text-white cursor-pointer"
        onClick={() => router.back()}
      />
      <Image
        src="/assets/images/bismillah.svg"
        alt="Bismillah"
        preview={false}
        wrapperStyle={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
        }}
        style={{ maxWidth: '80vw', height: '70px', objectFit: 'contain' }}
      />
    </div>
  );

  return (
    <div className="w-full h-full flex flex-col overflow-hidden bg-white rounded-[10px]">
      {bismillahHeader}
      <div className="flex-1 min-h-0 overflow-y-auto tabletminSm:overflow-hidden flex flex-col tabletminSm:flex-row p-3 tabletminSm:p-[20px] gap-4 tabletminSm:gap-[20px]">
        <div
          ref={listRef}
          className="w-full tabletminSm:w-[300px] minTabletlg:w-[446px] shrink-0 flex flex-col gap-[14px] overflow-y-auto tablet:max-h-[338px]"
        >
          <Input
            allowClear
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            prefix={<SearchOutlined />}
            placeholder="Search kalma by title"
            className="shrink-0 !h-[44px] !rounded-[10px]"
          />
          {!listItems.length && (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Kalma's found" />
          )}
          {listItems}
          {hasNextPage && (
            <Button
              loading={forStudent ? false : isFetchingNextPage}
              onClick={handleLoadMore}
              className="w-full"
              style={{
                height: '44px',
                borderRadius: '10px',
                border: '1px solid #FFB725',
                color: '#FFB725',
                fontWeight: 600,
              }}
            >
              {!forStudent && isFetchingNextPage ? 'Loading...' : 'Load More'}
            </Button>
          )}
        </div>
        <div className="w-full shrink-0 tabletminSm:shrink tabletminSm:flex-1 flex flex-col gap-[14px] tabletminSm:min-h-0">
          <div
            className="rounded-[10px] tabletminSm:overflow-y-auto"
            style={{ ...DETAIL_BOX_STYLE, padding: '35px 20px' }}
          >
            {detailContent}
          </div>
          {zoomControls}
        </div>
      </div>
    </div>
  );
}

export default ViewKalma;
