import React from "react";
import { useLocation } from "react-router-dom";
import Loader from "../components/Loader";
import { useSelector } from "react-redux";
import DoctorHeader from "../components/Doctor/DoctorHeader";
import DoctorNavbar from "../components/Doctor/DoctorNavbar";

const DoctorLayout = ({ children }) => {
  const isVisibleLoader = useSelector((state) => state.loader.isVisible);
  const location = useLocation();

  const hideNavbarRoutes = [
    "/doctor/verification-page1",
    "/doctor/verification-page2",
    "/doctor/verification-page3",
  ];

  return (
    <div className="main min-h-screen bg-slate-50">
      {isVisibleLoader && <Loader />}
      <div>
        <DoctorHeader />
        <div className="flex w-full">
          {!hideNavbarRoutes.includes(location.pathname) && (
            <div className="flex-shrink-0 w-68 sticky top-20 h-[calc(100vh-80px)] overflow-y-auto no-scrollbar">
              <DoctorNavbar />
            </div>
          )}

          <div className="flex-1 min-w-0 mb-10 overflow-x-hidden">
            {children}
            <div className="h-10"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorLayout;
