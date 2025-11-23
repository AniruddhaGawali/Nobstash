import PrivateChat from "@/pages/PrivateChat/PrivateChatMain";

const chatRoutes = [
  { path: "/chat/private", element: <PrivateChat /> },
  { path: "/chat/private/:id", element: <PrivateChat /> },
];

export default chatRoutes;
