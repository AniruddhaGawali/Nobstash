import {
  getAppointmentTemplates,
  getPromotionTemplates,
} from "@/api/consultationApi";
import ConsultationNavbar from "@/components/Consultation/ConsultationNavbar";
import useAuth from "@/redux/dispatch/useAuth";
import { FilePlus, FilePlus2, Folder, StickyNote } from "lucide-react";
import React, { useEffect, useState } from "react";
import { FaFolder } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const ConsultationPage = () => {
  const navigator = useNavigate();
  const { auth } = useAuth();
  const [isPromotions, setIsPromotions] = useState(true);
  const [templetes, setTempletes] = useState([]);

  useEffect(() => {
    if (isPromotions) {
      getPromotionTemplates(auth.user.id).then((data) => {
        setTempletes(data);
      });
    } else {
      getAppointmentTemplates(auth.user.id).then((data) => {
        setTempletes(data);
      });
    }
  }, [isPromotions]);

  console.log(templetes);

  return (
    <div className="mx-8 mt-6">
      <div className="flex gap-24 border-b-2 border-black p-2">
        <h3 className="text-xl font-bold">Consultation Manager</h3>
      </div>
      <ConsultationNavbar />

      <div className="container mt-4 flex items-center gap-12 border-b-2 border-black p-8">
        <div
          className="flex w-36 cursor-pointer flex-col items-center justify-center gap-4 rounded-md border border-transparent p-4 text-center hover:border-black"
          onClick={() => navigator("/consultation/promotion/templete")}
        >
          <FilePlus size="4rem" />
          <span className="text-lg font-medium">Create Promotion Template</span>
        </div>

        <div
          className="flex w-36 cursor-pointer flex-col items-center justify-center gap-4 rounded-md border border-transparent p-4 text-center hover:border-black"
          onClick={() => navigator("/consultation/appointment/templete")}
        >
          <FilePlus2 size="4rem" />
          <span className="text-lg font-medium">
            Create Appointment Template
          </span>
        </div>
      </div>

      <div className="container mt-4 flex items-center gap-12 border-b-2 border-black p-8">
        <div
          className="flex w-36 cursor-pointer flex-col items-center justify-center gap-4 rounded-md border border-transparent p-4 text-center hover:border-black"
          onClick={() => setIsPromotions(true)}
        >
          {isPromotions ? <FaFolder size="4rem" /> : <Folder size="4rem" />}
          <span className="text-lg font-medium">Promotions</span>
        </div>

        <div
          className="flex w-36 cursor-pointer flex-col items-center justify-center gap-4 rounded-md border border-transparent p-4 text-center hover:border-black"
          onClick={() => setIsPromotions(false)}
        >
          {!isPromotions ? <FaFolder size="4rem" /> : <Folder size="4rem" />}
          <span className="text-lg font-medium">Appointments</span>
        </div>
      </div>
      <div className="container mt-4 flex flex-col gap-12 border-b-2 border-black p-8">
        <h4 className="text-xl font-bold">
          {isPromotions ? "Promotions" : "Appointments"}
        </h4>

        <div className="grid grid-cols-4 items-start justify-start">
          {templetes.map((templete) => (
            <div key={templete._id}>
              <div
                className="flex w-fit flex-col items-center hover:cursor-pointer"
                onClick={() =>
                  navigator(
                    `/consultation/${isPromotions ? "promotion" : "appointment"}/templete/${templete._id}`,
                  )
                }
              >
                <StickyNote size="4rem" />
                <span className="text-base font-bold">{templete.title}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ConsultationPage;
