/* eslint-disable react/jsx-indent */
import { Col, Image, Row } from 'antd';
import React, { useEffect, useState } from 'react';
import useWindowSize from '../../../hooks/windowDimensions';
import SocialIcons from '../SocialIcons/SocialIcons';
import MissionSection from '../MissionSection/MissionSection';

function LmsFooter() {
  const [pageContentWidth, setPageContentWidth] = useState<number | null>(null);

  const { width } = useWindowSize();
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const el = document.querySelector('.pageContent') as HTMLElement | null;
    if (!el) return;

    const observer = new ResizeObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.contentRect) {
          setPageContentWidth(entry.contentRect.width);
        }
      });
    });

    observer.observe(el);

    // ✅ Consistent return, no ESLint warning
  }, []);

  // const contentWidth = pageContentWidth ?? width;

  const getImageSizeClass = () => {
    if (pageContentWidth && pageContentWidth < 673) return '!w-[100px] '; // Small for mobile

    // Bigger on large screens
    return '!w-[130px] !h-[80px]'; // Default
  };
  const yelloFlowerClass = () => {
    if (pageContentWidth && pageContentWidth < 673) return '!w-[220px] !left-[-40px] ';
    return '';
  };
  const MiddleColClass = () => {
    if (pageContentWidth && pageContentWidth < 673) return '!left-[85px] !ml-[120px]';
    return '';
  };
  const RightColClass = () => {
    if (pageContentWidth && pageContentWidth < 673) return '!ml-[130px]';
    return '';
  };
  const PurpleStar = () => {
    if (pageContentWidth && pageContentWidth < 673) return '!left-[85%]';
    return '';
  };
  const PurpleFlower = () => {
    if (pageContentWidth && pageContentWidth < 673) return '!h-[63px] !w-[63px]';
    return '';
  };

  return (
    // eslint-disable-next-line react/jsx-no-useless-fragment
    <>
      {width > 768 ? (
        <div className="border-2 rounded-md mb-[70px] relative w-full h-[300px] max-w-[1200px] mx-auto mt-[110px] p-4">
          {/* Background Images */}

          <div className="absolute right-0 top-[10px]  z-20 tabletlg:w-[120px] maxTabletlg:w-[100px] mr-[30px]">
            <Image src="/assets/images/Vector.png" preview={false} />
          </div>
          <div className={`${PurpleFlower()} absolute bottom-[20px] right-[20px]`}>
            <Image src="/assets/images/purpleFlower.png" preview={false} />
          </div>

          <div className="absolute top-[70px] left-[82%]">
            <Image src="/assets/images/cloud1.png" preview={false} />
          </div>

          <div className="absolute top-[55%] left-[92%]">
            <Image src="/assets/images/star.png" preview={false} />
          </div>

          <Row
            className="w-full flex justify-center items-center"
            gutter={[4, 4]}
          >
            <Col
              xxl={8}
              xl={8}
              lg={8}
              md={8}
              sm={24}
              xs={24}
              className="flex justify-center items-center flex-col relative  ml-[-100px] tabletlg:ml-[-80px]"
            >
              <div
                className={`${yelloFlowerClass()}  absolute top-[10px] left-[10px] w-[350px] maxTabletlg:w-[200px] maxTabletlg:left-[0px]`}
              >
                <Image src="/assets/images/yelloFlower.png" preview={false} />
              </div>
              <div className="flex flex-col items-center justify-center mt-[-80px] mb-[30px]">
                <div className="absolute left-[20%] tabletlg:w-[100px] ml-[-60px] mb-[30px] bg-[#FFFFFF] p-2 rounded-md rotate-[15deg] shadow-lg">
                  <Image
                    src="/assets/images/image2.png"
                    preview={false}
                    width={130}
                    height={80}
                    className="rounded-lg object-cover"
                  />
                </div>
                <div className="mt-[190px] ml-[-130px] bg-[#FFFFFF] p-2 rounded-md z-10 rotate-[-15deg] shadow-lg">
                  <Image
                    src="/assets/images/image1.png"
                    preview={false}
                    width={130}
                    height={80}
                    className="rounded-lg object-cover"
                  />
                </div>
                <div
                  className={`${PurpleStar()} absolute top-[10%] left-[60%]`}
                >
                  <Image src="/assets/images/star2.png" preview={false} />
                </div>
              </div>
            </Col>

            {/* Middle Column - Logo and Social Icons */}

            <Col
              xxl={8}
              xl={8}
              lg={8}
              md={8}
              sm={24}
              xs={24}
              className={`${MiddleColClass()}flex flex-col items-center justify-center  ml-[-100px] tabletlg:ml-[-50px]`}
            >
              <div className="tabletlg:ml-[-50px] ml-[-50px] maxTabletlg:ml-[-10px] flex flex-col items-center justify-center z-10">
                <div className="w-[169px] h-[40px] maxTabletlg:w-[120px]">
                <Image
                  src="/assets/images/logo.png"
                  alt="Logo"
                  preview={false}
                />
                </div>
                <div className="bg-gradient-to-r from-[#FA9303] to-[#fa93034b] w-[236px] h-[2px] my-3 tabletlg:w-[170px] maxTabletlg:w-[150px] z-30" />
                <SocialIcons />
              </div>
              <div className="absolute top-[130px] left-[165px]">
                <Image src="/assets/images/cloud2.png" preview={false} />
              </div>
            </Col>

            {/* Right Column - Mission Section */}
            <Col
              xxl={8}
              xl={8}
              lg={8}
              md={8}
              sm={24}
              xs={24}
              className="flex flex-col items-center justify-center ml-[-50px] left-[50px] tabletlg:ml-[-30px] tabletlg:mt-[50px]"
            >
              <div
                className={`${getImageSizeClass()} absolute top-[-55px] left-[10%] tabletlg:mt-[-50px] w-[150px]`}
              >
                <Image src="/assets/images/Vector1.png" preview={false} />
              </div>
              <div className="absolute top-[100%] left-[40%] mt-[5px]">
                <Image src="/assets/images/star2.png" preview={false} />
              </div>
              <MissionSection RightColClass={RightColClass()} />
            </Col>
          </Row>
        </div>
      ) : (
        <div className="lg:block w-full h-full">
          <div className="h-[700px] relative">
            <div className="flex justify-between mt-10">
              <div className="mb-[50px] p-[24px]">
                <MissionSection />
              </div>
              <div className="pt-[20px] absolute left-[65%] mobile:left-[60%]">
                <Image src="/assets/images/favicon1.png" preview={false} />
              </div>
              <div>
                <Image src="/assets/images/mobileIcon1.png" preview={false} />
                <div className="absolute top-6 right-4 z-10 mobilesm:w-[40px]">
                  <Image src="/assets/images/Group.png" preview={false} />
                </div>
                <div className="absolute top-0 right-8 mobilesm:h-[10px]">
                  <Image src="/assets/images/Line12.png" preview={false} />
                </div>
              </div>
            </div>
            <div className="flex relative">
              <Image src="/assets/images/mobileIcon2.png" preview={false} />
              <div className="left-[67%] top-[-40px] absolute  bg-[#FFFFFF] p-2 rounded-md rotate-[15deg] shadow-lg mobile:left-[50%]">
                <Image
                  src="/assets/images/image2.png"
                  preview={false}
                  width={130}
                  height={90}
                  className="object-cover"
                />
              </div>
              <div className="left-[54%] top-[60px] absolute  bg-[#FFFFFF] p-2 rounded-md rotate-[-15deg] shadow-lg mobile:left-[40%]">
                <Image
                  src="/assets/images/image1.png"
                  preview={false}
                  width={130}
                  height={90}
                  className="object-cover"
                />
              </div>
              <div className="flex justify-center flex-col gap-5 text-center items-center absolute top-[220px] left-[28%] mobile:left-[20%]">
                <Image
                  src="/assets/images/logo.png"
                  preview={false}
                  className="w-[213px] h-[50px]"
                />
                <div className="bg-gradient-to-r from-[#FA9303] to-[#fa93034b] w-[236px] h-[3px]" />
                <SocialIcons />
              </div>
            </div>
            <div className=" bottom-0 right-0 absolute">
              <Image src="/assets/images/Image3.png" preview={false} />
            </div>
            <div className="top-20 right-0 absolute mobile:w-[100px] ">
              <Image src="/assets/images/mobilelineshape.png" preview={false} />
            </div>
            <div className="absolute top-[55%] left-[97%]">
              <Image src="/assets/images/star.png" preview={false} />
            </div>
            <div className="absolute top-[20%] left-[97%]">
              <Image src="/assets/images/star.png" preview={false} />
            </div>
            <div className="absolute top-[85%] left-[87%]">
              <Image src="/assets/images/star.png" preview={false} />
            </div>
            <div className="absolute top-[75%] left-[7%]">
              <Image src="/assets/images/star.png" preview={false} />
            </div>
            <div className="absolute top-[45%] left-[57%]">
              <Image src="/assets/images/star.png" preview={false} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default LmsFooter;
