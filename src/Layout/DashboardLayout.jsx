import React from "react";
import Loader from "../components/Loader";
import { useSelector } from "react-redux";
import Header from "../components/Common/Header";
import DashboardNav from "../pages/UserDashboard/DashboardNav";

const DashboardLayout = ({ children }) => {
  const isVisibleLoader = useSelector((state) => state.loader.isVisible);

  return (
    <div className="min-h-screen bg-slate-50 overflow-x-hidden">
      {isVisibleLoader && <Loader />}
      <Header />
      <div className="flex flex-row md:flex-col">
        <div className="sticky top-20 h-[calc(100vh-80px)] md:static md:h-auto shrink-0 z-30">
          <DashboardNav />
        </div>
        <main className="flex-1 min-w-0 min-h-[calc(100vh-80px)] md:min-h-0">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
