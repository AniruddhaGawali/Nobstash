import React, { useState, useEffect } from "react";
import { searchUserStartWith } from "@/api/userApi";
import { FaUserCircle } from "react-icons/fa";
import {
  addAllowedUser,
  removeAllowedUser,
  removeAllAllowedUsers,
  fetchAllowedUsers,
  approveRequest,
  declineRequest,
  approveAllRequests,
  declineAllRequests,
  fetchRequestedUsers
} from "@/api/auctionsApi";
import { toast } from "sonner";


const AuctionUsers = ({ auction }) => {
  const [selectedTab, setSelectedTab] = useState("manage");

  // Determine if buttons should be disabled based on auction end time
  const isDisabled = Date.now() > new Date(auction.EndTime).getTime();

  // Access auction data directly
  const allowedUsers = auction.allowedUsers || [];
  const requestedUsers = auction.requestedUsers || [];
  const auctionId = auction._id;

  return (
    <div className="p-2">
      {/* Tab Buttons */}
      <div className="mb-4 flex space-x-4">
        <button
          className={`px-4 py-2 font-semibold ${
            selectedTab === "manage"
              ? "bg-black text-white"
              : "border border-black bg-white text-black"
          } rounded-lg`}
          onClick={() => setSelectedTab("manage")}
        >
          Manage
        </button>
        <button
          className={`px-4 py-2 font-semibold ${
            selectedTab === "requests"
              ? "bg-black text-white"
              : "border border-black bg-white text-black"
          } rounded-lg`}
          onClick={() => setSelectedTab("requests")}
        >
          Requests
        </button>
      </div>

      {/* Conditional Rendering of Sections */}
      <div className="p-2">
        {selectedTab === "requests" && (
          <Requests 
          requestedUsers={requestedUsers} 
          isDisabled={isDisabled}
          auctionId={auctionId}
          />
        )}
        {selectedTab === "manage" && (
          <Manage
            allowedUsers={allowedUsers}
            auctionId={auctionId}
            isDisabled={isDisabled}
          />
        )}
      </div>
    </div>
  );
};

const trimUsername = (userName, maxLength) => {
  return userName?.length > maxLength
    ? `${userName.slice(0, maxLength)}...`
    : userName;
};

const useResponsiveUsernameLength = () => {
  const [maxLength, setMaxLength] = useState(7);

  useEffect(() => {
    const handleResize = () => {
      const screenWidth = window.innerWidth;
      if (screenWidth < 640) {
        setMaxLength(7);
      } else if (screenWidth < 768) {
        setMaxLength(10);
      } else if (screenWidth < 1024) {
        setMaxLength(15);
      } else {
        setMaxLength(20);
      }
    };

    handleResize(); // Set initial length based on screen size
    window.addEventListener("resize", handleResize); // Adjust length on resize

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return maxLength;
};

const Requests = ({ isDisabled, auctionId }) => {
  const [requestedUsers, setRequestedUsers] = useState([]);
  const maxLength = useResponsiveUsernameLength();

  // Fetch requested users when the component mounts
  const loadRequestedUsers = async () => {
    try {
      const users = await fetchRequestedUsers(auctionId);
      setRequestedUsers(users);
      console.log("Requested Users", users);
    } catch (error) {
      console.error("Failed to fetch requested users", error);
    }
  };

  useEffect(() => {
    loadRequestedUsers();
  }, [auctionId]);

  const handleAccept = async (userId) => {
    try {
      await approveRequest(auctionId, userId);
      toast.success("User request approved successfully.");
      loadRequestedUsers(); // Refresh the user list
    } catch (error) {
      console.error("Failed to approve user request", error);
    }
  };

  const handleDecline = async (userId) => {
    try {
      await declineRequest(auctionId, userId);
      toast.success("User request declined successfully.");
      loadRequestedUsers(); // Refresh the user list
    } catch (error) {
      console.error("Failed to decline user request", error);
    }
  };

  const handleAcceptAll = async () => {
    try {
      await approveAllRequests(auctionId);
      toast.success("All user requests approved successfully.");
      loadRequestedUsers(); // Refresh the user list
    } catch (error) {
      console.error("Failed to approve all user requests", error);
    }
  };

  const handleDeclineAll = async () => {
    try {
      await declineAllRequests(auctionId);
      toast.success("All user requests declined successfully.");
      loadRequestedUsers(); // Refresh the user list
    } catch (error) {
      console.error("Failed to decline all user requests", error);
    }
  };

  const requestList = requestedUsers.map((request) => {
    const { userId, status } = request; // Extract userId and status from the request

    return (
      <div
        className="flex items-center justify-between rounded-lg bg-gray-100 p-4"
        key={request._id}
      >
        <div className="flex items-center space-x-4">
          {userId?.profileImage ? (
            <img
              src={userId?.profileImage}
              alt="User Avatar"
              className="h-10 w-10 rounded-full"
            />
          ) : (
            <FaUserCircle className="h-10 w-10 text-gray-500" />
          )}
          <span className="font-semibold">
            @{trimUsername(userId.userName, maxLength)}
          </span>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            className="w-full rounded border bg-black px-4 py-2 text-white hover:border-black hover:bg-white hover:text-black"
            disabled={isDisabled}
            onClick={() => handleAccept(userId._id)}
          >
            Accept
          </button>
          {status === "declined" ? (
            <button
              className="w-full rounded bg-gray-300 px-4 py-2 text-gray-500 cursor-not-allowed"
              disabled
            >
              Declined
            </button>
          ) : (
            <button
              className="w-full rounded bg-gray-300 px-4 py-2 text-black hover:bg-black hover:text-white"
              disabled={isDisabled}
              onClick={() => handleDecline(userId._id)}
            >
              Decline
            </button>
          )}
        </div>
      </div>
    );
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4">
        <button
          className="rounded bg-[#525252] px-4 py-2 font-semibold text-white hover:bg-black hover:text-white"
          disabled={isDisabled}
          onClick={handleAcceptAll}
        >
          Accept ALL
        </button>
        <button
          className="rounded bg-[#525252] px-4 py-2 font-semibold text-white hover:bg-black hover:text-white"
          disabled={isDisabled}
          onClick={handleDeclineAll}
        >
          Decline ALL
        </button>
      </div>
      <div className="space-y-4">{requestList}</div>
    </div>
  );
};


const Manage = ({ allowedUsers = [], isDisabled, auctionId }) => {
  const [searchValue, setSearchValue] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [addedUsers, setAddedUsers] = useState([...allowedUsers]);

  const maxLength = useResponsiveUsernameLength();

  useEffect(() => {
    const loadAllowedUsers = async () => {
      try {
        const users = await fetchAllowedUsers(auctionId);
        setAddedUsers(users);
      } catch (error) {
        console.error("Failed to fetch allowed users:", error);
      }
    };

    loadAllowedUsers();
  }, [auctionId]);

  const handleSearch = async (e) => {
    const value = e.target.value;
    setSearchValue(value);
    if (value.length > 0) {
      const users = await searchUserStartWith(value);
      setSearchResults(users || []);
    } else {
      setSearchResults([]);
    }
  };

  const handleAddUser = async (user) => {
    try {
      await addAllowedUser(auctionId, user._id); // Integrating addAllowedUser API call
      setAddedUsers((prevUsers) => {
        if (!prevUsers.some((u) => u.userName === user.userName)) {
          return [...prevUsers, user];
        }
        return prevUsers;
      });
      setSearchValue("");
      setSearchResults([]);
    } catch (error) {
      console.error("Failed to add user:", error);
    }
  };

  const handleRemoveUser = async (userName) => {
    try {
      const user = addedUsers.find((u) => u.userName === userName);
      await removeAllowedUser(auctionId, user._id); // Integrating removeAllowedUser API call
      setAddedUsers((prevUsers) =>
        prevUsers.filter((user) => user.userName !== userName),
      );
    } catch (error) {
      console.error("Failed to remove user:", error);
    }
  };

  const handleRemoveAllUsers = async () => {
    try {
      await removeAllAllowedUsers(auctionId); // Integrating removeAllAllowedUsers API call
      setAddedUsers([]);
    } catch (error) {
      console.error("Failed to remove all users:", error);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4">
        <input
          type="text"
          placeholder="Add Users"
          value={searchValue}
          onChange={handleSearch}
          className="w-full rounded-lg border border-gray-300 px-4 py-2"
          disabled={isDisabled}
        />
      </div>

      {searchResults.length > 0 && (
        <div className="mt-2 max-h-60 overflow-y-auto rounded-lg border border-gray-300 bg-white shadow-lg">
          {searchResults.map((user) => (
            <div
              key={user.userName}
              className="flex items-center justify-between p-2 hover:bg-gray-100"
            >
              <div className="flex items-center space-x-4">
                {user?.profileImage ? (
                  <img
                    src={user?.profileImage}
                    alt="User Avatar"
                    className="h-10 w-10 rounded-full"
                  />
                ) : (
                  <FaUserCircle className="h-10 w-10 text-gray-500" />
                )}
                <span>@{trimUsername(user.userName, maxLength)}</span>
              </div>
              {addedUsers.some((u) => u.userName === user.userName) ? (
                <button
                  className="rounded-lg bg-gray-300 px-4 py-1 font-semibold text-gray-500"
                  disabled
                >
                  Added
                </button>
              ) : (
                <button
                  className="rounded-lg bg-[#525252] px-4 py-1 font-semibold text-white hover:bg-black"
                  onClick={() => handleAddUser(user)}
                  disabled={isDisabled}
                >
                  Add
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="mt-4 flex items-center justify-between">
        <span className="font-semibold text-black">Allowed Users</span>
        <button
          className="rounded bg-[#525252] px-4 py-2 font-semibold text-white hover:bg-black hover:text-white"
          disabled={isDisabled}
          onClick={handleRemoveAllUsers}
        >
          Remove ALL
        </button>
      </div>

      <div className="space-y-4">
        {addedUsers.map((user) => (
          <div
            className="flex items-center justify-between rounded-lg bg-gray-100 p-4"
            key={user?.userName}
          >
            <div className="flex items-center space-x-4">
              {user?.profileImage ? (
                <img
                  src={user?.profileImage}
                  alt="User Avatar"
                  className="h-10 w-10 rounded-full"
                />
              ) : (
                <FaUserCircle className="h-10 w-10 text-gray-500" />
              )}
              <span className="font-semibold">
                @{trimUsername(user?.userName, maxLength)}
              </span>
            </div>
            <button
              className="rounded-lg bg-[#525252] px-4 py-2 font-semibold text-white hover:bg-black hover:text-white"
              disabled={isDisabled}
              onClick={() => handleRemoveUser(user?.userName)}
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AuctionUsers;
