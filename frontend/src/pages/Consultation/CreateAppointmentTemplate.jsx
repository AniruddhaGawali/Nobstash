import { useState } from "react";
import ConsultationAppointmentTemplateForm from "@/components/Consultation/ConsultationAppointmentTemplateForm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createAppointmentTemplate } from "@/api/consultationApi";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const ConsultationAppointmentTemplate = () => {
  const navigator = useNavigate();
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
    console.log(appointments, title, desc, note);
  };

  return (
    <div className="mx-8 mt-6">
      <div className="flex gap-24 border-b-2 border-black p-2">
        <h3 className="text-xl font-bold">Create Appointment Template</h3>
      </div>

      <div className="mt-4 flex w-2/3 items-center gap-12 p-8">
        <Label className="text-nowrap">Template Title</Label>
        <Input
          placeholder="Enter template name"
          onChange={(e) => setTitle(e.target.value)}
          value={title}
        />
      </div>

      <div className="flex w-2/3 items-center gap-12 p-8 pt-0">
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
          Create Template
        </Button>
      </div>
    </div>
  );
};

export default ConsultationAppointmentTemplate;
