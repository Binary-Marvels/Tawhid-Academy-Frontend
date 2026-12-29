import React, { useMemo, useState } from 'react';
import {
 Button, Empty, message, Spin,
} from 'antd';
import { useInfiniteQuery, useMutation, useQueryClient } from 'react-query';
import { MushafAudioTrack } from '../../../interface/mushaf.interface';
import MushafAudioPlayer from '../Content/MushafAudioPlayer';
import BookmarkCard from './BookmarkCard';
import { getBookmarkverses, removeBookmarkverse } from '../../../services/mushaf';
import useMushafStore from '../../../store/mushafStore';

const PAGE_SIZE = 10;

function BookmarksTab({
  onOpenVerse,
  enrollmentId,
  canRemove = true,
}: {
  // the session opens a clicked bookmark in the mushaf; the student dashboard does not
  onOpenVerse?: (verseKey: string) => void;
  enrollmentId: number | null;
  // false: bookmarks can be played but not removed (a student's own dashboard)
  canRemove?: boolean;
}) {
  const [audioTrack, setAudioTrack] = useState<MushafAudioTrack | null>(null);
  const [playRequest, setPlayRequest] = useState(0);
  const queryClient = useQueryClient();

  // bookmarked verses come with the translation chosen in Settings
  const translations = useMushafStore((state) => state.selectedTranslationIds);
  const wordLanguage = useMushafStore((state) => state.wordByWordLanguage);
  const queryKey = ['bookmark-verses', enrollmentId, translations, wordLanguage];

  const {
 data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage,
} = useInfiniteQuery(
      queryKey,
      // ({ pageParam = 1 }) => getBookmarkverses(enrollmentId, pageParam),
      ({ pageParam = 0 }) => getBookmarkverses({
          enrollmentId,
          skip: pageParam,
          take: PAGE_SIZE,
          translations,
        }),
      {
        enabled: enrollmentId !== null,
        refetchOnWindowFocus: false,

        getNextPageParam: (lastPage) => (typeof lastPage?.nextFrom === 'number' ? lastPage.nextFrom : undefined),
      },
    );

  const {
    mutate: removeBookmark,
    isLoading: isRemovingBookmark,
  } = useMutation(removeBookmarkverse, {
    onSuccess: (res: any) => {
      message.success(res?.message || 'Bookmark removed successfully');
      queryClient.invalidateQueries(queryKey);
      queryClient.invalidateQueries('get-slot-by-id');
    },
    onError: (err: any) => {
      message.error(
        err?.response?.data?.message || 'Failed to remove bookmark',
      );
    },
  });

  // flatten every page into one list of QuranVerse objects
  const items = useMemo(() => data?.pages?.flatMap((page) => page?.verses ?? []) ?? [], [data]);

  const handleRemove = (bookmarkId: number) => {
    removeBookmark(bookmarkId);
  };

  if (isLoading) {
    return (
      <div className="w-full flex justify-center py-[40px]">
        <Spin />
      </div>
    );
  }
  if (isError) {
    return (
      <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Could not load bookmarked ayahs" />
    );
  }
  if (!items.length) {
    return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No bookmarked ayahs yet" />;
  }

  return (
    <div className="mushaf-scrollbar w-full flex flex-col">
      <div
        className="w-full grid content-start gap-[16px] tabletminSm:gap-[24px]"
        style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 320px), 1fr))' }}
      >
        {items.map((item) => (
          <BookmarkCard
            key={item.verse.verse_key}
            verse={item.verse}
            completedAt={item.completedAt}
            onRemove={canRemove ? () => handleRemove(item.id) : undefined}
            onOpen={onOpenVerse ? () => onOpenVerse(item.verse.verse_key) : undefined}
            onPlay={(track) => {
              setAudioTrack(track);
              setPlayRequest((request) => request + 1);
            }}
          />
        ))}
      </div>

      {hasNextPage && (
        <div className="w-full flex justify-center pt-[20px]">
          <Button
            loading={isFetchingNextPage}
            disabled={isFetchingNextPage || isRemovingBookmark}
            onClick={() => fetchNextPage()}
          >
            Load more
          </Button>
        </div>
      )}

      {audioTrack && (
        <div className="sticky bottom-0 z-10 mt-[12px] shrink-0 border-t border-solid border-[#E2E8F0] bg-white shadow-[0px_-4px_12px_rgba(15,23,42,0.08)]">
          <MushafAudioPlayer
            key={playRequest}
            track={audioTrack}
            onClose={() => setAudioTrack(null)}
            embedded
            scope="bookmarks"
          />
        </div>
      )}
    </div>
  );
}

BookmarksTab.defaultProps = {
  onOpenVerse: undefined,
  canRemove: true,
};

export default BookmarksTab;
