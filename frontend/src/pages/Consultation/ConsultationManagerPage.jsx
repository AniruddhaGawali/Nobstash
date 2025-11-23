import React, { useEffect, useState } from "react";
import ConsultationForm from "@/components/Consultation/ConsultationForm";
import {
  getConsultantsByUserId,
  updateConsultantFeesAndResponseTime,
} from "@/api/consultationApi";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ConsultationPage = () => {
  const [consultant, setConsultant] = useState(null);
  const [fees, setFees] = useState(0);
  const [disableSubmit, setDisableSubmit] = useState(false);
  const [responseTime, setResponsetime] = useState("1 Day");

  useEffect(() => {
    getConsultantsByUserId().then((data) => {
      setConsultant(data);
      if (data && data.status) {
        setFees(data.fees);
        setResponsetime(data.responseTime);
      }
    });
  }, []);

  console.log(consultant);

  return (
    <>
      <div className="mx-8 mt-6">
        <div className="flex gap-24 border-b-2 border-black p-2">
          <h3 className="text-xl font-bold">Consultation Manager</h3>
          <Badge>
            {consultant && consultant.status === "approved"
              ? "Approved"
              : consultant && consultant.status === "pending"
                ? "Pending"
                : consultant && consultant.status === "rejected"
                  ? "Rejected"
                  : "Fill the form to become a consultant"}
          </Badge>
        </div>

        {consultant && consultant.remarks && (
          <p className="container mt-8 text-justify">
            <b>Remarks:</b> {consultant.remarks}
          </p>
        )}

        {consultant && consultant.status === "approved" ? (
          <>
            <div className="mt-12 flex w-1/3 items-center gap-4">
              <span className="text-nowrap">Consultation Request Fee</span>

              <Input
                type="number"
                value={fees}
                onChange={(e) => setFees(e.target.value)}
              />
            </div>

            <div className="mt-12 flex w-1/3 items-center gap-4">
              <span className="text-nowrap">
                Response Time (Consultation Request)
              </span>

              <Select
                onValueChange={(value) => setResponsetime(value)}
                className="mr-2"
                value={responseTime}
              >
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Response Time" />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="1 Day">1 Day</SelectItem>
                  <SelectItem value="2 Days">2 Days</SelectItem>
                  <SelectItem value="3 Days">3 Days</SelectItem>
                  <SelectItem value="1 Week">1 Week</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              className="mt-4"
              onClick={() => {
                setDisableSubmit(true);
                updateConsultantFeesAndResponseTime(fees, responseTime)
                  .then((data) => {
                    setConsultant(data);
                    setFees(data.fees);
                  })
                  .catch((e) => {
                    console.log(e);
                  })
                  .finally(() => {
                    setDisableSubmit(false);
                  });
              }}
              disabled={disableSubmit}
            >
              Save
            </Button>
          </>
        ) : (
          <ConsultationForm consultant={consultant} />
        )}
      </div>
    </>
  );
};

export default ConsultationPage;
