/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable max-len */
import React, { useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { useQuery, useMutation } from 'react-query';
import {
  Button, Image, message, Pagination, Spin, Tooltip,
} from 'antd';
import {
  ArrowLeftOutlined,
  CheckOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
  ExportOutlined,
} from '@ant-design/icons';
import {
  completeReadingLibraryBook,
  ProgressLibraryBook,
  startReadingLibraryBook,
} from '../../../services/library';
import { useStore } from '../../../store/store';

interface PDFState {
  currentPage: number;
  totalPages: number;
  bookmarkedPage: number | null;
  finished: boolean;
}

const isFirefox = typeof navigator !== 'undefined' && navigator.userAgent.toLowerCase().includes('firefox');

const MIN_ZOOM = 50;
const MAX_ZOOM = 300;
const ZOOM_STEP = 25;

function ReadBook() {
  const router = useRouter();
  const { id } = router.query;
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const userRole = useStore((state: any) => state.userRole);

  // 100 = fits screen width exactly; 125 = 25% wider than screen, etc.
  const [zoom, setZoom] = useState<number>(100);

  const [pdfState, setPdfState] = useState<PDFState>({
    currentPage: 1,
    totalPages: 0,
    bookmarkedPage: null,
    finished: false,
  });

  const { data, isLoading } = useQuery(
    ['reading-library-book', id],
    () => startReadingLibraryBook(Number(id)),
    {
      onSuccess: (res) => {
        const lastPage = res.lastReadPage > 0 ? res.lastReadPage : 1;
        setPdfState((prev) => ({
          ...prev,
          currentPage: lastPage,
          totalPages: res.totalPages ?? 0,
          bookmarkedPage: lastPage,
          finished: res?.book?.isCompleted ?? false,
        }));
      },
      onError: (err: any) => message.error(err?.response?.data?.message),
      enabled: !!id,
      refetchOnWindowFocus: false,
      cacheTime: 0,
      staleTime: 0,
      refetchOnMount: true,
    },
  );

  const { mutate: bookmarkMutate, isLoading: bookmarkLoading } = useMutation({
    mutationFn: () => ProgressLibraryBook(Number(id), Number(pdfState.currentPage)),
    onSuccess: ({ message: responseMessage }: { message: string }) => {
      setPdfState((prev) => ({ ...prev, bookmarkedPage: prev.currentPage }));
      message.success({
        content: responseMessage,
        style: { marginTop: '55px' },
      });
    },
    onError: (err: { response: { data: { message: string } } }) => {
      const errorMessage = err?.response?.data?.message || 'An error occurred';
      message.error({
        content: errorMessage,
        style: {
          width: 600,
          margin: 'auto',
          textAlign: 'center',
          marginTop: '55px',
        },
      });
    },
  });

  const { mutate: completeReadingMutate, isLoading: completeReadingLoading } = useMutation({
    mutationFn: () => completeReadingLibraryBook(Number(id)),
    onSuccess: ({ message: responseMessage }: { message: string }) => {
      setPdfState((prev) => ({ ...prev, finished: true }));
      message.success({
        content: responseMessage,
        style: { marginTop: '55px' },
      });
    },
    onError: (err: { response: { data: { message: string } } }) => {
      const errorMessage = err?.response?.data?.message || 'An error occurred';
      message.error({
        content: errorMessage,
        style: {
          width: 600,
          margin: 'auto',
          textAlign: 'center',
          marginTop: '55px',
        },
      });
    },
  });

  const pdfUrl = data?.file?.url ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/${data.file.url}` : null;

  const goToPage = (page: number) => {
    setPdfState((prev) => {
      if (page < 1 || (prev.totalPages > 0 && page > prev.totalPages)) return prev;
      return { ...prev, currentPage: page };
    });
  };

  const handleZoomIn = () => setZoom((prev) => Math.min(prev + ZOOM_STEP, MAX_ZOOM));
  const handleZoomOut = () => setZoom((prev) => Math.max(prev - ZOOM_STEP, MIN_ZOOM));

  const handleOpenInNewTab = () => {
    if (pdfUrl) {
      window.open(pdfUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const { currentPage, bookmarkedPage, finished } = pdfState;
  const isCurrentPageBookmarked = bookmarkedPage === currentPage;

  // Always FitH — the page always fits the iframe's width.
  // Zooming works by changing the iframe's width instead.
  const buildSrc = (url: string, page: number) => `${url}#toolbar=0&navpanes=0&page=${page}&view=FitH`;

  const renderPdfViewer = (url: string) => {
    const src = buildSrc(url, currentPage);

    const viewerStyle: React.CSSProperties = {
      width: '100%',
      height: '100%',
      border: 'none',
      display: 'block',
    };

    return (
      <div
        style={{
          width: `${zoom}%`,
          height: '100%',
          margin: '0 auto',
        }}
      >
        {isFirefox ? (
          <embed
            key={`${url}-p${currentPage}-z${zoom}`}
            src={src}
            type="application/pdf"
            style={viewerStyle}
          />
        ) : (
          <iframe
            key={`${url}-p${currentPage}-z${zoom}`}
            ref={iframeRef}
            src={src}
            allowFullScreen
            title="PDF Viewer"
            style={viewerStyle}
          />
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* ── Top Navbar ── */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-gray-200">
        <Button
          icon={<ArrowLeftOutlined />}
          onClick={() => setPdfState((prev) => ({ ...prev, currentPage: prev.currentPage - 1 }))}
          type="default"
          className="!flex !items-center !gap-1 !font-medium text-[#8E8E93] border-[#8E8E93] hover:!border-gray-400 hover:!text-gray-400"
          disabled={currentPage <= 1 || bookmarkLoading}
        >
          Previous Page
        </Button>

        {/* ── Custom PDF Controls ── */}
        <div className="flex items-center gap-2">
          <Tooltip title="Zoom Out">
            <Button
              icon={<ZoomOutOutlined />}
              onClick={handleZoomOut}
              disabled={zoom <= MIN_ZOOM}
              className="text-[#8E8E93] border-[#8E8E93] hover:!border-gray-400 hover:!text-gray-400"
            />
          </Tooltip>

          <Tooltip title="Reset to fit width">
            <span
              onClick={() => setZoom(100)}
              className="text-[#8E8E93] font-medium text-sm min-w-[48px] text-center select-none cursor-pointer"
            >
              {zoom}
              %
            </span>
          </Tooltip>

          <Tooltip title="Zoom In">
            <Button
              icon={<ZoomInOutlined />}
              onClick={handleZoomIn}
              disabled={zoom >= MAX_ZOOM}
              className="text-[#8E8E93] border-[#8E8E93] hover:!border-gray-400 hover:!text-gray-400"
            />
          </Tooltip>

          <Tooltip title="Open in New Tab">
            <Button
              icon={<ExportOutlined />}
              onClick={handleOpenInNewTab}
              className="text-[#8E8E93] border-[#8E8E93] hover:!border-gray-400 hover:!text-gray-400"
            />
          </Tooltip>
        </div>

        {userRole === 'STUDENT' && (
          <div className="flex items-center gap-2">
            <Tooltip title={isCurrentPageBookmarked ? 'Already Bookmarked' : 'Bookmark this page'}>
              <Button
                icon={(
                  <Image
                    src={
                      isCurrentPageBookmarked
                        ? '/assets/icons/bookmarkWhite.svg'
                        : '/assets/icons/bookmarkOutlined.svg'
                    }
                    preview={false}
                    className={`${!isCurrentPageBookmarked ? '!h-4 !w-4' : 'w-full'}`}
                  />
                )}
                onClick={() => bookmarkMutate()}
                className="!flex !items-center !justify-center !px-[5px] !py-[2px] !bg-[#029385] hover:!bg-[#029385]"
                disabled={bookmarkLoading || isCurrentPageBookmarked}
              />
            </Tooltip>

            <Button
              icon={finished ? <CheckOutlined /> : undefined}
              onClick={() => completeReadingMutate()}
              disabled={finished || completeReadingLoading}
              className="text-[#8E8E93] border-[#8E8E93] hover:!border-gray-400 hover:!text-gray-400 font-medium"
            >
              {finished ? 'Done' : 'Finish'}
            </Button>
          </div>
        )}

      </div>

      {/* ── PDF Viewer ── */}
      <div className="flex-1 flex items-stretch justify-center bg-gray-50">
        {isLoading || !pdfUrl ? (
          <div className="flex flex-col items-center justify-center gap-4 py-20 w-full">
            <Spin size="large" />
            <span className="text-gray-400 text-sm font-medium">Loading your book…</span>
          </div>
        ) : (
          <div
            ref={containerRef}
            className="w-full bg-white"
            style={{
              height: 'calc(100vh - 130px)',
              position: 'relative',
              overflowX: 'auto',
              overflowY: 'hidden',
            }}
          >
            {renderPdfViewer(pdfUrl)}
          </div>
        )}
      </div>

      {/* ── Pagination ── */}
      {pdfUrl && (
        <div className="flex items-center justify-center py-4 bg-white border-t border-gray-200">
          <Pagination
            current={currentPage}
            total={pdfState.totalPages || 100}
            pageSize={1}
            onChange={(page) => goToPage(page)}
            showSizeChanger={false}
          />
        </div>
      )}
    </div>
  );
}

export default ReadBook;
