import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const NotAuthenticated = () => {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col items-center justify-center h-full">
      <h1 className="text-3xl font-bold text-center">Not Authenticated</h1>
      <p className="text-center text-gray-500 mt-2">
        Please login to access this page
      </p>
      <Button
        onClick={() => {
          navigate("/login");
        }}
        className="mt-4 w-40 "
      >
        Log In
      </Button>
    </div>
  );
};

export default NotAuthenticated;
