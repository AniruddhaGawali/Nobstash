import AffiliationCenter from "@/pages/AffiliationCenter/AffiliationCenter";
import ParticularInsights from "@/pages/AffiliationCenter/ParticularInsights";

const affiliationRoutes = [
  { path: "/affiliation-center", element: <AffiliationCenter /> },
  { path: "/affiliation-center/insights/:id", element: <ParticularInsights /> },
];

export default affiliationRoutes;
