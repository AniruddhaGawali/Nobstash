import { useEffect, useState } from "react";
import ConsultationAppointmentTemplateForm from "@/components/Consultation/ConsultationAppointmentTemplateForm";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  createAppointmentTemplate,
  getAppointmentTemplatesById,
} from "@/api/consultationApi";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

const ConsultationAppointmentTemplateEdit = () => {
  const navigator = useNavigate();
  const params = useParams();
  const { id } = params;

  const [appointments, setAppointment] = useState([]);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [note, setNote] = useState("");

  const onSubmit = () => {
    createAppointmentTemplate({
      title,
      description: desc,
      appointments,
      note,
    })
      .then((res) => {
        toast.success("Template created successfully");
        navigator("/consultation");
      })
      .catch((error) => {
        console.log(error);
      });
  };

  useEffect(() => {
    getAppointmentTemplatesById(id).then((res) => {
      if (res) {
        setTitle(res.title);
        setDesc(res.description);
        setAppointment(res.appointment);
        setNote(res.note);
      }
    });
  }, []);

  return (
    <div className="mx-8 mt-6">
      <div className="flex gap-24 border-b-2 border-black p-2">
        <h3 className="text-xl font-bold">{title}</h3>
      </div>

      <div className="mt-4 flex w-2/3 items-center gap-12 p-8 pt-0">
        <Label className="text-nowrap">Description</Label>
        <Textarea
          placeholder="description"
          className="w-2/3"
          onChange={(e) => setDesc(e.target.value)}
          value={desc}
        />
      </div>

      <div className="mt-4 flex w-2/3 flex-col gap-12 p-8">
        <ConsultationAppointmentTemplateForm
          appointments={appointments}
          setAppointment={setAppointment}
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

        <Button onClick={onSubmit} className="w-fit">
          Update Template
        </Button>
      </div>
    </div>
  );
};

export default ConsultationAppointmentTemplateEdit;
