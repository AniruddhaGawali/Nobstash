import AdminPage from "@/pages/Admin/Admin";
import AdminUsers from "@/pages/Admin/Users";
import TicketSection from "@/pages/Admin/TicketSection";
import AdminApprovedAuction from "@/pages/Admin/ApprovedAuctionSection";
import AdminAuctionCategory from "@/pages/Admin/AuctionCatergory";
import AdminAuctionDetail from "@/pages/Admin/AuctionDetail";
import AdminAuction from "@/pages/Admin/AuctionSection";
import ManageFAQs from "@/pages/FAQs/ManageFAQs";
import AdsBannerAdmin from "@/pages/Admin/AdsBannerAdmin";
import NobchatAdmin from "@/pages/Admin/AdminNobchat";
import LiveNobchatAdmin from "@/pages/Admin/AdminLiveNobchat";
import AdminKyc from "@/pages/Kyc/AdminKyc";
import AdminKycHome from "@/pages/Kyc/AdminKycHome";
import AdminConsultant from "@/pages/Admin/Consultant";
import AdminConsultantUser from "@/pages/Admin/ConsultantUser";
import AnnouncementAndBannerAdmin from "@/pages/Admin/AnnouncementAdmin";
import AdminProfileVerificationHome from "@/pages/Admin/AdminProfileVerificationHome";
import AdminProfileVerification from "@/pages/Admin/AdminProfileVerification";
import AdminChatSettlementHome from "@/pages/Admin/AdminChatSettlementHome";
import AdminChatSettlementLive from "@/pages/Admin/AdminChatSettlementLive";
import AdminChatSettlementPrivate from "@/pages/Admin/AdminChatSettlementPrivate";
import AdminAuctionSettlementHome from "@/pages/Admin/AdminAuctionSettlementsHome";
import AdminAuctionSettlements from "@/pages/Admin/AdminAuctionSettlements";
import AdminBrSettlements from "@/pages/Admin/AdminBrSettlements";
import AdminCharges from "@/pages/Admin/AdminCharges";
import AdminBidsHome from "@/pages/Admin/AdminBidsHome";
import AdminBidsList from "@/pages/Admin/AdminBidsList";
import AdminBidsVerification from "@/pages/Admin/AdminBidsVerification";

const adminRoutes = [
  { path: "/admin", element: <AdminPage /> },
  { path: "/admin/users", element: <AdminUsers /> },
  { path: "/admin/charges", element: <AdminCharges /> },
  { path: "/admin/tickets", element: <TicketSection /> },
  { path: "/admin/announcement", element: <AnnouncementAndBannerAdmin /> },
  { path: "/admin/auctions/approved", element: <AdminApprovedAuction /> },
  { path: "/admin/auctions/category", element: <AdminAuctionCategory /> },
  { path: "/admin/auctions", element: <AdminAuction /> },
  { path: "/admin/auctions/:id", element: <AdminAuctionDetail /> },
  { path: "/admin/manage-faqs", element: <ManageFAQs /> },
  { path: "/admin/ads", element: <AdsBannerAdmin /> },
  { path: "/admin/chat", element: <NobchatAdmin /> },
  { path: "/admin/live-chat", element: <LiveNobchatAdmin /> },
  { path: "/admin/kyc", element: <AdminKyc /> },
  { path: "/admin/kyc-home", element: <AdminKycHome /> },
  { path: "/admin/socials", element: <AdminProfileVerificationHome /> },
  { path: "/admin/socials/:id", element: <AdminProfileVerification /> },
  { path: "/admin/settlement/chat", element: <AdminChatSettlementHome /> },
  { path: "/admin/bids", element: <AdminBidsHome /> },
  { path: "/admin/bids/auction/:id", element: <AdminBidsList /> },
  { path: "/admin/bids/:id", element: <AdminBidsVerification /> },
  { path: "/admin/settlement/chat/live/:id", element: <AdminChatSettlementLive /> },
  { path: "/admin/settlement/chat/private/:id", element: <AdminChatSettlementPrivate /> },
  { path: "/admin/consultant", element: <AdminConsultant /> },
  { path: "/admin/consultant/:id", element: <AdminConsultantUser /> },
  { path: "/admin/settlement/auctions", element: <AdminAuctionSettlementHome /> },
  { path: "/admin/settlement/auction/bids/:id", element: <AdminAuctionSettlements /> },
  { path: "/admin/settlement/auction/br/:id", element: <AdminBrSettlements /> }
];

export default adminRoutes;
