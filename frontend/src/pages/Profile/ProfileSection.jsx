import React, { useEffect, useState } from "react";
import Profile from "@/assets/profile.png";
import useAuth from "@/redux/dispatch/useAuth";
import { IoIosSettings } from "react-icons/io";
import axiosInstance from "@/api/axios";
import AuctionCard from "@/components/HomePage/AuctionCard";
import Notice from "@/components/ui/Notice";
import { useNavigate, useParams } from "react-router-dom";
import { TbDots } from "react-icons/tb";
import { FaExternalLinkAlt, FaExternalLinkSquareAlt } from "react-icons/fa";
import { FaLinkSlash, FaLink } from "react-icons/fa6";
import { Button } from "@/components/ui/button";
import { getUserFollowFollowing } from "@/api/userApi";
import { getAuctionsByUserId } from "@/api/auctionsApi";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  createUserNotification,
  removeUserNotification,
  isNotifiedUser,
} from "@/api/notificationApi";
import { toast } from "sonner";

const ProfileSection = () => {
  const { auth, isAuthenticated } = useAuth();
  let { username } = useParams();
  const [auctions, setAuctions] = useState([]);
  const [id, setId] = useState("");
  const [userData, setUserData] = useState(null);
  const [followers, setFollowers] = useState(0);
  const [following, setFollowing] = useState(0);
  const [posts, setPosts] = useState(0);
  const [isSelf, setIsSelf] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isNotifed, setIsNotifed] = useState(null);
  const [isblocked, setisblocked] = useState(false);
  const [blockedUsers, setblockedUsers] = useState([]);

  const navigate = useNavigate();

  const getUserByUsername = async () => {
    try {
      const res = await axiosInstance.get(
        `/user/getUserByUsername/${username}`,
      );
      setId(res.data.user._id);
    } catch (error) {
      console.log(error);
      // alert("Error in getting user data");
    }
  };
  const fetchUserData = async () => {
    try {
      const res = await axiosInstance.get(`/user/getUser/${id}`);
      setUserData(res.data.user);
    } catch (error) {
      console.log(error);
      // alert("Error in getting user data");
    }
  };

  const getAuctions = async () => {
    try {
      if (auth && auth.user) {
        const res = await getAuctionsByUserId(id);
        setAuctions(res);
        setPosts(res.length);
      } else {
        console.log("No user data available");
      }
    } catch (error) {
      console.log(error);
      // alert("Error in getting auctions");
    }
  };

  const fetchStats = async () => {
    getUserFollowFollowing(id)
      .then((res) => {
        setFollowers(res.followers);
        setFollowing(res.following);
      })
      .catch((error) => {
        console.log(error);
      });
  };

  const checkIfFollowing = async () => {
    try {
      const res = await axiosInstance.get(
        `/profile/isFollowing/${auth.user.id}/${id}`,
      );
      setIsFollowing(res.data.isFollowing);
    } catch (error) {
      console.log(error);
      // alert("Error in checking follow status");
    }
  };

  const checkIsNotifed = async () => {
    if (isAuthenticated && auth.user && id.length > 0)
      try {
        const res = await isNotifiedUser(id);
        setIsNotifed(res);
      } catch (error) {
        console.log(error);
      }
  };

  const handleFollow = async () => {
    try {
      await axiosInstance.post(`/profile/follow`, {
        followerId: auth.user.id,
        followingId: id,
      });
      setIsFollowing(true);
      setFollowers((prev) => prev + 1);
    } catch (error) {
      console.log(error);
      // alert("Error in following user");
    }
  };

  const handleUnfollow = async () => {
    try {
      await axiosInstance.post(`/profile/unfollow`, {
        followerId: auth.user.id,
        followingId: id,
      });
      setIsFollowing(false);
      setFollowers((prev) => prev - 1);
    } catch (error) {
      console.log(error);
      // alert("Error in unfollowing user");
    }
  };

  const handleEditProfile = () => {
    navigate("/profile/edit");
  };

  const handleSettings = () => {
    navigate("/settings");
  };

  const handleNotification = async () => {
    if (!isNotifed) {
      try {
        const res = await createUserNotification(id);
        setIsNotifed(res);
      } catch (error) {
        console.log(error);
      }
    }
  };
  const handleUnNotification = async () => {
    if (isNotifed) {
      console.log(isNotifed._id);
      try {
        await removeUserNotification(isNotifed._id);
        setIsNotifed(null);
      } catch (error) {
        console.log(error);
      }
    }
  };
  const getHostBlockedusersDetails = async () => {
    try {
      await axiosInstance
        .get(`/user/getHostBlockuserDetails/${auth.user.id}`)
        .then((res) => {
          //console.log(res.data);
          setblockedUsers(res.data);
        });
    } catch (error) {
      console.log(error);
    }
  };
  const checkifuserinblockList = (Users, id) => {
    return Users.includes(id);
  };

  useEffect(() => {
    getUserByUsername();
  }, [username]);

  useEffect(() => {
    checkIsNotifed();

    return () => {};
  }, [auth.user, isAuthenticated, id]);
  useEffect(() => {
    getHostBlockedusersDetails();
  }, [auth.user.id]);
  useEffect(() => {
    if (id) {
      setisblocked(checkifuserinblockList(blockedUsers, id));
    }
  }, [id]);
  useEffect(() => {
    if (id) {
      fetchUserData();
      getAuctions();
      fetchStats();
      checkIfFollowing();
      setIsSelf(auth.user.id === id);
    }
  }, [id, auth.user.id]);

  if (!auth || !auth.user) {
    return <div>Loading...</div>;
  }
  const blockUser = async () => {
    try {
      await axiosInstance
        .post(`/user/BlockUser/${userData._id}`)
        .then((res) => {
          //console.log(res.data);
          toast.success(res.data);
        });
    } catch (error) {
      if (error.response.status === 400) {
        toast.error(error.response.data);
      }
      console.log(error);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-stretch justify-stretch">
      <div className="h-full w-full p-1 sm:p-8 md:w-4/6">
        <section className="flex flex-col gap-5 p-3 sm:container xl:px-24">
          <div className="flex w-full items-center justify-between">
            <div>
              @
              <span className="break-words font-bold">
                {userData?.userName}
              </span>
            </div>
            <div className="flex items-center gap-4">
              {userData?.socials?.length > 0 && (
                <div>
                  <DropdownMenu>
                    <DropdownMenuTrigger>
                      <Button variant="ghost">
                        <FaLink size={20} />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      {userData.socials
                        .filter((social) => social.status === "verified")
                        .map((social) => (
                          <DropdownMenuItem
                            key={social.social}
                            onClick={() => window.open(social.link, "_blank")}
                          >
                            {social.social}
                          </DropdownMenuItem>
                        ))}
                      {userData.socials.filter(
                        (social) => social.status === "verified",
                      ).length === 0 && (
                        <DropdownMenuItem>Links Coming Soon</DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              )}
              {userData?.kycStatus === "VERIFIED" && (
                <div>
                  <span>
                    <Button variant="secondary">KYC Verified</Button>
                  </span>
                </div>
              )}

              {!isSelf && (
                <div>
                  <DropdownMenu>
                    <DropdownMenuTrigger>
                      <Button variant="ghost">
                        <TbDots size={20} />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem
                        onClick={() => {
                          if (isFollowing) {
                            handleUnfollow();
                          }
                          navigate("/support");
                        }}
                      >
                        Report
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => {
                          blockUser();
                          // getHostBlockedusersDetails();
                          setisblocked(!isblocked);
                        }}
                      >
                        {isblocked ? "Unblock" : "Block"}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              )}
            </div>
          </div>
          <div className="flex w-full items-center">
            <div className="flex w-1/3 items-center">
              {userData?.profileImage ? (
                <img
                  className="h-16 w-16 rounded-full object-cover md:h-24 md:w-24"
                  src={userData?.profileImage}
                  alt={userData?.userName}
                />
              ) : (
                <img
                  className="h-16 w-16 rounded-full object-cover opacity-50 md:h-24 md:w-24"
                  src={Profile}
                  alt={userData?.userName}
                />
              )}
            </div>

            <div className="flex w-2/3 items-center justify-evenly gap-3 px-0 text-center">
              <div>
                <span className="font-bold">{followers}</span>
                <br />
                followers
              </div>
              <div>
                <span className="font-bold">{following}</span>
                <br />
                following
              </div>
              <div>
                <span className="font-bold">{posts}</span>
                <br />
                posts
              </div>
            </div>
          </div>
          <div>
            <span className="break-words text-xl font-bold">
              {userData?.name}
            </span>
            <p className="break-words text-sm md:text-base">{userData?.bio}</p>
          </div>
          <div>
            {isSelf ? (
              <div className="flex w-full items-center justify-center gap-2 sm:gap-3">
                <Button className="w-full" onClick={() => navigate("/wallet")}>
                  Nob Coins
                </Button>
                <Button className="w-full" onClick={handleEditProfile}>
                  Edit Profile
                </Button>
                <Button size="icon" className="w-24" onClick={handleSettings}>
                  <IoIosSettings className="text-2xl" />
                </Button>
              </div>
            ) : (
              <div className="flex w-full items-center justify-center gap-2 sm:gap-3">
                <Button
                  variant={isFollowing ? "secondary" : ""}
                  className="w-full"
                  onClick={isFollowing ? handleUnfollow : handleFollow}
                >
                  {isFollowing ? "Following" : "Follow"}
                </Button>
                <Button
                  variant={isNotifed ? "secondary" : ""}
                  className="w-full"
                  onClick={
                    isNotifed ? handleUnNotification : handleNotification
                  }
                >
                  {isNotifed ? "Notified" : "Notify"}
                </Button>
                <Button
                  className="w-full"
                  onClick={() => navigate(`/chat/private/${username}`)}
                >
                  Nob Chat
                </Button>
              </div>
            )}
          </div>
        </section>

        <div className="flex h-full flex-col gap-8 border-t border-gray-300 p-1 sm:container xl:px-24">
          {auctions.length > 0 ? (
            <>
              {auctions.map((auction) => (
                <>
                  <AuctionCard key={auction._id} auction={auction} showTimer />
                </>
              ))}
            </>
          ) : (
            <>No Auctions</>
          )}
        </div>
      </div>
      <Notice />
    </div>
  );
};

export default ProfileSection;
