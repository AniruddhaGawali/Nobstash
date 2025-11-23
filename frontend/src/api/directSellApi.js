import axiosInstance from "@/api/axios";
import { toast } from "sonner";


export const addProduct = async (data) => {
    console.log(data);
    try {
        const res = await axiosInstance.post("/directsell/add-product", data);
        return res.data;
    } catch (error) {
        console.log(error);
    }
}

export const fetchAllProducts = async () => {
    try {
      const res = await axiosInstance.get("/directsell/all-products");
      return res.data;
    } catch (error) {
      console.log(error);
    }
  }

  export const fetchProductsByHostId = async (hostId) => {
    try {
      const res = await axiosInstance.get(`/directsell/products/${hostId}`);
      return res.data;
    } catch (error) {
      console.log(error);
    }
  }

  export const fetchProductById = async (id) => {
    console.log("ID", id);
    try {
      const res = await axiosInstance.get(`/directsell/product/${id}`);
      return res.data;
    } catch (error) {
      console.log(error);
    }
  }

  export const updateProductVariants = async (productId, variants) => {
    try {
      console.log("Variants",variants)
      console.log("Product ID",productId)
      const response = await axiosInstance.put('/directsell/update-variants', {
        productId,
        variants,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  };
  
  // orders

  export const fetchOrdersBySellerId = async (sellerId) => {
    try {
      const res = await axiosInstance.get(`/orders/seller/${sellerId}`);
      console.log("Orders Data:",res.data)
      return res.data;
    } catch (error) {
      console.log(error);
    }
  }