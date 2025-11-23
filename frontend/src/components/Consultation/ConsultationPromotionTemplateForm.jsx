import { Input } from "@/components/ui/input";
import React, { useState } from "react";
import { MdAddCircleOutline } from "react-icons/md";
import UploadFilesDialog from "./UploadDocs";
import uploadFile from "@/lib/uploadFiles";
import { Button } from "../ui/button";
import { BiMinusCircle } from "react-icons/bi";

const ConsultationPromotionTemplateForm = ({ promotions, setPromotions }) => {
  const [open, setOpen] = useState(false);
  const [files, setFiles] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [index, setIndex] = useState(null);

  const handleInputChange = (index, field, value) => {
    const newPromotions = [...promotions];
    newPromotions[index][field] = value;
    setPromotions(newPromotions);
  };

  const upload = async (file, index) => {
    if (index != null) {
      const url = await uploadFile(file[0], "docs", setUploadProgress);
      handleInputChange(index, "reference", url);
      setFiles([]);
      setUploadProgress(0);
      setIndex(null);
    }
  };

  const onClose = () => {
    setOpen(false);
    setFiles([]);
    setUploadProgress(0);
    setIndex(null);
  };

  return (
    <>
      <table className="border-spacing-4 gap-4">
        <thead>
          <tr>
            <th className="text-nowrap p-4">Type of Promotion</th>
            <th className="text-nowrap p-4">Price</th>
            <th className="text-nowrap p-4">Max. Quantity</th>
            <th className="text-nowrap p-4">Reference</th>
          </tr>
        </thead>
        <tbody>
          {promotions.map((promotion, index) => (
            <tr key={index}>
              <td className="p-4">
                <Input
                  placeholder="Enter promotion type"
                  value={promotion.type}
                  onChange={(e) =>
                    handleInputChange(index, "type", e.target.value)
                  }
                />
              </td>
              <td className="p-4">
                <Input
                  placeholder="Enter price"
                  value={promotion.price}
                  onChange={(e) =>
                    handleInputChange(index, "price", e.target.value)
                  }
                  type="number"
                />
              </td>
              <td className="p-4">
                <Input
                  placeholder="Enter max quantity"
                  value={promotion.maxQuantity}
                  onChange={(e) =>
                    handleInputChange(index, "maxQuantity", e.target.value)
                  }
                  type="number"
                />
              </td>
              <td className="p-4">
                {promotion.reference ? (
                  <>
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => {
                        window.open(promotion.reference, "_blank");
                      }}
                    >
                      View
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      onClick={() => {
                        setIndex(index);
                        setOpen(true);
                      }}
                      className="w-full"
                    >
                      Upload Demo File
                    </Button>
                  </>
                )}
              </td>
              <td className="p-4">
                <BiMinusCircle
                  onClick={() => {
                    setPromotions((prev) => prev.filter((_, i) => i !== index));
                  }}
                  className="cursor-pointer text-4xl"
                />
              </td>
            </tr>
          ))}
          <tr>
            <td className="p-4">
              <Input disabled placeholder="Enter promotion type" />
            </td>
            <td className="p-4">
              <Input disabled placeholder="Enter price" />
            </td>
            <td className="p-4">
              <Input disabled placeholder="Enter max quantity" />
            </td>
            <td className="p-4">
              <Input disabled placeholder="Enter reference" />
            </td>
            <td className="p-4">
              <MdAddCircleOutline
                className="cursor-pointer text-4xl"
                onClick={() => {
                  setPromotions((prev) => [
                    ...prev,
                    {
                      type: "",
                      price: "",
                      maxQuantity: "",
                      reference: null,
                    },
                  ]);
                }}
              />
            </td>
          </tr>
        </tbody>
      </table>
      <UploadFilesDialog
        title="Upload Reference"
        open={open}
        setOpen={onClose}
        setFiles={setFiles}
        upload={(file) => upload(file, index)}
        uploadProgress={uploadProgress}
      />
    </>
  );
};

export default ConsultationPromotionTemplateForm;
