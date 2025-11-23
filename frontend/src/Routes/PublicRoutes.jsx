import Home from "@/pages/Home/Home";
import Support from "@/pages/Support";
import FAQ from "@/pages/FAQs/FAQ";
import TermsAndPolicies from "@/pages/Terms&Polices";
import PricePage from "@/pages/Terms&Polices/Price";
import PrivacyPolicies from "@/pages/Terms&Polices/PrivacyPolicies";
import RefundPolicy from "@/pages/Terms&Polices/Refund";
import TermsConditions from "@/pages/Terms&Polices/TermsCondition";
import FAQHome from "@/pages/FAQs/FAQHome";
import CommunityGuidelines from "@/pages/Terms&Polices/CommunityGuidelines";

const publicRoutes = [
  { path: "/", element: <Home /> },
  { path: "/support", element: <Support /> },
  { path: "/support/faq-home", element: <FAQHome /> },
  { path: "/support/faq/:category", element: <FAQ /> },
  { path: "/terms-and-policies", element: <TermsAndPolicies /> },
  { path: "/terms-and-policies/pricing", element: <PricePage /> },
  { path: "/terms-and-policies/refund-policy", element: <RefundPolicy /> },
  { path: "/terms-and-policies/privacy-policy", element: <PrivacyPolicies /> },
  { path: "/terms-and-policies/terms-and-conditions", element: <TermsConditions /> },
  { path: "/terms-and-policies/CommunityGuidelines", element: <CommunityGuidelines /> },
];

export default publicRoutes;
