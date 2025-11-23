import useAuth from "@/redux/dispatch/useAuth";
import { Button } from "@/components/ui/button";
import React, { useState, useEffect } from "react";
import { IoMenuOutline, IoCloseOutline } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import { Bell } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import NotificationCard from "@/components/Notification/NotificationCard";
import { ClearAllOutlined } from "@mui/icons-material";

import { isEqual } from "lodash";

const Header = ({ toggleSidebar, isSidebarOpen }) => {
  const { isAuthenticated, socket, auth } = useAuth();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);

  const markAsRead = (notificationId) => {
    socket.emit("markNotificationAsRead", [notificationId]);

    setNotifications((prev) =>
      prev.filter((notification) => notification._id !== notificationId),
    );
  };

  useEffect(() => {
    if (socket) {
      socket.emit("joinNotification", auth.user.id);

      socket.on("receiveNotifications", (notification) => {
        setNotifications((prevNotifications) => {
          // Check if the new notification is already in the array
          if (!isEqual(notification, prevNotifications)) {
            return [...notification, ...prevNotifications];
          }
          return prevNotifications;
        });
      });
    }

    return () => {
      if (socket) {
        socket.off("receiveNotifications");
      }
    };
  }, [socket]);

  return (
    <div className="relative z-40 flex w-full items-center justify-between border-b border-gray-300 bg-background p-4 shadow-md">
      <Button
        size="icon"
        variant="secondary"
        className="flex cursor-pointer items-center justify-center sm:hidden"
        onClick={toggleSidebar}
      >
        {isSidebarOpen ? (
          <IoCloseOutline className="text-2xl" />
        ) : (
          <IoMenuOutline className="text-2xl" />
        )}
      </Button>
      <div
        className="cursor-pointer text-xl font-bold"
        onClick={() => navigate("/")}
      >
        <img
          src="/images/full_logo.png"
          alt="logo"
          className="h-8 sm:h-10 lg:h-12"
        />
      </div>
      <div className="flex items-center gap-5">
        {isAuthenticated && (
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button
                key="notification"
                size="icon"
                variant="outline"
                className="relative"
              >
                {notifications.length > 0 && (
                  <div className="absolute -right-1 -top-1 -mr-1 -mt-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-xs text-white">
                    {notifications.length}
                  </div>
                )}
                <Bell className="text-2xl" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="mr-4 h-[60vh] min-h-[500px] w-[26vw] min-w-[350px] overflow-scroll">
              <div className="flex items-center justify-between px-4 py-2">
                <DropdownMenuLabel className="text-center text-lg font-bold">
                  Notifications
                </DropdownMenuLabel>
                <Button
                  size="icon"
                  variant="outline"
                  onClick={() => {
                    socket.emit(
                      "markNotificationAsRead",
                      notifications.map((notification) => notification._id),
                    );
                    setNotifications([]);
                  }}
                >
                  <ClearAllOutlined />
                </Button>
              </div>
              <DropdownMenuSeparator className="my-1 border-t border-primary" />
              <div className="flex flex-col gap-1">
                {notifications?.length > 0 &&
                  notifications?.map((notification) => (
                    <NotificationCard
                      key={notification?.id}
                      notification={notification}
                      markAsRead={markAsRead}
                    />
                  ))}
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        {!isAuthenticated && (
          <Button onClick={() => navigate("/login")}>Login</Button>
        )}
      </div>
    </div>
  );
};

export default Header;
