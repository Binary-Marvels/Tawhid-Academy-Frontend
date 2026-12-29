import { useMutation, useQueryClient } from 'react-query';
import { message } from 'antd';
import { addVerseBookmark, removeBookmarkverse } from '../services/mushaf';
import { QuranVerse } from '../interface/mushaf.interface';
import useMushafStore from '../store/mushafStore';

const useMushafBookmarks = () => {
  const queryClient = useQueryClient();
  const enrollmentId = useMushafStore((state) => state.enrollmentId);
  const bookmarkedVerses = useMushafStore((state) => state.bookmarkedVerses);
  const findBookmark = (verseKey: string) => bookmarkedVerses
    .find((bookmark) => bookmark.VerseKey === verseKey);

  const { mutate, isLoading } = useMutation(
    async ({ verseKey, verse }: { verseKey: string; verse?: QuranVerse }) => {
      const bookmark = findBookmark(verseKey);
      if (bookmark) return removeBookmarkverse(bookmark.id);
      if (!enrollmentId || !verse) return null;
      return addVerseBookmark(enrollmentId, {
        verseKey,
        chapterId: Number(verseKey.split(':')[0]),
        juzId: verse.juz_number,
        hizbId: verse.hizb_number,
        pageId: verse.pageId,
      });
    },
    {
      onSuccess: (res: any, { verseKey }) => {
        if (!res) return undefined;
        const isRemoved = !!findBookmark(verseKey);
        message.success(res?.message
          || (isRemoved ? 'Bookmark removed successfully' : 'Bookmark added successfully'));
        return Promise.all([
          queryClient.invalidateQueries('get-slot-by-id'),
          queryClient.invalidateQueries('bookmark-verses'),
        ]);
      },
      onError: (err: any) => {
        message.error(err?.response?.data?.message || 'Could not update bookmark');
      },
    },
  );

  const isBookmarked = (verseKey: string) => !!findBookmark(verseKey);
  const toggleBookmark = (verseKey: string, verse?: QuranVerse) => mutate({ verseKey, verse });

  return { isBookmarked, toggleBookmark, isUpdating: isLoading };
};

export default useMushafBookmarks;
