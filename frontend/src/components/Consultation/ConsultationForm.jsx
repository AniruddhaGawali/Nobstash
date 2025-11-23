import React, { useEffect, useState } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import { Textarea } from "@/components/ui/textarea";
import { Link } from "react-router-dom";
import UploadFilesDialog from "./UploadDocs"; // Adjust the import if necessary
import uploadFile from "@/lib/uploadFiles";
import { createConsultant } from "@/api/consultationApi";

const consultationFormSchema = z.object({
  availableServices: z.string().min(1).max(50),
  agreeToTerms: z
    .boolean("Please agree to the terms and conditions to proceed")
    .default(false)
    .refine((value) => value === true, {
      message: "Please agree to the terms and conditions to proceed",
    }),
});

const ConsultationForm = ({ consultant }) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [files, setFiles] = useState(
    consultant?.documents ? consultant.documents : [],
  );
  const [uploaded, setUploaded] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showError, setShowError] = useState(false);

  const consultationForm = useForm({
    resolver: zodResolver(consultationFormSchema),
    defaultValues: {
      availableServices: "",
      agreeToTerms: false,
    },
  });

  const onSubmit = (values) => {
    if (uploaded.length <= 0) {
      setShowError(true);
      return;
    }

    createConsultant(values.availableServices, uploaded, values.agreeToTerms)
      .then((data) => {
        console.log(data);
      })
      .catch((e) => {
        console.log(e);
      });
  };

  const upload = async (files) => {
    for (let file of files) {
      const url = await uploadFile(file, "docs", setUploadProgress);
      setUploaded((prev) => [...prev, url]);
    }
  };

  const profileStatus =
    consultant?.status === "approved"
      ? "Disable"
      : consultant?.status === "pending"
        ? "Under Review"
        : "Activate";

  useEffect(() => {
    if (consultant) {
      setFiles(consultant.documents);
      consultationForm.setValue("availableServices", consultant.service);
      consultationForm.setValue("agreeToTerms", consultant.agreeToTerms);
    }
  }, [consultant]);

  return (
    <>
      <div className="container mt-8 flex w-full flex-col gap-4">
        <Form {...consultationForm}>
          <form
            className="w-2/3 space-y-8"
            onSubmit={consultationForm.handleSubmit(onSubmit)}
          >
            <div className="mb-10">
              <h4 className="text-xl font-bold">Consultation Profile</h4>
            </div>

            <FormField
              control={consultationForm.control}
              name="availableServices"
              render={({ field }) => (
                <FormItem>
                  <div className="flex gap-8">
                    <FormLabel className="text-nowrap">
                      Available Services
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Give us a brief on services you are providing and add necessary documents (Qualifications/proofs) in compliance with your services"
                        {...field}
                        disabled={consultant}
                      />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            {files.length > 0 ? (
              <>
                {consultant ? (
                  <div className="flex flex-col gap-4">
                    <h4 className="text-xl font-bold">
                      Documents are Uploaded
                    </h4>
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    <h4 className="text-xl font-bold">Uploaded Documents</h4>

                    <ul className="flex flex-col gap-4">
                      {files.map((file, index) => (
                        <li key={index} className="flex items-center gap-4">
                          <span>{file.name}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            ) : (
              <div className="flex flex-col gap-4">
                <Button
                  type="button"
                  variant="outline"
                  className="w-fit"
                  onClick={() => setDialogOpen(true)}
                  disabled={consultant}
                >
                  Upload Documents
                </Button>
                {showError && (
                  <div className="text-sm font-medium text-red-500">
                    Please upload necessary documents
                  </div>
                )}
              </div>
            )}

            <FormField
              control={consultationForm.control}
              name="agreeToTerms"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center gap-8">
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      disabled={consultant}
                    />
                    <FormLabel className="text-nowrap font-normal">
                      I agree{" "}
                      <Link
                        className="font-bold underline"
                        to="/terms-and-policies/terms-and-conditions"
                      >
                        Terms of Service & Conditions
                      </Link>{" "}
                      and{" "}
                      <Link
                        className="font-bold underline"
                        to="/terms-and-policies/privacy-policy"
                      >
                        Privacy Policies
                      </Link>
                    </FormLabel>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button type="submit" disabled={consultant}>
              {profileStatus}
            </Button>
          </form>
        </Form>
      </div>

      <UploadFilesDialog
        title="Upload Documents"
        open={dialogOpen}
        setOpen={setDialogOpen}
        setFiles={setFiles}
        upload={upload}
        uploadProgress={uploadProgress}
      />
    </>
  );
};

export default ConsultationForm;
