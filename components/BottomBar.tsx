"use client";

import Image from "next/image";
import Link from "next/link";
import notificationIcon from "@/public/bell.svg";
import profileIcon from "@/public/profile.svg";
import homeIcon from "@/public/home.svg";
import notificationFilledIcon from "@/public/notificationsFilled.svg";
import profileFilledIcon from "@/public/profileFilled.svg";
import homeFilledIcon from "@/public/homeFilled.svg";
import { useState, useEffect } from "react";
import { useContext } from "react";
import { UserContext } from "@/context/UserContext";
import { usePathname, useSearchParams } from "next/navigation";

const BottomBar = () => {
  const { userInfo, hasNewNotifications } = useContext(UserContext);
  const [fullPath, setFullPath] = useState("");

  const Buttons: button[] = [
    {
      icon: homeIcon,
      iconFilled: homeFilledIcon,
      text: "Home",
      link: "/home",
    },
    {
      icon: notificationIcon,
      iconFilled: notificationFilledIcon,
      text: "Notifications",
      link: "/notifications",
    },
    {
      icon: profileIcon,
      iconFilled: profileFilledIcon,
      text: "Profile",
      link: `/profile`,
    },
  ];

  const [buttons, setButtons] = useState<button[]>(Buttons);

  interface button {
    icon: string;
    iconFilled: string;
    text: string;
    link: string;
  }

  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const Buttons: button[] = [
      {
        icon: homeIcon,
        iconFilled: homeFilledIcon,
        text: "Home",
        link: "/home",
      },
      {
        icon: notificationIcon,
        iconFilled: notificationFilledIcon,
        text: "Notifications",
        link: "/notifications",
      },
      {
        icon: profileIcon,
        iconFilled: profileFilledIcon,
        text: "Profile",
        link: `/profile`,
      },
    ];
    setButtons(Buttons);
    const path = window.location.pathname + window.location.search;
    setFullPath(path);
  }, [userInfo?.id, pathname, searchParams]);

  const [selected, setSelected] = useState("");

  useEffect(() => {
    const activeButton = buttons.find((button) => button.link === fullPath);
    if (activeButton) {
      setSelected(activeButton.text);
    } else {
      setSelected("");
    }
  }, [fullPath, userInfo?.id, buttons]);
  return (
    <>
      <div className="w-full lg:hidden fixed h-[97px] bottom-0 bg-white/30 backdrop-blur-sm z-[99] rounded-t-xl"></div>
      <nav
        aria-label="Primary"
        className="lg:hidden fixed border border-quaternary drop-shadow-xl bg-neutral left-0 right-0 bottom-[1%] max-w-[280px] w-[95%] h-[75px] mx-auto flex items-center justify-between gap-3 p-3 rounded-2xl z-[100]"
      >
        {Buttons.map((item, index) => {
          const isSelected = selected === item.text;
          return (
            <Link
              key={index}
              href={item.link}
              aria-current={isSelected ? "page" : undefined}
              aria-label={
                item.text === "Notifications" && hasNewNotifications
                  ? "Notifications, new"
                  : item.text
              }
              className={`min-w-[48px] min-h-[48px] w-full flex items-center justify-center`}
              onClick={() => setSelected(item.text)}
            >
              <span
                className={`flex items-center relative rounded-xl gap-1 border-2 border-transparent hover:border-[#141E46] ${
                  isSelected ? "bg-[#141E46] scale-1 self-start" : "bg-neutral"
                } p-2 w-[48px] h-[48px]`}
              >
                <Image
                  src={isSelected ? item.iconFilled : item.icon}
                  alt=""
                  width={30}
                  height={30}
                  className="mx-auto w-full h-full"
                ></Image>
                {item.text === "Notifications" && (
                  <span
                    className={`px-1.5 py-0.5 ${hasNewNotifications === true ? "bg-[#b91c1c]" : "bg-primaryStrong"} text-neutral absolute rounded-md text-[11px] leading-none font-semibold left-4 top-4`}
                  >
                    NEW
                  </span>
                )}
              </span>
            </Link>
          );
        })}
      </nav>
    </>
  );
};

export default BottomBar;
