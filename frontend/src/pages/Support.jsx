import React, { useState } from "react";
import useAuth from "@/redux/dispatch/useAuth";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

import { Textarea } from "@/components/ui/textarea";
import { raiseTicket } from "@/api/ticketApi";
import { useNavigate } from "react-router-dom";
import UploadImageDialog from "@/components/ui/uploadImageDiloag";
import uploadFile from "@/lib/uploadFiles";

const ticketFormSchema = z.object({
  contact: z.string(),
  issue: z
    .string()
    .min(2, "Please describe the issue")
    .max(1000, "Please describe the issue in 1000 words"),
});

const Support = () => {
  const { auth, isAuthenticated } = useAuth();
  const navigation = useNavigate();
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [image, setImage] = useState(null);

  const ticketForm = useForm({
    resolver: zodResolver(ticketFormSchema),
    defaultValues: {
      contact: isAuthenticated ? auth.user.userName : "",
      issue: "",
    },
  });

  const emailRegExp = new RegExp(
    "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+.[a-zA-Z]{2,}$",
  );

  async function onSubmit(values) {
    // console.log(isAuthenticated);
    if (!isAuthenticated) {
      if (!emailRegExp.test(values.contact)) {
        ticketForm.setError("contact", {
          type: "manual",
          message: "Please enter a valid email address",
        });
        return;
      } else {
        const isSuccessed = await raiseTicket(
          values.contact,
          values.issue,
          image,
        );
        if (isSuccessed) {
          navigation("/");
        }
      }
    } else {
      const isSuccessed = await raiseTicket(
        values.contact,
        values.issue,
        image,
      );
      if (isSuccessed) {
        navigation("/");
      }
    }
  }

  const handleUploadTicketImage = async (file) => {
    if (file) {
      const profileImageURL = await uploadFile(
        file,
        "ticketImages",
        setUploadProgress,
        setImage,
      );

      setImage(profileImageURL);
    }
  };

  return (
    <div className="h-full">
      {/* header */}
      <div className="mt-2 p-2 px-6">
        <div className="border-b border-black pb-2 text-xl font-bold">
          Contact Us
        </div>
      </div>

      <div className="mx-8 flex flex-col gap-5 sm:flex-row sm:gap-5 lg:gap-10">
        {/* email */}
        <div className="h-2/12 mt-4 flex w-9/12 flex-col justify-between gap-3 rounded border p-4 shadow-md sm:w-1/2 lg:w-1/3">
          <div className="font-semibold">Email</div>
          <div className="text-gray-500 text-sm">auctions@nobstash.com</div>
        </div>

        {/* number */}
        <div className="h-2/12 mt-4 flex w-9/12 flex-col justify-between rounded border p-4 shadow-md sm:w-1/2 lg:w-1/3">
          <div className="font-semibold">Call / WhatsApp</div>
          <div className="text-gray-500 text-sm mt-1">8639721261</div>
        </div>

        <div
          className="h-2/12 mt-4 flex w-9/12 cursor-pointer flex-col justify-between rounded border p-4 shadow-md sm:w-1/2 lg:w-1/3"
          onClick={() => navigation("/support/faq-home")}
        >
          <div className="font-semibold">FAQ</div>
          <div className="text-gray-500 text-sm">Frequently Asked Questions</div>
        </div>
      </div>
      <div className="mt-10 p-2 px-6">
        <div className="border-b border-black py-5 pb-2 text-xl font-bold">
          Facing any issue ?
        </div>

        <Form {...ticketForm}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSubmit(ticketForm.getValues());
            }}
            className="container ml-0 mt-5 w-full max-w-md space-y-4"
          >
            <FormField
              control={ticketForm.control}
              name="contact"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email / Username</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="email/ username"
                      {...field}
                      disabled={isAuthenticated}
                      onChange={(e) => {
                        field.onChange(e);
                        if (emailRegExp.test(e.target.value)) {
                          ticketForm.clearErrors("contact");
                        }
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={ticketForm.control}
              name="issue"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Describe the Issue</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="give more details about the issue"
                      className=""
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <UploadImageDialog
              open={open}
              setOpen={setOpen}
              setFile={setFile}
              title={"Upload Image"}
              upload={handleUploadTicketImage}
              uploadProgress={uploadProgress}
            />
            {image ? (
              <div className="flex justify-center">
                <img src={image} alt="ticket" className="w-1/2" />
              </div>
            ) : (
              <Button
                type="button"
                onClick={() => {
                  setOpen(true);
                }}
              >
                Add Screenshot
              </Button>
            )}

            <Button type="submit" className="w-full">
              Report
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
};

export default Support;