import React, { useState, Suspense } from "react";
import { Routes, Route } from "react-router-dom";                 

import PersistentLogin from "@/components/PersistentLogin";
import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import NotAuthenticated from "@/components/NotAuthenticated";
import LoadingSpinner from "./components/ui/LoadingSpinner";
import useAuth from "@/redux/dispatch/useAuth"; // Adjust the import according to your actual auth context file path

const authRoutes = React.lazy(() => import("@/Routes/AuthRoutes"));
const publicRoutes = React.lazy(() => import("@/Routes/PublicRoutes"));
const adminRoutes = React.lazy(() => import("@/Routes/AdminRoutes"));
const auctionRoutes = React.lazy(() => import("@/Routes/AuctionRoutes"));
const walletRoutes = React.lazy(() => import("@/Routes/WalletRoutes"));
const settlementRoutes = React.lazy(() => import("@/Routes/SettlementRoutes"));
const chatRoutes = React.lazy(() => import("@/Routes/ChatRoutes"));
const profileAndSettingsRoutes = React.lazy(() => import("@/Routes/ProfileAndSettingsRoutes"));
const Login = React.lazy(() => import("./pages/Auth/Login"));


const AppRoutes = () => {
  const { isAuthenticated, isAdmin } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };
  
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Routes>
        {/* Auth Routes */}
        {authRoutes.map((route, index) => (
          <Route key={index} path={route.path} element={route.element} />
        ))}

        {/* Persistent login wrapper */}
        <Route element={<PersistentLogin />}>
          <Route
            path="*"
            element={
              <>
                <Header toggleSidebar={toggleSidebar} />
                <div className="flex flex-1 overflow-hidden">
                  <Sidebar isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />
                  <div className="flex-1 overflow-auto">
                    <Routes>
                      {/* Public Routes */}
                      {publicRoutes.map((route, index) => (
                        <Route
                          key={index}
                          path={route.path}
                          element={route.element}
                        />
                      ))}

                      {/* Protected Routes */}
                      {isAuthenticated && (
                        <>
                          {profileAndSettingsRoutes.map((route, index) => (
                            <Route
                              key={index}
                              path={route.path}
                              element={route.element}
                            />
                          ))}
                          {auctionRoutes.map((route, index) => (
                            <Route
                              key={index}
                              path={route.path}
                              element={route.element}
                            />
                          ))}
                          {walletRoutes.map((route, index) => (
                            <Route
                              key={index}
                              path={route.path}
                              element={route.element}
                            />
                          ))}
                          {settlementRoutes.map((route, index) => (
                            <Route
                              key={index}
                              path={route.path}
                              element={route.element}
                            />
                          ))}
                          {chatRoutes.map((route, index) => (
                            <Route
                              key={index}
                              path={route.path}
                              element={route.element}
                            />
                          ))}
                        </>
                      )}

                      {/* Admin Routes */}
                      {isAuthenticated &&
                        isAdmin &&
                        adminRoutes.map((route, index) => (
                          <Route
                            key={index}
                            path={route.path}
                            element={route.element}
                          />
                        ))}

                      {/* Fallback Route */}
                      {/* <Route path="/admin/*" element={<Navigate to="/admin" />} /> */}
                      <Route path="*" element={<NotAuthenticated />} />
                    </Routes>
                  </div>
                </div>
              </>
            }
          />
        </Route>
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;




