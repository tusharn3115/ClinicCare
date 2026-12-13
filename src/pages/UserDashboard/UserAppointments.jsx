import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import TodaysAppointments from "./TodaysAppointments";
import AllAppointments from "./AllAppointments";
import { FaCalendarDay, FaHistory } from "react-icons/fa";
import { HiOutlineSparkles } from "react-icons/hi2";

const UserAppointments = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTabQuery = searchParams.get("tab") || "today";
  const [activeTab, setActiveTab] = useState(activeTabQuery);

  const handleTabClick = (tab) => {
    setActiveTab(tab);
    if (tab === "all") {
      setSearchParams({ tab, limit: 5 });
    } else {
      setSearchParams({ tab });
    }
  };

  useEffect(() => {
    setActiveTab(activeTabQuery);
  }, [activeTabQuery]);

  return (
    <div className="p-8 lg:p-6 sm:p-4 max-w-6xl w-full mx-auto overflow-x-hidden">
      {/* Top Header */}
      <div className="flex flex-row md:flex-col items-end md:items-start justify-between gap-5 md:gap-4 mb-8 sm:mb-6">
        <div>
          <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-bold border border-blue-100 mb-2.5">
            <HiOutlineSparkles className="text-blue-600" />
            <span>Consultation Records</span>
          </div>
          <h1 className="text-3xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            My Appointments
          </h1>
          <p className="text-sm sm:text-xs text-slate-500 mt-1.5">
            Track scheduled visits, download appointment slips, and review treatment reports.
          </p>
        </div>

        {/* Sliding Tab Switcher */}
        <div className="relative grid grid-cols-2 bg-slate-100 p-1 rounded-xl border border-slate-200/80 md:w-full shrink-0">
          <div
            aria-hidden="true"
            className="cc-tab-pill absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-lg bg-white shadow-xs pointer-events-none"
            style={{
              transform: activeTab === "all" ? "translateX(100%)" : "translateX(0%)",
            }}
          />
          <button
            type="button"
            className={`relative z-10 flex items-center justify-center gap-2 px-4 py-2.5 min-h-[40px] rounded-lg text-xs font-bold transition-colors duration-200 cursor-pointer whitespace-nowrap ${
              activeTab === "today"
                ? "text-blue-600"
                : "text-slate-600 hover:text-slate-900"
            }`}
            onClick={() => handleTabClick("today")}
          >
            <FaCalendarDay className="text-xs shrink-0" />
            <span>Today</span>
          </button>
          <button
            type="button"
            className={`relative z-10 flex items-center justify-center gap-2 px-4 py-2.5 min-h-[40px] rounded-lg text-xs font-bold transition-colors duration-200 cursor-pointer whitespace-nowrap ${
              activeTab === "all"
                ? "text-blue-600"
                : "text-slate-600 hover:text-slate-900"
            }`}
            onClick={() => handleTabClick("all")}
          >
            <FaHistory className="text-xs shrink-0" />
            <span>All Records</span>
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className="cc-panel-enter" key={activeTab}>
        {activeTab === "today" ? <TodaysAppointments /> : <AllAppointments />}
      </div>
    </div>
  );
};

export default UserAppointments;
