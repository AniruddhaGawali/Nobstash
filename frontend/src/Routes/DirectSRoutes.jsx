import DirectSell from "@/pages/DirectSell/DirectSell"
import ProductAdd from "@/pages/DirectSell/ProductAdd"
import ProductUpdate from "@/pages/DirectSell/ProductUpdate";
import Inventory from "@/components/DirectSell/Inventory";
import ManagePage from "@/pages/DirectSell/ManagePage";
import OrdersPage from "@/components/DirectSell/OrdersPage";
import ManageProduct from "@/components/DirectSell/ManageProduct";

const directSellRoutes = [
  { path: "/direct-sell", element: <DirectSell /> },
  { path: "/direct-sell/addproduct", element: <ProductAdd /> },

  { path: "/direct-sell/manageallproduct", element: <ManageProduct /> },
  { path: "/direct-sell/manageproduct/:productId", element: <ManagePage /> },
  
  { path: "/direct-sell/inventory", element: <Inventory /> },
  { path: "/direct-sell/manageinventory/:productId", element: <ProductUpdate /> },

  { path: "/direct-sell/orders", element: <OrdersPage /> },
];

export default directSellRoutes;
