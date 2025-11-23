import axiosInstance from "@/api/axios";

export const getCharges = () => {
  return axiosInstance.get("/charge/admin/find").then((res) => res.data);
};

export const updateCharges = (charges) => {
  return axiosInstance.post("/charge/admin/update", { charges });
};