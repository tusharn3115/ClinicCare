import React from "react";
import Loader from "../components/Loader";
import { useSelector } from "react-redux";

const AuthLayout = ({ children }) => {
  const isVisibleLoader = useSelector((state) => state.loader.isVisible);

  return (
    <div className="min-h-screen bg-slate-50">
      {isVisibleLoader && <Loader />}
      <main className="w-full">{children}</main>
    </div>
  );
};

export default AuthLayout;
