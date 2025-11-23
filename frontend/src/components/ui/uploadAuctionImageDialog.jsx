import React, { useEffect, useState } from "react";
import { Button } from "./button";

function UploadAuctionImageDialog({
  title,
  setOpen,
  setFiles,
  upload,
  uploadProgress,
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [filePreviews, setFilePreviews] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [isValidAspectRatios, setIsValidAspectRatios] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [error, setError] = useState("");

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
    const files = Array.from(event.dataTransfer.files);
    handleFiles(files);
  };

  const handleFileChange = (event) => {
    const files = Array.from(event.target.files);
    handleFiles(files);
  };

  const handleFiles = (files) => {
    let images = files.filter((file) => file.type.startsWith("image/"));
    let videos = files.filter((file) => file.type.startsWith("video/"));

    // File size validation
    const oversizedImages = images.filter(
      (file) => file.size > 10 * 1024 * 1024,
    ); // 10 MB
    const oversizedVideos = videos.filter(
      (file) => file.size > 100 * 1024 * 1024,
    ); // 100 MB

    if (oversizedImages.length > 0) {
      setError("Each image file should not be greater than 10MB.");
      setSelectedFiles([]);
      setFilePreviews([]);
      setIsValidAspectRatios([]);
      return;
    }
    if (oversizedVideos.length > 0) {
      setError("Video file should not be greater than 100MB.");
      setSelectedFiles([]);
      setFilePreviews([]);
      setIsValidAspectRatios([]);
      return;
    }
    if (images.length < 1) {
      setError("At least 1 image must be selected.");
      setSelectedFiles([]);
      setFilePreviews([]);
      setIsValidAspectRatios([]);
      return;
    }

    if (images.length > 4) {
      setError("You can select up to 4 images.");
      setSelectedFiles([]);
      setFilePreviews([]);
      setIsValidAspectRatios([]);
      return;
    }

    if (videos.length > 1) {
      setError("You can select only 1 video.");
      setSelectedFiles([]);
      setFilePreviews([]);
      setIsValidAspectRatios([]);
      return;
    }

    let allFiles = images.concat(videos);
    checkAspectRatios(allFiles);
    setSelectedFiles(allFiles);
    setFilePreviews(allFiles.map((file) => URL.createObjectURL(file)));
    setError("");
  };

  const checkAspectRatios = (files) => {
    const validAspectRatios = new Array(files.length).fill(true);
    files.forEach((file, index) => {
      if (file.type.startsWith("image/")) {
        const image = new Image();
        image.src = URL.createObjectURL(file);
        image.onload = () => {
          validAspectRatios[index] = image.width === image.height;
          setIsValidAspectRatios([...validAspectRatios]);
        };
      } else if (file.type.startsWith("video/")) {
        const video = document.createElement("video");
        video.src = URL.createObjectURL(file);
        video.onloadedmetadata = () => {
          validAspectRatios[index] = video.videoWidth === video.videoHeight;
          setIsValidAspectRatios([...validAspectRatios]);
        };
      }
    });
  };

  const handleUpload = () => {
    if (selectedFiles.length > 0) {
      setUploading(true);
      setFiles(selectedFiles);
      upload(selectedFiles);
    }
  };

  useEffect(() => {
    if (
      selectedFiles.length > 0 &&
      Object.values(uploadProgress).every((progress) => progress === 100)
    ) {
      setUploading(false);
      setOpen(false);
    }
  }, [uploadProgress, selectedFiles.length, setOpen]);

  const handlePrev = () => {
    setCurrentIndex((prevIndex) =>
      prevIndex === 0 ? filePreviews.length - 1 : prevIndex - 1,
    );
  };

  const handleNext = () => {
    setCurrentIndex((prevIndex) =>
      prevIndex === filePreviews.length - 1 ? 0 : prevIndex + 1,
    );
  };

  return (
    <div className="mx-auto max-w-lg rounded border p-4 shadow">
      <h2 className="mb-4 text-lg font-bold">{title}</h2>max 5 files (4 images &
      1 video) with aspect ratio 1:1
      <h2 className="mb-4 text-lg font-bold"></h2>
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
              accept="image/*,.mkv,.mp4,.avi,.mov,.wmv,.flv,.webm,.mpeg,.3gp,.m4v,.mpg"
              multiple
              onChange={handleFileChange}
            />
            {filePreviews.length > 0 && (
              <div className="relative flex h-full w-full items-center justify-center">
                {filePreviews.length > 1 && (
                  <button
                    className="absolute left-0 z-10 bg-gray-500 p-2 text-white"
                    onClick={handlePrev}
                  >
                    &lt;
                  </button>
                )}
                {selectedFiles[currentIndex] &&
                selectedFiles[currentIndex].type.startsWith("image/") ? (
                  <img
                    src={filePreviews[currentIndex]}
                    alt={`Preview ${currentIndex}`}
                    className="max-h-full max-w-full rounded border border-gray-300 object-cover"
                  />
                ) : selectedFiles[currentIndex] &&
                  selectedFiles[currentIndex].type.startsWith("video/") ? (
                  <video
                    src={filePreviews[currentIndex]}
                    controls
                    className="max-h-full max-w-full rounded border border-gray-300"
                  />
                ) : selectedFiles[currentIndex] &&
                  selectedFiles[currentIndex].type.startsWith("audio/") ? (
                  <audio
                    src={filePreviews[currentIndex]}
                    controls
                    className="max-w-full rounded border border-gray-300"
                  />
                ) : null}
                {filePreviews.length > 1 && (
                  <button
                    className="absolute right-0 z-10 bg-gray-500 p-2 text-white"
                    onClick={handleNext}
                  >
                    &gt;
                  </button>
                )}
              </div>
            )}
            {!filePreviews.length && (
              <div className="flex h-full w-full items-center justify-center text-gray-500">
                Select or Drop Images/Video
              </div>
            )}
          </label>
        </div>
        {error && <div className="text-red-500">{error}</div>}
        {isValidAspectRatios.includes(false) && (
          <div className="text-red-500">
            All images / video must be square with 1:1 aspect ratio.
          </div>
        )}
        <Button
          onClick={handleUpload}
          className="w-full"
          disabled={uploading || isValidAspectRatios.includes(false) || error}
        >
          {uploading
            ? `Uploading... ${Math.max(...Object.values(uploadProgress))}%`
            : "Upload"}
        </Button>
      </div>
    </div>
  );
}

export default UploadAuctionImageDialog;
