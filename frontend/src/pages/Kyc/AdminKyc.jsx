import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import axiosInstance from "@/api/axios";
import { fetchKYCStatusAndType, updateKYCStatusAndType } from "@/api/kycApi";
import { toast } from "sonner";

const AdminKyc = () => {
  const location = useLocation();
  const { userId } = location.state;
  const [aadhaarData, setAadhaarData] = useState(null);
  const [panData, setPanData] = useState(null);
  const [gstData, setGstData] = useState(null);
  const [cinData, setCinData] = useState(null);
  const [bankData, setBankData] = useState(null);
  const [kycStatusAndType, setKycStatusAndType] = useState(null); // State to hold KYC status and type

  const [verifyloading , setVerifyLoading] = useState(false)
  const [resetloading , setResetLoading] = useState(false)

  const [aadhaarRemark, setAadhaarRemark] = useState("");
  const [panRemark, setPanRemark] = useState("");
  const [gstRemark, setGstRemark] = useState("");
  const [cinRemark, setCinRemark] = useState("");
  const [bankRemark, setBankRemark] = useState("");

  useEffect(() => {
    fetchData();
  }, [userId, aadhaarRemark, panRemark, gstRemark, cinRemark, bankRemark]);

  const fetchData = async () => {
    try {
      const [aadhaarRes, panRes, gstRes, cinRes, bankRes] = await Promise.all(
        [
          axiosInstance.get(`/kyc/aadhaar/${userId}`),
          axiosInstance.get(`/kyc/pan/${userId}`),
          axiosInstance.get(`/kyc/gst/${userId}`),
          axiosInstance.get(`/kyc/cin/${userId}`),
          axiosInstance.get(`/kyc/bank/${userId}`),
        ],
      );

      const kycStatusAndTypeRes = await fetchKYCStatusAndType(userId); // Call fetchKYCStatusAndType function

      setKycStatusAndType(kycStatusAndTypeRes); // Set KYC status and type data
      setAadhaarData(aadhaarRes?.data);
      setPanData(panRes?.data);
      setGstData(gstRes?.data);
      setCinData(cinRes?.data);
      setBankData(bankRes?.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  const updateAadhaarStatus = async (status) => {
    try {
      await axiosInstance.post("/kyc/aadhaar/update-kyc-status", {
        user_id: userId,
        status,
      });
    } catch (error) {
      console.error("Error updating Aadhaar KYC status:", error);
    }
  };

  const updatePanStatus = async (status) => {
    try {
      await axiosInstance.post("/kyc/pan/update-kyc-status", {
        user_id: userId,
        status,
      });
    } catch (error) {
      console.error("Error updating PAN KYC status:", error);
    }
  };

  const updateGstStatus = async (status) => {
    try {
      await axiosInstance.post("/kyc/gst/update-kyc-status", {
        user_id: userId,
        status,
      });
    } catch (error) {
      console.error("Error updating GST KYC status:", error);
    }
  };

  const updateCinStatus = async (status) => {
    try {
      await axiosInstance.post("/kyc/cin/update-kyc-status", {
        user_id: userId,
        status,
      });
    } catch (error) {
      console.error("Error updating CIN KYC status:", error);
    }
  };

  const updateBankStatus = async (status) => {
    try {
      await axiosInstance.post("/kyc/bank/update-kyc-status", {
        user_id: userId,
        status,
      });
    } catch (error) {
      console.error("Error updating Bank KYC status:", error);
    }
  };

  const handleVerifyClick = async () => {
    try {

      setVerifyLoading(true)
      const updatedKyc = await updateKYCStatusAndType(
        userId,
        kycStatusAndType.kycType,
        "VERIFIED",
      );
      setKycStatusAndType((prevState) => ({
        ...prevState,
        kycStatus: "VERIFIED",
      }));

      // Update KYC status for each component
      if(kycStatusAndType.kycType === "Individual") {
        await Promise.all([
          updateAadhaarStatus("VERIFIED"),
          updatePanStatus("VERIFIED"),
          updateBankStatus("VERIFIED"),
        ]);
      }
      else{
        await Promise.all([
          updateGstStatus("VERIFIED"),
          updateCinStatus("VERIFIED"),
          updatePanStatus("VERIFIED"),
          updateBankStatus("VERIFIED"),
        ]);
      }
      setVerifyLoading(false)
      toast.success("KYC verified successfully");
    } catch (error) {
      console.error("Error updating KYC status:", error);
      toast.error("Error updating KYC status");
    }
  };

  const handleResetClick = async () => {
    try {
      setResetLoading(true)
      setKycStatusAndType((prevState) => ({
        ...prevState,
        kycStatus: "NOT VERIFIED",
      }));
      await axiosInstance.post("/kyc/kyc/reset", {
        user_id: userId,
      });
      setResetLoading(false)
      // Update KYC status for each component to INCOMPLETE
     
      toast.success("KYC reset successfully");
    } catch (error) {
      console.error("Error resetting KYC status:", error);
      toast.error("Error resetting KYC status");
    }
  };

  const getGSTAddress = () => {
    const addr = gstData?.response?.data?.adadr?.[0]?.addr;
    if (addr) {
      return `${addr.bnm || ""} ${addr.st || ""} ${addr.loc || ""} ${addr.bno || ""} ${addr.flno || ""} ${addr.lt || ""} ${addr.stcd || ""} ${addr.pncd || ""}`.trim();
    }
    return "N/A";
  };

  const updateRemark = async (type) => {
    let url = "";
    let remarks = "";
    switch (type) {
      case "aadhaar":
        url = "/kyc/aadhaar/update-remark";
        remarks = aadhaarRemark;
        toast.success("Aadhaar remark updated");
        break;
      case "pan":
        url = "/kyc/pan/update-remark";
        remarks = panRemark;
        toast.success("PAN remark updated");
        break;
      case "gst":
        url = "/kyc/gst/update-remark";
        remarks = gstRemark;
        toast.success("GST remark updated");
        break;
      case "cin":
        url = "/kyc/cin/update-remark";
        remarks = cinRemark;
        toast.success("CIN remark updated");
        break;
      case "bank":
        url = "/kyc/bank/update-remark";
        remarks = bankRemark;
        toast.success("Bank remark updated");
        break;
      default:
        return;
    }

    try {
      await axiosInstance.post(url, {
        user_id: userId,
        remarks,
      });
      fetchData();
    } catch (error) {
      console.error(`Error updating ${type} remark:`, error);
    }
  };

  return (
    <div className="mt-4 px-4">
      <div className="border-b-2 border-black px-2 py-1 text-xl font-bold">
        KYC
      </div>
      {kycStatusAndType && (
        <div className="flex justify-between border-b-2 border-black px-2 py-2 font-bold">
          <div>
            {kycStatusAndType.userName} ({kycStatusAndType.kycType})
          </div>
          <div>{kycStatusAndType.kycStatus}</div>
        </div>
      )}
      <table className="mt-4 min-w-full table-fixed">
        <thead>
          <tr>
            <th className="w-1/6 border-b-2 px-4 py-2 text-left">
              Particulars
            </th>
            <th className="w-1/6 border-b-2 px-4 py-2 text-center">
              Incorporation
            </th>
            <th className="w-1/6 border-b-2 px-4 py-2 text-center">GSTIN</th>
            <th className="w-1/6 border-b-2 px-4 py-2 text-center">Aadhaar</th>
            <th className="w-1/6 border-b-2 px-4 py-2 text-center">PAN</th>
            <th className="w-1/6 border-b-2 px-4 py-2 text-center">Bank</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="w-1/6 border-b-2 px-4 py-2 text-left font-bold">
              Name
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              {cinData?.response?.data?.company_master_data?.company_name ||
                "N/A"}
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              {gstData?.response?.data?.data?.tradeNam || "N/A"}
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              {aadhaarData?.otpVerification?.response?.data?.name || "N/A"}
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              {panData?.name_as_per_pan || "N/A"}
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              {bankData?.response?.data?.name_at_bank || "N/A"}
            </td>
          </tr>
          <tr>
            <td className="w-1/6 border-b-2 px-4 py-2 text-left font-bold">
              Number
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              {cinData?.cin || "N/A"}
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              {gstData?.gstin || "N/A"}
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              {aadhaarData?.otpRequest?.aadhaar_number || "N/A"}
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              {panData?.pan || "N/A"}
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              {bankData?.account_number || "N/A"}
            </td>
          </tr>
          <tr>
            <td className="w-1/6 border-b-2 px-4 py-2 text-left font-bold">
              DOB/registeration
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              {cinData?.response?.data?.company_master_data
                ?.date_of_incorporation || "N/A"}
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              {gstData?.response?.data?.data?.rgdt || "N/A"}
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              {aadhaarData?.otpVerification?.response?.data?.dob || "N/A"}
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              {panData?.date_of_birth || "N/A"}
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              {bankData?.bank?.dob || "N/A"}
            </td>
          </tr>
          <tr>
            <td className="w-1/6 border-b-2 px-4 py-2 text-left font-bold">
              Address
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              {cinData?.response?.data?.company_master_data
                ?.registered_address || "N/A"}
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              {getGSTAddress()}
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              {aadhaarData?.otpVerification?.response?.data?.address || "N/A"}
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              {panData?.pan?.address || "N/A"}
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              {bankData?.bank?.address || "N/A"}
            </td>
          </tr>
          <tr>
            <td className="w-1/6 border-b-2 px-4 py-2 text-left font-bold">
              Status
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              {cinData?.response?.data?.company_master_data?.[
                "company_status(for_efiling)"
              ] || "N/A"}
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              {gstData?.response?.data?.data.sts}
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              {aadhaarData?.otpVerification?.response?.data?.status || "N/A"}
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              {panData?.response?.data?.status || "N/A"}
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              {bankData?.response?.data?.account_exists === true
                ? "Exists"
                : "Not Exists" || "N/A"}
            </td>
          </tr>
          <tr>
            <td className="w-1/6 border-b-2 px-4 py-2 text-left font-bold">
              Remarks
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              <input
                type="text"
                value={cinRemark}
                onChange={(e) => setCinRemark(e.target.value)}
                placeholder="Enter Remark"
                className="rounded border p-1"
              />
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              <input
                type="text"
                value={gstRemark}
                onChange={(e) => setGstRemark(e.target.value)}
                placeholder="Enter Remark"
                className="rounded border p-1"
              />
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              <input
                type="text"
                value={aadhaarRemark}
                onChange={(e) => setAadhaarRemark(e.target.value)}
                placeholder="Enter Remark"
                className="rounded border p-1"
              />
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              
              <input
                type="text"
                value={panRemark}
                onChange={(e) => setPanRemark(e.target.value)}
                placeholder="Enter Remark"
                className="rounded border p-1"
              />
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              <input
                type="text"
                value={bankRemark}
                onChange={(e) => setBankRemark(e.target.value)}
                placeholder="Enter Remark"
                className="rounded border p-1"
              />
            </td>
          </tr>
          <tr>
            <td className="w-1/6 border-b-2 px-4 py-2 text-left font-bold">
              Others
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              <button
                onClick={() => updateRemark("cin")}
                className="ml-2 rounded bg-black px-2 py-1 text-white"
              >
                Send Remark
              </button>
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              
              <button
                onClick={() => updateRemark("gst")}
                className="ml-2 rounded bg-black px-2 py-1 text-white"
              >
                Send Remark
              </button>
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              
              <button
                onClick={() => updateRemark("aadhaar")}
                className="ml-2 rounded bg-black px-2 py-1 text-white"
              >
                Send Remark
              </button>
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              <button
                onClick={() => updateRemark("pan")}
                className="ml-2 rounded bg-black px-2 py-1 text-white"
              >
                Send Remark
              </button>
            </td>
            <td className="w-1/6 border-b-2 px-4 py-2 text-center">
              <button
                onClick={() => updateRemark("bank")}
                className="ml-2 rounded bg-black px-2 py-1 text-white"
              >
                Send Remark
              </button>
            </td>
          </tr>
        </tbody>
      </table>
      <div className="ml-2 mt-4 flex justify-start gap-5">
        <button
          className="rounded bg-black px-4 py-2 text-white"
          onClick={handleVerifyClick}
          disabled={verifyloading}
        >
          {verifyloading ? "Verifying..." : "Verify"}
        </button>
        <button
          className="rounded bg-black px-4 py-2 text-white"
          onClick={handleResetClick}
          disabled={resetloading}
        >
          {resetloading ? "Resetting..." : "Reset"}
        </button>
      </div>
    </div>
  );
};

export default AdminKyc;
