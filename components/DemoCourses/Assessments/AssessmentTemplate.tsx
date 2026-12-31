/* eslint-disable import/prefer-default-export */
/* eslint-disable no-unsafe-optional-chaining */

// Template for the assessment scorecard
 const AssessmentTemplate = ({ answers, studentName }: { answers: any[];studentName:string }) => {
  const BASE_URL = typeof window !== "undefined" ? window.location.origin : "";

  const renderStars = (rating: number, max = 5) => Array.from({ length: max }, (_, i) => {
      const isFilled = i < rating;
      return `
      <img
        style="
          display: inline-block;
          vertical-align: middle;
          margin-right: 2px;
        "
        src="${BASE_URL}/assets/icons/${isFilled ? "filledStar" : "star"}.png"
        width="18"
        height="18"
        alt="${isFilled ? "★" : "☆"}"
      />
    `;
    }).join("");

  return `
  <!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Assessment Scorecard</title>
  </head>
  <body style="margin: 0; padding: 0; background-color: #f4f6f8">
    <table
      style="
        border-spacing: 0;
        border-collapse: collapse;
        width: 100%;
        max-width: 600px;
        margin: 0 auto;
        background-color: #ffffff !important;
        font-family: 'Inter', 'Roboto', 'Helvetica Neue', Arial, sans-serif;
      "
      role="presentation"
    >
      <tr>
        <td>
          <table
            style="
              border-spacing: 0;
              width: 100%;
              max-width: 600px;
              margin: 0 auto;
              background-color: #ffffff;
            "
            role="presentation"
          >
            <!-- Header -->
            <tr>
              <td style="padding: 20px" align="center">
                <img
                  style="display: block; max-width: 100%; max-height: 50px"
                  src="${BASE_URL}/assets/images/logo.png"
                  alt="Tawhid Academy"
                />
              </td>
            </tr>

            <!-- Hero -->
            <tr>
              <td class="hero">
                <img
                  style="display: block; max-width: 100%"
                  src="${BASE_URL}/assets/images/assessmentHeader.png"
                  alt="Your Assessment Scorecard"
                />
              </td>
            </tr>

            <!-- Content -->
            <tr>
              <td
                style="
                  padding: 25px 20px;
                  color: #000;
                  font-size: 16px;
                  line-height: 1.4;
                  text-align: center;
                "
              >
                <div style="padding-left: 10px; text-align: start">
                  <p style="line-height: 0px">Dear ${studentName},</p>
                </div>
                <p>
                  Thank you for attending our demo session with Tawhid Academy. We
                  hope you found it insightful and beneficial.
                </p>

                <p>
                  We're committed to providing high-quality Quranic education
                  tailored to your needs. Here is the result of your assessment.
                </p>

                <hr />

                <div
                  style="
                    font-size: 22px;
                    font-weight: 700;
                    margin: 17px auto;
                    color: rgb(16, 111, 71);
                    text-align: center;
                  "
                >
                  Your Assessment Scorecard
                </div>

                ${answers
                  ?.map(
                    (answer) => `${
                        answer?.questionType === "RATING"
                          ? `
                <!-- Scorecard -->
                <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:14px;">
  <tr>
    <!-- Bullet -->
    <td width="16" valign="top" style="font-weight:700;padding-top:3px;">
      •
    </td>

    <!-- Question -->
    <td valign="top" style="padding-right:10px;">
      <div style="font-size:16px;font-weight:700;line-height:1.4; text-align: left;">
        ${answer?.findQuestion}
      </div>
    </td>

    <!-- Stars -->
    <td valign="top" align="right" style="white-space:nowrap;padding-top:2px;">
      ${renderStars(answer?.ratingValue || 0)}
    </td>
  </tr>
</table>
                `
                          : `
                <!-- Questions -->
                <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:14px;">
  <tr>
    <!-- Bullet -->
    <td width="16" valign="top" style="font-weight:700;padding-top:3px;">
      •
    </td>

    <!-- Question + Answer -->
    <td colspan="2" valign="top" align="left">
      <strong
                    class="score-label"
                    style="font-size: 16px; font-weight: 700"
                    >${answer?.findQuestion}:</strong>
                  ${answer?.textAnswer}
    </td>
  </tr>
</table>
                `
                      } `,
                  )
                  .join("")}

                <hr />

                <p>
                  This scorecard provides a snapshot of your current abilities.
                  Our tutors will use this information to create a personalized
                  learning plan to help you improve in each area.
                </p>
                <p style="text-align: center; padding: 5px">
                  <a
                    href="#"
                    style="
                      color: rgb(16, 111, 71);
                      text-decoration: none;
                      font-size: 22px;
                      font-weight: 700;
                      display: inline-block;
                    "
                    >Next Steps</a
                  >
                </p>

                <p>
                  To continue your journey with us, we invite you to schedule a
                  follow-up consultation. During this session, we'll discuss
                  your scorecard in detail and create a customized learning path
                  to achieve your goals. You can contact us to schedule your
                  consultation.
                </p>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td
                style="
                  background-color: rgb(23, 42, 39);
                  color: #ffffff;
                  font-size: 12px;
                  text-align: center;
                  padding: 15px;
                "
              >
                You are receiving this email because you attended a demo session
                with Tawhid Academy.
                <br />
                © 2026 Tawhid Academy. All rights reserved.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
  `;
};

export { AssessmentTemplate };
