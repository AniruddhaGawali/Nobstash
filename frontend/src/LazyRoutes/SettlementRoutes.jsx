import SettleMents from "@/pages/SettlementsCenter/SettleMentsCenter";
import SAuction from "@/pages/SettlementsCenter/SAuction";
import SBid from "@/pages/SettlementsCenter/SBid";
import ParticularBr from "@/pages/SettlementsCenter/ParticularBr";

const settlementRoutes = [
  { path: "/settlements-center", element: <SettleMents /> },
  { path: "/settlements-center/:id", element: <SAuction /> },
  { path: "/settlements-center/bids/:id", element: <SBid /> },
  { path: "/settlements-center/br/:id", element: <ParticularBr /> },
];

export default settlementRoutes;
