import React, { useEffect } from "react";
import { NavLink } from "react-router-dom";
import { FaRegHospital, FaListAlt, FaHospitalUser, FaUserInjured } from "react-icons/fa";
import { BiClinic } from "react-icons/bi";
import { FaClipboardList, FaUserPlus } from "react-icons/fa6";
import { MdOutlineHomeRepairService, MdVerified } from "react-icons/md";
import { RiCalendarScheduleLine, RiMoneyRupeeCircleLine } from "react-icons/ri";
import { GrSchedule } from "react-icons/gr";
import LeftNavLink from "../Common/LeftNavLink";
import { useDispatch, useSelector } from "react-redux";
import { fetchMyDoctorDetails } from "../../redux/Slices/getMyDetailsDoctorSlice";

const DoctorNavbar = () => {
  const dispatch = useDispatch();
  const { getMyDoctorDetails } = useSelector((state) => state.getMyDetailsDoctor);

  useEffect(() => {
    dispatch(fetchMyDoctorDetails());
  }, [dispatch]);

  const doctorData = getMyDoctorDetails?.data;
  const doctorName = doctorData?.name ? `Dr. ${doctorData.name}` : "Doctor Portal";
  const doctorSpec = doctorData?.specialization || "Medical Specialist";
  const profileUrl =
    doctorData?.profileUrl ||
    "https://images.pexels.com/photos/8376277/pexels-photo-8376277.jpeg?auto=compress&cs=tinysrgb&w=300";

  return (
    <aside className="w-68 min-h-[calc(100vh-80px)] bg-white border-r border-slate-200/80 p-5 flex flex-col justify-between flex-shrink-0 no-scrollbar">
      <div className="space-y-6">
        {/* Doctor Profile Header Box */}
        <div className="bg-slate-50 p-4 rounded-3xl border border-slate-200/80 text-center relative group">
          <div className="relative inline-block mx-auto mb-2">
            <img
              src={profileUrl}
              alt={doctorName}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-white shadow-xs mx-auto"
            />
            <span className="absolute -bottom-1 -right-1 bg-emerald-500 text-white p-1 rounded-full text-[10px] shadow-xs">
              <MdVerified />
            </span>
          </div>

          <h2 className="text-sm font-bold text-slate-900 truncate px-1" title={doctorName}>
            {doctorName}
          </h2>
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100 mt-1 max-w-[90%] truncate">
            {doctorSpec}
          </span>
        </div>

        {/* Navigation Menu */}
        <nav className="space-y-1.5">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 py-1">
            Doctor Workspace
          </div>

          <LeftNavLink
            title="Clinics"
            icons={<FaRegHospital className="text-base" />}
            submenuItems={[
              { link: "/doctor/add-clinic-page1", title: "Add Clinic", icon: <BiClinic /> },
              { link: "/doctor/clinics-list?page=1&limit=10", title: "Clinic List", icon: <FaListAlt /> },
            ]}
          />

          <LeftNavLink
            title="Services"
            icons={<MdOutlineHomeRepairService className="text-base" />}
            submenuItems={[
              { link: "/doctor/add-services", title: "Add Services", icon: <FaHospitalUser /> },
              { link: "/doctor/services-list?page=1&limit=10", title: "View Services", icon: <FaClipboardList /> },
            ]}
          />

          <LeftNavLink
            title="Appointments"
            icons={<RiCalendarScheduleLine className="text-base" />}
            submenuItems={[
              { link: "/doctor/todays-appointment?page=1&limit=10&type=all", title: "Today's Schedule", icon: <GrSchedule /> },
              { link: "/doctor/appointment-list?page=1&limit=10", title: "All Appointments", icon: <FaClipboardList /> },
            ]}
          />

          <LeftNavLink
            title="Patients"
            icons={<FaUserInjured className="text-base" />}
            submenuItems={[
              { link: "/doctor/create-patient", title: "Register Patient", icon: <FaUserPlus /> },
              { link: "/doctor/patient-list?page=1&limit=10", title: "Patient Roster", icon: <FaClipboardList /> },
            ]}
          />

          {/* Transactions Direct Link */}
          <NavLink
            to="/doctor/transaction-records?page=1&limit=10"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
                isActive
                  ? "bg-blue-600 text-white shadow-xs"
                  : "text-slate-700 hover:bg-slate-50 hover:text-slate-900"
              }`
            }
          >
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-sm border border-blue-100 flex-shrink-0">
              <RiMoneyRupeeCircleLine className="text-base" />
            </div>
            <span>Transactions</span>
          </NavLink>
        </nav>
      </div>

      {/* Footer Info */}
      <div className="pt-4 border-t border-slate-100 text-center">
        <span className="text-[10px] font-bold text-slate-400">
          ClinicCare Specialist Portal
        </span>
      </div>
    </aside>
  );
};

export default DoctorNavbar;
