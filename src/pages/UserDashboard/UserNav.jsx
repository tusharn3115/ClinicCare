import React from "react";
import { NavLink } from "react-router-dom";

const UserNav = ({ link, title, icon }) => {
  return (
    <NavLink
      to={link}
      end={link === "/user/user-general-details"}
      className={({ isActive }) =>
        `flex items-center gap-3.5 px-4 py-3 rounded-2xl text-xs font-bold transition-all duration-150 ${
          isActive
            ? "bg-blue-600 text-white shadow-sm"
            : "text-slate-600 hover:text-blue-600 hover:bg-slate-50 font-semibold"
        }`
      }
    >
      <span className="text-base flex-shrink-0">{icon}</span>
      <span className="truncate">{title}</span>
    </NavLink>
  );
};

export default UserNav;
