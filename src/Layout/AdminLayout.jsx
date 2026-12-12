import React from "react";
import AdminHeader from "../components/Admin/AdminHeader";
import LeftNavBar from "../components/Common/LeftNavBar";
import Loader from "../components/Loader";
import { useSelector } from "react-redux";

const AdminLayout = ({ children }) => {
  const isVisibleLoader = useSelector((state) => state.loader.isVisible);

  return (
    <div className="main min-h-screen bg-slate-50">
      {isVisibleLoader && <Loader />}
      <div>
        <AdminHeader />
        <div className="flex">
          <div className="flex flex-col h-screen sticky top-0">
            <LeftNavBar />
          </div>
          <div className="flex-1 overflow-y-hidden">{children}</div>
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
