import Image from "next/image";
import Link from "next/link";
import CustomizedTooltip from "./CustomizedTooltip";
import { useModalFocus } from "@/hooks/useModalFocus";
import linkedInIcon from "@/public/LInkedInIcon.svg";
import CompanyCityIcon from "@/public/CompanyCityIcon.svg";
import ContractTypeIcon from "@/public/ContractTypeIcon.svg";
import WorkLocationIcon from "@/public/WorkLocationIcon.svg";
import ProgressCheckIcon from "@/public/ProgressCheckIcon.svg";
import saveIcon from "@/public/save-icon.svg";
import saveFilledIcon from "@/public/save-filled-icon.svg";
// import unSaveIcon from "@/public/un-save-icon.svg";
import { useEffect } from "react";
import { useState, useRef, useContext } from "react";
import { accountsArr } from "@/app/(protected)/settings/utils";
import {
  FeedbackInterface,
  employmentDetailInterface,
  commentInterface,
  voteInterface,
  saveInterface,
} from "@/lib/types";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { RefObject } from "react";
import { ScrollContext } from "@/context/ScrollContext";
import AnonymousIcon from "@/public/AnonymousIcon.svg";
import link from "@/public/link-green.svg";
import arrowDown from "@/public/dislike.svg";
import arrowDownFilled from "@/public/dislike-filled.svg";
import arrowUp from "@/public/like.svg";
import arrowUpFilled from "@/public/like-filled.svg";
import { UserContext } from "@/context/UserContext";
import { tooltipClasses } from "@mui/material/Tooltip";
import pusherClient from "@/lib/pusher";

const getExperienceRateIcon = (experienceRate: number) => {
  const icons = [
    "/VeryPoorLight.svg",
    "/PoorLight.svg",
    "/AverageLight.svg",
    "/GoodLight.svg",
    "/ExcellentLight.svg",
  ];
  return icons[experienceRate - 1];
};

type votesCounterType = {
  up: number;
  down: number;
};

enum vote {
  NONE,
  UP,
  DOWN,
}

const getExperienceRateText = (experienceRate: number) => {
  const texts = ["VeryPoor", "Poor", "Average", "Good", "Excellent"];
  return texts[experienceRate - 1];
};

export const FeedbackCard = ({ feedback }: { feedback: FeedbackInterface }) => {
  const searchParams = useSearchParams();

  const { scrollableRef } = useContext(ScrollContext);
  const feedbackId = searchParams.get("feedbackId");

  const scrollPosition = useRef(0);
  const [isExpandFeedbackCard, setIsExpandFeedbackCard] = useState(
    feedbackId === feedback.id ? true : false,
  );

  useEffect(() => {
    const preserveScrollPosition = () => {
      if (!scrollableRef || !scrollableRef.current) return;
      if (!isExpandFeedbackCard) {
        scrollableRef.current.scrollTo(0, scrollPosition.current);
      } else {
        scrollPosition.current = scrollableRef.current.scrollTop;
      }
    };
    preserveScrollPosition();
  }, [isExpandFeedbackCard]);

  let upVotesLength = 0;
  let downVotesLength = 0;

  if (feedback.votes) {
    upVotesLength = feedback.votes.filter(
      (vote: voteInterface) => vote.isUp === true,
    ).length;
    downVotesLength = feedback.votes.filter(
      (vote: voteInterface) => vote.isUp === false,
    ).length;
  }

  const [votesCounter, setVotesCounter] = useState<votesCounterType>({
    up: upVotesLength,
    down: downVotesLength,
  });
  const [SelectedVote, setSelectedVote] = useState(vote.NONE);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (feedbackId === feedback.id) setIsExpandFeedbackCard(true);
  }, [feedbackId, feedback.id]);

  const userContext = useContext(UserContext);

  useEffect(() => {
    if (feedback.saves) {
      const userSave = feedback.saves.find(
        (save: saveInterface) => save.authorId === userContext.userInfo?.id,
      );

      setIsSaved(userSave === undefined ? false : true);
    }
    if (feedback.votes) {
      const userVote = feedback.votes.find(
        (vote: voteInterface) => vote.authorId === userContext.userInfo?.id,
      );

      setSelectedVote(
        userVote === undefined
          ? vote.NONE
          : userVote.isUp === true
            ? vote.UP
            : vote.DOWN,
      );
    }
  }, [userContext.userInfo?.id]);

  const [PreviewFeedbackCardPosition, setPreviewFeedbackCardPosition] =
    useState({ top: 0, left: 0 });
  const PreviewFeedbackCardRef = useRef<HTMLDivElement>(null);
  const expandTriggerRef = useRef<HTMLButtonElement>(null);
  const expandedDialogRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useModalFocus({
    isOpen: isExpandFeedbackCard,
    containerRef: expandedDialogRef,
    onClose: () => {
      router.push("/home");
      setIsExpandFeedbackCard(false);
    },
    restoreFocusRef: expandTriggerRef,
  });

  return (
    <div className="h-max w-full max-md:w-[90%] flex justify-center">
      {isExpandFeedbackCard === true && (
        <div
          ref={expandedDialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={`feedback-dialog-title-${feedback.id}`}
          className="absolute font-SpaceGrotesk h-full min-w-[100%] top-0 z-[151] bg-white/50 backdrop-blur-xl flex justify-center"
        >
          <div className="max-w-[860px] w-full flex justify-center h-full items-start overflow-auto">
            <PreviewFeedbackCard
              isSaved={isSaved}
              setIsSaved={setIsSaved}
              setVotesCounter={setVotesCounter}
              votesCounter={votesCounter}
              setSelectedVote={setSelectedVote}
              SelectedVote={SelectedVote}
              PreviewFeedbackCardPosition={PreviewFeedbackCardPosition}
              isExpandFeedbackCard={true}
              PreviewFeedbackCardRef={PreviewFeedbackCardRef}
              setPreviewFeedbackCardPosition={setPreviewFeedbackCardPosition}
              setIsExpandFeedbackCard={setIsExpandFeedbackCard}
              feedback={feedback}
            ></PreviewFeedbackCard>
          </div>
        </div>
      )}
      <PreviewFeedbackCard
        isSaved={isSaved}
        setIsSaved={setIsSaved}
        setVotesCounter={setVotesCounter}
        votesCounter={votesCounter}
        setSelectedVote={setSelectedVote}
        SelectedVote={SelectedVote}
        PreviewFeedbackCardPosition={PreviewFeedbackCardPosition}
        isExpandFeedbackCard={false}
        PreviewFeedbackCardRef={PreviewFeedbackCardRef}
        expandTriggerRef={expandTriggerRef}
        setPreviewFeedbackCardPosition={setPreviewFeedbackCardPosition}
        setIsExpandFeedbackCard={setIsExpandFeedbackCard}
        feedback={feedback}
      ></PreviewFeedbackCard>
    </div>
  );
};

const PreviewFeedbackCard = ({
  setPreviewFeedbackCardPosition,
  setVotesCounter,
  setSelectedVote,
  setIsSaved,
  SelectedVote,
  isSaved,
  setIsExpandFeedbackCard,
  feedback,
  isExpandFeedbackCard,
  PreviewFeedbackCardPosition,
  votesCounter,
  PreviewFeedbackCardRef,
  expandTriggerRef,
}: {
  setPreviewFeedbackCardPosition: (position: {
    top: number;
    left: number;
  }) => void;
  setVotesCounter: React.Dispatch<React.SetStateAction<votesCounterType>>;
  setIsExpandFeedbackCard: (value: boolean) => void;
  setSelectedVote: (value: vote) => void;
  setIsSaved: (value: boolean) => void;
  SelectedVote: vote;
  isSaved: boolean;
  isExpandFeedbackCard: boolean;
  PreviewFeedbackCardPosition: { top: number; left: number };
  votesCounter: { up: number; down: number };
  feedback: FeedbackInterface;
  PreviewFeedbackCardRef: RefObject<HTMLDivElement>;
  expandTriggerRef?: RefObject<HTMLButtonElement>;
}) => {
  const [isCommentBtnHovered, setIsCommentBtnHovered] = useState(false);
  const [isProfileHovering, setIsProfileHovering] = useState(false);
  const [isOrderByRecent, setIsOrderByRecent] = useState(true);

  const [isVoteBtnClicked, setIsVoteBtnClicked] = useState({
    save: false,
    up: false,
    down: false,
  });

  const userContext = useContext(UserContext);

  const [isUnExpandingFeedbackCard, setIsUnExpandingFeedbackCard] =
    useState(false);

  const router = useRouter();

  const circleRadius = 15;

  const employmentDetails: (employmentDetailInterface & { label: string })[] = [
    {
      icon: WorkLocationIcon,
      text: feedback.workingType,
      label: "Working type",
    },
    {
      icon: ContractTypeIcon,
      text: feedback.contractType,
      label: "Contract type",
    },
    {
      icon: CompanyCityIcon,
      text: feedback.companyLocation,
      label: "Company location",
    },
    {
      icon: ProgressCheckIcon,
      text: feedback.jobProgressType,
      label: "Job progress",
    },
  ];

  const linkedAccount = accountsArr.find(
    (acc) => acc.provider === feedback.author.accountDisplayedWithFeedbacks,
  );
  const linkedAccountName =
    linkedAccount?.provider === "linkedIn"
      ? "LinkedIn"
      : linkedAccount?.provider === "fortyTwo"
        ? "42"
        : linkedAccount?.provider === "github"
          ? "GitHub"
          : "linked account";

  const ExpandedPreviewFeedbackCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        ExpandedPreviewFeedbackCardRef.current &&
        !ExpandedPreviewFeedbackCardRef.current.contains(e.target as Node)
      ) {
        closeExpandedFeedbackCard(e);
      }
    };
    window.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const closeExpandedFeedbackCard = (
    e: MouseEvent | React.MouseEvent<HTMLButtonElement>,
  ) => {
    if (isExpandFeedbackCard === false) return;
    router.push(`/home`);
    setIsUnExpandingFeedbackCard(true);
    setTimeout(() => {
      setIsUnExpandingFeedbackCard(false);
      setIsExpandFeedbackCard(false);
    }, 400);
    if (e instanceof MouseEvent) e.stopPropagation();
  };

  const openExpandedFeedbackCard = (
    e:
      | MouseEvent
      | React.MouseEvent<HTMLButtonElement>
      | React.MouseEvent<HTMLDivElement>,
    isCommentAreaFocused: boolean,
  ) => {
    router.push(
      `/home?feedbackId=${feedback.id}&isCommentAreaFocused=${isCommentAreaFocused}`,
    );
    setIsExpandFeedbackCard(true);
    if (PreviewFeedbackCardRef.current) {
      const rect = PreviewFeedbackCardRef.current.getBoundingClientRect();

      setPreviewFeedbackCardPosition({
        top: rect.top,
        left: rect.left,
      });
    }
  };

  const createVote = async (feedbackId: string, isUp: boolean) => {
    try {
      const res = await fetch(
        `/api/feedback/vote/create?userId=${userContext.userInfo?.id}&feedbackId=${feedbackId}&isUp=${isUp}`,
        {
          method: "POST",
        },
      );
      if (res.ok) {
        const previousChannel = pusherClient.channel(feedbackId);
        if (!previousChannel) pusherClient.subscribe(feedbackId);
      }
    } catch (error) {
      console.error("Error", error);
    }
  };

  const createSave = async (feedbackId: string) => {
    try {
      await fetch(`/api/feedback/save/create?feedbackId=${feedbackId}`, {
        method: "POST",
      });
    } catch (error) {
      console.error("Error", error);
    }
  };

  const deleteSave = async (feedbackId: string) => {
    try {
      await fetch(`/api/feedback/save/delete?feedbackId=${feedbackId}`, {
        method: "POST",
      });
    } catch (error) {
      console.error("Error", error);
    }
  };

  const deleteVote = async (feedbackId: string, isUp: boolean) => {
    try {
      await fetch(
        `/api/feedback/vote/delete?userId=${userContext.userInfo?.id}&feedbackId=${feedbackId}&isUp=${isUp}`,
        {
          method: "POST",
        },
      );
    } catch (error) {
      console.error("Error", error);
    }
    pusherClient.unsubscribe(feedbackId);
  };

  return (
    <div
      ref={
        isExpandFeedbackCard === false
          ? PreviewFeedbackCardRef
          : ExpandedPreviewFeedbackCardRef
      }
      onClick={(e) => openExpandedFeedbackCard(e, false)}
      style={{
        transformOrigin: `${PreviewFeedbackCardPosition.left / 2}px ${PreviewFeedbackCardPosition.top}px`,
      }}
      className={`flex font-SpaceGrotesk ${isExpandFeedbackCard === true ? "expand-height z-[101] mt-[110px] mb-[100px]" : "cursor-pointer"} bg-neutral flex-col p-10 max-md:p-5 max-sm:px-[15px] max-sm:py-[15px] rounded-[16px] mb-[50px] w-[100%] max-w-[850px] max-md:h-max shadow-lg font-inter text-[#00224D] gap-[10px] ${isExpandFeedbackCard !== true ? "transition-shadow duration-300 hover:shadow-2xl" : ""} ${isUnExpandingFeedbackCard === true ? "un-expand-height" : ""}`}
    >
      {!isExpandFeedbackCard && (
        <button
          type="button"
          ref={expandTriggerRef}
          className="sr-only"
          onClick={(e) => {
            e.stopPropagation();
            openExpandedFeedbackCard(e, false);
          }}
        >
          View feedback for {feedback.companyName}
        </button>
      )}
      <div className="flex justify-between gap-[10px] max-md:flex-col items-center">
        <div className="flex max-sm:flex-col justify-center items-center gap-4 h-max min-h-[110px]">
          <div className="flex justify-start items-end rounded-full select-none">
            <Image
              src={feedback.companyLogo}
              alt={`${feedback.companyName} logo`}
              width={125}
              height={125}
              className="rounded-full min-w-[125px] min-h-[125px] max-w-[125px] max-h-[125px] border-2 border-secondary"
            />
            <CustomizedTooltip
              placement="bottom"
              title={`${getExperienceRateText(feedback.experienceRate)} Experience`}
              arrow
            >
              <div
                className={`w-[${circleRadius * 2}] h-[${
                  circleRadius * 2
                }]  ml-[-30px] cursor-pointer`}
              >
                <Image
                  src={getExperienceRateIcon(feedback.experienceRate)}
                  alt={`${getExperienceRateText(feedback.experienceRate)} experience`}
                  width={20}
                  height={20}
                  className="ml-[5px] mb-[-25px] relative z-[9]"
                />
                <svg
                  width={circleRadius * 2}
                  height={circleRadius * 2}
                  xmlns="http://www.w3.org/2000/svg"
                  // className="border border-[blue]"
                >
                  <circle
                    r={circleRadius}
                    cx={circleRadius}
                    cy={circleRadius}
                    // fill="#FFFFFF"
                    fill="#141e46"
                  />
                </svg>
              </div>
            </CustomizedTooltip>
          </div>
          <div className="flex flex-col h-full w-full max-sm:items-center justify-center">
            <div className="font-bold text-2xl max-lg:text-lg flex gap-1 items-center">
              <h2
                id={
                  isExpandFeedbackCard
                    ? `feedback-dialog-title-${feedback.id}`
                    : undefined
                }
                className="max-md:text-center"
              >
                {feedback.companyName}
              </h2>
              {feedback.companyLinkedIn !== "" &&
                feedback.companyLinkedIn !== null && (
                  <a
                    href={feedback.companyLinkedIn}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-w-[25px] select-none"
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                  >
                    <Image src={linkedInIcon} alt="" width={25} height={25} />
                    <span className="sr-only">
                      {feedback.companyName} on LinkedIn, opens in a new tab
                    </span>
                  </a>
                )}
            </div>
            <p className="font-semibold text-xl max-lg:text-base">
              {feedback.jobStatus}
            </p>
          </div>
        </div>
        <div className="flex items-center flex-wrap justify-center lg:justify-between max-sm:justify-center min-w-[300px] bg-secondary rounded-xl max-w-[300px] lg:w-[300px] max-md:min-w-full max-sm:w-full max-sm:gap-[5px] h-max font-medium mb-auto">
          {employmentDetails.map(
            (
              employmentDetail: employmentDetailInterface & { label: string },
              index: number,
            ) => {
              return (
                <div
                  key={index}
                  className={`flex ${employmentDetail.text === "" ? "hidden" : ""} items-center gap-[5px] rounded-[14px] border border-secondary bg-transparent text-neutral max-w-[150px] w-[150px] max-lg:w-[48%] max-md:max-w-[140px] max-md:text-xs h-[50px] p-[5px] max-lg:text-sm ${index != 0 && employmentDetails[index - 1].text === "" ? "max-sm:w-full lg:w-full" : ""}`}
                >
                  <div className="bg-neutral rounded-full min-w-[35px] min-h-[35px] flex justify-center items-center">
                    <Image
                      src={employmentDetail.icon}
                      className="select-none"
                      alt=""
                      width={`${
                        employmentDetail.icon === ContractTypeIcon ? 17 : 20
                      }`}
                      height={`${
                        employmentDetail.icon === ContractTypeIcon ? 17 : 20
                      }`}
                    />
                    <span className="sr-only">{employmentDetail.label}: </span>
                  </div>
                  {employmentDetail.icon === CompanyCityIcon &&
                  isExpandFeedbackCard === true ? (
                    <CustomizedTooltip
                      placement="bottom"
                      title={`${employmentDetail.text}`}
                      arrow
                    >
                      <p className="font-semibold truncate">
                        {employmentDetail.text}
                      </p>
                    </CustomizedTooltip>
                  ) : (
                    <p className="font-semibold truncate">
                      {employmentDetail.text}
                    </p>
                  )}
                </div>
              );
            },
          )}
        </div>
      </div>
      {feedback.authorComment !== "" && feedback.authorComment !== null ? (
        <div className="flex justify-between items-start flex-col">
          <div className="flex items-center gap-1">
            {feedback.feedbackType === "Publicly" ? (
              <Link
                href={`/profile?userId=${feedback.author.id}`}
                className={`border-2 ${isProfileHovering === true ? "border-primary" : "border-secondary"} flex justify-center items-center mb-[10px] rounded-full w-[44px] h-[44px] relative z-[9] bg-neutral`}
                onClick={(e) => e.stopPropagation()}
                onMouseEnter={() => setIsProfileHovering(true)}
                onMouseLeave={() => setIsProfileHovering(false)}
                aria-label={`View ${feedback.author.name}'s profile`}
              >
                <Image
                  src={feedback.author.avatar}
                  alt=""
                  width={40}
                  height={40}
                  className="rounded-full select-none max-w-[40px] max-h-[40px]"
                />
              </Link>
            ) : (
              <div className="border-2 border-secondary flex justify-center items-center mb-[10px] rounded-full w-[44px] h-[44px] relative z-[9] bg-neutral">
                <Image
                  src={AnonymousIcon}
                  alt=""
                  width={30}
                  height={30}
                  className="rounded-full select-none max-w-[30px] max-h-[30px]"
                />
              </div>
            )}
            {feedback.feedbackType === "Publicly" ? (
              <Link
                href={`/profile?userId=${feedback.author.id}`}
                className={`mb-[15px] font-semibold ${isProfileHovering === true ? "text-primaryStrong" : ""}`}
                onMouseEnter={() => setIsProfileHovering(true)}
                onMouseLeave={() => setIsProfileHovering(false)}
                onClick={(e) => e.stopPropagation()}
              >
                {feedback.author.name}
              </Link>
            ) : (
              <p className="mb-[15px] font-semibold">Anonymous Author</p>
            )}
          </div>
          <div className="border-2 border-secondary p-2 rounded-2xl rounded-tl-none w-[98%] mt-[-20px] relative self-end max-lg:text-xs max-sm:text-[9px] max-sm:leading-[12px] flex items-center min-h-[60px]">
            <p
              className={`w-full font-Inter min-h-[30px] max-md:min-h-[15px] max-h-[80px] ${isExpandFeedbackCard ? "overflow-auto dark-scroll small-scroll" : "truncate font-light"}`}
            >
              {feedback.authorComment}
            </p>
            {feedback.feedbackType === "Publicly" &&
              feedback.author.linkedAccountProfileUrl !== "" && (
                <div className="h-max w-[40px] flex justify-end items-center ">
                  <a
                    href={feedback.author.linkedAccountProfileUrl}
                    className="bg-[#00224D] rounded-full w-[35px] h-[35px] flex justify-center items-center"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                  >
                    <Image
                      src={linkedAccount?.avatar || ""}
                      className="select-none"
                      alt=""
                      width={20}
                      height={20}
                    />
                    <span className="sr-only">
                      {feedback.author.name} on {linkedAccountName}, opens in a
                      new tab
                    </span>
                  </a>
                </div>
              )}
          </div>
        </div>
      ) : (
        <div className="flex border-2 border-[#00224D] rounded-2xl justify-between items-center mt-[24px] p-2 gap-[5px]">
          <div className="flex items-center gap-2">
            {feedback.feedbackType === "Publicly" ? (
              <Link
                href={`/profile?userId=${feedback.author.id}`}
                className={`border-2 ${isProfileHovering === true ? "border-primary" : "border-secondary"} w-[44px] h-[44px] flex justify-center items-center rounded-full`}
                onClick={(e) => e.stopPropagation()}
                onMouseEnter={() => setIsProfileHovering(true)}
                onMouseLeave={() => setIsProfileHovering(false)}
                aria-label={`View ${feedback.author.name}'s profile`}
              >
                <Image
                  src={feedback.author.avatar}
                  alt=""
                  width={40}
                  height={40}
                  className="rounded-full select-none max-w-[40px] max-h-[40px]"
                />
              </Link>
            ) : (
              <div className="border-2 border-secondary w-[44px] h-[44px] flex justify-center items-center rounded-full">
                <Image
                  src={AnonymousIcon}
                  alt=""
                  width={30}
                  height={30}
                  className="rounded-full select-none max-w-[30px] max-h-[30px]"
                />
              </div>
            )}
            {feedback.feedbackType === "Publicly" ? (
              <Link
                href={`/profile?userId=${feedback.author.id}`}
                className={`font-semibold ${isProfileHovering === true ? "text-primaryStrong" : ""}`}
                onClick={(e) => e.stopPropagation()}
                onMouseEnter={() => setIsProfileHovering(true)}
                onMouseLeave={() => setIsProfileHovering(false)}
              >
                {feedback.author.name}
              </Link>
            ) : (
              <p className="font-semibold">Anonymous Author</p>
            )}
          </div>
          {feedback.feedbackType === "Publicly" &&
            feedback.author.linkedAccountProfileUrl !== "" && (
              <div className="h-max w-[40px] flex justify-end items-center ">
                <a
                  href={feedback.author.linkedAccountProfileUrl}
                  className="bg-[#00224D] rounded-full w-[35px] h-[35px] flex justify-center items-center"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    e.stopPropagation();
                  }}
                >
                  <Image
                    src={linkedAccount?.avatar || ""}
                    className="select-none"
                    alt=""
                    width={20}
                    height={20}
                  />
                  <span className="sr-only">
                    {feedback.author.name} on {linkedAccountName}, opens in a
                    new tab
                  </span>
                </a>
              </div>
            )}
        </div>
      )}
      <div
        className={`flex justify-between items-center ${isExpandFeedbackCard ? "flex-wrap" : ""}`}
      >
        <CustomizedTooltip
          placement="top"
          title={`[ ${feedback.trustScore}/10 ]`}
          slotProps={{
            popper: {
              sx: {
                [`&.${tooltipClasses.popper}[data-popper-placement*="bottom"] .${tooltipClasses.tooltip}`]:
                  {
                    marginTop: "0px",
                  },
                [`&.${tooltipClasses.popper}[data-popper-placement*="top"] .${tooltipClasses.tooltip}`]:
                  {
                    marginBottom: "0px",
                  },
                [`&.${tooltipClasses.popper}[data-popper-placement*="right"] .${tooltipClasses.tooltip}`]:
                  {
                    marginLeft: "0px",
                  },
                [`&.${tooltipClasses.popper}[data-popper-placement*="left"] .${tooltipClasses.tooltip}`]:
                  {
                    marginRight: "0px",
                  },
              },
            },
          }}
          arrow
        >
          <div className="h-[44px] cursor-pointer select-none flex flex-col justify-center w-[100px]">
            <p className="text-sm">trust score</p>
            <div
              className="h-[8px] w-full border border-secondary rounded-full flex items-center py-1"
              role="meter"
              aria-label="Trust score"
              aria-valuemin={0}
              aria-valuemax={10}
              aria-valuenow={feedback.trustScore}
            >
              <div
                className={`h-[8px] bg-secondary rounded-full`}
                style={{ width: `${feedback.trustScore * 10}%` }}
              ></div>
            </div>
          </div>
        </CustomizedTooltip>
        <div
          className={`flex flex-col max-sm:ml-[7px] ${isExpandFeedbackCard ? "mx-auto" : ""}`}
        >
          <p className={`font-medium italic text-[12px]`}>
            {formatDistanceToNow(new Date(feedback.createdAt), {
              addSuffix: true,
            })}
          </p>
        </div>
        <div
          className={`flex gap-2 ${isExpandFeedbackCard ? "max-sm:ml-auto" : "min-w-[116px]"} `}
        >
          {isExpandFeedbackCard === true && (
            <div className="flex gap-2">
              <button
                type="button"
                aria-pressed={isSaved}
                aria-label={isSaved ? "Unsave feedback" : "Save feedback"}
                className={`rounded-xl h-[38px] px-2 min-w-[38px] w-[38px] select-none border-[2px] border-[#41B06E] flex justify-center items-center`}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsSaved(!isSaved);
                  if (isSaved === false) {
                    toast.dismiss();
                    toast.success("feedback saved!");
                    createSave(feedback.id);
                  } else deleteSave(feedback.id);
                  setIsVoteBtnClicked({ save: true, up: false, down: false });
                  setTimeout(() => {
                    setIsVoteBtnClicked({
                      save: false,
                      up: false,
                      down: false,
                    });
                  }, 500);
                }}
              >
                <Image
                  src={isSaved === true ? saveFilledIcon : saveIcon}
                  alt=""
                  width={11}
                  height={11}
                  className={`${isVoteBtnClicked.save === true ? "click-animation" : ""}`}
                />
              </button>
              <button
                type="button"
                aria-label="Copy feedback link"
                className={`rounded-xl h-[38px] px-2 min-w-[38px] w-[38px] select-none border-[2px] border-[#41B06E] flex justify-center items-center`}
                onClick={(e) => {
                  e.stopPropagation();
                  navigator.clipboard.writeText(
                    `${process.env.NEXT_PUBLIC_DOMAIN_NAME}/home?feedbackId=${feedback.id}`,
                  );
                  toast.dismiss();
                  toast.success("feedback link copied!");
                }}
              >
                <Image src={link} alt="" width={20} height={20} />
              </button>
            </div>
          )}
          <div className="flex border-[2px] border-[#41B06E] gap-2 px-2 rounded-xl h-[38px] items-center">
            <button
              type="button"
              aria-pressed={SelectedVote === vote.UP}
              aria-label={
                SelectedVote === vote.UP
                  ? `Remove upvote, ${votesCounter.up} upvotes`
                  : `Upvote, ${votesCounter.up} upvotes`
              }
              className={`min-w-[38px] min-h-[38px] h-[38px] flex justify-center items-center px-1`}
              onClick={(e) => {
                e.stopPropagation();
                setIsVoteBtnClicked({ save: false, up: true, down: false });
                setTimeout(() => {
                  setIsVoteBtnClicked({
                    save: false,
                    up: false,
                    down: false,
                  });
                }, 500);
                if (SelectedVote === vote.UP) {
                  setVotesCounter((prev: votesCounterType) => ({
                    up: prev.up - 1,
                    down: prev.down,
                  }));
                  setSelectedVote(vote.NONE);
                  deleteVote(feedback.id, true);
                  return;
                }
                if (SelectedVote === vote.DOWN) {
                  setVotesCounter((prev: votesCounterType) => ({
                    up: prev.up + 1,
                    down: prev.down - 1,
                  }));
                  deleteVote(feedback.id, false);
                } else
                  setVotesCounter((prev: votesCounterType) => ({
                    up: prev.up + 1,
                    down: prev.down,
                  }));
                createVote(feedback.id, true);
                setSelectedVote(vote.UP);
              }}
            >
              <Image
                src={SelectedVote === vote.UP ? arrowUpFilled : arrowUp}
                alt=""
                width={20}
                height={20}
                className={`${isVoteBtnClicked.up === true ? "click-animation" : ""} select-none`}
              />
              {isExpandFeedbackCard === true && (
                <p className="text-primaryStrong">{votesCounter.up}</p>
              )}
            </button>
            <button
              type="button"
              aria-pressed={SelectedVote === vote.DOWN}
              aria-label={
                SelectedVote === vote.DOWN
                  ? `Remove downvote, ${votesCounter.down} downvotes`
                  : `Downvote, ${votesCounter.down} downvotes`
              }
              className={`min-w-[38px] min-h-[38px] h-[38px] flex justify-center items-center px-1`}
              onClick={(e) => {
                e.stopPropagation();
                setIsVoteBtnClicked({ save: false, up: false, down: true });
                setTimeout(() => {
                  setIsVoteBtnClicked({
                    save: false,
                    up: false,
                    down: false,
                  });
                }, 500);
                if (SelectedVote === vote.DOWN) {
                  setVotesCounter((prev: votesCounterType) => ({
                    up: prev.up,
                    down: prev.down - 1,
                  }));
                  setSelectedVote(vote.NONE);
                  deleteVote(feedback.id, false);
                  return;
                }
                if (SelectedVote === vote.UP) {
                  setVotesCounter((prev: votesCounterType) => ({
                    up: prev.up - 1,
                    down: prev.down + 1,
                  }));
                  deleteVote(feedback.id, true);
                } else
                  setVotesCounter((prev: votesCounterType) => ({
                    up: prev.up,
                    down: prev.down + 1,
                  }));
                createVote(feedback.id, false);
                setSelectedVote(vote.DOWN);
              }}
            >
              <Image
                src={SelectedVote === vote.DOWN ? arrowDownFilled : arrowDown}
                alt=""
                width={20}
                height={20}
                className={`${isVoteBtnClicked.down === true ? "click-animation" : ""} select-none`}
              />
              {isExpandFeedbackCard === true && (
                <p className="text-primaryStrong">{votesCounter.down}</p>
              )}
            </button>
          </div>
          {!isExpandFeedbackCard && (
            <button
              type="button"
              aria-label={`Comment on ${feedback.companyName} feedback`}
              onMouseEnter={() => setIsCommentBtnHovered(true)}
              onClick={(e) => {
                openExpandedFeedbackCard(e, true);
                e.stopPropagation();
              }}
              onMouseLeave={() => setIsCommentBtnHovered(false)}
              className="text-primaryStrong select-none items-center flex item hover:bg-primaryStrong hover:text-neutral s-center gap-[3px] border-[2px] border-[#41B06E] rounded-xl p-2 min-w-[38px] min-h-[38px] h-max"
            >
              <Image
                src={`${isCommentBtnHovered ? "/CommentIconLight.svg" : "/CommentIcon.svg"}`}
                alt=""
                width={20}
                height={20}
              />
              {/* <p className="max-sm:hidden font-semibold">Comment</p> */}
            </button>
          )}
        </div>
      </div>
      {isExpandFeedbackCard && (
        <>
          <div className="w-full border-2 border-secondary h-[530px] p-3 rounded-xl flex flex-col">
            <CommentTextArea feedback={feedback}></CommentTextArea>
            {feedback.comments.length === 0 ? (
              <div className="flex flex-col justify-center  items-center m-auto text-[gray] p-3 rounded-lg">
                <p className="font-semibold text-xl mb-2">No comments yet!</p>
                <p className="italic">
                  Be the first to share your thoughts and start the
                  conversation.
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-end gap-1 mt-2 ml-auto w-max z-50 text-sm">
                  <p id={`comment-order-${feedback.id}`}>order by:</p>
                  <div
                    className="flex gap-1"
                    role="group"
                    aria-labelledby={`comment-order-${feedback.id}`}
                  >
                    <button
                      type="button"
                      aria-pressed={isOrderByRecent === true}
                      onClick={() => setIsOrderByRecent(true)}
                      className={`${isOrderByRecent === true ? "underline" : ""} font-semibold`}
                    >
                      Most Recent
                    </button>
                    <p aria-hidden="true">•</p>
                    <button
                      type="button"
                      aria-pressed={isOrderByRecent === false}
                      onClick={() => setIsOrderByRecent(false)}
                      className={`${isOrderByRecent === false ? "underline" : ""} font-semibold`}
                    >
                      Oldest
                    </button>
                  </div>
                </div>
                <div className="flex flex-col w-full overflow-y-auto mt-3 dark-scroll">
                  {isOrderByRecent === true
                    ? feedback.comments.map((comment) => {
                        return (
                          <Comment comment={comment} key={comment.id}></Comment>
                        );
                      })
                    : [...feedback.comments].reverse().map((comment) => {
                        return (
                          <Comment comment={comment} key={comment.id}></Comment>
                        );
                      })}
                </div>
              </>
            )}
          </div>
        </>
      )}
      {isExpandFeedbackCard && !isUnExpandingFeedbackCard && (
        <div className="w-full flex absolute top-[910px] left-[1px] justify-between">
          <button
            type="button"
            className="p-3 bg-secondary text-neutral rounded-xl font-semibold w-max flex gap-2"
            onClick={(e) => {
              closeExpandedFeedbackCard(e);
              e.stopPropagation();
            }}
          >
            <p>Back</p>
            <Image
              src={"/back-to-home.svg"}
              alt=""
              width={25}
              height={25}
              className="rounded-full min-w-[25px] min-h-[25px] max-w-[25px] max-h-[25px]"
            />
          </button>
          <button
            type="button"
            disabled
            className="p-3 bg-secondary text-neutral rounded-xl font-semibold w-max flex gap-2"
          >
            <p>Report feedback</p>
            <span className="p-1 bg-primaryStrong text-neutral absolute rounded-md text-[10px] right-2 top-9">
              SOON
            </span>
          </button>
        </div>
      )}
    </div>
  );
};

const Comment = ({ comment }: { comment: commentInterface }) => {
  const [isProfileHovering, setIsProfileHovering] = useState(false);
  return (
    <div className="flex justify-between items-start flex-col w-[99%]">
      <div className="flex items-center gap-1">
        <Link
          href={`/profile?userId=${comment.authorId}`}
          onMouseEnter={() => setIsProfileHovering(true)}
          onMouseLeave={() => setIsProfileHovering(false)}
          className={`border-2 ${isProfileHovering === true ? "border-primary" : "border-secondary"} flex justify-center items-center mb-1 rounded-full w-[33px] h-[33px] relative z-[9] bg-neutral`}
          onClick={(e) => {
            e.stopPropagation();
          }}
          aria-label={`View ${comment.author.name}'s profile`}
        >
          <Image
            src={comment.author.avatar}
            alt=""
            width={30}
            height={30}
            className="rounded-full select-none max-w-[30px] max-h-[30px]"
          />
        </Link>
        <Link
          href={`/profile?userId=${comment.authorId}`}
          onClick={(e) => {
            e.stopPropagation();
          }}
          className={`mb-[20px] ${isProfileHovering === true ? "text-primaryStrong" : "text-secondary"} font-semibold text-sm`}
          onMouseEnter={() => setIsProfileHovering(true)}
          onMouseLeave={() => setIsProfileHovering(false)}
        >
          {comment.author.name}
        </Link>
      </div>
      <div className="border border-secondary p-2 rounded-2xl w-[98%] mt-[-20px] relative self-end max-lg:text-xs max-sm:text-[9px] max-sm:leading-[12px] flex items-center h-[60px]">
        <p className="overflow-auto w-full h-full font-Inter text-sm">
          {comment.text}
        </p>
      </div>
      <p className="text-[10px] ml-auto italic">
        {formatDistanceToNow(new Date(comment.createdAt), {
          addSuffix: true,
        })}
      </p>
    </div>
  );
};

const CommentTextArea = ({ feedback }: { feedback: FeedbackInterface }) => {
  const [commentText, setCommentText] = useState("");
  const [isCommentAdding, setIsCommentAdding] = useState(false);
  const userContext = useContext(UserContext);

  const searchParams = useSearchParams();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const isCommentAreaFocusedParam = searchParams.get("isCommentAreaFocused");
  useEffect(() => {
    if (isCommentAreaFocusedParam === "true" && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isCommentAreaFocusedParam]);

  const [commentStatus, setCommentStatus] = useState("");
  const createComment = async (feedbackId: string, text: string) => {
    try {
      toast.loading("Posting...");
      setCommentStatus("Posting comment");
      setIsCommentAdding(true);
      setCommentText("");
      const response = await fetch(
        `/api/feedback/comment/create?userId=${userContext.userInfo?.id}&feedbackId=${feedbackId}&text=${text}`,
        {
          method: "POST",
        },
      );
      const data = await response.json();
      toast.dismiss();
      toast.success("comment added!");
      setCommentStatus("Comment added");
      setIsCommentAdding(false);
      userContext.setFeedbacks((prevFeedbacks: FeedbackInterface[]) => {
        const updatedFeedbacks: FeedbackInterface[] = prevFeedbacks.map(
          (feedback) => {
            if (feedback.id === data.newComment.feedbackId)
              feedback = {
                ...feedback,
                comments: [data.newComment, ...feedback.comments],
              };
            return feedback;
          },
        );
        return updatedFeedbacks;
      });
    } catch (error) {
      console.error("Error", error);
      toast.dismiss();
      toast.error("Comment could not be posted.");
      setCommentStatus("Comment could not be posted.");
      setIsCommentAdding(false);
    }
  };
  const textareaMaxLength = 300;
  const commentFieldId = `comment-text-${feedback.id}`;
  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (commentText !== "") createComment(feedback.id, commentText);
      }}
    >
      <label htmlFor={commentFieldId} className="sr-only">
        Write a comment
      </label>
      <textarea
        id={commentFieldId}
        disabled={isCommentAdding}
        ref={textareaRef}
        className="bg-transparent border border-secondary w-full p-2 rounded-lg border-tl-0 min-h-[70px] max-h-[70px] font-Inter"
        placeholder={`type your comment`}
        onChange={(e) => setCommentText(e.target.value)}
        maxLength={textareaMaxLength}
        value={commentText}
      ></textarea>
      <div className="sr-only" role="status" aria-live="polite">
        {commentStatus}
      </div>
      <button
        type="submit"
        disabled={commentText === "" || isCommentAdding}
        className={`${commentText === "" ? "bg-gray cursor-not-allowed" : "bg-primaryStrong"} p-2 text-neutral rounded-md ml-auto text-[12px]`}
      >
        comment
      </button>
    </form>
  );
};
