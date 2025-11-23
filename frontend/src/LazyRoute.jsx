import { Navigate, Route, Routes } from "react-router-dom";
import Header from "./components/Header";
import PersistentLogin from "./components/PersistentLogin";
import Sidebar from "./components/Sidebar";
import LoadingSpinner from "./components/ui/LoadingSpinner";
import ProtectedRoute from "./ProtectedRoute";
import React, { Suspense, useState } from "react";

const SignUp = React.lazy(() => import("./pages/Auth/Signup"));
const Login = React.lazy(() => import("./pages/Auth/Login"));
const ForgotPassword = React.lazy(() => import("./pages/Auth/ForgotPassword"));
const ResetPassword = React.lazy(() => import("./pages/Auth/ResetPassword"));

const FAQ = React.lazy(() => import("./pages/FAQs/FAQ"));
const ManageFAQs = React.lazy(() => import("./pages/FAQs/ManageFAQs"));
const AuctionCenter = React.lazy(
  () => import("./pages/AuctionCenter/AuctionCenter"),
);
const HostAuction = React.lazy(
  () => import("./pages/AuctionCenter/HostAuction"),
);
const AuctionRegister = React.lazy(
  () => import("./pages/AuctionCenter/AuctionRegister"),
);
const BiddingHome = React.lazy(() => import("./pages/Home/BiddingHome"));
const Home = React.lazy(() => import("./pages/Home/Home"));
const Kyc = React.lazy(() => import("./pages/Kyc/Kyc"));
const ProfileEdit = React.lazy(() => import("./pages/Profile/ProfileEdit"));

const Support = React.lazy(() => import("./pages/Support"));
const Transaction = React.lazy(
  () => import("./pages/Transaction/Transactions"),
);
const ProfileSection = React.lazy(
  () => import("./pages/Profile/ProfileSection"),
);
const AdminVerify = React.lazy(() => import("@/pages/Auth/AdminVerify"));
const VerifyUser = React.lazy(() => import("./pages/Auth/VerifyUser"));
const AdminPage = React.lazy(() => import("./pages/Admin/Admin"));
const AdminUsers = React.lazy(() => import("./pages/Admin/Users"));
const AdminCharges = React.lazy(() => import("./pages/Admin/AdminCharges"));
const AdminBidsHome = React.lazy(() => import("./pages/Admin/AdminBidsHome"));
const AdminBidsList = React.lazy(() => import("./pages/Admin/AdminBidsList"));
const AdminBidsVerification = React.lazy(() => import("./pages/Admin/AdminBidsVerification"));
const AdminChatSettlementHome = React.lazy(() => import("@/pages/Admin/AdminChatSettlementHome"));
const AdminChatSettlementLive = React.lazy(() => import("@/pages/Admin/AdminChatSettlementLive"));
const AdminChatSettlementPrivate = React.lazy(() => import("@/pages/Admin/AdminChatSettlementPrivate"));

const Wallet = React.lazy(() => import("./pages/Wallet/Wallet"));
const Settings = React.lazy(() => import("./pages/Settings/Settings"));
const NobChat = React.lazy(() => import("./pages/Settings/NobChat"));
const LiveChat = React.lazy(() => import("./pages/Settings/LiveChat"));
const PrivateChat = React.lazy(
  () => import("./pages/PrivateChat/PrivateChatMain"),
);
const SettleMents = React.lazy(
  () => import("./pages/SettlementsCenter/SettleMentsCenter"),
);
const ProfileVerification = React.lazy(
  () => import("@/pages/Settings/ProfileVerification"),
);
const SAuction = React.lazy(() => import("./pages/SettlementsCenter/SAuction"));
const SBid = React.lazy(() => import("./pages/SettlementsCenter/SBid"));
const AdminAuction = React.lazy(() => import("./pages/Admin/AuctionSection"));
const AdminAuctionDetail = React.lazy(
  () => import("./pages/Admin/AuctionDetail"),
);
const AdminApprovedAuction = React.lazy(
  () => import("./pages/Admin/ApprovedAuctionSection"),
);
const TermsAndPolicies = React.lazy(() => import("./pages/Terms&Polices"));
const PricePage = React.lazy(() => import("./pages/Terms&Polices/Price"));
const RefundPolicy = React.lazy(() => import("./pages/Terms&Polices/Refund"));
const PrivacyPolicies = React.lazy(
  () => import("./pages/Terms&Polices/PrivacyPolicies"),
);
const TermsConditions = React.lazy(
  () => import("./pages/Terms&Polices/TermsCondition"),
);
const TicketSection = React.lazy(() => import("./pages/Admin/TicketSection"));
const AdminAuctionCategory = React.lazy(
  () => import("./pages/Admin/AuctionCatergory"),
);
const ParticularBidHistory = React.lazy(
  () => import("./pages/AuctionCenter/ParticularBidHistory"),
);
const AdminProfileVerificationHome = React.lazy(() => import("./pages/Admin/AdminProfileVerificationHome"));
const AdminProfileVerification = React.lazy(() => import("./pages/Admin/AdminProfileVerification"));
const AdminKyc = React.lazy(() => import("./pages/Kyc/AdminKyc"));
const AdminKycHome = React.lazy(() => import("./pages/Kyc/AdminKycHome"));
const AdsBannerAdmin = React.lazy(() => import("./pages/Admin/AdsBannerAdmin"));
const NobChatAdmin = React.lazy(() => import("./pages/Admin/AdminNobchat"));
const LiveNobChatAdmin = React.lazy(
  () => import("./pages/Admin/AdminLiveNobchat"),
);
const AnnouncementAndBannerAdmin = React.lazy(
  () => import("./pages/Admin/AnnouncementAdmin.jsx"),
);

const AuctionHistory = React.lazy(
  () => import("./pages/AuctionCenter/AuctionHistory"),
);
const FaqHome = React.lazy(() => import("./pages/FAQs/FAQHome"));
const AffiliationCenter = React.lazy(
  () => import("./pages/AffiliationCenter/AffiliationCenter"),
);
const ParticularInsights = React.lazy(
  () => import("./pages/AffiliationCenter/ParticularInsights"),
);
const ParticularBr = React.lazy(
  () => import("./pages/SettlementsCenter/ParticularBr"),
);

const ConsulatationPage = React.lazy(
  () => import("./pages/Consultation/ConsultationPage"),
);

const AppRoutes = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/verify-user" element={<VerifyUser />} />
        <Route path="/verify-admin" element={<AdminVerify />} />

        <Route element={<PersistentLogin />}>
          <Route
            path="*"
            element={
              <>
                <Header toggleSidebar={toggleSidebar} />
                <div className="flex flex-1 overflow-hidden">
                  <Sidebar
                    isOpen={isSidebarOpen}
                    toggleSidebar={toggleSidebar}
                  />
                  <div className="flex-1 overflow-auto">
                    <Routes>
                      {/* FOR ALL USERS */}
                      <Route path="/" element={<Home />} />
                      <Route path="/support/faq/:category" element={<FAQ />} />
                      <Route path="/support/faq-home" element={<FaqHome />} />
                      <Route path="/support" element={<Support />} />
                      <Route
                        path="/terms-and-policies"
                        element={<TermsAndPolicies />}
                      />
                      <Route
                        path="/terms-and-policies/pricing"
                        element={<PricePage />}
                      />
                      <Route
                        path="/terms-and-policies/refund-policy"
                        element={<RefundPolicy />}
                      />
                      <Route
                        path="/terms-and-policies/privacy-policy"
                        element={<PrivacyPolicies />}
                      />
                      <Route
                        path="/terms-and-policies/terms-and-conditions"
                        element={<TermsConditions />}
                      />
                      <Route
                        path="/chat/private"
                        element={
                          <ProtectedRoute element={PrivateChat} userOnly />
                        }
                      />
                      <Route
                        path="/chat/private/:id"
                        element={
                          <ProtectedRoute element={PrivateChat} userOnly />
                        }
                      />
                      <Route
                        path="/profile/:username"
                        element={
                          <ProtectedRoute element={ProfileSection} userOnly />
                        }
                      />
                      <Route
                        path="/profile/edit"
                        element={
                          <ProtectedRoute element={ProfileEdit} userOnly />
                        }
                      />
                      <Route
                        path="/settings"
                        element={<ProtectedRoute element={Settings} userOnly />}
                      />
                      <Route
                        path="/settings/social"
                        element={<ProtectedRoute element={ProfileVerification} userOnly />}
                      />
                      <Route
                        path="/settings/nobchat"
                        element={<ProtectedRoute element={NobChat} userOnly />}
                      />
                      <Route
                        path="/settings/kyc"
                        element={<ProtectedRoute element={Kyc} userOnly />}
                      />
                      <Route
                        path="/settings/livechat"
                        element={<ProtectedRoute element={LiveChat} userOnly />}
                      />
                      <Route
                        path="/manage-faqs"
                        element={
                          <ProtectedRoute element={ManageFAQs} userOnly />
                        }
                      />
                      <Route
                        path="/center"
                        element={
                          <ProtectedRoute element={AuctionCenter} userOnly />
                        }
                      />
                      <Route
                        path="/host"
                        element={
                          <ProtectedRoute element={HostAuction} userOnly />
                        }
                      />

                      <Route
                        path="/auction-history/:id"
                        element={
                          <ProtectedRoute element={AuctionHistory} userOnly />
                        }
                      />
                      <Route
                        path="/auction-register/:id"
                        element={
                          <ProtectedRoute element={AuctionRegister} userOnly />
                        }
                      />
                      <Route
                        path="/auction-history/:id"
                        element={
                          <ProtectedRoute element={AuctionHistory} userOnly />
                        }
                      />

                      <Route
                        path="/center"
                        element={
                          <ProtectedRoute element={AuctionCenter} userOnly />
                        }
                      />
                      <Route
                        path="/center/bids/:id"
                        element={
                          <ProtectedRoute
                            element={ParticularBidHistory}
                            userOnly
                          />
                        }
                      />
                      <Route
                        path="/settlements-center/br/:id"
                        element={
                          <ProtectedRoute element={ParticularBr} userOnly />
                        }
                      />
                      <Route
                        path="/settings/kyc"
                        element={<ProtectedRoute element={Kyc} userOnly />}
                      />
                      <Route
                        path="/home-bidding/:id"
                        element={
                          <ProtectedRoute element={BiddingHome} userOnly />
                        }
                      />
                      <Route
                        path="/trading"
                        element={
                          <ProtectedRoute element={Transaction} userOnly />
                        }
                      />
                      <Route
                        path="/wallet"
                        element={<ProtectedRoute element={Wallet} userOnly />}
                      />
                      <Route
                        path="/affiliation-center"
                        element={
                          <ProtectedRoute
                            element={AffiliationCenter}
                            userOnly
                          />
                        }
                      />
                      <Route
                        path="/affiliation-center/insights"
                        element={
                          <ProtectedRoute
                            element={ParticularInsights}
                            userOnly
                          />
                        }
                      />
                      <Route
                        path="/admin"
                        element={
                          <ProtectedRoute element={AdminPage} adminOnly />
                        }
                      />
                      <Route
                        path="/admin/users"
                        element={
                          <ProtectedRoute element={AdminUsers} adminOnly />
                        }
                      />
                      <Route
                        path="/admin/bids"
                        element={
                          <ProtectedRoute element={AdminBidsHome} adminOnly />
                        }
                      />
                      <Route
                        path="/admin/bids/auction/:id"
                        element={
                          <ProtectedRoute element={AdminBidsList} adminOnly />
                        }
                      />
                      <Route
                        path="/admin/bids/:id"
                        element={
                          <ProtectedRoute element={AdminBidsVerification} adminOnly />
                        }
                      />
                      <Route
                        path="/admin/settlement/chat"
                        element={
                          <ProtectedRoute element={AdminChatSettlementHome} adminOnly />
                        }
                      />
                      <Route
                        path="/admin/settlement/chat/live/:id"
                        element={
                          <ProtectedRoute element={AdminChatSettlementLive} adminOnly />
                        }
                      />
                      <Route
                        path="/admin/settlement/chat/private/:id"
                        element={
                          <ProtectedRoute element={AdminChatSettlementPrivate} adminOnly />
                        }
                      />
                      <Route
                        path="/admin/charges"
                        element={
                          <ProtectedRoute element={AdminCharges} adminOnly />
                        }
                      />
                      <Route
                        path="/admin/manage-faqs"
                        element={
                          <ProtectedRoute element={ManageFAQs} adminOnly />
                        }
                      />

                      <Route
                        path="/admin/socials"
                        element={
                          <ProtectedRoute element={AdminProfileVerificationHome} adminOnly />
                        }
                      />
                      <Route
                        path="/admin/socials/:id"
                        element={
                          <ProtectedRoute element={AdminProfileVerification} adminOnly />
                        }
                      />

                      <Route
                        path="/admin/kyc"
                        element={
                          <ProtectedRoute element={AdminKyc} adminOnly />
                        }
                      />
                      <Route
                        path="/admin/kyc-home"
                        element={
                          <ProtectedRoute element={AdminKycHome} adminOnly />
                        }
                      />
                      {/* <Route path="/kyc-manage" element={<ProtectedRoute element={AdminKyc} userOnly />} /> */}
                      {/* <Route path="/kyc-manage-home" element={<ProtectedRoute element={AdminKycHome} userOnly />} /> */}

                      <Route
                        path="/admin/tickets"
                        element={
                          <ProtectedRoute element={TicketSection} adminOnly />
                        }
                      />
                      <Route
                        path="/admin/auctions/approved"
                        element={
                          <ProtectedRoute
                            element={AdminApprovedAuction}
                            adminOnly
                          />
                        }
                      />
                      <Route
                        path="/admin/auctions/category"
                        element={
                          <ProtectedRoute
                            element={AdminAuctionCategory}
                            adminOnly
                          />
                        }
                      />
                      <Route
                        path="/admin/auctions"
                        element={
                          <ProtectedRoute element={AdminAuction} adminOnly />
                        }
                      />
                      <Route
                        path="/admin/auctions/:id"
                        element={
                          <ProtectedRoute
                            element={AdminAuctionDetail}
                            adminOnly
                          />
                        }
                      />
                      <Route
                        path="admin/ads"
                        element={
                          <ProtectedRoute element={AdsBannerAdmin} adminOnly />
                        }
                      />
                      <Route
                        path="admin/chat"
                        element={
                          <ProtectedRoute element={NobChatAdmin} adminOnly />
                        }
                      />
                      <Route
                        path="admin/live-chat"
                        element={
                          <ProtectedRoute
                            element={LiveNobChatAdmin}
                            adminOnly
                          />
                        }
                      />
                      <Route
                        path="admin/announcement"
                        element={
                          <ProtectedRoute
                            element={AnnouncementAndBannerAdmin}
                            adminOnly
                          />
                        }
                      />

                      <Route
                        path="/settlements-center"
                        element={
                          <ProtectedRoute element={SettleMents} userOnly />
                        }
                      />
                      <Route
                        path="/settlements-center/:id"
                        element={<ProtectedRoute element={SAuction} userOnly />}
                      />
                      <Route
                        path="/settlements-center/bids/:id"
                        element={<ProtectedRoute element={SBid} userOnly />}
                      />

                      <Route
                        path="/settings/consulation-manager"
                        element={
                          <ProtectedRoute
                            element={ConsulatationPage}
                            userOnly
                          />
                        }
                      />

                      <Route
                        path="/admin/*"
                        element={<Navigate to="/admin" />}
                      />
                      <Route path="*" element={<Navigate to="/" />} />
                    </Routes>
                  </div>
                </div>
              </>
            }
          />
        </Route>
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
