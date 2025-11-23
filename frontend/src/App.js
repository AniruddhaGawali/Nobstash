import React, { useState, createContext } from "react";
import { HashRouter as Router } from "react-router-dom";
import AppRoutes from "./LazyRoute";
import { Toaster } from "sonner";

export const AnnouncementContext = createContext();

const App = () => {
  const [showAnnouncement, setShowAnnouncement] = useState(true);

  const handleAnnouncementClose = () => {
    setShowAnnouncement(false);
    // localStorage.setItem("hasVisitedHomePage", true);
  };

  return (
    <Router>
      <div className="flex h-screen flex-col">
        <AnnouncementContext.Provider
          value={{ showAnnouncement, handleAnnouncementClose }}
        >
          <AppRoutes />
          <Toaster position="top-right" richColors />
        </AnnouncementContext.Provider>
      </div>
    </Router>
  );
};

export default App;
