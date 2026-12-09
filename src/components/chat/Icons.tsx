// App-wide icon set. Real vector icons (Lucide, via react-icons). No emoji or text symbols.
import type { IconType } from "react-icons";
import {
  LuActivity,
  LuArrowLeft,
  LuArrowRight,
  LuArrowUp,
  LuBell,
  LuCrown,
  LuTrophy,
  LuArrowDownUp,
  LuCornerDownRight,
  LuShare2,
  LuVolume2,
  LuBookOpen,
  LuBookmark,
  LuBookmarkCheck,
  LuBrain,
  LuCalendarCheck,
  LuCalendarDays,
  LuCheck,
  LuCheckCheck,
  LuChevronDown,
  LuChevronRight,
  LuCircleAlert,
  LuClipboardCheck,
  LuClock,
  LuFileText,
  LuFlag,
  LuHeadphones,
  LuHeart,
  LuHeartHandshake,
  LuHeartPulse,
  LuHouse,
  LuLayoutGrid,
  LuLeaf,
  LuLifeBuoy,
  LuLink,
  LuList,
  LuLock,
  LuLogOut,
  LuMapPin,
  LuMessageCircle,
  LuMessagesSquare,
  LuMoon,
  LuPhone,
  LuPlay,
  LuPlus,
  LuScrollText,
  LuSearch,
  LuPencil,
  LuMail,
  LuKeyRound,
  LuIdCard,
  LuBriefcase,
  LuAward,
  LuEye,
  LuEyeOff,
  LuExternalLink,
  LuSend,
  LuShieldCheck,
  LuSmile,
  LuSparkles,
  LuSprout,
  LuSquarePen,
  LuSun,
  LuSunrise,
  LuTrash2,
  LuUser,
  LuUserPlus,
  LuUserSearch,
  LuUsers,
  LuVideo,
  LuWind,
  LuX,
  LuArrowRightLeft,
  LuCircleHelp,
} from "react-icons/lu";

type P = { size?: number; className?: string };

function icon(Component: IconType, defaultSize: number) {
  function Icon({ size = defaultSize, className }: P) {
    return <Component size={size} className={className} aria-hidden focusable={false} />;
  }
  return Icon;
}

// Names used across the app
export const SearchIcon = icon(LuSearch, 16);
export const ComposeIcon = icon(LuSquarePen, 18);
export const SendIcon = icon(LuSend, 18);
export const BackIcon = icon(LuArrowLeft, 20);
export const ArrowLeftIcon = icon(LuArrowLeft, 16);
export const ArrowRightIcon = icon(LuArrowRight, 18);
export const CalendarIcon = icon(LuCalendarDays, 18);
export const CalendarCheckIcon = icon(LuCalendarCheck, 20);
export const SparkleIcon = icon(LuSparkles, 18);
export const TrashIcon = icon(LuTrash2, 16);
export const PlusIcon = icon(LuPlus, 18);
export const ArrowUpIcon = icon(LuArrowUp, 18);
export const HomeIcon = icon(LuHouse, 20);
export const ChatIcon = icon(LuMessageCircle, 20);
export const MessagesIcon = icon(LuMessagesSquare, 20);
export const UsersIcon = icon(LuUsers, 20);
export const UserIcon = icon(LuUser, 20);
export const UserPlusIcon = icon(LuUserPlus, 20);
export const UserSearchIcon = icon(LuUserSearch, 20);
export const BookIcon = icon(LuBookOpen, 20);
export const BookmarkIcon = icon(LuBookmark, 20);
export const BookmarkCheckIcon = icon(LuBookmarkCheck, 18);
export const ClipboardIcon = icon(LuClipboardCheck, 20);
export const ClockIcon = icon(LuClock, 20);
export const ShieldIcon = icon(LuShieldCheck, 20);
export const ListIcon = icon(LuList, 20);
export const LogIcon = icon(LuScrollText, 20);
export const FileIcon = icon(LuFileText, 20);
export const BoardIcon = icon(LuLayoutGrid, 16);
export const ChevronDownIcon = icon(LuChevronDown, 16);
export const ChevronRightIcon = icon(LuChevronRight, 18);
export const HeartIcon = icon(LuHeart, 16);
export const HeartPulseIcon = icon(LuHeartPulse, 22);
export const HeartHandshakeIcon = icon(LuHeartHandshake, 22);
export const CheckIcon = icon(LuCheck, 13);
export const CheckCheckIcon = icon(LuCheckCheck, 14);
export const AlertIcon = icon(LuCircleAlert, 16);
export const FlagIcon = icon(LuFlag, 14);
export const LogOutIcon = icon(LuLogOut, 18);
export const VideoIcon = icon(LuVideo, 16);
export const PhoneIcon = icon(LuPhone, 16);
export const MapPinIcon = icon(LuMapPin, 16);
export const LinkIcon = icon(LuLink, 14);
export const LockIcon = icon(LuLock, 16);
export const LeafIcon = icon(LuLeaf, 20);
export const SproutIcon = icon(LuSprout, 20);
export const WindIcon = icon(LuWind, 20);
export const MoonIcon = icon(LuMoon, 20);
export const SunIcon = icon(LuSun, 20);
export const SunriseIcon = icon(LuSunrise, 20);
export const BrainIcon = icon(LuBrain, 20);
export const SmileIcon = icon(LuSmile, 20);
export const HeadphonesIcon = icon(LuHeadphones, 20);
export const LifeBuoyIcon = icon(LuLifeBuoy, 20);
export const ActivityIcon = icon(LuActivity, 20);
export const PlayIcon = icon(LuPlay, 16);
export const BellIcon = icon(LuBell, 20);
export const VolumeIcon = icon(LuVolume2, 20);
export const CrownIcon = icon(LuCrown, 20);
export const TrophyIcon = icon(LuTrophy, 20);
export const SortIcon = icon(LuArrowDownUp, 20);
export const ReplyArrowIcon = icon(LuCornerDownRight, 20);
export const ShareIcon = icon(LuShare2, 20);
export const CloseIcon = icon(LuX, 18);
export const PencilIcon = icon(LuPencil, 16);
export const MailIcon = icon(LuMail, 16);
export const KeyIcon = icon(LuKeyRound, 16);
export const IdCardIcon = icon(LuIdCard, 16);
export const BriefcaseIcon = icon(LuBriefcase, 16);
export const AwardIcon = icon(LuAward, 16);
export const EyeIcon = icon(LuEye, 16);
export const EyeOffIcon = icon(LuEyeOff, 16);
export const ExternalLinkIcon = icon(LuExternalLink, 14);
export const SwitchIcon = icon(LuArrowRightLeft, 18);
export const HelpIcon = icon(LuCircleHelp, 18);
