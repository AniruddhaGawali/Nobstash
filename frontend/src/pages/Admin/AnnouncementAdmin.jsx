import UploadImage from "@/components/ui/uploadImageBox";
import uploadFile from "@/lib/uploadFiles";
import { useEffect, useState } from "react";
import validateImageAspectRatio from "@/lib/validateImageAspectRatio";
import {
  deleteAnnouncement,
  getAllAnnouncements,
  uploadAnnouncement,
} from "@/api/announcementApi";
import { createAdminNotification } from "@/api/notificationApi";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Trash } from "lucide-react";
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
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/textarea";

const announcementSchema = z.object({
  title: z
    .string()
    .min(3, "Title must be at least 3 characters long")
    .max(50, "Title must be at most 50 characters long"),
  message: z
    .string()
    .min(3, "Message must be at least 3 characters long")
    .max(200, "Message must be at most 200 characters long"),
});

const AnnouncementAndBannerAdmin = () => {
  const [file, setFile] = useState(null);
  const [image, setImage] = useState(null);
  const [announcementsHistory, setAnnouncementsHistory] = useState([]);
  const [imagePercentage, setImagePercentage] = useState(null);
  const [adsUrl, setAdsUrl] = useState("");

  const announcementForm = useForm({
    resolver: zodResolver(announcementSchema),
    defaultValues: {
      title: "",
      message: "",
    },
  });

  const handleSubmitAnnouncement = (values) => {
    createAdminNotification(values.title, values.message)
      .then((data) => {
        toast.success("Announcement created successfully");
      })
      .catch((error) => {
        console.log(error);
        toast.error("Failed to create announcement");
      });
  };

  const handleUploadImage = async (file) => {
    if (file) {
      if (adsUrl === "") {
        toast.error("Please enter the URL");
        setFile(null);
        setImage(null);
        setImagePercentage(null);
        return false;
      }
      try {
        const url = await uploadFile(
          file,
          "announcement-banner",
          setImagePercentage,
          setImage,
        );
        if (url) {
          setImage(url);
          const data = await uploadAnnouncement(
            "Announcement Banner",
            "Announcement Banner",
            url,
            adsUrl,
          );
          setAnnouncementsHistory((prev) => [data, ...prev]);
          setAdsUrl("");
          return true;
        }

        return false;
      } catch (error) {
        toast.error("Failed to upload image");
        return false;
      }
    }
    return false;
  };

  const handleDeleteAdsBanner = (id) => {
    deleteAnnouncement(id).then((isDeleted) => {
      if (isDeleted) {
        setAnnouncementsHistory((prev) => prev.filter((ads) => ads._id !== id));
      }
    });
  };

  useEffect(() => {
    getAllAnnouncements().then((data) => {
      setAnnouncementsHistory(data);
    });
  }, []);

  return (
    <>
      <div className="container flex min-h-screen w-full flex-col">
        <div className="mb-10 flex w-full flex-col items-start justify-start">
          <section className="mt-6 flex w-full items-center justify-between border-b-2 border-black p-2 text-xl font-bold">
            <h2 className="text-xl font-bold">Announcements</h2>
          </section>
          <section className="mt-10 flex w-full items-start justify-between gap-10">
            <Form {...announcementForm}>
              <form
                onSubmit={announcementForm.handleSubmit(
                  handleSubmitAnnouncement,
                )}
                className="mt-10 w-1/3 space-y-4"
              >
                <h3 className="text-xl font-bold">Notification Message</h3>

                <FormField
                  control={announcementForm.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title</FormLabel>
                      <FormControl>
                        <Input placeholder="title" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={announcementForm.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Message</FormLabel>
                      <FormControl>
                        <Textarea placeholder="message" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button type="submit" className="w-1/3">
                  Post
                </Button>
              </form>
            </Form>
          </section>
        </div>

        <div className="mb-10 flex w-full flex-col items-start justify-start">
          <section className="mt-6 flex w-full items-center justify-between border-b-2 border-black p-2 text-xl font-bold">
            <h2 className="text-xl font-bold">Home Page Announcement</h2>
          </section>
          <section className="container mt-10 flex w-full items-start justify-between gap-10">
            <div className="flex w-1/3 flex-col items-center justify-center space-y-4 rounded-md border p-4 shadow-md">
              <UploadImage
                title={"Upload Ads Banner"}
                setFile={setFile}
                upload={handleUploadImage}
                uploadProgress={imagePercentage}
                imageValidation={(file) =>
                  validateImageAspectRatio(file, 3 / 4, "3:")
                }
                moreComponent={
                  <Input
                    value={adsUrl}
                    placeholder="URL"
                    onChange={(e) => setAdsUrl(e.target.value)}
                  />
                }
              />
            </div>

            {announcementsHistory.length > 0 && (
              <div className="grid grid-cols-1 items-center justify-center gap-8 border p-10 shadow-md xl:grid-cols-2">
                {announcementsHistory.map((ads, index) => (
                  <div key={ads._id + index}>
                    <div className="group relative w-[300px]">
                      <Button
                        size="icon"
                        variant="destructive"
                        className="absolute right-2 top-2 z-10 hidden opacity-80 group-hover:flex"
                        onClick={() => handleDeleteAdsBanner(ads._id)}
                      >
                        <Trash />
                      </Button>
                      <AspectRatio ratio={3 / 4}>
                        <img
                          src={ads.image}
                          alt="Ads Banner"
                          className="rounded-md object-cover"
                        />
                      </AspectRatio>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  );
};

export default AnnouncementAndBannerAdmin;
