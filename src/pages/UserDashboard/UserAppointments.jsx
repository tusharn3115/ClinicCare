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
    <div className="p-6 md:p-10 max-w-6xl">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-bold border border-blue-100 mb-2">
            <HiOutlineSparkles className="text-blue-600" /> Patient Consultation Records
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
            My Appointments
          </h1>
          <p className="text-xs md:text-sm text-slate-500 mt-1">
            Track scheduled clinic visits, download digital prescriptions, and review treatment reports.
          </p>
        </div>

        {/* Tab Switcher Pills */}
        <div className="flex items-center bg-slate-100 p-1.5 rounded-2xl border border-slate-200/80 self-start md:self-auto">
          <button
            type="button"
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "today"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
            onClick={() => handleTabClick("today")}
          >
            <FaCalendarDay className="text-xs" />
            <span>Today&apos;s Schedule</span>
          </button>
          <button
            type="button"
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "all"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
            onClick={() => handleTabClick("all")}
          >
            <FaHistory className="text-xs" />
            <span>All Records History</span>
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === "today" ? <TodaysAppointments /> : <AllAppointments />}
      </div>
    </div>
  );
};

export default UserAppointments;
