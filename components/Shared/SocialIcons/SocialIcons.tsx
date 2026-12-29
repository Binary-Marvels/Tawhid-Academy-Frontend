/* eslint-disable jsx-a11y/alt-text */
import { Image } from "antd";
import React from "react";

function SocialIcons() {
    const socialLinks = {
      mobilefacebook: "https://www.facebook.com/mytutorhub.co",
      mobileInstagram: "https://www.facebook.com/mytutorhub.co",
      mobileTikTok: "https://www.tiktok.com/@mytutorhub",
    };

    return (
      <div className="flex items-center gap-[28px] justify-center">
        {Object?.entries(socialLinks)?.map(([icon, link]) => (
          <a
            key={icon} // Added key prop for better React performance
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="flex justify-center items-center w-[30px] h-[30px] cursor-pointer"
          >
            <Image
              src={`/assets/icons/${icon}.svg`}
              preview={false}
              height={30}
              width={40}
            />
          </a>
            ))}
      </div>
    );
}

export default SocialIcons;
