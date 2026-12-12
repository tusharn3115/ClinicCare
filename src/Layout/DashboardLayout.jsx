import React from "react";
import Loader from "../components/Loader";
import { useSelector } from "react-redux";
import Header from "../components/Common/Header";
import DashboardNav from "../pages/UserDashboard/DashboardNav";

const DashboardLayout = ({ children }) => {
  const isVisibleLoader = useSelector((state) => state.loader.isVisible);

  return (
    <div className="main min-h-screen bg-slate-50">
      {isVisibleLoader && <Loader />}
      <Header />
      <div className="flex">
        <div className="flex flex-col sticky top-20 h-[calc(100vh-80px)]">
          <DashboardNav />
        </div>
        <div className="flex-1 overflow-y-auto min-h-[calc(100vh-80px)]">
          {children}
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
