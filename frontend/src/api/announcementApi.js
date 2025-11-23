import axiosInstance from "@/api/axios";

export const uploadAnnouncement = async (title, description, image, url) => {
  try {
    const isUploaded = await axiosInstance.post("/announcement/", {
      title,
      description,
      image,
      url,
    });

    if (isUploaded.status === 200) {
      return isUploaded.data;
    }
    return false;
  } catch (e) {
    console.log(e);
    return false;
  }
};

export const getLatestAnnouncement = async () => {
  try {
    const latestAnnouncement = await axiosInstance.get("/announcement/latest");
    return latestAnnouncement.data[0];
  } catch (e) {
    console.log(e);
    return false;
  }
};

export const getAllAnnouncements = async () => {
  try {
    const announcements = await axiosInstance.get("/announcement/");
    return announcements.data;
  } catch (e) {
    console.log(e);
    return [];
  }
};

export const deleteAnnouncement = async (id) => {
  console.log(id);
  try {
    const isDeleted = await axiosInstance.delete(`/announcement/${id}`);
    if (isDeleted.status === 200) {
      return true;
    }
    return false;
  } catch (e) {
    console.log(e);
    return false;
  }
};
