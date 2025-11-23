import { toast } from "sonner";
import axiosInstance from "./axios";

export const raiseTicket = async (contact, issue, image) => {
  //console.log(contact, issue);
  try {
    const res = await axiosInstance.post("ticket", {
      contact: contact,
      issue: issue,
      image,
    });

    toast.success(res.data);
    return true;
  } catch (e) {
    console.log(e);
    toast.error(e.response.data);
    return false;
  }
};

export const getAllTickets = async () => {
  try {
    const res = await axiosInstance.get("ticket");
    return res.data;
  } catch (e) {
    console.log(e);
    toast.error(e.response.data);
    return [];
  }
};

export const changeTicketStatus = async (id, status) => {
  try {
    const res = await axiosInstance.patch("ticket", {
      id,
      status,
    });

    toast.success(res.data);
    return true;
  } catch (e) {
    console.log(e);
    toast.error(e.response.data);
    return false;
  }
};