import React, { useEffect, useState } from "react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import useAuth from "@/redux/dispatch/useAuth";
import { toast } from "sonner";
import axiosInstance from "@/api/axios";
import NotAuthenticated from "@/components/NotAuthenticated";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {fetchKYCStatusAndType } from "@/api/kycApi";

const socialSchema = z.object({
  social: z.string().nonempty("Social platform is required"),
  link: z.string().nonempty("Link is required").url("Invalid URL"),
});

const ProfileVerification = () => {
  const { auth, setAuth, isAuthenticated } = useAuth();
  const [socials, setSocials] = useState([]);
  const [isOthers, setIsOthers] = useState(false);
  const [kycStatus, setKycStatus] = useState("");
  
  const socialForm = useForm({
    resolver: zodResolver(socialSchema),
    defaultValues: {
      social: "",
      link: ""
    },
  });

  const getKycStatus = async () => {
    try {
      const kycData = await fetchKYCStatusAndType(auth.user.id);
        setKycStatus(kycData?.kycStatus);

    }catch (error) {
      console.log(error);
    
  }}

  useEffect(() => {
    async function fetchSocials() {
      const result = await axiosInstance.post("user/social", { userID: auth.user.id });
      if (result.status === 201) {
        setSocials(result.data.socials);
      }
    }
    if (isAuthenticated) {
      fetchSocials();
      getKycStatus();
    }
  }, [isAuthenticated, auth.user.id]);

  async function onSubmit(values) {
    const result = await axiosInstance.post("user/social/save", {
      social: values.social,
      link: values.link
    });

    if (result.status === 201) {
      if (result.data.status === 'duplicate') {
        toast.error("Social Profile already exists");
      } else {
        toast.success("Social Profile sent for Verification");
        setSocials([...socials, result.data.newSocial]);
        socialForm.reset();
      }
    } else {
      toast.error("User not updated");
    }
  }

  async function handleDelete(social, link) {
    const result = await axiosInstance.post("user/social/delete", {
      social,
      link
    });

    if (result.status === 200) {
      toast.success("Social deleted successfully");
      setSocials(socials.filter(s => s.social !== social || s.link !== link));
    } else {
      toast.error("Error deleting social profile");
    }
  }

  if (!isAuthenticated) {
    return <NotAuthenticated />;
  }

  return (
    <div className="container flex min-h-screen w-full">
      <div className="mb-10 flex w-full  flex-col items-start justify-start">
        <div className="max-w-6/12 mt-6 w-full border-b border-black p-2 text-xl">
          <h2 className="text-xl font-bold">Profile Verification</h2>
        </div>
        <span className="text-sm font-medium mt-4">Adding Social Media Links increases users trust on your profile. (only verified links will be dispalyed in your profile)</span>
        <Form {...socialForm}>
          <form
            onSubmit={socialForm.handleSubmit(onSubmit)}
            className="mt-5 w-fit flex grid grid-cols-2 gap-2 items-center"
          >
            {isOthers ? (
              <Input
                placeholder="enter name of handle"
                onChange={(e) => socialForm.setValue("social", e.target.value)}
                className="w-[150px]"
              />
            ) : (
              <Select onValueChange={(value) => {
                socialForm.setValue("social", value);
                setIsOthers(value === "Others");
              }}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Handle" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Instagram">Instagram</SelectItem>
                  <SelectItem value="Youtube">Youtube</SelectItem>
                  <SelectItem value="X">X (twitter)</SelectItem>
                  <SelectItem value="WhatsApp">WhatsApp Channel</SelectItem>
                  <SelectItem value="Telegram">Telegram Channel</SelectItem>
                  <SelectItem value="LinkedIn">LinkedIn</SelectItem>
                  <SelectItem value="Facebook">Facebook</SelectItem>
                  <SelectItem value="Others">Others</SelectItem>
                </SelectContent>
              </Select>
            )}
            <FormField
              control={socialForm.control}
              name="link"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input placeholder="Profile Link" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="mt-6 -pl-3">
              <Button type="submit" classname="" onClick={() => setIsOthers(false)}>Save Details</Button>
            </div>
          </form>
        </Form>

        { (kycStatus!=="VERIFIED") && (<div className="text-gray-500 mt-4"> Note: Get a KYC Verified profile to verify your social media handles. Go to Profile -{">"} Settings -{">"} KYC</div>)}
        <div className="max-w-6/12 mt-6 w-full border-t border-gray-300 p-2 text-lg font-bold">
          <h2 className="text-lg font-bold">Added Links</h2>
        </div>
        {socials.filter((social) => social.link && social.social).length === 0 ? (
          <div className="mt-4 w-fit text-center text-gray-500">Add social media links to get a verified profile</div>
        ) : (
          socials
          .filter((social) => social.link && social.social)
          .map((social, index) => (
            <div key={index} className="mt-4 ml-6 flex flex-col w-fit space-y-4">
              <div className="flex items-center w-fit ">
                <label className="text-sm font-semibold text-gray-700 w-24">{social.social}</label>
                <input
                  type="text"
                  value={social.link}
                  disabled
                  className="inline-block w-64 p-2 text-black rounded-md border-gray-900 shadow-sm sm:text-sm"
                />
                <span className="ml-4 text-md text-gray-500 min-w-16">{social.status}</span>
                <Button variant="ghost" onClick={() => handleDelete(social.social, social.link)}>
                  Delete
                </Button>
              </div>
            </div>
          )))}
      </div>
    </div>
  );
};

export default ProfileVerification;
