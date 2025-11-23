import UploadImage from "@/components/ui/uploadImageBox";
import uploadFile from "@/lib/uploadFiles";
import { useEffect, useState } from "react";
import validateImageAspectRatio from "@/lib/validateImageAspectRatio";
import {
  uploadAdsBanner,
  getAllAdsBanners,
  deleteAdsBanner,
} from "@/api/adsApi";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Trash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { set } from "lodash";

const AdsBannerAdmin = () => {
  const [file, setFile] = useState(null);
  const [image, setImage] = useState(null);
  const [adsHistory, setAdsHistory] = useState([]);
  const [adsUrl, setAdsUrl] = useState("");
  const [imagePercentage, setImagePercentage] = useState(null);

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
          "ads-banner",
          setImagePercentage,
          setImage,
        );
        if (url) {
          setImage(url);
          const data = await uploadAdsBanner(
            "Ads Banner",
            "Ads Banner",
            url,
            adsUrl,
          );
          setAdsHistory((prev) => [data, ...prev]);
          setAdsUrl("");
          return true;
        } else {
          toast.error("Failed to upload image");
          setFile(null);
          setImage(null);
          setImagePercentage(null);
          return false;
        }
      } catch (error) {
        toast.error("Failed to upload image");
        setFile(null);
        setImage(null);
        setImagePercentage(null);
        return false;
      }
    }
  };

  const handleDeleteAdsBanner = (id) => {
    deleteAdsBanner(id).then((isDeleted) => {
      if (isDeleted) {
        setAdsHistory((prev) => prev.filter((ads) => ads._id !== id));
      }
    });
  };

  useEffect(() => {
    getAllAdsBanners().then((data) => {
      setAdsHistory(data);
    });
  }, []);

  return (
    <>
      <div className="container flex min-h-screen w-full">
        <div className="mb-10 flex w-full flex-col items-start justify-start">
          <section className="mt-6 flex w-full items-center justify-between border-b-2 border-black p-2 text-xl font-bold">
            <h2 className="text-xl font-bold">Ads Banner</h2>
          </section>
          <section className="container mt-10 flex w-full items-start justify-between gap-10">
            <div className="flex w-1/3 flex-col items-center justify-center space-y-4 rounded-md border p-4 shadow-md">
              <UploadImage
                title={"Upload Ads Banner"}
                setFile={setFile}
                upload={handleUploadImage}
                uploadProgress={imagePercentage}
                imageValidation={(file) =>
                  validateImageAspectRatio(file, 4 / 1, "4:1")
                }
                moreComponent={
                  <Input
                    value={adsUrl}
                    placeholder=" URL"
                    onChange={(e) => setAdsUrl(e.target.value)}
                  />
                }
              />
            </div>

            {adsHistory.length > 0 && (
              <div className="grid grid-cols-1 items-center justify-center gap-8 border p-10 shadow-md xl:grid-cols-2">
                {adsHistory.map((ads, index) => (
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
                      <AspectRatio ratio={4 / 1}>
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

export default AdsBannerAdmin;
