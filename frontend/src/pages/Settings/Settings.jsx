import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Switch } from "@/components/ui/switch";
import { is2FAOn, toggle2FA } from "@/api/authApi";

const Settings = () => {
  const navigate = useNavigate();
  const [twoFA, setTwoFA] = useState(false);

  const handleNobChatClick = () => {
    navigate("/settings/nobchat");
  };

  const handleKYCClick = () => {
    navigate("/settings/kyc");
  };

  const handleLiveChatClick = () => {
    navigate("/settings/livechat");
  };

  const handleProfileVerificationClick = () => {
    navigate("/settings/social");
  };
  const handleConsultationManagerClick = () => {
    navigate("/settings/consultation-manager");
  };

  useEffect(() => {
    const fetch2FA = async () => {
      const is2FAEnabled = await is2FAOn();
      setTwoFA(is2FAEnabled);
    };
    fetch2FA();
  }, []);

  return (
    <div className="mx-8 mt-6">
      <div className="border-b border-black p-2 text-xl font-bold">
        Settings
      </div>
      <div className="mt-4 flex flex-col gap-2">
        <div className="w-full border-b border-gray-300 p-2 font-medium sm:w-6/12">
          <span className="cursor-pointer" onClick={handleNobChatClick}>
            Nob Chat
          </span>
        </div>
        <div className="w-full border-b border-gray-300 p-2 font-medium sm:w-6/12">
          <span className="cursor-pointer" onClick={handleLiveChatClick}>
            Live Nob Chat{" "}
          </span>
        </div>
        <div className="w-full border-b border-gray-300 p-2 font-medium sm:w-6/12">
          <span className="cursor-pointer" onClick={handleKYCClick}>
            KYC
          </span>
        </div>
        <div className="w-full border-b border-gray-300 p-2 font-medium sm:w-6/12">
          <span
            className="cursor-pointer"
            onClick={handleProfileVerificationClick}
          >
            Profile Verification
          </span>
        </div>

        <div className="flex w-full items-center gap-4 border-b border-gray-300 p-2 font-medium sm:w-6/12">
          <span>Two Factor Authentication</span>
          <Switch
            checked={twoFA}
            onCheckedChange={async (checked) => {
              setTwoFA(checked);
              await toggle2FA(checked);
            }}
          />
        </div>
        {/*        <div className="w-full sm:w-6/12  border-b-2 border-black p-2 font-medium">
          <span className="cursor-pointer">Notifications</span>
        </div>
        <div className="w-full sm:w-6/12  border-b-2 border-black p-2 font-medium">
          <span className="cursor-pointer">Two Factor Authentication</span>
        </div>
        <div className="w-full sm:w-6/12  border-b-2 border-black p-2 font-medium">
          <span className="cursor-pointer">Account Access & Permissions</span>
        </div>*/}
        {/* <div className="w-full border-b-2 border-black p-2 font-medium sm:w-6/12">
          <span
            className="cursor-pointer"
            onClick={handleConsultationManagerClick}
          >
            Consultation Manager
          </span>
        </div> */}
      </div>
    </div>
  );
};

export default Settings;
