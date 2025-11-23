import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";

function UploadFilesDialog({
  title,
  open,
  setOpen,
  setFiles,
  upload,
  uploadProgress,
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);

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
    if (files.length) {
      setSelectedFiles(files);
    }
  };

  const handleFileChange = (event) => {
    const files = Array.from(event.target.files);
    if (files.length) {
      setSelectedFiles(files);
    }
  };

  const handleUpload = () => {
    if (selectedFiles.length) {
      setUploading(true);
      setFiles(selectedFiles);
      upload(selectedFiles);
    }
  };

  useEffect(() => {
    if (uploadProgress === 100) {
      setUploading(false);
      setOpen(false);
    }
  }, [uploadProgress]);

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          setFiles([]);
          setSelectedFiles([]);
          setUploading(false);
        }
        setOpen(isOpen);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col items-center justify-center space-y-4">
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
                accept="*"
                multiple
                onChange={handleFileChange}
              />
              <div className="flex h-full w-full items-center justify-center text-gray-500">
                Select or Drop Files
              </div>
            </label>
          </div>

          <div className="flex flex-col items-center justify-center space-y-2">
            {selectedFiles.map((file) => (
              <div
                key={file.name}
                className="grid w-full grid-cols-4 space-x-2 rounded-md border p-2 text-left"
              >
                <span className="col-span-2 truncate">{file.name}</span>
                <span>{file.type}</span>
                <div className="flex justify-end">
                  <Trash2
                    className="cursor-pointer"
                    onClick={() => {
                      setSelectedFiles((files) =>
                        files.filter((f) => f.name !== file.name),
                      );
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <Button
            onClick={handleUpload}
            className="w-full"
            disabled={uploading}
          >
            {uploading ? `Uploading... ${uploadProgress}%` : "Upload"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default UploadFilesDialog;
