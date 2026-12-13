import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaUserAlt,
  FaSignOutAlt,
  FaEdit,
  FaCalendarAlt,
  FaKey,
  FaUserCircle,
} from "react-icons/fa";
import { MdVerified } from "react-icons/md";
import UserNav from "./UserNav";
import LogoutModal from "../../components/Common/LogoutModal";
import { fetchMyUserDetails } from "../../redux/Slices/GetMyActiveUserDetails";
import { showAlert } from "../../redux/Slices/AlertToggleState";
import { useDispatch, useSelector } from "react-redux";
import { removeLocalStorage } from "../../Utils/LocalStorage";

const getInitials = (name = "") => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PT";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const DashboardNav = () => {
  const { getMyUserDetails } = useSelector((state) => state.getMyUserDetails);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  useEffect(() => {
    dispatch(fetchMyUserDetails());
  }, [dispatch]);

  const handleConfirmLogout = () => {
    removeLocalStorage("token");
    removeLocalStorage("role");
    removeLocalStorage("user");
    setShowLogoutModal(false);
    dispatch(
      showAlert({
        message: "You have been logged out successfully",
        type: "success",
      })
    );
    navigate("/auth/login");
  };

  return (
    <>
      <aside className="w-64 lg:w-56 md:w-full h-full md:h-auto bg-white border-r md:border-r-0 md:border-b border-slate-200/80 p-5 md:p-4 flex flex-col justify-between shrink-0">
        <div className="space-y-6 md:space-y-3">
          {/* User Mini Profile Header */}
          <div className="bg-slate-50 p-4 md:p-3 rounded-2xl border border-slate-200/80 text-center md:text-left flex flex-col md:flex-row items-center md:justify-between gap-2 md:gap-3">
            <div className="flex flex-col md:flex-row items-center gap-2 md:gap-3 min-w-0">
              <div className="relative inline-block shrink-0">
                {getMyUserDetails?.profileUrl ? (
                  <img
                    src={getMyUserDetails.profileUrl}
                    alt={getMyUserDetails?.name || "Patient"}
                    className="w-16 h-16 md:w-11 md:h-11 rounded-2xl md:rounded-xl object-cover border-2 border-white shadow-xs"
                  />
                ) : (
                  <div className="w-16 h-16 md:w-11 md:h-11 rounded-2xl md:rounded-xl bg-blue-100 text-blue-600 font-bold text-lg md:text-sm flex items-center justify-center border-2 border-white shadow-xs">
                    {getInitials(getMyUserDetails?.name)}
                  </div>
                )}
                <Link
                  to="/user/user-profile-change"
                  className="md:hidden absolute -bottom-1 -right-1 bg-blue-600 hover:bg-blue-700 text-white p-1.5 rounded-lg text-[10px] shadow-xs"
                  title="Change Profile Photo"
                  aria-label="Change Profile Photo"
                >
                  <FaEdit />
                </Link>
              </div>

              <div className="min-w-0">
                <h2 className="text-sm font-bold text-slate-900 truncate">
                  {getMyUserDetails?.name || "Patient Account"}
                </h2>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100 mt-1 md:mt-0.5">
                  <MdVerified /> Verified Patient
                </span>
              </div>
            </div>

            {/* Mobile Sign Out Icon Button */}
            <button
              type="button"
              onClick={() => setShowLogoutModal(true)}
              aria-label="Sign Out"
              title="Sign Out"
              className="hidden md:inline-flex items-center justify-center w-9 h-9 rounded-xl bg-rose-50 text-rose-600 border border-rose-100 shrink-0 cursor-pointer"
            >
              <FaSignOutAlt className="text-sm" />
            </button>
          </div>

          {/* Navigation Section (Vertical desktop, swipeable horizontal pills mobile) */}
          <nav className="flex flex-col md:flex-row gap-1.5 md:gap-2 md:overflow-x-auto md:no-scrollbar md:pb-0.5">
            <div className="md:hidden text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 py-1">
              Menu
            </div>

            <UserNav
              link="/user/user-general-details"
              title="General Profile"
              icon={<FaUserAlt />}
            />

            <UserNav
              link="/user/user-appointment?tab=today"
              title="My Appointments"
              icon={<FaCalendarAlt />}
            />

            <UserNav
              link="/user/user-password-change"
              title="Password"
              icon={<FaKey />}
            />

            <UserNav
              link="/user/user-profile-change"
              title="Profile Photo"
              icon={<FaUserCircle />}
            />
          </nav>
        </div>

        {/* Desktop Logout Action */}
        <div className="md:hidden pt-5 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setShowLogoutModal(true)}
            className="cc-btn-lift w-full flex items-center gap-3 px-4 py-3 min-h-[42px] rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-100 cursor-pointer"
          >
            <FaSignOutAlt className="text-sm" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <LogoutModal
        isOpen={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        onConfirm={handleConfirmLogout}
      />
    </>
  );
};

export default DashboardNav;
