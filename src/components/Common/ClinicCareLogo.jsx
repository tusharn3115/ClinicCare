import React from "react";
import { Link } from "react-router-dom";

const ClinicCareLogo = ({ className = "h-11 md:h-12", showTagline = false }) => {
  return (
    <Link to="/" className="inline-flex items-center gap-2 group select-none py-1">
      <img
        src="/logo.png"
        alt="ClinicCare Logo"
        className="h-20 object-contain group-hover:scale-102 transition-transform duration-200"
      />
    </Link>
  );
};

export default ClinicCareLogo;
