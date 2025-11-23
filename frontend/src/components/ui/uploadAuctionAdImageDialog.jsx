import React, { useEffect, useState, useRef } from "react";
import { Button } from "./button";
import uploadFile from "@/lib/uploadFiles"; // Adjust the import path as necessary

function UploadAuctionAdImageDialog({ title, setOpen, setBanner }) {
  const [isDragging, setIsDragging] = useState(false);
  const [filePreview, setFilePreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const dialogRef = useRef(null);

  const handleDragOver = (event) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files[0];
    handleFile(file);
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    handleFile(file);
  };

  const handleFile = (file) => {
    if (!file.type.startsWith("image/")) {
      setError("Only image files are allowed.");
      return;
    }

    const image = new Image();
    image.src = URL.createObjectURL(file);
    image.onload = () => {
      if (image.width / image.height !== 4 / 1) {
        setError("Image must have a 4:1 aspect ratio.");
        return;
      }
      setFilePreview(image.src);
      setSelectedFile(file);
      setError("");
    };
  };

  const handleUpload = async () => {
    if (selectedFile) {
      try {
        const downloadURL = await uploadFile(
          selectedFile,
          "banner",
          setUploadProgress
        );
        setBanner(selectedFile.name, downloadURL); // Send file name and download URL
        setOpen(false);
      } catch (error) {
        setError("Error uploading file. Please try again.");
      }
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dialogRef.current && !dialogRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [setOpen]);

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gray-500 bg-opacity-75">
      <div
        ref={dialogRef}
        className="mx-auto w-full max-w-3xl rounded border p-4 shadow bg-white"
      >
        <h2 className="mb-4 text-lg font-bold">{title}</h2>
        <div className="flex flex-col items-center justify-center space-y-4">
          <div
            className={`flex h-64 w-full items-center justify-center rounded-lg border-2 border-dashed border-gray-400 p-4 ${
              isDragging ? "border-black bg-gray-300" : "bg-gray-200"
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <label
              htmlFor="file"
              className="flex h-full w-full cursor-pointer items-center justify-center overflow-hidden p-4"
            >
              <input
                type="file"
                id="file"
                className="hidden"
                accept="image/*"
                onChange={handleFileChange}
              />
              {filePreview ? (
                <img
                  src={filePreview}
                  alt="Preview"
                  className="max-h-full max-w-full object-cover border border-gray-300 rounded"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-gray-500">
                  Select or Drop an Image
                </div>
              )}
            </label>
          </div>
          {error && <div className="text-red-500">{error}</div>}
          <Button
            onClick={handleUpload}
            className="w-full"
            disabled={!selectedFile || error}
          >
            Upload
          </Button>
          {uploadProgress > 0 && (
            <div className="w-full bg-gray-200 rounded-full">
              <div
                className="text-xs font-medium text-blue-100 text-center p-0.5 leading-none rounded-full"
                style={{ width: `${uploadProgress}%` }}
              >
                {uploadProgress}%
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default UploadAuctionAdImageDialog;
