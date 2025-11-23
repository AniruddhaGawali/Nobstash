import { useEffect, useState } from "react";
import ConsultationPromotionTemplateForm from "@/components/Consultation/ConsultationPromotionTemplateForm";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import React from "react";
import {
  createPromotionTemplate,
  getPromotionTemplatesById,
} from "@/api/consultationApi";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

const ConsultationPromotionTemplateEdit = () => {
  const navigator = useNavigate();
  const params = useParams();
  const { id } = params;

  const [promotions, setPromotions] = useState([]);
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");

  const onSubmit = async () => {
    createPromotionTemplate({
      title,
      promotions: promotions,
      note,
    })
      .then((res) => {
        toast.success("Template created successfully");
        navigator("/consultation");
      })
      .catch((e) => {
        console.log(e);
      });
  };

  useEffect(() => {
    getPromotionTemplatesById(id).then((res) => {
      if (res) {
        setTitle(res.title);
        setPromotions(res.promotion);
        setNote(res.note);
      }
    });
  }, []);

  return (
    <div className="mx-8 mt-6">
      <div className="flex gap-24 border-b-2 border-black p-2">
        <h3 className="text-xl font-bold">{title}</h3>
      </div>

      <div className="mt-4 flex w-2/3 flex-col gap-12 p-8">
        <ConsultationPromotionTemplateForm
          promotions={promotions}
          setPromotions={setPromotions}
        />

        <div className="flex w-full gap-4">
          <Label className="text-nowrap">Please Note</Label>
          <Textarea
            placeholder="the post will be deleted after 24 hrs,
          Things to be considered before consulting"
            className="w-2/3"
            onChange={(e) => setNote(e.target.value)}
            value={note}
          />
        </div>

        <Button className="w-fit" onClick={onSubmit}>
          Update Template
        </Button>
      </div>
    </div>
  );
};

export default ConsultationPromotionTemplateEdit;
