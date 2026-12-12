import React from "react";
import Loader from "../components/Loader";
import { useSelector } from "react-redux";
import Header from "../components/Common/Header";
import Footer from "../components/Common/Footer";

const UserLayout = ({ children }) => {
  const isVisibleLoader = useSelector((state) => state.loader.isVisible);

  return (
    <div className="main min-h-screen flex flex-col justify-between">
      {isVisibleLoader && <Loader />}
      <div>
        <Header />
        <main>{children}</main>
      </div>
      <Footer />
    </div>
  );
};

export default UserLayout;
