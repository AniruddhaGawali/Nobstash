import axiosInstance from "./axios";

export const userUpdate = async (
  name,
  address,
  pincode,
  bio,
  profileImage,
) => {};

export const searchUser = async (value) => {
  try {
    const res = await axiosInstance.get("user/search", {
      params: {
        q: value,
      },
    });

    if (res.status == 200) {
      return res.data.user;
    } else {
      return null;
    }
  } catch (e) {
    console.log(e);
    return null;
  }
};

export const searchUserStartWith = async (value) => {
  try {
    const res = await axiosInstance.get("user/search/users/", {
      params: {
        q: value,
      },
    });

    if (res.status == 200) {
      return res.data.users;
    } else {
      return null;
    }
  } catch (e) {
    console.log(e);
    return null;
  }
};

export const updateUserDetails = async (userName, email, mobile, id) => {
  try {
    const res = await axiosInstance.patch(
      "user/update-user-important-details",
      {
        id,
        userName: userName,
        email: email,
        phone: mobile,
      },
    );

    if (res.status == 200) {
      return res.data;
    }
  } catch (e) {
    console.log(e);
    return e.response.data.error;
  }
};

export const getUserFollowFollowing = async (id) => {
  try {
    const res = await axiosInstance.get(`/profile/stats/${id}`);
    return res.data;
  } catch (error) {
    console.log(error);
    // alert("Error in getting stats");
  }
};

export const getUserDetails = async (userIds) => {
  try {
    const userDetailsPromises = userIds.map((userId) =>
      axiosInstance.get(`/user/getUser/${userId}`)
    );
    const userDetailsResponses = await Promise.all(userDetailsPromises);
    return userDetailsResponses.map((response) => response.data);
  } catch (error) {
    console.error("Error fetching user details:", error);
    throw error;
  }
};