import React from 'react';
import { CopyOutlined } from '@ant-design/icons';
import { Button, Image } from 'antd';

export default function ReferralCard() {
  return (
    <div
      className="flex flex-col justify-center items-center w-full bg-white rounded-[20px]"
      style={{
        boxSizing: 'border-box',
        padding: '15px 32px 19px',
        gap: 10,
        minHeight: 300,
        border: '1px solid #8E8E93',
      }}
    >
      <div className="flex flex-col items-center w-full" style={{ gap: 10 }}>
        {/* Image */}
        <Image
          src="/assets/images/refer-friend.svg"
          alt="Refer a Friend"
          width={160}
          height={177}
          preview={false}
          style={{
            objectFit: 'contain',
          }}
        />

        <div className="flex flex-col items-center w-full" style={{ gap: 4 }}>
          {/* Title */}
          <div className="flex justify-center items-center w-full" style={{ opacity: 0.75 }}>
            <span
              style={{
                fontFamily: 'Roboto, sans-serif',
                fontWeight: 500,
                fontSize: 22,
                lineHeight: '22px',
                textAlign: 'center',
                color: '#000000',
              }}
            >
              Get Your free $10 Credit
            </span>
          </div>

          <div className="flex flex-row justify-center items-end w-full" style={{ gap: 10 }}>
            <div className="flex flex-col items-start flex-1" style={{ gap: 3 }}>
              <div style={{ opacity: 0.75 }}>
                <span
                  style={{
                    fontFamily: 'Roboto, sans-serif',
                    fontWeight: 400,
                    fontSize: 12,
                    lineHeight: '16px',
                    color: '#000000',
                  }}
                >
                  Referral Code
                </span>
              </div>

              <div
                className="flex flex-row justify-between items-center w-full bg-white"
                style={{
                  boxSizing: 'border-box',
                  padding: '7px 10px',
                  gap: 6,
                  height: 31,
                  border: '1px solid #D1D1D6',
                  borderRadius: 4.5,
                }}
              >
                <span
                  style={{
                    fontFamily: 'Roboto, sans-serif',
                    fontWeight: 400,
                    fontSize: 12,
                    lineHeight: '10px',
                    color: '#575759',
                    flex: 1,
                  }}
                >
                  Enter referral code
                </span>
                <CopyOutlined style={{ color: '#4C535F', fontSize: 12 }} />
              </div>
            </div>

            <Button
              className="flex justify-center items-center shrink-0 cursor-pointer"
              style={{
                boxSizing: 'border-box',
                padding: '6px 10px',
                gap: 10,
                width: 119,
                height: 31,
                background: '#F79029',
                border: '1px solid #F79029',
                borderRadius: 4.5,
                boxShadow: 'none',
              }}
            >
              <span
                style={{
                  fontFamily: 'Roboto, sans-serif',
                  fontWeight: 500,
                  fontSize: 14,
                  lineHeight: '16px',
                  color: '#FFFFFF',
                }}
              >
                Share
              </span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
