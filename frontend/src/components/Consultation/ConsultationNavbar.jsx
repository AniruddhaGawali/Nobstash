import { useLocation } from "react-router-dom";

const ConsultationNavbar = () => {
  const location = useLocation();

  const routes = [
    { name: "Templetes", route: undefined },
    { name: "Preview", route: "preview" },
    { name: "Requests", route: "requests" },
    { name: "Orders", route: "orders" },
  ];

  const currentPath = location.pathname.split("/consulation")[2];

  return (
    <div className="container mt-4 flex items-center justify-between gap-8 border-b-2 border-black pb-4">
      {routes.map((route, index) => (
        <div
          className={`flex h-20 w-1/4 cursor-pointer items-center justify-center rounded-lg border text-lg font-semibold ${
            currentPath === route.route ? "bg-black text-white" : "bg-white"
          } `}
          key={index}
        >
          {route.name}
        </div>
      ))}
    </div>
  );
};

export default ConsultationNavbar;
