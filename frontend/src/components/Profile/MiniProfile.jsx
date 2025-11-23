import React, { useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";

import { toast } from "sonner";

import useAuth from "@/redux/dispatch/useAuth";
import axiosInstance from "@/api/axios";
import clipText from "@/lib/getClipText";
import profile from "@/assets/profile.png";

const MiniProfile = ({ userId }) => {
  const [userData, setUserData] = useState(null);
  const [followers, setFollowers] = useState(0);
  const [following, setFollowing] = useState(0)
  const [isFollowing, setIsFollowing] = useState(false);
  const [posts, setPosts] = useState(0);

  const { auth } = useAuth();
  const navigate = useNavigate();

  const fetchUserData = async () => {
    try {
      await axiosInstance.get(`/user/getUser/${userId}`).then((res) => {
        setUserData(res.data);
      });
    } catch (error) {
      console.log(error);
      // alert("Error in getting user data");
    }
  };

  const fetchStats = async () => {
    try {
      const res = await axiosInstance.get(`/profile/stats/${userId}`);
      setFollowers(res.data.followers);
      setFollowing(res.data.following);
    } catch (error) {
      console.log(error);
      // alert("Error in getting stats");
    }
  };

  const checkIfFollowing = async () => {
    try {
      const res = await axiosInstance.get(
        `/profile/isFollowing/${auth.user.id}/${userId}`,
      );
      setIsFollowing(res.data.isFollowing);
    } catch (error) {
      console.log(error);
      // alert("Error in checking follow status");
    }
  };

  const handleFollow = async () => {
    try {
      await axiosInstance.post(`/profile/follow`, {
        followerId: auth.user.id,
        followingId: userId,
      });
      setIsFollowing(true);
      setFollowers((prev) => prev + 1);
    } catch (error) {
      toast.error(error.response.data.message);
      console.log(error);
      // alert("Error in following user");
    }
  };

  const handleUnfollow = async () => {
    try {
      await axiosInstance.post(`/profile/unfollow`, {
        followerId: auth.user.id,
        followingId: userId,
      });
      setIsFollowing(false);
      setFollowers((prev) => prev - 1);
    } catch (error) {
      toast.error(error.response.data.message);
      console.log(error);
      // alert("Error in unfollowing user");
    }
  };

  const getAuctions = async () => {
    try {
      if (auth && auth.user) {
        const res = await axiosInstance.get(
          `/auctions/user/${userId}`,
        );
        setPosts(res.data.length);
      } else {
        console.log("No user data available");
      }
    } catch (error) {
      console.log(error);
      // alert("Error in getting auctions");
    }
  };

  useEffect(() => {
    fetchUserData();
    fetchStats();
    checkIfFollowing();
    getAuctions();
  }, []);

  return (
    <div className="border-1.5 aspect-h-1 aspect-w-4 mt-2 flex w-full items-center justify-between rounded border-gray-200 shadow-md">
  <div className="flex grid w-full grid-cols-2 items-center justify-between gap-4 overflow-hidden pt-1">
    {/* left */}
    <div className="h-full w-full flex-col items-center justify-evenly overflow-hidden pl-1 pt-1">
      <div
        className="text-medium h-[20%] cursor-pointer break-words pl-2 font-bold"
        onClick={() =>
          navigate(`/profile/${userData?.user.userName}`)
        }
      >
        @{`${userData?.user.userName ? `${clipText(userData?.user.userName, 15)}` : ``}` }
      </div>
      <div className="items-top h-fit w-fit justify-normal pt-0.5">
        <div
          className="items-top grid cursor-pointer grid-flow-col grid-rows-3 break-words pl-2"
          onClick={() =>
            navigate(`/profile/${userData?.user.userName}`)
          }
        >
          <div className="items-top row-span-3 mr-0 mt-1">
            {userData?.user.profileImage ? (
              <img
                className="mr-3 h-[60%] w-[60%] rounded-full object-cover shadow-2xl"
                src={userData?.user.profileImage}
                alt={userData?.user.userName}
              />
            ) : (
              <img
                className="mr-3 h-[60%] w-[60%] rounded-full object-cover opacity-50 shadow-2xl"
                src={profile}
                alt={userData?.user.userName}
              />
            )}
          </div>
          <div className="breaks-words col-span-2 flex text-left text-[100%] font-semibold text-slate-800">
            <span>{`${userData?.user.name ? `${clipText(userData?.user.name, 15)}` : ``}`}</span>
          </div>
          <div className="-pt-1 col-span-2 row-span-2 overflow-hidden break-words text-[80%] text-gray-800">
            <p>{`${userData?.user.bio ? `${clipText(userData?.user.bio, 30)}` : ``}`}</p>
          </div>
        </div>
      </div>
    </div>
    {/* right */}
    <div className="place-content-right flex h-full w-full flex-col items-end pb-1 pr-2 pt-1">
      <div className="flex justify-between gap-3">
        <div className="flex flex-col items-center justify-normal font-normal">
          <span className="text-[80%] font-[400] font-medium text-gray-500">
            {followers}
          </span>
          <div className="text-center text-[70%] font-[400] text-gray-500">
            followers
          </div>

          <div className="pt-3 pr-3">
            <button
              className="h-[110%] w-[130%] rounded-sm bg-slate-700 text-center text-[80%] font-medium text-white"
              onClick={
                isFollowing ? handleUnfollow : handleFollow
              }
            >
              {isFollowing ? "Following" : "Follow"}
            </button>
          </div>
        </div>
        <div className="flex flex-col items-center justify-normal font-normal">
          <span className="text-[80%] font-[400] font-medium text-gray-500">
            {posts}
          </span>
          <div className="text-center text-[70%] font-[400] text-gray-500">
            posts
          </div>
          <div className="pt-3 pr-3">
            <button
              className="h-[110%] w-[130%] rounded-sm bg-slate-700 text-center text-[80%] font-medium text-white"
              onClick={() => {
                if (userData?.user._id === auth.user.id) {
                  toast.error("Can't message yourself");
                } else {
                  navigate(
                    `/chat/private//${userData?.user.userName}`,
                  );
                }
              }}
            >
              Nob Chat
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
  );
};

export default MiniProfile;
