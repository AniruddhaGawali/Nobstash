import axiosInstance from "./axios";

export const createAuctionNotification = async (auctionId) => {
  try {
    const notify = await axiosInstance.post("notification/auction/notify", {
      auctionId,
      type: "auction",
    });

    return notify.data;
  } catch (err) {
    console.log(err);
    return err.response.data;
  }
};

export const removeAuctionNotification = async (auctionId) => {
  try {
    const notify = await axiosInstance.delete("notification/auction/remove", {
      auctionId,
    });
    return notify.data;
  } catch (err) {
    console.log(err);
    return err.response.data;
  }
};

export const createUserNotification = async (hostId) => {
  try {
    const notify = await axiosInstance.post("notification/user/notify", {
      hostId,
      type: "user",
    });

    return notify.data;
  } catch (err) {
    console.log(err);
    return err.response.data;
  }
};

export const removeUserNotification = async (hostId) => {
  try {
    const notify = await axiosInstance.delete("notification/user/remove", {
      hostId,
    });
    return notify.data;
  } catch (err) {
    console.log(err);
    return err.response.data;
  }
};

export const createAdminNotification = async (title, message) => {
  try {
    const notify = await axiosInstance.post("notification/admin/create", {
      title,
      message,
    });
    return notify.data;
  } catch (err) {
    console.log(err);
    return err.response.data;
  }
};

export const removeNotification = async (notificationId) => {
  try {
    const notify = await axiosInstance.delete("notification/user/remove", {
      notificationId,
    });
    return notify.data;
  } catch (err) {
    console.log(err);
    return err.response.data;
  }
};


export const isNotifiedAuction = async (auctionId) => {
  try {
    const isNotify = await axiosInstance.get(
      "notification/auction/" + auctionId,
    );
    if (isNotify.data) {
      return isNotify.data;
    }
  } catch (err) {
    console.log(err);
    return null;
  }
};

export const isNotifiedUser = async (hostId) => {
  try {
    const isNotify = await axiosInstance.get("notification/user/" + hostId);
    if (isNotify.data) {
      return isNotify.data;
    }
  } catch (err) {
    console.log(err);
    return null;
  }
};

