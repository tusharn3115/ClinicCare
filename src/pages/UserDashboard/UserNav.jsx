import React from "react";
import { NavLink } from "react-router-dom";

const UserNav = ({ link, title, icon }) => {
  return (
    <NavLink
      to={link}
      end={link === "/user/user-general-details"}
      className={({ isActive }) =>
        `cc-icon-badge flex items-center gap-3 md:gap-2 px-4 md:px-3.5 py-3 md:py-2 min-h-[42px] md:min-h-[38px] rounded-xl text-xs font-bold whitespace-nowrap shrink-0 ${
          isActive
            ? "bg-blue-600 text-white shadow-xs"
            : "text-slate-600 hover:text-blue-600 hover:bg-slate-100 md:bg-slate-50 md:border md:border-slate-200/80 font-semibold"
        }`
      }
    >
      <span className="text-sm shrink-0">{icon}</span>
      <span className="truncate">{title}</span>
    </NavLink>
  );
};

export default UserNav;
