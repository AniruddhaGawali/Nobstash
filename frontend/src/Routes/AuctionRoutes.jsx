import AuctionCenter from "@/pages/AuctionCenter/AuctionCenter";
import AuctionRegister from "@/pages/AuctionCenter/AuctionRegister";
import HostAuction from "@/pages/AuctionCenter/HostAuction";
import AuctionHistory from "@/pages/AuctionCenter/AuctionHistory";
import ParticularBidHistory from "@/pages/AuctionCenter/ParticularBidHistory";
import BiddingHome from "@/pages/Home/BiddingHome";
import ParticularAuctionAnalytics from "@/pages/AuctionCenter/ParticularAuctionAnalytics";
import RequestedUsers from "@/components/HomePage/RequestedUsers";
import AuctionRegistration from "@/pages/AuctionCenter/AuctionRegistration";

const auctionRoutes = [
  { path: "/center", element: <AuctionCenter /> },
  { path: "/host", element: <HostAuction /> },
  { path: "/auction-history/:id", element: <AuctionHistory /> },
  { path: "/auction-register/:id", element: <AuctionRegister /> },
  { path: "/center/bids/:id", element: <ParticularBidHistory /> },
  { path: "/home-bidding/:id", element: <BiddingHome /> },
  { path: "/auction-analytics/:id", element: <ParticularAuctionAnalytics /> },
  { path: "/home-bidding/notallowed/:id", element: <RequestedUsers /> },
  { path: "/auction-registrations/:id", element: <AuctionRegistration /> },
];

export default auctionRoutes;
