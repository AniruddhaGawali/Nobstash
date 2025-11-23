import React, { useEffect, useState } from "react";
import { Button } from "./button";

function UploadImage({
  title,
  setFile,
  upload,
  uploadProgress,
  imageValidation,
  moreComponent,
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [filePreview, setFilePreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const handleDragOver = (event) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = async (event) => {
    event.preventDefault();
    setIsDragging(false);

    const file = event.dataTransfer.files[0];
    setError(null);

    if (file) {
      setSelectedFile(file);
      if (imageValidation) {
        const isValid = await imageValidation(file);
        console.log(isValid);
        if (isValid != null) {
          setError(isValid);
        }
      }
      setFilePreview(URL.createObjectURL(file));
    }
  };

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    setError(null);
    if (file) {
      setSelectedFile(file);
      if (imageValidation) {
        const isValid = await imageValidation(file);
        console.log(isValid);
        if (isValid != null) {
          setError(isValid);
        }
      }
      setFilePreview(URL.createObjectURL(file));
    }
  };

  const handleUpload = async () => {
    if (selectedFile) {
      if (imageValidation) {
        const isValid = await imageValidation(selectedFile);
        if (isValid != null) {
          setError(isValid);
          return;
        }
      }
      setUploading(true);
      setFile(selectedFile);
      upload(selectedFile).then((res) => {
        if (res) {
          setError(null);
        } else {
          setUploading(false);
          setError("Failed to upload image");
        }
      });
    }
  };

  useEffect(() => {
    if (uploadProgress === 100) {
      setUploading(false);
      setFilePreview(null);
      setSelectedFile(null);
    }
  }, [uploadProgress]);

  return (
    <div className="flex w-full flex-col items-center justify-center space-y-4">
      <div className="text-xl font-semibold">{title}</div>
      <div
        className={`flex h-48 w-full items-center justify-center rounded-lg border-2 border-dashed border-gray-400 ${
          isDragging ? "border-black bg-gray-300" : "bg-gray-200"
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <label
          htmlFor="file"
          className="flex h-full w-full cursor-pointer items-center justify-center overflow-hidden"
        >
          <input
            type="file"
            id="file"
            className="hidden"
            accept="image/*"
            onChange={handleFileChange}
          />
          <div className="flex h-full w-full items-center justify-center text-gray-500">
            {filePreview ? (
              <img
                src={filePreview}
                alt="Preview"
                className="max-h-full max-w-full object-contain"
              />
            ) : (
              "Select or Drop Image"
            )}
          </div>
        </label>
      </div>
      {filePreview && (
        <div className="mt-2 text-center text-gray-600">
          {filePreview.startsWith("blob:")
            ? "Image preview"
            : "File name: " + filePreview}
        </div>
      )}

      {error && <div className="text-destructive">{error}</div>}

      {moreComponent && moreComponent}

      <Button onClick={handleUpload} className="w-full" disabled={uploading}>
        {uploading ? `Uploading... ${uploadProgress}%` : "Upload"}
      </Button>
    </div>
  );
}

export default UploadImage;
