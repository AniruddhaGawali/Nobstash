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

const adminRoutes = [
  { path: "/admin", element: <AdminPage /> },
  { path: "/admin/users", element: <AdminUsers /> },
  { path: "/admin/tickets", element: <TicketSection /> },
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
];

export default adminRoutes;
