import React, { useEffect, useState } from "react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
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
import uploadFile from "@/lib/uploadFiles";

import { BiSolidImageAdd } from "react-icons/bi";
import UploadFileDialog from "@/components/ui/uploadImageDiloag";
import { Textarea } from "@/components/ui/textarea";

const profileFormSchema = z.object({
  name: z.string().min(3).max(50).optional(),
  username: z.string().min(3).max(50),
  email: z.string().email(),
  mobile: z.string().min(10).max(10).optional(),
  address: z.string().max(50).optional(),
  pincode: z.string().min(6).max(6).optional(),
  bio: z.string().max(300, "Bio should be less than 300 characters").optional()
});

function ProfileEdit() {
  const { auth, setAuth, isAuthenticated } = useAuth();
  const [profileImage, setProfileImage] = useState(null);
  const [profileImagePercentage, setProfileImagePercentage] = useState(null);
  const [file, setFile] = useState(null);
  const [open, setOpen] = useState(false);
  const profileForm = useForm({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: "",
      username: "",
      email: "",
      mobile: "",
      address: "",
      pincode: "",
      bio: ""
    },
  });

  useEffect(() => {
    if (auth.user) {
      profileForm.setValue("name", auth.user.name);
      profileForm.setValue("username", auth.user.userName);
      profileForm.setValue("email", auth.user.email);
      profileForm.setValue("mobile", auth.user.phone);
      profileForm.setValue("address", auth.user.address);
      profileForm.setValue("pincode", auth.user.pincode);
      profileForm.setValue("bio", auth.user.bio);
      setProfileImage(auth.user.profileImage);
    }
  }, [auth.user]);

  const handleUploadProfileImage = async (file) => {
    if (file) {
      const profileImageURL = await uploadFile(
        file,
        "profileImage",
        setProfileImagePercentage,
        setProfileImage,
      );

      setProfileImage(profileImageURL);
    }
  };

  async function onSubmit(values) {
    const result = await axiosInstance.patch("user/update-detail", {
      name: values.name,
      address: values.address,
      pincode: values.pincode,
      bio: values.bio,
      profileImage: profileImage
    });

    if (result.status === 200) {
      toast.success("User updated successfully");
      setAuth(
        {
          ...auth.user,
          ...result.data.user,
        },
        auth.token,
      );
    } else {
      toast.error("User not updated");
    }
  }

  if (!isAuthenticated) {
    return <NotAuthenticated />;
  }

  return (
    <div className="container flex min-h-screen w-full">
      <div className="mb-10 flex w-full max-w-4xl flex-col items-start justify-start">
        <div className="max-w-6/12 mt-6 w-full border-b-2 border-black p-2 text-xl font-bold">
          <h2 className="text-xl font-bold">Profile Details</h2>
        </div>
        <Form {...profileForm}>
          <form
            onSubmit={profileForm.handleSubmit(onSubmit)}
            className="mt-10 w-full space-y-4"
          >
            <UploadFileDialog
              title="Upload Profile Image"
              open={open}
              setOpen={setOpen}
              setFile={setFile}
              upload={handleUploadProfileImage}
              uploadProgress={profileImagePercentage}
            />

            <div className="group relative h-32 w-32 overflow-hidden rounded-full">
              {profileImage ? (
                <img
                  src={profileImage}
                  alt="profile"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full cursor-pointer items-center justify-center bg-gray-400 text-4xl font-medium text-gray-50">
                  <BiSolidImageAdd className="cursor-pointer text-5xl text-gray-50" />
                </div>
              )}

              <div
                onClick={() => setOpen(true)}
                className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 opacity-0 transition-all duration-300 group-hover:opacity-100"
              >
                <BiSolidImageAdd className="cursor-pointer text-5xl text-gray-50" />
              </div>
            </div>

            <div className="grid w-full grid-cols-2 gap-5">
              <FormField
                control={profileForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="name" {...field} c />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={profileForm.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Username</FormLabel>
                    <FormControl>
                      <Input disabled placeholder={auth.user.userName} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={profileForm.control}
                name=" email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input  disabled placeholder={auth.user.email} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={profileForm.control}
                name="mobile"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mobile</FormLabel>
                    <FormControl>
                      <Input disabled placeholder={auth.user.phone} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={profileForm.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address</FormLabel>
                    <FormControl>
                      <Input placeholder="address" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={profileForm.control}
                name="pincode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Pincode</FormLabel>
                    <FormControl>
                      <Input placeholder="pincode" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={profileForm.control}
                name="bio"
                render={({ field }) => (
                  <FormItem className="col-span-2">
                    <FormLabel>Bio</FormLabel>
                    <FormControl>
                      <Textarea placeholder="bio" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button className="mb-10">Save Details</Button>
          </form>
        </Form>
      </div>
    </div>
  );
}

export default ProfileEdit;
