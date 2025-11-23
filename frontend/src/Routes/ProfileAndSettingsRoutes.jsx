import ProfileSection from "@/pages/Profile/ProfileSection";
import ProfileEdit from "@/pages/Profile/ProfileEdit";
import Settings from "@/pages/Settings/Settings";
import NobChat from "@/pages/Settings/NobChat";
import LiveChat from "@/pages/Settings/LiveChat";
import ProfileVerification from "@/pages/Settings/ProfileVerification";
import Kyc from "@/pages/Kyc/Kyc";

const profileAndSettingsRoutes = [
  { path: "/profile/:username", element: <ProfileSection /> },
  { path: "/profile/edit", element: <ProfileEdit /> },
  { path: "/settings", element: <Settings /> },
  { path: "/settings/nobchat", element: <NobChat /> },
  { path: "/settings/livechat", element: <LiveChat /> },
  { path: "/settings/social", element: <ProfileVerification /> },
  { path: "/settings/kyc", element: <Kyc /> }
];

export default profileAndSettingsRoutes;
