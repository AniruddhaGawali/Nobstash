import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import UploadAuctionImageDialog from "@/components/ui/uploadAuctionImageDialog";
import uploadFile from "@/lib/uploadFiles";

const HostAuction = () => {
  const navigate = useNavigate();
  const [auctionImages, setAuctionImages] = useState([]);
  const [uploadProgress, setUploadProgress] = useState({});
  const [files, setFiles] = useState([]);
  const [open, setOpen] = useState(true);
  const [error, setError] = useState("");

  const handleUploadAuctionImages = async (files) => {
    if (files.length > 0) {
      const uploadPromises = files.map((file, index) =>
        uploadFile(file, "auctionImage", (progress) =>
          setUploadProgress((prevProgress) => ({
            ...prevProgress,
            [index]: progress,
          }))
        )
      );
      try {
        const auctionImagesURLs = await Promise.all(uploadPromises);
        setAuctionImages(auctionImagesURLs);
        setError("");
      } catch (error) {
        console.error("Error uploading auction images:", error);
        setError("Error uploading auction images. Please try again.");
      }
    }
  };

  useEffect(() => {
    if (
      files.length > 0 &&
      Object.keys(uploadProgress).length === files.length &&
      Object.values(uploadProgress).every((progress) => progress === 100)
    ) {
      if (auctionImages.length > 0) {
        //console.log("Auction Images uploaded successfully:", auctionImages);
        navigate("/host", { state: { auctionImages } });
      }
    }
  }, [uploadProgress, files.length, auctionImages, navigate]);

  return (
    <div className="max-w-full pt-2">
      {error && <div className="text-red-500 mb-4">{error}</div>}
      <UploadAuctionImageDialog
        title="Upload Auction Images / Video"
        open={open}
        setOpen={setOpen}
        setFiles={(files) => {
          setFiles(files);
          setError(""); // Clear error when new files are selected
        }}
        upload={handleUploadAuctionImages}
        uploadProgress={uploadProgress}
        images={auctionImages}
      />
    </div>
  );
};

export default HostAuction;
