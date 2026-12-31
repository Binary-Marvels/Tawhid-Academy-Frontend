/* eslint-disable react/no-unescaped-entities */
import { Image } from 'antd';
import React from 'react';
import { INVOICES_EMAIL, SUPPORT_EMAIL } from '../../utils/brand';

function Index() {
  return (
    <div
      style={{
        margin: 0,
        padding: 0,
        backgroundColor: '#f4f4f4',
      }}
    >
      <div
        style={{
          maxWidth: '600px',
          margin: '0 auto',
          backgroundColor: '#ffffff',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <Image
            preview={false}
            src="/assets/images/Policies_and_Terms.png"
            alt="Main Image"
            style={{ width: '100%', objectFit: 'cover' }}
          />
        </div>
        <div className="pb-[20px] px-[35px] text-[16px] font-normal leading-[1.5rem]">
          <div className="pb-4">
            <p className="terms_policy">
              Welcome to Tawhid Academy!
              {' '}
              <br />
              Important policies and procedures related to class cancellation,
              reschedule & payment of fees.
            </p>
          </div>
          <div className="pb-4">
            <h3 className="pb-4 terms_policy">Fees</h3>
            <ul className="pl-12">
              <li className="pb-[15px] terms_policy">
                The subscription fee is to be paid in advance before the
                sessions start and recurring monthly from the date of the first
                session.
              </li>
              <li className="pb-[15px] terms_policy">
                Fees must be paid in full; it cannot be paid in installments.
              </li>
              <li className="pb-[15px] terms_policy">
                Your timely payment is crucial for maintaining affordable rates
                for everyone. Kindly submit your fee.
              </li>
              <li className="pb-[15px] terms_policy">
                The fee cannot be refunded if the sessions have commenced.
              </li>
              <li className="pb-[15px] terms_policy">
                If you are unable to make payments due to financial hardship,
                please contact us at
                {' '}
                {INVOICES_EMAIL}
                .
              </li>
              <li className="pb-[15px] terms_policy">
                Tawhid Academy maintains a fund for sponsoring students who are
                going through financial hardship, and depending on your
                circumstances, funds can be allocated towards your fees.
              </li>
            </ul>
          </div>
          <div className="pb-4 ">
            <h3 className="pb-4 terms_policy">Class Cancellation or Reschedule</h3>
            <ul className="pl-12">
              <li className="terms_policy" style={{ paddingBottom: '15px' }}>
                Any sessions missed by the student can be covered up later.
                Please contact support to arrange your cover-up sessions.
              </li>
              <li className="terms_policy" style={{ paddingBottom: '15px' }}>
                Any sessions missed during the month will be carried forward to
                the next month. The missed sessions cannot be adjusted in the
                subscription in the form of a discount.
              </li>
              <li className="terms_policy" style={{ paddingBottom: '15px' }}>
                Any change in session must be informed at least 2 hours prior to
                the session. Cover-up will not be provided if notification is
                given afterward.
              </li>
            </ul>
          </div>
          <div className="pb-4">
            <h3 className="pb-4 terms_policy">Late Joining</h3>
            <ul className="pl-12">
              <li className="terms_policy" style={{ paddingBottom: '15px' }}>
                If the teacher has joined the session 10 minutes late, the
                student is eligible to take an additional cover-up session
                without any cost. If it is less than 10 minutes, the teacher
                will compensate for the missed minutes at the end of the session
                or in the next session.
              </li>
              <li className="terms_policy" style={{ paddingBottom: '15px' }}>
                If the student has joined late, they may not be eligible for
                extra minutes.
              </li>
            </ul>
          </div>
          <div className="pb-4">
            <h3 className="pb-4 terms_policy">Session Recording</h3>
            <ul className="pl-12">
              <li className="terms_policy" style={{ paddingBottom: '15px' }}>
                We record lessons to maintain high-quality standards,
                compliance, and to be observant of teaching methodologies. We
                are always up to date with security protocols and ensure that
                the students' online learning is hosted in a safe and secure
                environment.
              </li>
              <li className="terms_policy" style={{ paddingBottom: '15px' }}>
                Every student’s online security is paramount to us.
              </li>
              <li className="terms_policy" style={{ paddingBottom: '15px' }}>
                All our Zoom meeting links use encrypted passwords that are
                embedded in the lesson link provided.
              </li>
              <li className="terms_policy" style={{ paddingBottom: '15px' }}>
                The online tutors will lock the sessions once a student enters,
                making live learning classes safer and more secure. We
                constantly monitor our teachers' performance by using recordings
                for a range of metrics to enable us to improve the quality of
                our teaching experience and to deliver a tailored learning
                experience for our students.
              </li>
            </ul>
          </div>
          <div className="pb-4">
            <h3 className="pb-4 terms_policy">Teacher Absence Policy:</h3>
            <ul className="pl-12">
              <li className="terms_policy" style={{ paddingBottom: '15px' }}>
                In rare circumstances, a teacher might not be able to conduct a
                class (mitigating circumstances). In such cases, the support
                team will contact you to schedule a makeup lesson with a
                substitute teacher.
              </li>
            </ul>
          </div>
          <div className="pb-4">
            <h3 className="pb-4 terms_policy">Non-circumvention</h3>
            <ul className="pl-12">
              <li className="terms_policy" style={{ paddingBottom: '15px' }}>
                Students and parents must not bypass the platform by contacting
                their Tutor directly to arrange lessons through other methods
                (such as by phone, chat, other video platforms, or in person)
                during their registration period. Students should also refuse
                any such suggestions from the Tutor.
              </li>
            </ul>
          </div>
          <div className="flex flex-col gap-y-6 justify-center items-center">
            <div className="flex flex-row gap-x-3">
              <div className="flex justify-center items-center">
                <Image
                  preview={false}
                  src="/assets/images/footerLogo.png"
                  alt="Footer Image"
                  style={{ width: '150px' }}
                />
              </div>
              <div>
                <div className="flex items-center gap-x-1">
                  <span>
                    <Image
                      src="/assets/icons/phone-icon.png"
                      preview={false}
                      style={{ width: '15px' }}
                    />
                  </span>
                  <a href="tel:447480786660" style={{ textDecoration: 'none' }}>
                    <p
                      className="terms_policy"
                      style={{
                        color: '#1a6991',
                        fontSize: 'clamp(12px, 2vw, 14px)',
                      }}
                    >
                      +44-7480786660
                    </p>
                  </a>
                </div>
                <div className="flex items-center gap-x-1">
                  <span>
                    <Image
                      src="/assets/icons/whatsappIcon.png"
                      preview={false}
                      style={{ width: '15px' }}
                    />
                  </span>
                  <a
                    href="https://wa.me/447957373794"
                    style={{ textDecoration: 'none' }}
                  >
                    <p
                      className="terms_policy"
                      style={{
                        color: '#1a6991',
                        fontSize: 'clamp(12px, 2vw, 14px)',
                      }}
                    >
                      +44-7957373794
                    </p>
                  </a>
                </div>
                <div className="flex items-center gap-x-1">
                  <span>
                    <Image
                      src="/assets/icons/whatsappIcon.png"
                      preview={false}
                      style={{ width: '15px' }}
                    />
                  </span>
                  <a
                    href="https://wa.me/447568003947"
                    style={{ textDecoration: 'none' }}
                  >
                    <p
                      className="terms_policy"
                      style={{
                        color: '#1a6991',
                        fontSize: 'clamp(12px, 2vw, 14px)',
                      }}
                    >
                      +44-7568003947
                    </p>
                  </a>
                </div>
                <div className="flex items-center gap-x-1">
                  <span>
                    <Image
                      src="/assets/icons/email-icon.png"
                      preview={false}
                      style={{ width: '15px' }}
                    />
                  </span>
                  <a
                    href={`mailto:${SUPPORT_EMAIL}`}
                    style={{ textDecoration: 'none' }}
                  >
                    <p
                      className="terms_policy"
                      style={{
                        color: '#1a6991',
                        fontSize: 'clamp(12px, 2vw, 14px)',
                      }}
                    >
                      {SUPPORT_EMAIL}
                    </p>
                  </a>
                </div>
              </div>
            </div>
            <div>
              <h1
                className="text-center together_we_have"
                style={{
                  fontSize: 'clamp(24px, 2vw, 29px)',
                }}
              >
                "Together we can achieve more"
              </h1>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Index;
