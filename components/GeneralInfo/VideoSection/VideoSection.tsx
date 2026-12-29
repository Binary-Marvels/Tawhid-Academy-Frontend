import { Button, Empty, Image } from 'antd';
import React, { useRef, useState, useEffect } from 'react';

function VideoSection({ videoUrl }: { videoUrl: string }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isHovering, setIsHovering] = useState<boolean>(false); // Track hover state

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
      {videoUrl ? (
        <>
          <div className="text-[12px] flex justify-center items-center text-[white] font-[700] mb-[8px] absolute z-[100] top-[30px] bg-[#131926] w-[60px] h-[35px] rounded-[24px] left-4">
            <p className="text-[#FFFFFF] text-[12px] font-[700]">{formatTime(currentTime)}</p>
          </div>
          <div
            className="py-4"
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
          >
            {videoUrl && (
              <div className="w-full h-[397px] bg-white rounded-b-[10px] flex justify-start items-center">
                <div className="w-full h-full max-w-[723px] relative">
                  <video
                    ref={videoRef}
                    // width="600"
                    controls
                    className="rounded-lg flex justify-center !w-full mt-[10px] relative h-[397px]"
                  >
                    <source src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${videoUrl}`} type="video/mp4" />
                    <track
                      kind="captions"
                      src="/assets/videos/company_captions.vtt"
                      srcLang="en"
                      label="English"
                    />
                  </video>
                  {isHovering && (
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
              </div>
            )}

            {/* Show button when hovering or video is playing */}
          </div>
        </>
      ) : (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Video" />
      )}
    </div>
  );
}

export default VideoSection;
