import React from 'react';
import { Button, Modal } from 'antd';
import { CloseOutlined } from '@ant-design/icons';
import { QuranChapter } from '../../../services/quran.service';
import SurahName from '../Content/SurahName';
import TafsirContent from './TafsirContent';

function SurahInfoModal({ surah, onClose }: { surah: QuranChapter | null; onClose: () => void }) {
  return (
    <Modal
      rootClassName="mushaf-scrollbar"
      open={!!surah}
      onCancel={onClose}
      footer={null}
      width={1065}
      closable={false}
      style={{ maxWidth: '95vw' }}
      styles={{ content: { borderRadius: '12px', padding: 0 } }}
    >
      {surah && (
        <div className="w-full flex flex-col gap-[10px] pt-[35px] px-[24px] pb-[25px] mobile:pt-[20px] mobile:px-[12px] mobile:pb-[16px]">
          <div className="w-full flex flex-col gap-[25px]">
            <div className="w-full flex items-center justify-between gap-[15px]">
              <span className="text-[24px] leading-[30px] font-medium text-black">Surah Info</span>
              <Button
                type="text"
                aria-label="Close"
                onClick={onClose}
                className="!w-[32px] !h-[32px] !min-w-0 !p-0 !gap-0 !flex !items-center !justify-center !shrink-0 !rounded-[8px] !border-0 !shadow-none !bg-[rgba(241, 171, 22,0.3)] hover:!bg-[rgba(241, 171, 22,0.3)]"
              >
                <CloseOutlined className="text-[13px] text-[#F1AB16]" />
              </Button>
            </div>

            <div className="w-full flex flex-col gap-[20px]">
              <span className="block w-full h-0 border-0 border-t-[1px] border-solid border-[#959595] opacity-30" />
              <div className="w-full flex flex-col items-start gap-[5px] pl-[12px]">
                {/* this surah's name calligraphy (was a fixed Al-Fatihah image for every surah) */}
                <SurahName
                  surahNumber={surah.number}
                  arabicName={`سورة ${surah.name_arabic}`}
                  fontSize={64}
                  className="py-[5px]"
                />
                <div className="w-full flex flex-col">
                  <p className="m-0 text-[17px] leading-[21px] font-normal text-[#1E293B]">
                    {`Surah ${surah.name}`}
                  </p>
                  <p className="m-0 flex flex-wrap gap-x-[12px] text-[12px] leading-[21px] font-medium text-[#1E293B]">
                    <span>{`Ayahs: ${surah.verses_count}`}</span>
                    {surah.revelation_place && (
                      <span>{`Revelation Place: ${surah.revelation_place}`}</span>
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* the surah's real info (themes, background) in English / Urdu / Arabic */}
          <TafsirContent surahId={surah.number} alignTabWithBadge={false} />
        </div>
      )}
    </Modal>
  );
}

export default SurahInfoModal;
