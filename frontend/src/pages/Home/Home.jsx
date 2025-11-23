import React, { useContext, useRef } from "react";
import { getLiveAuctions } from "@/api/auctionsApi";
import { searchUserStartWith } from "@/api/userApi";
import AuctionCard from "@/components/HomePage/AuctionCard";
import { Input } from "@/components/ui/input";
import Notice from "@/components/ui/Notice";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import useAuth from "@/redux/dispatch/useAuth";
import { Filter, Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";

import UserCard from "@/components/HomePage/UserCard";
import { getLatestAnnouncement } from "@/api/announcementApi";
import { AnnouncementContext } from "@/App";
import { Button } from "@/components/ui/button";
import { IoClose } from "react-icons/io5";
import { Badge } from "@/components/ui/badge";
import BaseAd from "@/components/Ads/BaseAd";
import MiniProfile from "@/components/Profile/MiniProfile"; 
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const Home = () => {
  const navigate = useNavigate();
  const { isAuthenticated, auth, isAdmin } = useAuth();
  const [auctions, setAuctions] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("auctions");
  const [auctionFilters, setAuctionsFilters] = useState(["all"]);
  const [auctionFiltersIsOpen, setAuctionFiltersIsOpen] = useState(false);
  const [users, setUsers] = useState([]);
  const { showAnnouncement, handleAnnouncementClose } =
    useContext(AnnouncementContext);
  const [announcement, setAnnouncement] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const auctionFilter = (auction) => {
    if (
      !auction.Title.toLowerCase().includes(search.toLowerCase()) &&
      !auction._id.toLowerCase().includes(search.toLowerCase()) &&
      !auction.HostName.toLowerCase().includes(search.toLowerCase())
    )
      return false;

    console.log(auction);

    if (auctionFilters.includes("all") && auction.Status !== "Closed")
      return true;
    if (auctionFilters.includes("public") && auction.visibility === "public")
      return true;

    if (auctionFilters.includes("offline") && auction.visibility === "offline")
      return true;

    if (
      auctionFilters.includes("live") &&
      auction.Status === "Hosted" &&
      new Date(auction.StartTime) < new Date() &&
      new Date(auction.EndTime) > new Date()
    )
      return true;
    if (
      auctionFilters.includes("upcoming") &&
      auction.Status === "Hosted" &&
      new Date(auction.StartTime) > new Date()
    )
      return true;
    if (auctionFilters.includes("closed") && auction.Status === "Closed")
      return true;
  };

  useEffect(() => {
    if (filter === "auctions") {
      getLiveAuctions(auth?.user?.id, page)
        .then((res) => {
          if (res.length < 5) {
            setHasMore(false); // If fewer than 5 auctions are returned, there are no more to load
          }
          setAuctions((prevAuctions) => [...prevAuctions, ...res]);
        })
        .catch((err) => {
          console.log(err);
          toast.error("Failed to fetch auctions", {
            action: {
              label: "Raise a ticket",
              onClick: () => {
                toast.dismiss();
                navigate("/support");
              },
            },
          });
        });
    } else {
      setAuctions([]);
    }
  }, [page, filter]);

  const loadMoreAuctions = () => {
    setPage((prevPage) => prevPage + 1);
  };

  useEffect(() => {
    if (filter === "users" && search.length > 0) {
      searchUserStartWith(search)
        .then((res) => {
          setUsers(res);
        })
        .catch((err) => {
          console.log(err);
          toast.error("Failed to fetch users", {
            action: {
              label: "Raise a ticket",
              onClick: () => {
                toast.dismiss();
                navigate("/support");
              },
            },
          });
        });
    } else {
      setUsers([]);
    }
  }, [search, filter]);

  useEffect(() => {
    if (showAnnouncement) {
      getLatestAnnouncement().then((res) => {
        setAnnouncement(res);
      });
    }
  }, []);

  const liveAuctions =
    auctions && auctions.length > 0 ? auctions.filter(auctionFilter) : [];

  return (
    <div className="relative flex min-h-screen w-full items-stretch justify-stretch">
      {showAnnouncement && !isAdmin && announcement && (
        <>
          <div className="fixed left-0 top-0 z-50 h-full w-full bg-primary/30" />
          <div className="fixed left-1/2 top-1/2 z-50 flex aspect-[3/4] h-[450px] min-w-[200px] -translate-x-1/2 -translate-y-1/2 rounded-md bg-gray-600 sm:h-2/3 sm:min-w-[350px]">
            <img
              src={announcement.image}
              alt={announcement.title}
              className="rounded-md object-cover"
            />
            <Button
              onClick={handleAnnouncementClose}
              className="absolute right-2 top-2"
              size="icon"
            >
              <IoClose size={24} />
            </Button>
          </div>
        </>
      )}
      <div className="flex min-h-screen w-full flex-col items-center justify-start md:w-4/6">
        <div className="flex w-[90%] items-center justify-center gap-5">
          <div className="my-5 flex w-full items-center justify-center gap-1 rounded-md border px-5">
            <Search size={24} className="text-gray-400" />
            <Input
              placeholder={
                filter === "auctions"
                  ? "Search By Username / Title / AuctionId"
                  : "Search by Username"
              }
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border-none outline-none placeholder:font-normal placeholder:text-gray-400 focus-visible:ring-0 focus-visible:ring-offset-0"
            />
          </div>
          <Select
            onValueChange={(value) => {
              setFilter(value);
            }}
            value={filter}
          >
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Filter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="auctions">Auctions</SelectItem>
              <SelectItem value="users">User</SelectItem>
            </SelectContent>
          </Select>
          {/* <Select
            onValueChange={(value) => {
              setAuctionsFilters(value);
            }}
            value={auctionFilters}
          >
            <SelectTrigger icon={false} className="w-fit"></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="live">Live</SelectItem>
              <SelectItem value="upcoming">Upcoming</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
            </SelectContent>
          </Select> */}

          <DropdownMenu
            onOpenChange={(isOpen) => {
              setAuctionFiltersIsOpen(isOpen);
            }}
            open={auctionFiltersIsOpen}
          >
            <DropdownMenuTrigger>
              <Filter />
            </DropdownMenuTrigger>

            <DropdownMenuContent>
              <DropdownMenuCheckboxItem
                checked={auctionFilters.includes("all")}
                onCheckedChange={(checked) => {
                  if (checked) {
                    setAuctionsFilters(["all"]);
                  } else {
                    setAuctionsFilters((prev) =>
                      prev.filter((filter) => filter !== "all"),
                    );
                  }
                }}
              >
                All
              </DropdownMenuCheckboxItem>

              <DropdownMenuCheckboxItem
                checked={auctionFilters.includes("live")}
                onCheckedChange={(checked) => {
                  if (checked) {
                    setAuctionsFilters((prev) => {
                      const temp = prev.filter((filter) => filter !== "all");
                      return ["live", ...temp];
                    });
                  } else {
                    setAuctionsFilters((prev) =>
                      prev.filter((filter) => filter !== "live"),
                    );
                  }
                }}
              >
                Live
              </DropdownMenuCheckboxItem>
              <DropdownMenuCheckboxItem
                checked={auctionFilters.includes("upcoming")}
                onCheckedChange={(checked) => {
                  if (checked) {
                    setAuctionsFilters((prev) => {
                      const temp = prev.filter((filter) => filter !== "all");
                      return ["upcoming", ...temp];
                    });
                  } else {
                    setAuctionsFilters((prev) =>
                      prev.filter((filter) => filter !== "upcoming"),
                    );
                  }
                }}
              >
                Upcoming
              </DropdownMenuCheckboxItem>

              <DropdownMenuCheckboxItem
                checked={auctionFilters.includes("closed")}
                onCheckedChange={(checked) => {
                  if (checked) {
                    setAuctionsFilters((prev) => {
                      const temp = prev.filter((filter) => filter !== "all");
                      return ["closed", ...temp];
                    });
                  } else {
                    setAuctionsFilters((prev) =>
                      prev.filter((filter) => filter !== "closed"),
                    );
                  }
                }}
              >
                Closed
              </DropdownMenuCheckboxItem>

              <DropdownMenuCheckboxItem
                checked={auctionFilters.includes("public")}
                onCheckedChange={(checked) => {
                  if (checked) {
                    setAuctionsFilters((prev) => {
                      const temp = prev.filter((filter) => filter !== "all");
                      return ["public", ...temp];
                    });
                  } else {
                    setAuctionsFilters((prev) =>
                      prev.filter((filter) => filter !== "public"),
                    );
                  }
                }}
              >
                Public
              </DropdownMenuCheckboxItem>

              <DropdownMenuCheckboxItem
                checked={auctionFilters.includes("offline")}
                onCheckedChange={(checked) => {
                  if (checked) {
                    setAuctionsFilters((prev) => {
                      const temp = prev.filter((filter) => filter !== "all");
                      return ["offline", ...temp];
                    });
                  } else {
                    setAuctionsFilters((prev) =>
                      prev.filter((filter) => filter !== "offline"),
                    );
                  }
                }}
              >
                Offline
              </DropdownMenuCheckboxItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <>
          {filter === "auctions" ? (
            <>
              <div className="flex w-full items-start justify-start gap-4 p-3 sm:container xl:px-24">
                {auctionFilters.map((filter) => (
                  <Badge className="rounded-md text-base capitalize">
                    {filter}
                    {filter !== "all" && (
                      <X
                        onClick={() => {
                          setAuctionsFilters((prev) => {
                            const temp = prev.filter((f) => f !== filter);

                            if (temp.length === 0) {
                              return ["all"];
                            }
                            return temp;
                          });
                        }}
                        className="ml-2 w-4 cursor-pointer"
                      />
                    )}
                  </Badge>
                ))}
              </div>
              <div className="flex h-full flex-col gap-8 p-3 sm:container xl:px-24">
                {liveAuctions.length > 0 ? (
                  <>
                    {liveAuctions.map((auction, index) => (
                      <React.Fragment key={auction._id}>
                        <AuctionCard auction={auction} showTimer />
                        {(index + 1) % 2 === 0 && (
                          <React.Fragment>
                      <BaseAd />
                      <MiniProfile userId={auth.user.id} />
                          </React.Fragment>
                        )}
                      </React.Fragment>
                    ))}
                    {hasMore && (
                      <div className="flex justify-center">
                        <button
                          onClick={loadMoreAuctions}
                          className="mt-4 rounded-md border bg-zinc-100 px-6 py-2 text-black hover:bg-zinc-200"
                        >
                          Load More
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex min-h-[100vh] items-center justify-center text-2xl font-bold text-gray-500">
                    <h2 className="text-2xl font-bold text-gray-500">
                      No{" "}
                      {auctionFilters.includes("all")
                        ? "auctions"
                        : auctionFilters.join(", ")}{" "}
                      with this search criteria
                    </h2>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              {isAuthenticated ? (
                <div className="grid w-full grid-cols-1 p-3 sm:grid-cols-1 xl:px-10">
                  {users.length > 0 ? (
                    <>
                      {users.map((user) => (
                        <UserCard key={user._id} userData={user} />
                      ))}
                    </>
                  ) : (
                    <div className="col-span-2 flex min-h-[100vh] w-full items-center justify-center text-2xl font-bold text-gray-500">
                      <h2 className="text-2xl font-bold text-gray-500">
                        No users found with this search criteria
                      </h2>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex min-h-[100vh] w-full items-center justify-center text-2xl font-bold text-gray-500">
                  <h2 className="text-2xl font-bold text-gray-500">
                    Please login to view users
                  </h2>
                </div>
              )}
            </>
          )}
        </>
      </div>

      <Notice />
    </div>
  );
};

export default Home;