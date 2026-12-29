/* eslint-disable @next/next/no-img-element */
import React, { useEffect, useState } from 'react';
import { Image } from 'antd';

// Design canvas: 1200 x 720
// x / y = pixel offset from the CENTER of the stage (negative x = left, negative y = up)
// w = fixed pixel width
const illustrations = [
  {
    src: '/assets/icons/login/loginHat.svg', x: -260, y: -130, w: 150,
  },
  {
    src: '/assets/icons/login/cubeBoy.svg', x: -408, y: -120, w: 48,
  },
  {
    src: '/assets/icons/login/bulbBoy.svg', x: -480, y: -20, w: 115,
  },
  {
    src: '/assets/icons/login/cubeGirl.svg', x: 228, y: -130, w: 80,
  },
  {
    src: '/assets/icons/login/Bulb.svg', x: 400, y: -90, w: 83,
  },
  {
    src: '/assets/icons/login/girlCube.svg', x: 456, y: 14, w: 72,
  },
  {
    src: '/assets/icons/login/loginBooks.svg', x: -475, y: 180, w: 204,
  },
  {
    src: '/assets/icons/login/loginBoy.svg', x: -312, y: 140, w: 300,
  },
  {
    src: '/assets/icons/login/Girl.svg', x: 324, y: 140, w: 300,
  },
  {
    src: '/assets/icons/login/girlGlobe.svg', x: 466, y: 190, w: 110,
  },
  {
    src: '/assets/icons/login/girlPlant.svg', x: 535, y: 205, w: 82,
  },
];

// Bottom features — apne SVG paths yahan update kar lein
const features = [
  {
    icon: '/assets/icons/login/expertTutors.svg',
    title: 'Expert Tutors',
    description: 'Learn from the best',
  },
  {
    icon: '/assets/icons/login/smartLearning.svg',
    title: 'Smart Learning',
    description: 'Study personalized your way',
  },
  {
    icon: '/assets/icons/login/trackProgress.svg',
    title: 'Track progress',
    description: 'Achieve more every day.',
  },
];

const STAGE_W = 1200;
const STAGE_H = 720;

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const updateScale = () => {
      const s = Math.min(
        window.innerWidth / STAGE_W,
        window.innerHeight / STAGE_H,
      );
      setScale(s);
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  return (
    <div
      className='auth-page h-screen overflow-hidden flex items-center justify-center
        bg-[url("/assets/icons/login/loginBG.svg")]
        bg-cover bg-center bg-no-repeat'
    >
      {/* Fixed-size stage — everything is positioned inside this one box */}
      <div
        className="auth-stage relative shrink-0"
        style={{
          width: STAGE_W,
          height: STAGE_H,
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
        }}
      >
        {/* Logo */}
        <div className="auth-logo absolute left-1/2 top-14 -translate-x-1/2 z-20 Login-logo">
          <Image src="/assets/icons/login/logo.svg" preview={false} />
        </div>

        {/* Illustrations — pinned in px from stage center, never move */}
        <div className="absolute inset-0 z-30 pointer-events-none block tablet:hidden">
          {illustrations.map((item) => (
            <img
              key={item.src}
              src={item.src}
              alt=""
              className="absolute object-contain select-none pointer-events-none"
              style={{
                left: `calc(50% + ${item.x}px)`,
                top: `calc(50% + ${item.y}px)`,
                width: item.w,
                transform: 'translate(-50%, -50%)',
              }}
            />
          ))}
        </div>

        {/* Form — centered in the same stage */}
        <div className="auth-form absolute inset-0 z-20 flex items-center justify-center px-4">
          {children}
        </div>

        {/* Bottom features — stage ke andar, sab ke saath scale hota hai */}
        <div
          className="auth-features absolute bottom-4 left-1/2 -translate-x-1/2 z-20 w-full
            flex flex-row tablet:flex-col items-center justify-center
            gap-0 tablet:gap-4 px-4"
        >
          {features.map((item, index) => (
            <React.Fragment key={item.title}>
              {index > 0 && (
                <div className="auth-feature-divider block tablet:hidden w-px h-14 bg-gray-400/40 mx-12" />
              )}
              <div className="flex items-center gap-4">
                <div className="shrink-0 w-14 h-14 rounded-full bg-white/80 flex items-center justify-center shadow-sm">
                  <img
                    src={item.icon}
                    alt=""
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <p className="!mb-0 text-[16px] font-bold text-gray-900 leading-tight whitespace-nowrap">
                    {item.title}
                  </p>
                  <p className="!mb-0 text-[13px] text-gray-700 leading-snug max-w-[170px]">
                    {item.description}
                  </p>
                </div>
              </div>
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}
