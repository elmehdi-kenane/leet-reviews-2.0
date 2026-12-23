"use client";

import Image from "next/image";
import notificationIcon from "@/public/bell.svg";
import profileIcon from "@/public/profile.svg";
import homeIcon from "@/public/home.svg";
import notificationFilledIcon from "@/public/notificationsFilled.svg";
import profileFilledIcon from "@/public/profileFilled.svg";
import homeFilledIcon from "@/public/homeFilled.svg";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useContext } from "react";
import { UserContext } from "@/context/UserContext";
import { usePathname, useSearchParams } from "next/navigation";

const SideBar = () => {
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
    <nav
      aria-label="Primary"
      className="max-lg:hidden select-none flex flex-col items-center gap-3 fixed z-[100] w-[60px] py-2 mt-[100px] bg-neutral rounded-xl rounded-l-none border border-quaternary border-l-0"
    >
      {buttons.map((item, index) => {
        const isSelected = selected === item.text;
        return (
          <Link
            key={index}
            href={item.link === "/profile" ? `/profile` : item.link}
            aria-current={isSelected ? "page" : undefined}
            aria-label={
              item.text === "Notifications" && hasNewNotifications
                ? "Notifications, new"
                : item.text
            }
            className={`w-full flex items-center justify-center min-h-[48px]`}
            onClick={() => {
              setSelected(item.text);
            }}
          >
            <span
              className={`flex items-center rounded-xl gap-1 relative border-2 border-transparent hover:border-secondary ${
                isSelected && "bg-secondary"
              } w-[80%] min-w-[48px] h-[48px] p-2`}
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
  );
};

export default SideBar;
