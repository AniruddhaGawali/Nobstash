import AuctionCenter from "@/pages/AuctionCenter/AuctionCenter";
import AuctionRegister from "@/pages/AuctionCenter/AuctionRegister";
import HostAuction from "@/pages/AuctionCenter/HostAuction";
import AuctionHistory from "@/pages/AuctionCenter/AuctionHistory";
import ParticularBidHistory from "@/pages/AuctionCenter/ParticularBidHistory";

const auctionRoutes = [
  { path: "/center", element: <AuctionCenter /> },
  { path: "/host", element: <HostAuction /> },
  { path: "/auction-history/:id", element: <AuctionHistory /> },
  { path: "/auction-register/:id", element: <AuctionRegister /> },
  { path: "/center/bids/:id", element: <ParticularBidHistory /> },
];

export default auctionRoutes;
