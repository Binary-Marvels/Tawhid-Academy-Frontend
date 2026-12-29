/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useRef, useState } from 'react';
import { Empty, Spin } from 'antd';
import { useInfiniteQuery } from 'react-query';
import ActionButtons from './ActionButtons';
import DuaKalmaView from '../../Shared/DuaKalmaView/DuaKalmaView';
import { getSessionKalmas } from '../../../services/kalma.service';
import { baseurl } from '../../../utils/axios';

const TAKE = 10;

function KalmaTabView({
  studentId,
  lessonAttemptId,
  slotId,
  refetch,
  viewOnly = false,
}: {
  studentId: number;
  lessonAttemptId: any;
  // Mushaf sessions have no lesson attempt: progress is saved against the session
  // eslint-disable-next-line react/require-default-props
  slotId?: number | string;
  refetch: any;
  // demo sessions: the teacher shows the kalmas, but nothing is recorded (a demo has
  // no lesson attempt, which the backend needs to save progress)
  // eslint-disable-next-line react/require-default-props
  viewOnly?: boolean;
}) {
  const [searchText, setSearchText] = useState<string>('');
  const [search, setSearch] = useState<string>('');

  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchText.trim()), 400);
    return () => clearTimeout(timer);
  }, [searchText]);

  const {
    data,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isPreviousData,
    refetch: kalmasRefetch,
  } = useInfiniteQuery(
    ['get-all-kalmas', search],
    ({ pageParam = 0 }) => getSessionKalmas({
        skip: pageParam,
        take: TAKE,
        studentId,
        search: search || undefined,
      }),
    {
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

  // the count from the API is of the search results; the header and "3 / 6" show all
  const fullTotal = useRef<number>(0);
  if (!search && !isPreviousData && data?.pages?.[0]?.count !== undefined) {
    fullTotal.current = data.pages[0].count;
  }

  const allAttempts = data?.pages?.flatMap((page: any) => page?.kalmas || []) ?? [];

  const items = allAttempts?.map((kalma: any) => {
      const attempt = kalma?.KalmaAttempts?.[0] ?? null;
      const imageSrc = kalma?.Image?.url
        ? `${baseurl()}/${kalma.Image.url.replace(/\\/g, '/')}`
        : '/assets/icons/kalma.svg';
      return {
        id: kalma.id,
        title: kalma.title,
        arabic: kalma.arabic,
        translation: kalma.translation,
        subtitle: kalma?.subtitle ?? null,
        transliteration: kalma?.transliteration ?? null,
        audioUrl: kalma?.Audio?.url
          ? `${baseurl()}/${kalma.Audio.url.replace(/\\/g, '/')}`
          : null,
        imageSrc,
        position: kalma?.position ?? null,
        status: attempt?.status ?? null,
        completedAt: attempt?.completedAt ?? null,
        isRetake: attempt?.isRetake ?? false,
        kalmaAttemptId: attempt?.id ?? null,
        lessonAttemptId: attempt?.lessonAttemptId ?? lessonAttemptId,
      };
    }) || [];

  const [tabSelectedId, setTabSelectedId] = useState<number | undefined>(undefined);
  const didInitialSelect = useRef(false);
  const scrollToId = useRef<number | undefined>(undefined);
  // The API says which one was completed last; if it does not (older server), fall back
  // to the latest completion among the loaded items.
  const apiLastCompleted = data?.pages?.[0]?.lastCompletedId;
  const loadedLastCompleted = items
    .filter((item: any) => item.status === 'COMPLETED')
    .sort((a: any, b: any) => (
      new Date(b.completedAt || 0).getTime() - new Date(a.completedAt || 0).getTime()
    ))[0]?.id;
  const lastCompletedId = apiLastCompleted === undefined
    ? loadedLastCompleted ?? null
    : apiLastCompleted;

  // On open, go to the most recently completed kalma, loading more pages until it is
  // loaded. If none is completed, start at the first.
  useEffect(() => {
    if (didInitialSelect.current || !data) return;
    const pick = (id: number, scroll = true) => {
      didInitialSelect.current = true;
      if (scroll) scrollToId.current = id;
      setTabSelectedId(id);
    };
    if (!lastCompletedId) {
      if (items.length) pick(items[0].id, false);
      return;
    }
    if (items.some((item: any) => item.id === lastCompletedId)) {
      pick(lastCompletedId);
    } else if (hasNextPage) {
      if (!isFetchingNextPage) fetchNextPage();
    } else if (items.length) {
      pick(items[0].id, false);
    }
  }, [data, items.length, hasNextPage, isFetchingNextPage]);

  useEffect(() => {
    if (!didInitialSelect.current || !items.length || tabSelectedId === undefined) return;
    if (!items.some((item: any) => item.id === tabSelectedId)) setTabSelectedId(items[0].id);
  }, [search, items.length]);

  useEffect(() => {
    if (scrollToId.current === undefined) return;
    const el = document.getElementById(`kalma-item-${scrollToId.current}`);
    if (el) {
      el.scrollIntoView({ block: 'center' });
      scrollToId.current = undefined;
    }
  }, [tabSelectedId, items.length]);

  const selectedId = tabSelectedId;

  const selected = items?.find((item: any) => item?.id === selectedId);

  if (isLoading) {
    return (
      <div className="w-full h-full flex justify-center items-center py-10">
        <Spin />
      </div>
    );
  }

  if (!items?.length && !search) {
    return (
      <div className="w-full h-full flex flex-col overflow-hidden bg-white rounded-[10px]">
        <div className="flex-1 flex justify-center items-center">
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Kalma's Assigned" />
        </div>
      </div>
    );
  }

  return (
    <DuaKalmaView
      kind="kalma"
      items={items}
      total={fullTotal.current || items.length}
      selectedId={selectedId}
      onSelect={(id) => setTabSelectedId(id)}
      searchText={searchText}
      onSearchChange={setSearchText}
      hasNextPage={hasNextPage}
      isFetchingNextPage={isFetchingNextPage}
      fetchNextPage={() => fetchNextPage()}
      actionButton={!viewOnly && selected && (
        <ActionButtons
          currentKalma={selected}
          slotId={slotId}
          refetch={refetch}
          kalmasRefetch={kalmasRefetch}
        />
      )}
    />
  );
}

export default KalmaTabView;
