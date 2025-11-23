import React from "react";
import useAuth from "./redux/dispatch/useAuth";
import NotAuthenticated from "./components/NotAuthenticated";

const ProtectedRoute = ({
  element: Element,
  adminOnly = false,
  userOnly = false,
}) => {
  const { isAuthenticated, isAdmin } = useAuth();

  if (!isAuthenticated) {
    return <NotAuthenticated />;
  }

  if (adminOnly && !isAdmin) {
    return <NotAuthenticated />;
  }

  if (userOnly && isAdmin) {
    return <NotAuthenticated />;
  }

  return <Element />;
};

export default ProtectedRoute;
