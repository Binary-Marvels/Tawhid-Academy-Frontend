/* eslint-disable @typescript-eslint/no-use-before-define */
/* eslint-disable consistent-return */
/* eslint-disable max-len */
/* eslint-disable no-new */

import React, { useRef, useEffect, useState } from 'react';
import {
  Button, Dropdown, Empty, Tooltip,
} from 'antd';
import {
  InfoCircleOutlined,
  MoreOutlined,
  FullscreenOutlined,
  FullscreenExitOutlined,
  DownloadOutlined,
} from '@ant-design/icons';

import { SpecialZoomLevel, Viewer, Worker } from '@react-pdf-viewer/core';
import '@react-pdf-viewer/core/lib/styles/index.css';

import { useStore } from '../../../store/store';

const IFRAME_HEIGHT = 600;

function SlideDeck({
  slideDeckUrl,
  noOfSlides,
}: {
  slideDeckUrl: string;
  noOfSlides: number;
}) {
  const role = useStore((state: any) => state.userRole);

  const wrapperRef = useRef<HTMLDivElement>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // ------------------ EFFECTS ------------------

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);
  useEffect(() => {
    setCurrentPage(1);
  }, [slideDeckUrl]);

  // ------------------ HELPERS ------------------

  const extractIframeSrc = (input: string): string | null => {
    if (!input) return null;
    if (!input.includes('<iframe')) return input;
    const match = input.match(/src=["']([^"']+)["']/i);
    return match ? match[1] : null;
  };

  const isPdf = (url: string) => /\.pdf$/i.test(url);
  const isPpt = (url: string) => /\.(ppt|pptx)$/i.test(url);
  const isGoogleSlides = (url: string) => url.includes('docs.google.com/presentation');

  const isValidUrl = (url: string) => {
    if (!url) return false;
    try {
      new URL(url);
      return true;
    } catch {
      return (
        url?.startsWith('/')
        || url?.startsWith('./')
        || url?.startsWith('../')
      );
    }
  };

  const iframeSrc = extractIframeSrc(slideDeckUrl);

  // ------------------ DOWNLOAD ------------------

  const handleDownload = async () => {
    const src = iframeSrc;
    if (!src) return;

    if (isGoogleSlides(src)) {
      const downloadUrl = src.replace('/edit', '/export/pdf');
      window.open(downloadUrl, '_blank');
      return;
    }

    try {
      const response = await fetch(src);
      const blob = await response.blob();

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = src.split('/').pop() || 'slide-deck';

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch {
      window.open(src, '_blank');
    }
  };

  const isDownloadableGoogleSlide = (url: string) => {
    if (url.includes('/presentation/d/e/')) return false;
    return true;
  };

  const isGoogleSlide = (url: string) => {
    if (url.includes('/presentation/')) return false;
    return true;
  };

  // ------------------ FULLSCREEN ------------------

  const handleFullScreen = () => {
    const wrapper = wrapperRef?.current;
    if (!wrapper) return;

    if (!document.fullscreenElement) {
      wrapper.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  };

  // ------------------ PDF VIEWER ------------------

  const renderPdfViewer = (src: string) => (
    <div style={{ height: '100%' }}>
      <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js">
        <Viewer
          fileUrl={src}
          defaultScale={SpecialZoomLevel.PageWidth}
          onDocumentLoad={(e) => {
            setNumPages(e.doc.numPages);
          }}
          onPageChange={(e) => {
            setCurrentPage(e.currentPage + 1);
          }}
        />
      </Worker>
    </div>
  );

  // ------------------ IFRAME VIEWER ------------------

  const getIframeSrc = (url: string) => {
    if (isGoogleSlides(url)) return url.replace('/view', '/present');
    if (isPpt(url)) return `https://docs.google.com/gview?url=${encodeURIComponent(url)}&embedded=true`;
    return url;
  };

  const containerHeight = isFullscreen ? '100vh' : `${IFRAME_HEIGHT}px`;

  const menu = {
    items: [
      {
        key: 'fullscreen',
        label: isFullscreen ? 'Exit Full Screen' : 'Enter Full Screen',
        onClick: handleFullScreen,
      },
    ],
  };

  // ------------------ UI ------------------

  return (
    <div ref={wrapperRef} style={{ position: 'relative' }}>
      {/* Toolbar */}
      <div
        className="flex items-center gap-2 px-4 py-2 bg-blue-50 border w-full"
        style={isFullscreen ? {
          position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10,
        } : {}}
      >
        <InfoCircleOutlined />
        <span className="text-sm">
          Use&nbsp;
          <b>←</b>
          &nbsp;and&nbsp;
          <b>→</b>
          &nbsp;keys to navigate slides.
          Press&nbsp;
          <b>Esc</b>
          &nbsp;to exit full screen.
        </span>

        <div className="flex items-center gap-1 ml-auto">
          {iframeSrc && isGoogleSlide(iframeSrc) && (
            <Button size="small" className="!bg-transparent">
              {`Current Page: ${currentPage}`}
            </Button>
          )}

          <Button size="small" className="!bg-transparent">
            {numPages || noOfSlides
              ? `Total Slides: ${numPages || noOfSlides}`
              : 'Slide Deck'}
          </Button>

          <Tooltip title={isFullscreen ? 'Exit' : 'Fullscreen'}>
            <Button
              icon={
                isFullscreen ? (
                  <FullscreenExitOutlined />
                ) : (
                  <FullscreenOutlined />
                )
              }
              size="small"
              onClick={handleFullScreen}
            />
          </Tooltip>

          {(role === 'ADMIN' || role === 'LMS_MANAGER')
            && iframeSrc
            && isDownloadableGoogleSlide(iframeSrc) && (
              <Tooltip title="Download">
                <Button
                  icon={<DownloadOutlined />}
                  size="small"
                  onClick={handleDownload}
                />
              </Tooltip>
            )}
        </div>

        <Dropdown menu={menu} trigger={['click']}>
          <Button icon={<MoreOutlined />} />
        </Dropdown>
      </div>

      {/* Viewer */}
      <div
        style={{
          width: '100%',
          height: containerHeight,
          overflow: 'hidden',
          background: '#fff',
        }}
      >
        {(() => {
          if (!iframeSrc || !isValidUrl(iframeSrc)) {
            return (
              <div className="flex items-center justify-center w-full h-full">
                <Empty description="No Slide Deck Found" />
              </div>
            );
          }
          if (isPdf(iframeSrc)) {
            return renderPdfViewer(iframeSrc);
          }
          return (
            <iframe
              src={getIframeSrc(iframeSrc)}
              style={{
                width: '100%',
                height: '100%',
                border: 'none',
              }}
              title="Slide Deck Viewer"
            />
          );
        })()}
      </div>
    </div>
  );
}

export default SlideDeck;
