// App-wide icon set: Phosphor (via react-icons), filled weight for objects and bold weight for
// small glyphs (arrows, chevrons, checks, close), so icons read solid and consistent at small sizes.
import type { IconType } from "react-icons";
import {
  PiArrowBendDownRightBold,
  PiArrowLeftBold,
  PiArrowRightBold,
  PiArrowSquareOutBold,
  PiArrowUpBold,
  PiArrowsDownUpBold,
  PiArrowsLeftRightBold,
  PiBellFill,
  PiBookOpenTextFill,
  PiBookmarkSimpleFill,
  PiBookmarksSimpleFill,
  PiBrainFill,
  PiBriefcaseFill,
  PiCalendarCheckFill,
  PiCalendarDotsFill,
  PiCaretDownBold,
  PiCaretRightBold,
  PiChatCircleDotsFill,
  PiChatsCircleFill,
  PiCheckBold,
  PiChecksBold,
  PiClipboardTextFill,
  PiClockFill,
  PiCrownFill,
  PiEnvelopeSimpleFill,
  PiEyeFill,
  PiEyeSlashFill,
  PiFileTextFill,
  PiFlagFill,
  PiHandHeartFill,
  PiHeadphonesFill,
  PiHeartFill,
  PiHeartbeatFill,
  PiHouseFill,
  PiIdentificationCardFill,
  PiKeyFill,
  PiLeafFill,
  PiLifebuoyFill,
  PiLinkBold,
  PiListChecksFill,
  PiLockSimpleFill,
  PiMagnifyingGlassBold,
  PiMapPinFill,
  PiMedalFill,
  PiMoonFill,
  PiNotePencilFill,
  PiPaperPlaneRightFill,
  PiPencilSimpleFill,
  PiPhoneFill,
  PiPlantFill,
  PiPlayFill,
  PiPlusBold,
  PiPulseFill,
  PiQuestionFill,
  PiScrollFill,
  PiShareNetworkFill,
  PiShieldCheckFill,
  PiSignOutBold,
  PiSmileyFill,
  PiSparkleFill,
  PiSpeakerHighFill,
  PiSquaresFourFill,
  PiSunFill,
  PiSunHorizonFill,
  PiTrashFill,
  PiTrophyFill,
  PiUserFill,
  PiUserListFill,
  PiUserPlusFill,
  PiUsersThreeFill,
  PiVideoCameraFill,
  PiWarningCircleFill,
  PiWindFill,
  PiXBold,
} from "react-icons/pi";

type P = { size?: number; className?: string };

function icon(Component: IconType, defaultSize: number) {
  function Icon({ size = defaultSize, className }: P) {
    return <Component size={size} className={className} aria-hidden focusable={false} />;
  }
  return Icon;
}

// Names used across the app
export const SearchIcon = icon(PiMagnifyingGlassBold, 16);
export const ComposeIcon = icon(PiNotePencilFill, 18);
export const SendIcon = icon(PiPaperPlaneRightFill, 18);
export const BackIcon = icon(PiArrowLeftBold, 20);
export const ArrowLeftIcon = icon(PiArrowLeftBold, 16);
export const ArrowRightIcon = icon(PiArrowRightBold, 18);
export const CalendarIcon = icon(PiCalendarDotsFill, 18);
export const CalendarCheckIcon = icon(PiCalendarCheckFill, 20);
export const SparkleIcon = icon(PiSparkleFill, 18);
export const TrashIcon = icon(PiTrashFill, 16);
export const PlusIcon = icon(PiPlusBold, 18);
export const ArrowUpIcon = icon(PiArrowUpBold, 18);
export const HomeIcon = icon(PiHouseFill, 20);
export const ChatIcon = icon(PiChatCircleDotsFill, 20);
export const MessagesIcon = icon(PiChatsCircleFill, 20);
export const UsersIcon = icon(PiUsersThreeFill, 20);
export const UserIcon = icon(PiUserFill, 20);
export const UserPlusIcon = icon(PiUserPlusFill, 20);
export const UserSearchIcon = icon(PiUserListFill, 20);
export const BookIcon = icon(PiBookOpenTextFill, 20);
export const BookmarkIcon = icon(PiBookmarkSimpleFill, 20);
export const BookmarkCheckIcon = icon(PiBookmarksSimpleFill, 18);
export const ClipboardIcon = icon(PiClipboardTextFill, 20);
export const ClockIcon = icon(PiClockFill, 20);
export const ShieldIcon = icon(PiShieldCheckFill, 20);
export const ListIcon = icon(PiListChecksFill, 20);
export const LogIcon = icon(PiScrollFill, 20);
export const FileIcon = icon(PiFileTextFill, 20);
export const BoardIcon = icon(PiSquaresFourFill, 16);
export const ChevronDownIcon = icon(PiCaretDownBold, 16);
export const ChevronRightIcon = icon(PiCaretRightBold, 18);
export const HeartIcon = icon(PiHeartFill, 16);
export const HeartPulseIcon = icon(PiHeartbeatFill, 22);
export const HeartHandshakeIcon = icon(PiHandHeartFill, 22);
export const CheckIcon = icon(PiCheckBold, 13);
export const CheckCheckIcon = icon(PiChecksBold, 14);
export const AlertIcon = icon(PiWarningCircleFill, 16);
export const FlagIcon = icon(PiFlagFill, 14);
export const LogOutIcon = icon(PiSignOutBold, 18);
export const VideoIcon = icon(PiVideoCameraFill, 16);
export const PhoneIcon = icon(PiPhoneFill, 16);
export const MapPinIcon = icon(PiMapPinFill, 16);
export const LinkIcon = icon(PiLinkBold, 14);
export const LockIcon = icon(PiLockSimpleFill, 16);
export const LeafIcon = icon(PiLeafFill, 20);
export const SproutIcon = icon(PiPlantFill, 20);
export const WindIcon = icon(PiWindFill, 20);
export const MoonIcon = icon(PiMoonFill, 20);
export const SunIcon = icon(PiSunFill, 20);
export const SunriseIcon = icon(PiSunHorizonFill, 20);
export const BrainIcon = icon(PiBrainFill, 20);
export const SmileIcon = icon(PiSmileyFill, 20);
export const HeadphonesIcon = icon(PiHeadphonesFill, 20);
export const LifeBuoyIcon = icon(PiLifebuoyFill, 20);
export const ActivityIcon = icon(PiPulseFill, 20);
export const PlayIcon = icon(PiPlayFill, 16);
export const BellIcon = icon(PiBellFill, 20);
export const VolumeIcon = icon(PiSpeakerHighFill, 20);
export const CrownIcon = icon(PiCrownFill, 20);
export const TrophyIcon = icon(PiTrophyFill, 20);
export const SortIcon = icon(PiArrowsDownUpBold, 20);
export const ReplyArrowIcon = icon(PiArrowBendDownRightBold, 20);
export const ShareIcon = icon(PiShareNetworkFill, 20);
export const CloseIcon = icon(PiXBold, 18);
export const PencilIcon = icon(PiPencilSimpleFill, 16);
export const MailIcon = icon(PiEnvelopeSimpleFill, 16);
export const KeyIcon = icon(PiKeyFill, 16);
export const IdCardIcon = icon(PiIdentificationCardFill, 16);
export const BriefcaseIcon = icon(PiBriefcaseFill, 16);
export const AwardIcon = icon(PiMedalFill, 16);
export const EyeIcon = icon(PiEyeFill, 16);
export const EyeOffIcon = icon(PiEyeSlashFill, 16);
export const ExternalLinkIcon = icon(PiArrowSquareOutBold, 14);
export const SwitchIcon = icon(PiArrowsLeftRightBold, 18);
export const HelpIcon = icon(PiQuestionFill, 18);
