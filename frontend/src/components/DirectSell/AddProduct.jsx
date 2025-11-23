import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import uploadFile from "@/lib/uploadFiles";
import UploadAuctionImageDialog from "../ui/uploadAuctionImageDialog";

const AddProduct = () => {
  const navigate = useNavigate();
  const [sellImages, setSellImages] = useState([]);
  const [uploadProgress, setUploadProgress] = useState({});
  const [files, setFiles] = useState([]);
  const [open, setOpen] = useState(true);
  const [error, setError] = useState("");

  const handleUploadSellImages = async (files) => {
    if (files.length > 0) {
      const uploadPromises = files.map((file, index) =>
        uploadFile(file, "sellImage", (progress) =>
          setUploadProgress((prevProgress) => ({
            ...prevProgress,
            [index]: progress,
          }))
        )
      );
      try {
        const sellImagesURLs = await Promise.all(uploadPromises);
        setSellImages(sellImagesURLs);
        setError("");
      } catch (error) {
        console.error("Error uploading sell images:", error);
        setError("Error uploading sell images. Please try again.");
      }
    }
  };

  useEffect(() => {
    if (
      files.length > 0 &&
      Object.keys(uploadProgress).length === files.length &&
      Object.values(uploadProgress).every((progress) => progress === 100)
    ) {
      if (sellImages.length > 0) {
        console.log("Sell Images uploaded successfully:", sellImages);
        navigate("/direct-sell/addproduct", { state: { sellImages } });
      }
    }
  }, [uploadProgress, files.length, sellImages, navigate]);

  return (
    <div className="max-w-full pt-2">
      {error && <div className="text-red-500 mb-4">{error}</div>}
      <UploadAuctionImageDialog
        title="Upload Images"
        open={open}
        setOpen={setOpen}
        setFiles={(files) => {
          setFiles(files);
          setError(""); // Clear error when new files are selected
        }}
        upload={handleUploadSellImages}
        uploadProgress={uploadProgress}
        images={sellImages}
      />
    </div>
  );
};

export default AddProduct;