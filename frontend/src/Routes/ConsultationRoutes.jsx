import ConsultationPromotionTemplate from "@/pages/Consultation/ConsultationPromotionTemplate";
import ConsultationAppointmentTemplate from "@/pages/Consultation/CreateAppointmentTemplate";
import ConsultationManagerPage from "@/pages/Consultation/ConsultationManagerPage";
import ConsultationPage from "@/pages/Consultation/ConsultationPage";
import ConsultationPromotionTemplateEdit from "@/pages/Consultation/ConsultationPromotionTemplateEdit";
import ConsultationAppointmentTemplateEdit from "@/pages/Consultation/CreateAppointmentTemplateEdit";

const consultationRoutes = [
  {
    path: "/settings/consultation-manager",
    element: <ConsultationManagerPage />,
  },
  { path: "/consultation", element: <ConsultationPage /> },
  {
    path: "/consultation/promotion/templete",
    element: <ConsultationPromotionTemplate />,
  },
  {
    path: "/consultation/appointment/templete",
    element: <ConsultationAppointmentTemplate />,
  },
  {
    path: "/consultation/promotion/templete/:id",
    element: <ConsultationPromotionTemplateEdit />,
  },
  {
    path: "/consultation/appointment/templete/:id",
    element: <ConsultationAppointmentTemplateEdit />,
  },
];

export default consultationRoutes;