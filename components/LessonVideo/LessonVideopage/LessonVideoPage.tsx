import {
  Button, Image, Spin,
} from 'antd';
import React, { useRef, useState, useEffect } from 'react';
import useLessonStore from '../../../store/lesson.store';

function LessonVideoPage() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isHovering, setIsHovering] = useState<boolean>(false);

  const lessonData = useLessonStore((s: any) => s.lessonData);
  const isLoading = useLessonStore((s: any) => s.isLoading);
  useEffect(() => {
    if (lessonData?.data?.LessonVideo?.url) {
      setVideoUrl(`${process.env.NEXT_PUBLIC_BACKEND_URL}/${lessonData.data.LessonVideo.url}`);
    }
  }, [lessonData]);

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  useEffect(() => {
    const videoElement = videoRef.current;
    if (videoElement) {
      videoElement.addEventListener('timeupdate', handleTimeUpdate);
    }

    return () => {
      if (videoElement) {
        videoElement.removeEventListener('timeupdate', handleTimeUpdate);
      }
    };
  }, []);

  const formatTime = (time: number): string => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const togglePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <div className="relative">
      {/* <p>Video</p> */}
      <div className="text-[12px] flex justify-center items-center text-[white] font-[700] mb-[8px] absolute z-[100] top-[10px] bg-[#131926] w-[60px] h-[35px] rounded-[24px] left-4">
        <p className="text-[#FFFFFF] text-[12px] font-[700]">
          {formatTime(currentTime)}
        </p>
      </div>
      <Spin spinning={isLoading}>
        <div
          className="relative"
          onMouseEnter={() => setIsHovering(true)}
          onMouseLeave={() => setIsHovering(false)}
        >
          {videoUrl && (
            <video
              ref={videoRef}
              width="600"
              controls
              className="border-[2px] rounded-lg flex justify-center !w-full mt-[10px] relative h-[calc(100vh-270px)]"
            >
              <source src={videoUrl} type="video/mp4" />
              <track
                kind="captions"
                src="/assets/videos/company_captions.vtt"
                srcLang="en"
                label="English"
              />
            </video>
          )}

          {/* Show button when hovering or video is playing */}
          {(isHovering) && (
            <Button
              onClick={togglePlayPause}
              className="absolute top-[50%] left-[50%] transform -translate-x-[50%] -translate-y-[50%] bg-[#ffff] text-white text-2xl font-bold rounded-full border-none w-[50px] h-[50px] flex items-center justify-center z-[200]"
            >
              {isPlaying ? (
                <Image
                  preview={false}
                  src="/assets/images/pause.png"
                  alt="Pause Icon"
                  className="w-[20px] h-[20px] cursor-pointer"
                />
              ) : (
                <Image
                  preview={false}
                  src="/assets/images/play.png"
                  alt="Play Icon"
                  className="w-[20px] h-[20px] cursor-pointer"
                />
              )}
            </Button>
          )}
        </div>
      </Spin>
    </div>
  );
}

export default LessonVideoPage;
