import React from 'react';
import { Button, Image } from 'antd';
import { ICON_BUTTON } from '../../../utils/mushaf.constants';
import useMushafBookmarks from '../../../hooks/useMushafBookmarks';
import { QuranVerse } from '../../../interface/mushaf.interface';
import useMushafStore from '../../../store/mushafStore';

function BookmarkButton({ verseKey, verse }: { verseKey: string; verse?: QuranVerse }) {
  const { isBookmarked, toggleBookmark, isUpdating } = useMushafBookmarks();
  const bookmarked = isBookmarked(verseKey);
  // bookmarks belong to a student's Mushaf enrollment: none outside a session
  // (Mushaf Course), where clicking it did nothing
  const hasEnrollment = useMushafStore((state) => !!state.enrollmentId);
  if (!hasEnrollment && !bookmarked) return null;

  return (
    <Button
      type="text"
      className={ICON_BUTTON}
      aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark'}
      aria-pressed={bookmarked}
      disabled={isUpdating}
      onClick={() => toggleBookmark(verseKey, verse)}
    >
      <Image
        preview={false}
        src={bookmarked ? '/assets/icons/bookmark-filled.svg' : '/assets/icons/bookmark.svg'}
        alt=""
        width={11}
        height={14}
      />
    </Button>
  );
}

BookmarkButton.defaultProps = {
  verse: undefined,
};

export default BookmarkButton;
