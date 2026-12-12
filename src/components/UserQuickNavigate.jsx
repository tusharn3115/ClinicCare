import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FaCalendarPlus, FaFileMedical, FaNotesMedical } from "react-icons/fa";
import { BsCalendar2CheckFill } from "react-icons/bs";

const UserQuickNavigate = () => {
  const [hovered, setHovered] = useState(null);

  return (
    <aside
      aria-label="Quick Navigation Actions"
      className="fixed right-0 top-1/2 -translate-y-1/2 z-50 flex flex-col gap-2.5 p-2 bg-white/95 backdrop-blur-md rounded-l-2xl border-y border-l border-slate-200/80 shadow-[-4px_10px_25px_rgba(0,0,0,0.08)] select-none"
    >
      {/* 1. Quick Book Appointment */}
      <div className="relative flex items-center justify-end">
        {hovered === "book" && (
          <span className="absolute right-14 whitespace-nowrap bg-slate-900 text-white text-[11px] font-bold py-1 px-2.5 rounded-lg shadow-md animate-in fade-in slide-in-from-right-2 duration-150 pointer-events-none">
            Book Appointment
          </span>
        )}
        <Link
          to="/book-appointment"
          onMouseEnter={() => setHovered("book")}
          onMouseLeave={() => setHovered(null)}
          className="w-11 h-11 rounded-xl bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center text-base shadow-sm hover:shadow-md hover:scale-105 active:scale-95 transition-all duration-150 cursor-pointer"
          title="Book Consultation"
        >
          <BsCalendar2CheckFill />
        </Link>
      </div>

      {/* 2. Quick Medical Records / Prescriptions */}
      <div className="relative flex items-center justify-end">
        {hovered === "records" && (
          <span className="absolute right-14 whitespace-nowrap bg-slate-900 text-white text-[11px] font-bold py-1 px-2.5 rounded-lg shadow-md animate-in fade-in slide-in-from-right-2 duration-150 pointer-events-none">
            My Medical Records &amp; Slips
          </span>
        )}
        <Link
          to="/user/user-appointment?tab=all&limit=10"
          onMouseEnter={() => setHovered("records")}
          onMouseLeave={() => setHovered(null)}
          className="w-11 h-11 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-blue-600 border border-slate-200 flex items-center justify-center text-base shadow-xs hover:scale-105 active:scale-95 transition-all duration-150 cursor-pointer"
          title="My Reports & Prescriptions"
        >
          <FaFileMedical />
        </Link>
      </div>
    </aside>
  );
};

export default UserQuickNavigate;
