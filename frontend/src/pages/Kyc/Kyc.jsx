import useAuth from "@/redux/dispatch/useAuth";
import { useEffect, useState } from "react";
import React from "react";
import NotAuthenticated from "@/components/NotAuthenticated";
import axiosInstance from "@/api/axios";
import { updateKYCStatusAndType, fetchKYCStatusAndType } from "@/api/kycApi";
import { set } from "date-fns";
import { toast } from "sonner";

const Modal = ({ message, onClose }) => {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="w-full max-w-xs rounded-lg bg-white p-4 shadow-lg sm:max-w-sm md:max-w-md lg:max-w-lg">
        <div className="mb-4 text-lg font-semibold">Error</div>
        <div className="mb-4">{message}</div>
        <button
          className="rounded bg-red-500 px-4 py-2 text-white"
          onClick={onClose}
        >
          Close
        </button>
      </div>
    </div>
  );
};

const Kyc = () => {
  const { isAuthenticated, auth } = useAuth();

  const userId = auth.user.id;

  const [kycType, setKycType] = useState("Individual");
  const [kycStatus, setKycStatus] = useState("INCOMPLETE");

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // expandable
  const [isAadharOpen, setIsAadharOpen] = useState(false);
  const [isIPanOpen, setIsIPanOpen] = useState(false);
  const [isIBankOpen, setIsIBankOpen] = useState(false);
  const [isCPanOpen, setIsCPanOpen] = useState(false);
  const [isCBankOpen, setIsCBankOpen] = useState(false);
  const [isIncorpOpen, setIsIncorpOpen] = useState(false);
  const [isGstinOpen, setIsGstinOpen] = useState(false);

  // status
  const [aadharStatus, setAadharStatus] = useState("INCOMPLETE");
  const [iPanStatus, setIPanStatus] = useState("INCOMPLETE");
  const [iBankStatus, setIBankStatus] = useState("INCOMPLETE");
  const [cPanStatus, setCPanStatus] = useState("INCOMPLETE");
  const [cBankStatus, setCBankStatus] = useState("INCOMPLETE");
  const [incorpStatus, setIncorpStatus] = useState("INCOMPLETE");
  const [gstinStatus, setGstinStatus] = useState("INCOMPLETE");

  // Remarks
  const [aadharRemark, setAadharRemark] = useState(null);
  const [iPanRemark, setIPanRemark] = useState(null);
  const [iBankRemark, setIBankRemark] = useState(null);
  const [cPanRemark, setCPanRemark] = useState(null);
  const [cBankRemark, setCBankRemark] = useState(null);
  const [incorpRemark, setIncorpRemark] = useState(null);
  const [gstinRemark, setGstinRemark] = useState(null);

  // aadhar
  const [aadharNumber, setAadharNumber] = useState("");
  const [otp, setOtp] = useState("");
  const [isOtp, setIsOtp] = useState(false);
  const [isAadharDisabled, setIsAadharDisabled] = useState(false);
  const [isOtpDisabled, setIsOtpDisabled] = useState(false);
  const [showVerifyButton, setShowVerifyButton] = useState(true);

  //individual pan
  const [iPanNumber, setIPanNumber] = useState("");
  const [iPanName, setIPanName] = useState("");
  const [iPanDob, setIPanDob] = useState("");
  const [isIPanDisabled, setIsIPanDisabled] = useState(false);
  const [showIPanSubmitButton, setShowIPanSubmitButton] = useState(true);

  //company pan
  const [cPanNumber, setCPanNumber] = useState("");
  const [cPanName, setCPanName] = useState("");
  const [cPanDob, setCPanDob] = useState("");
  const [isCPanDisabled, setIsCPanDisabled] = useState(false);
  const [showCPanSubmitButton, setShowCPanSubmitButton] = useState(true);

  // individual bank
  const [iIfsc, setIIfsc] = useState("");
  const [iAccountNumber, setIAccountNumber] = useState("");
  const [isIBankDisabled, setIsIBankDisabled] = useState(false);
  const [showIBankSubmitButton, setShowIBankSubmitButton] = useState(true);

  // company bank
  const [cIfsc, setCIfsc] = useState("");
  const [cAccountNumber, setCAccountNumber] = useState("");
  const [isCBankDisabled, setIsCBankDisabled] = useState(false);
  const [showCBankSubmitButton, setShowCBankSubmitButton] = useState(true);

  // Incorporation
  const [cin, setCin] = useState("");
  const [isIncorpDisabled, setIsIncorpDisabled] = useState(false);
  const [showIncorpSubmitButton, setShowIncorpSubmitButton] = useState(true);

  // GSTIN
  const [gstin, setGstin] = useState("");
  const [isGstinDisabled, setIsGstinDisabled] = useState(false);
  const [showGstinSubmitButton, setShowGstinSubmitButton] = useState(true);

  // Error state
  const [error, setError] = useState("");

  const sendOtpClick = async () => {
    if (!aadharNumber) {
      setError("Please enter your Aadhar number.");
      return;
    }
    try {
      setIsLoading(true);
      const response = await axiosInstance.post("kyc/aadhaar/generate-otp", {
        user_id: auth.user.id,
        "@entity": "in.co.sandbox.kyc.aadhaar.okyc.otp.request",
        aadhaar_number: aadharNumber,
        consent: "y",
        reason: "For KYC",
      });
      setIsLoading(false);
      toast.success("OTP sent successfully.");
      setError("");
      setIsOtp(true);
      setIsAadharDisabled(true);
    } catch (error) {
      console.error(error);
      setIsLoading(false);
      toast.error("Error sending OTP. Please try again.");
      return;
    }

    // setAadharNumber("");
  };

  const verifyOtpClick = async () => {
    if (!otp) {
      setError("Please enter the OTP.");
      return;
    }

    // setOtp("");
    try {
      setIsLoading(true);
      const response = await axiosInstance.post("kyc/aadhaar/verify-otp", {
        user_id: auth.user.id,
        "@entity": "in.co.sandbox.kyc.aadhaar.okyc.request",
        otp: otp,
        ref_id: "1234567",
        kycStatus: "UNDER REVIEW",
      });
      setIsLoading(false);
      toast.success("OTP Verified successfully.");
      setError("");
      setIsOtpDisabled(true);
      setAadharStatus("UNDER REVIEW");
      setIsAadharOpen(false);
      setShowVerifyButton(false);
    } catch (error) {
      console.error(error);
      setIsLoading(false);
      toast.error("Error Verifying OTP. Please try again.");
      return;
    }
  };

  // Date converter function
  function convertDateFormat(dateStr) {
    // Split the input date string by "/"
    const parts = dateStr.split("/");

    // Pad single-digit day and month with a leading zero
    const day = parts[1].padStart(2, "0");
    const month = parts[0].padStart(2, "0");
    const year = parts[2];

    // Rearrange to "dd/mm/yyyy"
    const convertedDate = `${day}/${month}/${year}`;
    return convertedDate;
  }

  // individual  pan submit
  const iPanSubmitClick = async () => {
    if (!iPanNumber || !iPanName || !iPanDob) {
      setError("Please fill all details.");
      return;
    }
    const formattedDob = new Date(iPanDob).toLocaleDateString("en-US");
    const dmFormat = convertDateFormat(formattedDob);
    try {
      setIsLoading(true);
      const response = await axiosInstance.post(
        "kyc/pan/verify-individual-pan",
        {
          user_id: auth.user.id,
          "@entity": "in.co.sandbox.kyc.pan_verification.request",
          pan: iPanNumber.toUpperCase(),
          name_as_per_pan: iPanName.toUpperCase(),
          date_of_birth: dmFormat,
          consent: "Y",
          kycStatus: "UNDER REVIEW",
          reason: "For onboarding customers",
        },
      );
      setIsLoading(false);
      toast.success("Pan Details sent successfully.");
      setError("");
      setIsIPanDisabled(true);
      setIPanStatus("UNDER REVIEW");
      setIsIPanOpen(false);
      setShowIPanSubmitButton(false);
    } catch (error) {
      console.error(error);
      setIsLoading(false);
      toast.error("Error sending PAN details. Please try again.");
      return;
    }
  };

  // company  pan submit
  const cPanSubmitClick = async () => {
    if (!cPanNumber || !cPanName || !cPanDob) {
      setError("Please fill all details.");
      return;
    }
    try {
      const formattedDob = new Date(cPanDob).toLocaleDateString("en-US");
      const dmFormat = convertDateFormat(formattedDob);
      setIsLoading(true);
      const response = await axiosInstance.post("kyc/pan/verify-company-pan", {
        user_id: auth.user.id,
        "@entity": "in.co.sandbox.kyc.pan_verification.request",
        pan: cPanNumber.toUpperCase(),
        name_as_per_pan: cPanName.toUpperCase(),
        date_of_birth: dmFormat,
        consent: "Y",
        kycStatus: "UNDER REVIEW",
        reason: "For onboarding customers",
      });
      setIsLoading(false);
      toast.success("Pan Details sent successfully.");
      setError("");
      setIsCPanDisabled(true);
      setCPanStatus("UNDER REVIEW");
      setIsCPanOpen(false);
      setShowCPanSubmitButton(false);
    } catch (error) {
      console.error(error);
      setIsLoading(false);
      toast.error("Error sending PAN details. Please try again.");
      return;
    }
  };

  //  individual bank submit
  const iBankSubmitClick = async () => {
    if (!iIfsc || !iAccountNumber) {
      setError("Please fill all details.");
      return;
    }
    try {
      setIsLoading(true);
      const response = await axiosInstance.post("kyc/bank/verify-bank", {
        user_id: auth.user.id,
        ifsc: iIfsc.toUpperCase(),
        account_number: iAccountNumber,
        kycStatus: "UNDER REVIEW",
      });
      setIsLoading(false);
      setError("");
      setIsIBankDisabled(true);
      setIBankStatus("UNDER REVIEW");
      setIsIBankOpen(false);
      setShowIBankSubmitButton(false);
      toast.success("Bank Details sent successfully.");
    } catch (error) {
      console.error(error);
      setIsLoading(false);
      toast.error("Error sending Bank details. Please try again.");
      return;
    }
  };

  //   bank submit
  const cBankSubmitClick = async () => {
    if (!cIfsc || !cAccountNumber) {
      setError("Please fill all details.");
      return;
    }
    try {
      setIsLoading(true);
      const response = await axiosInstance.post("kyc/bank/verify-bank", {
        user_id: auth.user.id,
        ifsc: cIfsc.toUpperCase(),
        account_number: cAccountNumber,
        kycStatus: "UNDER REVIEW",
      });
      setIsLoading(false);
      toast.success("Bank Details sent successfully.");
      setError("");

      setIsCBankDisabled(true);
      setCBankStatus("UNDER REVIEW");
      setIsCBankOpen(false);
      setShowCBankSubmitButton(false);
    } catch (error) {
      console.error(error);
      setIsLoading(false);
      toast.error("Error sending Bank details. Please try again.");
      return;
    }
  };

  // Incorporation submit
  const incorpSubmitClick = async () => {
    if (!cin) {
      setError("Please enter the CIN.");
      return;
    }
    try {
      setIsLoading(true);
      const response = await axiosInstance.post("kyc/cin/verify-cin", {
        user_id: auth.user.id,
        cin: cin.toUpperCase(),
        "@entity": "in.co.sandbox.kyc.mca.master_data.request",
        consent: "y",
        kycStatus: "UNDER REVIEW",
        reason: "For Company KYC",
      });
      setIsLoading(false);
      toast.success("Incorporation Details sent successfully.");
      setError("");
      setIsIncorpDisabled(true);
      setIncorpStatus("UNDER REVIEW");
      // setCin("");
      setIsIncorpOpen(false);
      setShowIncorpSubmitButton(false);
    } catch (error) {
      console.error(error);
      setIsLoading(false);
      toast.error("Error sending Incorporation details. Please try again.");
      return;
    }
  };

  // GSTIN submit
  const gstinSubmitClick = async () => {
    if (!gstin) {
      setError("Please enter the GSTIN.");
      return;
    }
    try {
      setIsLoading(true);
      const response = await axiosInstance.post("kyc/gst/verify-gstin", {
        user_id: auth.user.id,
        gstin: gstin.toUpperCase(),
        kycStatus: "UNDER REVIEW",
      });
      setIsLoading(false);
      toast.success("GST Details sent successfully.");
      setError("");
      setIsGstinDisabled(true);
      setGstinStatus("UNDER REVIEW");
      setIsGstinOpen(false);
      setShowGstinSubmitButton(false);
    } catch (error) {
      console.error(error);
      setIsLoading(false);
      toast.error("Error sending GSTIN details. Please try again.");
      return;
    }
  };

  // Fetch and set the KYC data based on the user ID and KYC status.
  useEffect(() => {
    const fetchData = async () => {
      try {
        const kycData = await fetchKYCStatusAndType(userId);
        setKycType(kycData?.kycType || "Individual");
        setKycStatus(kycData?.kycStatus || "INCOMPLETE");

        if (kycData?.kycType) setIsSubmitted(true);

        const fetchIndividualData = async () => {
          const aadharData = await axiosInstance.get(`/kyc/aadhaar/${userId}`);
          if (
            ["UNDER REVIEW", "VERIFIED"].includes(
              aadharData?.data.otpVerification.kycStatus,
            )
          ) {
            setAadharNumber(aadharData?.data.otpRequest.aadhaar_number || "");
            setAadharStatus(aadharData?.data.otpVerification.kycStatus);
            setIsOtpDisabled(
              aadharData?.data.otpVerification.kycStatus !== "INCOMPLETE",
            );
            setShowVerifyButton(false);
            setAadharRemark(null);
          }
          if (aadharData?.data.otpVerification.kycStatus === "INCOMPLETE") {
            setAadharStatus("INCOMPLETE");
            setAadharRemark(aadharData?.data.otpVerification.remarks || null);
          }

          const panData = await axiosInstance.get(`/kyc/pan/${userId}`);
          if (["UNDER REVIEW", "VERIFIED"].includes(panData?.data.kycStatus)) {
            setIPanNumber(panData?.data.pan || "");
            setIPanName(panData?.data.name_as_per_pan || "");
            setIPanDob(panData?.data.date_of_birth || "");
            setIPanStatus(panData?.data.kycStatus);
            setIsIPanDisabled(panData?.data.kycStatus !== "INCOMPLETE");
            setShowIPanSubmitButton(false);
            setIPanRemark(null);
          }
          if (panData?.data.kycStatus === "INCOMPLETE") {
            setIPanStatus("INCOMPLETE");
            setIPanRemark(panData?.data.remarks || null);
          }

          const bankData = await axiosInstance.get(`/kyc/bank/${userId}`);
          if (["UNDER REVIEW", "VERIFIED"].includes(bankData?.data.kycStatus)) {
            setIIfsc(bankData?.data.ifsc || "");
            setIAccountNumber(bankData?.data.account_number || "");
            setIBankStatus(bankData?.data.kycStatus);
            setIsIBankDisabled(bankData?.data.kycStatus !== "INCOMPLETE");
            setShowIBankSubmitButton(false);
            setIBankRemark(null);
          }
          if (bankData?.data.kycStatus === "INCOMPLETE") {
            setIBankStatus("INCOMPLETE");
            setIBankRemark(bankData?.data.remarks || null);
          }
        };

        const fetchCompanyData = async () => {
          const cinData = await axiosInstance.get(`/kyc/cin/${userId}`);
          if (["UNDER REVIEW", "VERIFIED"].includes(cinData?.data.kycStatus)) {
            setCin(cinData?.data.cin || "");
            setIncorpStatus(cinData?.data.kycStatus);
            setIsIncorpDisabled(cinData?.data.kycStatus !== "INCOMPLETE");
            setShowIncorpSubmitButton(false);
            setIncorpRemark(null);  
          }
          if (cinData?.data.kycStatus === "INCOMPLETE") {
            setIncorpStatus("INCOMPLETE");
            setIncorpRemark(cinData?.data.remarks || null);
          }
          

          const panData = await axiosInstance.get(`/kyc/pan/${userId}`);
          if (["UNDER REVIEW", "VERIFIED"].includes(panData?.data.kycStatus)) {
            setCPanNumber(panData?.data.pan || "");
            setCPanName(panData?.data.name_as_per_pan || "");
            setCPanDob(panData?.data.date_of_birth || "");
            setCPanStatus(panData?.data.kycStatus);
            setIsCPanDisabled(panData?.data.kycStatus !== "INCOMPLETE");
            setShowCPanSubmitButton(false);
            setCPanRemark(null);
          }
          if(panData?.data.kycStatus === "INCOMPLETE") {
            setCPanStatus("INCOMPLETE");
            setCPanRemark(panData?.data.remarks || null);
          }

          const gstData = await axiosInstance.get(`/kyc/gst/${userId}`);
          if (["UNDER REVIEW", "VERIFIED"].includes(gstData?.data.kycStatus)) {
            setGstin(gstData?.data.gstin || "");
            setGstinStatus(gstData?.data.kycStatus);
            setIsGstinDisabled(gstData?.data.kycStatus !== "INCOMPLETE");
            setShowGstinSubmitButton(false);
            setGstinRemark(null);
          }
          if(gstData?.data.kycStatus === "INCOMPLETE") {
            setGstinStatus("INCOMPLETE");
            setGstinRemark(gstData?.data.remarks || null);
          }

          const bankData = await axiosInstance.get(`/kyc/bank/${userId}`);
          if (["UNDER REVIEW", "VERIFIED"].includes(bankData?.data.kycStatus)) {
            setCIfsc(bankData?.data.ifsc || "");
            setCAccountNumber(bankData?.data.account_number || "");
            setCBankStatus(bankData?.data.kycStatus);
            setIsCBankDisabled(bankData?.data.kycStatus !== "INCOMPLETE");
            setShowCBankSubmitButton(false);
            setCBankRemark(null);
          }
          if(bankData?.data.kycStatus === "INCOMPLETE") {
            setCBankStatus("INCOMPLETE");
            setCBankRemark(bankData?.data.remarks || null);
          }
        };

        if (kycData?.kycType === "Individual") {
          await fetchIndividualData();
        } else if (kycData?.kycType === "Company") {
          await fetchCompanyData();
        }
      } catch (error) {
        console.error("Failed to fetch KYC data", error);
      }
    };

    fetchData();
  }, [
    userId,
    kycStatus,
    aadharStatus,
    iPanStatus,
    iBankStatus,
    incorpStatus,
    cPanStatus,
    gstinStatus,
    cBankStatus,
  ]);

  // Update the KYC status to "NOT VERIFIED" if all relevant component statuses are "UNDER REVIEW".
  useEffect(() => {
    const updateKycStatus = async () => {
      try {
        if (
          kycType === "Individual" &&
          [aadharStatus, iPanStatus, iBankStatus].every(
            (status) => status === "UNDER REVIEW",
          ) 
        ) {
          setKycStatus("NOT VERIFIED");
          await updateKYCStatusAndType(userId, kycType, "NOT VERIFIED");
        } else if (
          kycType === "Company" &&
          [incorpStatus, cPanStatus, gstinStatus, cBankStatus].every(
            (status) => status === "UNDER REVIEW",
          )
        ) {
          setKycStatus("NOT VERIFIED");
          await updateKYCStatusAndType(userId, kycType, "NOT VERIFIED");
        }
      } catch (error) {
        console.error("Failed to update KYC status", error);
      }
    };

    updateKycStatus();
  }, [
    userId,
    kycType,
    aadharStatus,
    iPanStatus,
    iBankStatus,
    incorpStatus,
    cPanStatus,
    gstinStatus,
    cBankStatus,
  ]);

  // toggles
  const toggleAadhar = () => setIsAadharOpen(!isAadharOpen);
  const toggleiPan = () => setIsIPanOpen(!isIPanOpen);
  const toggleiBank = () => setIsIBankOpen(!isIBankOpen);
  const togglecPan = () => setIsCPanOpen(!isCPanOpen);
  const togglecBank = () => setIsCBankOpen(!isCBankOpen);
  const toggleIncorp = () => setIsIncorpOpen(!isIncorpOpen);
  const toggleGstin = () => setIsGstinOpen(!isGstinOpen);

  const handleCheckboxChange = (type) => {
    setKycType(type);
  };

  const handleSubmit = async () => {
    setIsSubmitted(true);
    setKycStatus("INCOMPLETE");
    await updateKYCStatusAndType(auth.user.id, kycType, "INCOMPLETE");
  };

  const renderError = () =>
    error && <Modal message={error} onClose={() => setError("")} />;

  if (!isAuthenticated) return <NotAuthenticated />;

  const handleWheel = (e) => {
    e.preventDefault();
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
    }
  };
  return (
    <div className="p-4">
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-black p-2">
        <div className="text-xl font-bold">KYC</div>
        {kycStatus === "VERIFIED" ? (
          <div className="rounded border border-black bg-white px-2 py-1 text-black">
            VERIFIED
          </div>
        ) : (
          <div >
            <span className="rounded border border-black bg-black px-2 py-1 text-sm text-white sm:text-base md:text-base">{kycStatus}</span > 
            <span className=" pl-2 text-xs"> Update your KYC details</span> 
          </div>
        )}
      </div>
      <div className="mt-4 w-full px-2 font-medium sm:w-3/12 md:w-fit">
        To activate services on our platform, user should have a KYC Verified profile.
      </div>
      {/* KYC Type */}
      <div className="mt-4 flex flex-col gap-2 items-start sm:flex-row">
        
        <div className="mt-1 w-full px-2 font-bold sm:w-3/12 md:w-fit">
          KYC Type:
        </div>
        <div className=" flex w-full items-center justify-start px-2 sm:w-3/12 sm:justify-between md:px-0">
          <div className="mb-2 flex w-full items-center text-sm sm:mb-0 sm:w-auto md:text-base">
            <input
              type="checkbox"
              name="Individual"
              id="individual"
              className={`custom-checkbox ${
                isSubmitted && kycType === "Individual" ? "not-allowed" : ""
              }`}
              checked={kycType === "Individual"}
              onChange={() => handleCheckboxChange("Individual")}
              disabled={isSubmitted && kycType !== "Individual"}
            />
            <label htmlFor="individual" className="ml-2 text-sm md:text-base">
              Individual
            </label>
          </div>

          <div className="mb-2 ml-4 flex w-full items-center text-sm sm:mb-0 sm:ml-8 sm:w-auto md:text-base">
            <input
              type="checkbox"
              name="Company"
              id="company"
              className={`custom-checkbox ${
                isSubmitted && kycType === "Company" ? "not-allowed" : ""
              }`}
              checked={kycType === "Company"}
              onChange={() => handleCheckboxChange("Company")}
              disabled={isSubmitted && kycType !== "Company"}
            />
            <label htmlFor="company" className="ml-2">
              Company
            </label>
          </div>

          {isSubmitted ? (
            <></>
          ) : (
            <button
              onClick={handleSubmit}
              className={`-mt-2 ml-4 rounded bg-black px-4 py-[0.3rem] text-sm font-semibold text-white sm:ml-8 sm:mt-0 md:text-base ${
                isSubmitted ? "cursor-not-allowed" : ""
              }`}
              disabled={isSubmitted}
            >
              Submit
            </button>
          )}
        </div>
      </div>
      {isSubmitted ? (<div className="mt-4 px-2 text-gray-500">To change KYC Type contact us. Go to Support Page and report your issue</div>) : (<div className="mt-4 px-2 text-gray-500"> Choose your profile type and click on "Submit" to enter details. You cannot change the KYC type after clicking on submit button, make sure you choose the appropriate option.</div>)}

      {renderError()}

      {kycType === "Individual" && (
        <div className="mt-8 flex w-full flex-col gap-4">
          {/* Aadhar Verification Section */}
          <div className="w-full rounded border shadow-md md:w-10/12">
            <button
              className={`flex w-full items-center justify-between rounded  px-2 py-2`}
              onClick={toggleAadhar}
            >
              <span className="w-8/12 text-left font-medium text-gray-500 sm:w-4/12 md:text-lg">
                Aadhar Details
              </span>
              <span className="w-5/12 text-center text-xs text-gray-500 sm:w-4/12 sm:text-base md:text-base">
                [{aadharStatus}]
              </span>
              <span className="w-2/12 text-right text-sm font-bold text-gray-500 sm:w-4/12 md:text-base">
                {isAadharOpen ? "-" : "+"}
              </span>
            </button>

            {isAadharOpen && (
              <div className="border-t border-gray-300 p-4">
                <div className=" flex flex-row">
                  <div className="w-full text-sm font-semibold sm:w-3/12 md:text-base">
                    Aadhar Number
                  </div>
                  <input
                    type="number"
                    onWheel={handleWheel}
                    onKeyDown={handleKeyDown}
                    onFocus={(e) =>
                      e.target.addEventListener(
                        "wheel",
                        function (e) {
                          e.preventDefault();
                        },
                        { passive: false },
                      )
                    }
                    placeholder={
                      isAadharDisabled || isOtpDisabled
                        ? aadharNumber
                        : "12 digit number"
                    }
                    value={aadharNumber}
                    onChange={(e) => setAadharNumber(e.target.value)}
                    className={`w-full rounded border px-2 py-1 font-medium  text-sm sm:w-6/12 md:w-4/12 md:text-base lg:w-3/12 ${
                      isAadharDisabled || isOtpDisabled || !isSubmitted
                        ? "font-black bg-gray-100"
                        : ""
                    }`}
                    disabled={isAadharDisabled || isOtpDisabled || !isSubmitted}
                  />
                </div>

                {!isOtpDisabled && isSubmitted && (
                  <>
                    {isOtp ? (
                      <div className="mb-4 mt-2 flex flex-col">
                        <div className="flex flex-row">
                          <div className="w-full text-sm font-semibold sm:w-3/12 md:text-base">
                            OTP
                          </div>
                          <input
                            type="number"
                            onWheel={handleWheel}
                            onKeyDown={handleKeyDown}
                            onFocus={(e) =>
                              e.target.addEventListener(
                                "wheel",
                                function (e) {
                                  e.preventDefault();
                                },
                                { passive: false },
                              )
                            }
                            placeholder="enter OTP"
                            value={isOtpDisabled ? "" : otp}
                            onChange={(e) => setOtp(e.target.value)}
                            className={`w-full rounded border px-2 py-1 font-medium font-black  text-sm sm:w-6/12 md:w-4/12 md:text-base lg:w-3/12 ${
                              isOtpDisabled ? "font-black bg-gray-100" : ""
                            }`}
                            disabled={isOtpDisabled}
                          />
                        </div>
                        {showVerifyButton && !isOtpDisabled && (
                          <div className="mt-4">
                            <button
                              className={`rounded  bg-black px-4 py-1 text-sm font-semibold text-white md:text-base ${isLoading ? "cursor-not-allowed bg-black opacity-50" : ""}`}
                              onClick={verifyOtpClick}
                              disabled={isLoading}
                            >
                              {isLoading ? "Verifying OTP..." : "Verify OTP"}
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="mt-4">
                        <button
                          className={`rounded bg-black px-4 py-1 text-sm font-semibold text-white md:text-base ${isLoading ? "cursor-not-allowed bg-black opacity-50" : ""}`}
                          onClick={sendOtpClick}
                          disabled={isLoading}
                        >
                          {isLoading ? "Sending OTP..." : "Send OTP"}
                        </button>
                      </div>
                    )}
                  </>
                )}

                {(aadharRemark && aadharStatus=="INCOMPLETE")? (
                  <div className="ml-1 mt-4 flex items-center">
                    <div className="w-3/12 font-bold">Remarks</div>
                    <div className="w-8/12 rounded-lg border bg-gray-100 px-3 py-2">
                      {aadharRemark}
                    </div>
                  </div>
                ) : (
                  <></>
                )}
              </div>
            )}
          </div>

          {/* PAN Verification Section */}
          <div className="w-full rounded border shadow-md md:w-10/12">
            <button
              className={`flex w-full items-center justify-between rounded  px-2 py-2`}
              onClick={toggleiPan}
            >
              <span className="w-8/12 text-left font-medium text-gray-500 sm:w-4/12 md:text-lg">
                PAN Details
              </span>
              <span className="w-5/12 text-center text-xs text-gray-500 sm:w-4/12 md:text-base">
                [{iPanStatus}]
              </span>
              <span className="w-2/12 text-right text-sm font-bold text-gray-500 sm:w-4/12 md:text-base">
                {isIPanOpen ? "-" : "+"}
              </span>
            </button>

            {isIPanOpen && (
              <div className="border-t border-gray-300 p-4">
                <div className=" flex flex-row">
                  <div className="w-full text-sm font-semibold sm:w-3/12 md:text-base">
                    PAN Number
                  </div>
                  <input
                    type="text"
                    placeholder={isIPanDisabled ? iPanNumber : "ABCDE1234F"}
                    value={iPanNumber}
                    onChange={(e) => setIPanNumber(e.target.value)}
                    className={`  w-full rounded border px-2 py-1 mb-2 font-medium font-black text-sm sm:w-6/12 md:w-4/12 md:text-base lg:w-3/12 ${
                      isIPanDisabled || !isSubmitted ? "font-black bg-gray-100" : ""
                    }`}
                    disabled={isIPanDisabled || !isSubmitted}
                  />
                </div>

                <div className=" flex flex-row">
                  <div className="w-full text-sm font-semibold sm:w-3/12 md:text-base">
                    Name on PAN
                  </div>
                  <input
                    type="text"
                    placeholder={
                      isIPanDisabled ? iPanNumber : "Name as per PAN"
                    }
                    value={iPanName}
                    onChange={(e) => setIPanName(e.target.value)}
                    className={` w-full rounded border px-2 py-1 mb-2 font-medium font-black text-sm sm:w-6/12 md:w-4/12 md:text-base lg:w-3/12 ${
                      isIPanDisabled || !isSubmitted ? "font-black bg-gray-100" : ""
                    }`}
                    disabled={isIPanDisabled || !isSubmitted}
                  />
                </div>

                <div className=" flex flex-row">
                  <div className="w-full text-sm font-semibold sm:w-3/12 md:text-base">
                    Date of Birth
                  </div>
                  <input
                    type={isIPanDisabled ? "text" : "date"}
                    placeholder={isIPanDisabled ? iPanDob : "DOB"}
                    value={iPanDob}
                    onChange={(e) => setIPanDob(e.target.value)}
                    className={` w-full rounded border px-2 py-1 font-medium font-black text-sm sm:w-6/12 md:w-4/12 md:text-base lg:w-3/12 ${
                      isIPanDisabled || !isSubmitted ? "font-black bg-gray-100" : ""
                    }`}
                    disabled={isIPanDisabled || !isSubmitted}
                  />
                </div>

                {showIPanSubmitButton && !isIPanDisabled && isSubmitted && (
                  <div className="mt-4">
                    <button
                      className={`rounded bg-black px-4 py-1 text-sm font-semibold text-white md:text-base ${isLoading ? "cursor-not-allowed bg-black opacity-50" : ""}`}
                      onClick={iPanSubmitClick}
                      disabled={isIPanDisabled || !isSubmitted || isLoading}
                    >
                      {isLoading ? "Submitting..." : "Submit"}
                    </button>
                  </div>
                )}

                {(iPanRemark && iPanStatus=="INCOMPLETE")? (
                  <div className="ml-1 mt-4 flex items-center">
                    <div className="w-3/12 font-bold">Remarks</div>
                    <div className="w-8/12 rounded-lg border bg-gray-100 px-3 py-2">
                      {iPanRemark}
                    </div>
                  </div>
                ) : (
                  <></>
                )}
              </div>
            )}
          </div>

          {/* Bank Verification Section */}
          <div className="w-full rounded border shadow-md md:w-10/12">
            <button
              className={`flex w-full items-center justify-between rounded  px-2 py-2`}
              onClick={toggleiBank}
            >
              <span className="w-8/12 text-left font-medium text-gray-500 sm:w-4/12 md:text-lg">
                Bank Details
              </span>
              <span className="w-5/12 text-center text-xs text-gray-500 sm:w-4/12 md:text-base">
                [{iBankStatus}]
              </span>
              <span className="w-2/12 text-right text-sm font-bold text-gray-500 sm:w-4/12 md:text-base">
                {isIBankOpen ? "-" : "+"}
              </span>
            </button>

            {isIBankOpen && (
              <div className="border-t border-gray-300 p-4">
                <div className="mb-2 flex flex-row">
                  <div className="w-full text-sm font-semibold sm:w-3/12 md:text-base">
                    IFSC Code
                  </div>
                  <input
                    type="text"
                    placeholder={isIBankDisabled ? iIfsc : "ABCD0123456"}
                    value={iIfsc}
                    onChange={(e) => setIIfsc(e.target.value)}
                    className={` w-full rounded border px-2 py-1 font-medium font-black text-sm sm:w-6/12 md:w-4/12 md:text-base lg:w-3/12 ${
                      isIBankDisabled || !isSubmitted ? "font-black bg-gray-100" : ""
                    }`}
                    disabled={isIBankDisabled || !isSubmitted}
                  />
                </div>

                <div className="mb-4 flex flex-row">
                  <div className="w-full text-sm font-semibold sm:w-3/12 md:text-base">
                    Account Number
                  </div>
                  <input
                    type="text"
                    placeholder={
                      isIBankDisabled ? iAccountNumber : "x x x x x x x x x x"
                    }
                    value={iAccountNumber}
                    onChange={(e) => setIAccountNumber(e.target.value)}
                    className={`w-full rounded border px-2 py-1 font-medium font-black text-sm sm:w-6/12 md:w-4/12 md:text-base lg:w-3/12 ${
                      isIBankDisabled || !isSubmitted ? "font-black bg-gray-100" : ""
                    }`}
                    disabled={isIBankDisabled || !isSubmitted}
                  />
                </div>

                {showIBankSubmitButton && !isIBankDisabled && isSubmitted && (
                  <div className="mt-4">
                    <button
                      className={`rounded bg-black px-4 py-1 text-sm font-semibold text-white md:text-base ${isLoading ? "cursor-not-allowed bg-black opacity-50" : ""}`}
                      onClick={iBankSubmitClick}
                      disabled={isIBankDisabled || !isSubmitted || isLoading}
                    >
                      {isLoading ? "Submitting..." : "Submit"}
                    </button>
                  </div>
                )}

                {(iBankRemark && iBankStatus=="INCOMPLETE")? (
                  <div className="ml-1 mt-4 flex items-center">
                    <div className="w-3/12 font-bold">Remarks</div>
                    <div className="w-8/12 rounded-lg border bg-gray-100 px-4 py-2">
                      {iBankRemark}
                    </div>
                  </div>
                ) : (
                  <></>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {kycType === "Company" && (
        <div className="mt-8 flex w-full flex-col gap-4">
          {/* Incorporation Verification Section */}
          <div className="w-full rounded border shadow-md md:w-10/12">
            <button
              className={`flex w-full items-center justify-between rounded px-2 py-2`}
              onClick={toggleIncorp}
            >
              <span className="w-9/12 text-left font-medium text-gray-500 sm:w-5/12 md:w-4/12 md:text-lg">
                Incorporation Details
              </span>
              <span className="w-5/12 text-center text-xs text-gray-500 sm:w-4/12 md:w-4/12 md:text-base">
                [{incorpStatus}]
              </span>
              <span className="w-1/12 text-right text-sm font-bold text-gray-500 sm:w-3/12 md:w-4/12 md:text-base">
                {isIncorpOpen ? "-" : "+"}
              </span>
            </button>

            {isIncorpOpen && (
              <div className="border-t border-gray-300 p-4">
                <div className="mb-2 flex flex-row">
                  <div className="w-full text-sm font-semibold sm:w-3/12 md:text-base">
                    CIN
                  </div>
                  <input
                    type="text"
                    placeholder={isIncorpDisabled ? cin : "A12345AB1234ABC123456"}
                    value={cin}
                    onChange={(e) => setCin(e.target.value)}
                    className={` w-full rounded border px-2 py-1 font-medium font-black text-sm sm:w-6/12 md:w-4/12 md:text-base lg:w-3/12 ${isIncorpDisabled || !isSubmitted ? "font-black bg-gray-100" : ""}`}
                    disabled={isIncorpDisabled || !isSubmitted}
                  />
                </div>

                {showIncorpSubmitButton && isSubmitted && (
                  <div className="mt-4">
                    <button
                      className={`rounded bg-black px-4 py-1 text-sm font-semibold text-white md:text-base ${isLoading ? "cursor-not-allowed opacity-50 bg-black" : ""}`}
                      onClick={incorpSubmitClick}
                      disabled={isLoading}
                    >
                      {isLoading ? "Submitting..." : "Submit"}
                    </button>
                  </div>
                )}
                {(incorpRemark && incorpStatus=="INCOMPLETE") ? (
                  <div className="ml-1 mt-4 flex items-center">
                    <div className="w-3/12 font-bold">Remarks</div>
                    <div className="w-8/12 rounded-lg border bg-gray-100 px-3 py-2 py-2">
                      {incorpRemark}
                    </div>
                  </div>
                ) : (
                  <></>
                )}
              </div>
            )}
          </div>

          {/* GSTIN Verification Section */}
          <div className="w-full rounded border shadow-md md:w-10/12">
            <button
              className={`flex w-full items-center justify-between rounded  px-2 py-2`}
              onClick={toggleGstin}
            >
              <span className="w-9/12 text-left font-medium text-gray-500 sm:w-5/12 md:w-4/12 md:text-lg">
                GSTIN Details
              </span>
              <span className="w-5/12 text-center text-xs text-gray-500 sm:w-4/12 md:w-4/12 md:text-base">
                [{gstinStatus}]
              </span>
              <span className="w-1/12 text-right text-sm font-bold text-gray-500 sm:w-3/12 md:w-4/12 md:text-base">
                {isGstinOpen ? "-" : "+"}
              </span>
            </button>

            {isGstinOpen && (
              <div className="border-t border-gray-300 p-4">
                <div className="mb-2 flex flex-row">
                  <div className="w-full text-sm font-semibold sm:w-3/12 md:text-base">
                    GSTIN
                  </div>
                  <input
                    type="text"
                    placeholder={isGstinDisabled ? gstin : "12ABCD1234A1A1"}
                    value={gstin}
                    onChange={(e) => setGstin(e.target.value)}
                    className={` w-full rounded border px-2 py-1 font-medium font-black text-sm sm:w-6/12 md:w-4/12 md:text-base lg:w-3/12 ${isGstinDisabled || !isSubmitted ? "font-black bg-gray-100" : ""}`}
                    disabled={isGstinDisabled || !isSubmitted}
                  />
                </div>

                {showGstinSubmitButton && isSubmitted && (
                  <div className="mt-4">
                    <button
                      className={`rounded  bg-black px-4 py-1 text-sm font-semibold text-white md:text-base ${isLoading ? "cursor-not-allowed opacity-50 bg-black" : ""}`}
                      onClick={gstinSubmitClick}
                      disabled={isLoading}
                    >
                      {isLoading ? "Submitting..." : "Submit"}
                    </button>
                  </div>
                )}
                {(gstinRemark && gstinStatus=="INCOMPLETE")? (
                  <div className="ml-1 mt-4 flex items-center">
                    <div className="w-3/12 font-bold">Remarks</div>
                    <div className="w-8/12 rounded-lg border bg-gray-100 px-3 py-2">
                      {gstinRemark}
                    </div>
                  </div>
                ) : (
                  <></>
                )}
              </div>
            )}
          </div>

          {/* PAN Verification Section */}
          <div className="w-full rounded border shadow-md md:w-10/12">
            <button
              className={`flex w-full items-center justify-between rounded border px-2 py-2`}
              onClick={togglecPan}
            >
              <span className="w-9/12 text-left font-medium text-gray-500 sm:w-5/12 md:w-4/12 md:text-lg">
                PAN Details
              </span>
              <span className="w-5/12 text-center text-xs text-gray-500 sm:w-4/12 md:w-4/12 md:text-base">
                [{cPanStatus}]
              </span>
              <span className="w-1/12 text-right text-sm font-bold text-gray-500 sm:w-3/12 md:w-4/12 md:text-base">
                {isCPanOpen ? "-" : "+"}
              </span>
            </button>

            {isCPanOpen && (
              <div className="border-t border-gray-300 p-4">
                <div className="mb-2 flex flex-row">
                  <div className="w-full text-sm font-semibold sm:w-3/12 md:text-base">
                    PAN Number
                  </div>
                  <input
                    type="text"
                    placeholder={isCPanDisabled ? cPanNumber : "ABCDE1234f"}
                    value={cPanNumber}
                    onChange={(e) => setCPanNumber(e.target.value)}
                    className={` w-full rounded border px-2 py-1 font-medium font-black text-sm sm:w-6/12 md:w-4/12 md:text-base lg:w-3/12 ${isCPanDisabled || !isSubmitted ? "font-black bg-gray-100" : ""}`}
                    disabled={isCPanDisabled || !isSubmitted}
                  />
                </div>

                <div className="mb-2 flex flex-row">
                  <div className="w-full text-sm font-semibold sm:w-3/12 md:text-base">
                    Name on PAN
                  </div>
                  <input
                    type="text"
                    placeholder={isCPanDisabled ? cPanName : "Name as per PAN"}
                    value={cPanName}
                    onChange={(e) => setCPanName(e.target.value)}
                    className={`uppercase w-full rounded border px-2 py-1 font-medium font-black text-sm sm:w-6/12 md:w-4/12 md:text-base lg:w-3/12 ${isCPanDisabled || !isSubmitted ? "font-black bg-gray-100" : ""}`}
                    disabled={isCPanDisabled || !isSubmitted}
                  />
                </div>

                <div className="mb-2 flex flex-row">
                  <div className="w-full text-sm font-semibold sm:w-3/12 md:text-base">
                    Date of Birth
                  </div>
                  <input
                    type={isCPanDisabled ? "text" : "date"}
                    placeholder={isCPanDisabled ? cPanDob : "DOB"}
                    value={cPanDob}
                    onChange={(e) => setCPanDob(e.target.value)}
                    className={` w-full rounded border px-2 py-1 font-medium font-black text-sm sm:w-6/12 md:w-4/12 md:text-base lg:w-3/12 ${isCPanDisabled || !isSubmitted ? "font-black bg-gray-100" : ""}`}
                    disabled={isCPanDisabled || !isSubmitted}
                  />
                </div>

                {showCPanSubmitButton && isSubmitted && (
                  <div className="mt-4">
                    <button
                      className={`rounded bg-black px-4 py-1 text-sm font-semibold text-white md:text-base ${isLoading ? "cursor-not-allowed opacity-50 bg-gray-300" : ""}`}
                      onClick={cPanSubmitClick}
                    >
                      {isLoading ? "Submitting..." : "Submit"}
                    </button>
                  </div>
                )}
                {(cPanRemark && cPanStatus=="INCOMPLETE")? (
                  <div className="ml-1 mt-4 flex items-center">
                    <div className="w-3/12 font-bold">Remarks</div>
                    <div className="w-8/12 rounded-lg border bg-gray-100 px-3 py-2">
                      {cPanRemark}
                    </div>
                  </div>
                ) : (
                  <></>
                )}
              </div>
            )}
          </div>

          {/* Bank Verification Section */}
          <div className="w-full rounded border shadow-md md:w-10/12">
            <button
              className={`flex w-full items-center justify-between rounded border px-2 py-2`}
              onClick={togglecBank}
            >
              <span className="w-9/12 text-left font-medium text-gray-500 sm:w-5/12 md:w-4/12 md:text-lg">
                Bank Details
              </span>
              <span className="w-5/12 text-center text-xs text-gray-500 sm:w-4/12 md:w-4/12 md:text-base">
                [{cBankStatus}]
              </span>
              <span className="w-1/12 text-right text-sm font-bold text-gray-500 sm:w-3/12 md:w-4/12 md:text-base">
                {isCBankOpen ? "-" : "+"}
              </span>
            </button>

            {isCBankOpen && (
              <div className="border-t border-gray-300 p-4">
                <div className="mb-2 flex flex-row">
                  <div className="w-full text-sm font-semibold sm:w-3/12 md:text-base">
                    IFSC Code
                  </div>
                  <input
                    type="text"
                    placeholder={isCBankDisabled ? cIfsc : "IFSC"}
                    value={cIfsc}
                    onChange={(e) => setCIfsc(e.target.value)}
                    className={` w-full rounded border px-2 py-1 font-medium font-black text-sm sm:w-6/12 md:w-4/12 md:text-base lg:w-3/12 ${isCBankDisabled || !isSubmitted ? "font-black bg-gray-100" : ""}`}
                    disabled={isCBankDisabled || !isSubmitted}
                  />
                </div>

                <div className="mb- flex flex-row">
                  <div className="w-full text-sm font-semibold sm:w-3/12 md:text-base">
                    Account Number
                  </div>
                  <input
                    type="text"
                    placeholder={
                      isCBankDisabled ? cAccountNumber : "x x x x x x x x x x"
                    }
                    value={cAccountNumber}
                    onChange={(e) => setCAccountNumber(e.target.value)}
                    className={` w-full rounded border px-2 py-1 font-medium font-black text-sm sm:w-6/12 md:w-4/12 md:text-base lg:w-3/12 ${isCBankDisabled || !isSubmitted ? "font-black bg-gray-100" : ""}`}
                    disabled={isCBankDisabled || !isSubmitted}
                  />
                </div>

                {showCBankSubmitButton && isSubmitted && (
                  <div className="mt-4">
                    <button
                      className={`rounded border-2 border-black bg-black px-4 py-1 text-sm font-semibold text-white md:text-base ${isLoading ? "cursor-not-allowed opacity-50 bg-black" : ""}`}
                      onClick={cBankSubmitClick}
                      disabled={!isSubmitted}
                    >
                      {isLoading ? "Submitting..." : "Submit"}
                    </button>
                  </div>
                )}
                {(cBankRemark && cBankStatus=="INCOMPLETE")? (
                  <div className="ml-1 mt-4 flex items-center">
                    <div className="w-3/12 font-bold">Remarks</div>
                    <div className="w-8/12 rounded-lg border bg-gray-100 px-3 py-2">
                      {cBankRemark}
                    </div>
                  </div>
                ) : (
                  <></>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Kyc;
