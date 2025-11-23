import axiosInstance from "@/api/axios";

export const uploadAdsBanner = async (title, description, image, url) => {
  try {
    const isUploaded = await axiosInstance.post("/ads/", {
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

export const getAllAdsBanners = async () => {
  try {
    const adsBanners = await axiosInstance.get("/ads/");
    return adsBanners.data;
  } catch (e) {
    console.log(e);
    return [];
  }
};

export const deleteAdsBanner = async (id) => {
  console.log(id);
  try {
    const isDeleted = await axiosInstance.delete(`/ads/${id}`);
    if (isDeleted.status === 200) {
      return true;
    }
    return false;
  } catch (e) {
    console.log(e);
    return false;
  }
};
