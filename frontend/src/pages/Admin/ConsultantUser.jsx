import React, { useState, useEffect } from "react";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate, useParams } from "react-router-dom";
import {
  getConsultantsById,
  updateConsultantStatus,
} from "@/api/consultationApi";
import { Button } from "@/components/ui/button";

const ConsultationUserPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [consultant, setConsultant] = useState(null);
  const [remark, setRemark] = useState("");

  useEffect(() => {
    getConsultantsById(id)
      .then((data) => {
        setConsultant(data);
        setRemark(data.remark);
      })
      .catch((e) => {});
  }, [id]);

  if (!consultant) {
    return <div>Loading...</div>;
  }

  return (
    <>
      <div className="mx-8 mt-6">
        <h3 className="border-b-2 border-black p-2 text-xl font-bold">
          Consultation
        </h3>
        <div className="mt-12 flex w-2/3 flex-col gap-8">
          <div className="flex gap-8">
            <label className="text-nowrap">Available Services</label>
            <Textarea
              placeholder="Give us a brief on services you are providing and add necessary documents (Qualifications/proofs) in compliance with your services"
              value={consultant.service}
              disabled
            />
          </div>

          <div>
            <h4 className="mb-4 text-lg font-bold"> View Documents</h4>
            <div className="flex gap-4">
              {consultant.documents.map((doc, index) => (
                <Button
                  variant="outline"
                  onClick={() => {
                    window.open(doc);
                  }}
                  className="w-fit"
                  key={index}
                >
                  Document {index + 1}
                </Button>
              ))}
            </div>
          </div>

          <div className="mt-8 flex gap-8">
            <label className="text-nowrap">Remark</label>
            <Textarea
              placeholder="Remark for rejection"
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
            />
          </div>

          <div className="flex w-1/3 gap-8">
            <Button
              className="w-full"
              onClick={() => {
                updateConsultantStatus(id, "approved", null).then(() => {
                  navigate("/admin/consultant");
                });
              }}
              disabled={consultant.status === "approved"}
            >
              Approve
            </Button>
            <Button
              className="w-full"
              onClick={() => {
                updateConsultantStatus(id, "rejected", remark).then(() => {
                  navigate("/admin/consultant");
                });
              }}
              disabled={consultant.status === "rejected"}
            >
              Reject
            </Button>
          </div>
        </div>
      </div>
    </>
  );
};

export default ConsultationUserPage;
