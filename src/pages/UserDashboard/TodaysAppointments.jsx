import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaCalendarCheck,
  FaClock,
  FaFileDownload,
  FaArrowRight,
  FaReceipt,
} from "react-icons/fa";
import { MdOutlineEventAvailable } from "react-icons/md";
import {
  downloadAppointmentPdfDataApi,
  downloadReportPdfDataApi,
  getTodayAppointmentsActiveUserApi,
} from "../../Utils/services/apis/User/AppointmentApi";
import { hideLoader, showLoader } from "../../redux/Slices/LoaderState";
import { showAlert } from "../../redux/Slices/AlertToggleState";
import { useDispatch } from "react-redux";
import {
  GenerateAppointmentPdf,
  GenerateTreatmentReportUserPdf,
} from "../../components/PDF/GenerateTreatmentPdf";

const getInitials = (name = "") => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "DR";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const TodaysAppointments = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);

  const dataFetch = async () => {
    try {
      dispatch(showLoader());
      const res = await getTodayAppointmentsActiveUserApi();
      if (res?.status && Array.isArray(res?.appointments)) {
        setAppointments(res.appointments);
      } else {
        setAppointments([]);
      }
    } catch (error) {
      console.error(error);
      dispatch(
        showAlert({
          message: error?.response?.data?.message || "Failed to fetch appointments",
          type: "failed",
        })
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  useEffect(() => {
    dataFetch();
  }, []);

  const downloadAppointmentDocPdf = async (appointmentId) => {
    try {
      dispatch(showLoader());
      const res = await downloadAppointmentPdfDataApi(appointmentId);
      if (res?.data) {
        GenerateAppointmentPdf(res.data);
      }
    } catch (error) {
      console.error(error);
      dispatch(
        showAlert({
          message: error?.response?.data?.message || "Error generating appointment PDF",
          type: "failed",
        })
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  const downloadReportDocPdf = async (appointmentId) => {
    try {
      dispatch(showLoader());
      const res = await downloadReportPdfDataApi(appointmentId);
      if (res?.data) {
        GenerateTreatmentReportUserPdf(res.data);
      }
    } catch (error) {
      console.error(error);
      dispatch(
        showAlert({
          message: error?.response?.data?.message || "Error generating report PDF",
          type: "failed",
        })
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  if (appointments.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/90 p-12 sm:p-8 text-center shadow-xs">
        <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-2xl mx-auto mb-4 border border-blue-100">
          <MdOutlineEventAvailable />
        </div>
        <h3 className="text-lg font-bold text-slate-900">
          No Consultations Scheduled for Today
        </h3>
        <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1.5 mb-6">
          You don&apos;t have any active appointments lined up for today. Browse verified doctors to book a slot.
        </p>
        <button
          type="button"
          onClick={() => navigate("/our-doctors")}
          className="cc-btn-lift inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 min-h-[44px] sm:w-full rounded-xl text-xs font-bold shadow-xs cursor-pointer"
        >
          <span>Browse Specialists</span>
          <FaArrowRight className="text-[10px]" />
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-1 gap-5 sm:gap-4">
      {appointments.map((appointment) => {
        const isPending = appointment?.appointmentStatus === "pending";
        const isCompleted = appointment?.appointmentStatus === "completed";

        return (
          <div
            key={appointment.appointmentId}
            className="cc-card-hover bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-4 shadow-xs hover:border-blue-300 hover:shadow-md flex flex-col justify-between"
          >
            <div>
              {/* Top Bar */}
              <div className="flex items-center justify-between gap-2 pb-3.5 mb-4 border-b border-slate-100">
                <span className="text-[11px] font-mono font-bold text-slate-500 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-200 truncate">
                  #{appointment.appointmentNumber || appointment.appointmentId?.slice(-6)}
                </span>

                <span
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full capitalize border shrink-0 ${
                    isCompleted
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : isPending
                      ? "bg-amber-50 text-amber-700 border-amber-200"
                      : "bg-rose-50 text-rose-700 border-rose-200"
                  }`}
                >
                  {appointment.appointmentStatus || "Active"}
                </span>
              </div>

              {/* Doctor Row */}
              <div className="flex items-center gap-3.5 mb-4">
                <Link
                  to={`/doctor-details/${appointment?.doctor?.doctorId}`}
                  className="shrink-0"
                >
                  {appointment?.doctor?.profileUrl ? (
                    <img
                      src={appointment.doctor.profileUrl}
                      alt={appointment?.doctor?.name || "Doctor"}
                      className="w-14 h-14 sm:w-12 sm:h-12 rounded-2xl object-cover object-top border border-slate-200 bg-slate-100"
                    />
                  ) : (
                    <div className="w-14 h-14 sm:w-12 sm:h-12 rounded-2xl bg-blue-100 text-blue-600 font-bold text-sm flex items-center justify-center border border-blue-200/60">
                      {getInitials(appointment?.doctor?.name)}
                    </div>
                  )}
                </Link>

                <div className="min-w-0">
                  <Link
                    to={`/doctor-details/${appointment?.doctor?.doctorId}`}
                    className="text-base sm:text-sm font-bold text-slate-900 hover:text-blue-600 transition-colors block truncate"
                  >
                    Dr. {appointment?.doctor?.name || "Doctor"}
                  </Link>
                  {appointment.txnId && (
                    <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5 truncate">
                      <FaReceipt className="text-slate-400 text-[10px] shrink-0" />
                      <span className="font-mono text-[11px] truncate">{appointment.txnId}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Schedule Details Box */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80 grid grid-cols-2 gap-3 text-xs mb-4">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">
                    Date
                  </span>
                  <span className="font-bold text-slate-900 flex items-center gap-1.5">
                    <FaCalendarCheck className="text-blue-600 text-[11px] shrink-0" />
                    <span className="truncate">{appointment.appointmentDate}</span>
                  </span>
                </div>

                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">
                    Time Slot
                  </span>
                  <span className="font-bold text-blue-600 flex items-center gap-1.5">
                    <FaClock className="text-[11px] shrink-0" />
                    <span className="truncate">{appointment.appointmentTime}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-3 border-t border-slate-100 flex items-center gap-2.5">
              {appointment.clinicId && (
                <Link
                  to={`/about-clinic/${appointment.clinicId}`}
                  className="cc-btn-lift flex-1 text-center py-2.5 min-h-[40px] bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold border border-slate-200 inline-flex items-center justify-center"
                >
                  View Clinic
                </Link>
              )}

              {isPending ? (
                <button
                  type="button"
                  onClick={() => downloadAppointmentDocPdf(appointment.appointmentId)}
                  className="cc-btn-lift flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 min-h-[40px] bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer"
                >
                  <FaFileDownload className="text-xs" />
                  <span>Slip PDF</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => downloadReportDocPdf(appointment.appointmentId)}
                  className="cc-btn-lift flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 min-h-[40px] bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer"
                >
                  <FaFileDownload className="text-xs" />
                  <span>Report PDF</span>
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default TodaysAppointments;
