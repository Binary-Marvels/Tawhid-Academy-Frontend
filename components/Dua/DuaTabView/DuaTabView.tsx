/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useRef, useState } from 'react';
import { Empty, Spin } from 'antd';
import { useInfiniteQuery } from 'react-query';
import ActionButtons from './ActionButtons';
import DuaKalmaView from '../../Shared/DuaKalmaView/DuaKalmaView';
import { getSessionDuas } from '../../../services/dua.service';
import { baseurl } from '../../../utils/axios';

const TAKE = 10;

function DuaTabView({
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
  // demo sessions: the teacher shows the duas, but nothing is recorded (a demo has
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
    refetch: duasRefetch,
  } = useInfiniteQuery(
    ['get-all-duas', search],
    ({ pageParam = 0 }) => getSessionDuas({
        skip: pageParam,
        take: TAKE,
        studentId,
        search: search || undefined,
      }),
    {
      refetchOnWindowFocus: false,
      keepPreviousData: true,
      getNextPageParam: (lastPage, allPages) => {
        const currentItems = lastPage?.duas || [];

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

  const allAttempts = data?.pages?.flatMap((page: any) => page?.duas || []) ?? [];

  const items = allAttempts?.map((dua: any) => {
      const attempt = dua?.DuaAttempts?.[0] ?? null;
      const imageSrc = dua?.Image?.url
        ? `${baseurl()}/${dua.Image.url.replace(/\\/g, '/')}`
        : '/assets/icons/dua.svg';
      return {
        id: dua.id,
        title: dua.title,
        arabic: dua.arabic,
        translation: dua.translation,
        subtitle: dua?.subtitle ?? null,
        transliteration: dua?.transliteration ?? null,
        audioUrl: dua?.Audio?.url
          ? `${baseurl()}/${dua.Audio.url.replace(/\\/g, '/')}`
          : null,
        imageSrc,
        position: dua?.position ?? null,
        status: attempt?.status ?? null,
        completedAt: attempt?.completedAt ?? null,
        isRetake: attempt?.isRetake ?? false,
        duaAttemptId: attempt?.id ?? null,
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

  // On open, go to the most recently completed dua, loading more pages until it is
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
    const el = document.getElementById(`dua-item-${scrollToId.current}`);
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
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Dua's Assigned" />
        </div>
      </div>
    );
  }

  return (
    <DuaKalmaView
      kind="dua"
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
          currentDua={selected}
          slotId={slotId}
          refetch={refetch}
          duasRefetch={duasRefetch}
        />
      )}
    />
  );
}

export default DuaTabView;
