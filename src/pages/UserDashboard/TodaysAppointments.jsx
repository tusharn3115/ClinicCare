import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaCalendarCheck,
  FaClock,
  FaFileDownload,
  FaHospital,
  FaUserMd,
  FaArrowRight,
  FaReceipt,
} from "react-icons/fa";
import { MdVerified, MdOutlineEventAvailable } from "react-icons/md";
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

const TodaysAppointments = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);

  const dataFetch = async () => {
    try {
      dispatch(showLoader());
      const res = await getTodayAppointmentsActiveUserApi();
      if (res?.status && res?.appointments) {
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

  return (
    <div className="space-y-6">
      {appointments.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-2xl mx-auto mb-4 border border-blue-100">
            <MdOutlineEventAvailable />
          </div>
          <h3 className="text-lg font-bold text-slate-900">
            No Consultations Scheduled for Today
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-6">
            You don&apos;t have any active appointments lined up for today. Explore top-rated Tricity specialists to book a slot.
          </p>
          <button
            type="button"
            onClick={() => navigate("/our-doctors")}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl text-xs font-bold shadow-sm hover:shadow-md transition-all cursor-pointer"
          >
            <span>Browse Specialists</span>
            <FaArrowRight className="text-[10px]" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {appointments.map((appointment) => {
            const isPending = appointment?.appointmentStatus === "pending";
            const isCompleted = appointment?.appointmentStatus === "completed";

            return (
              <div
                key={appointment.appointmentId}
                className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm hover:border-blue-300 hover:shadow-md transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  {/* Top Bar */}
                  <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
                    <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200">
                      ID: #{appointment.appointmentNumber || appointment.appointmentId?.slice(-6)}
                    </span>

                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full capitalize border ${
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
                  <div className="flex items-center gap-4 mb-4">
                    <Link
                      to={`/doctor-details/${appointment?.doctor?.doctorId}`}
                      className="flex-shrink-0"
                    >
                      <img
                        src={
                          appointment?.doctor?.profileUrl ||
                          "https://images.pexels.com/photos/8376277/pexels-photo-8376277.jpeg?auto=compress&cs=tinysrgb&w=300"
                        }
                        alt={appointment?.doctor?.name || "Doctor"}
                        className="w-14 h-14 rounded-2xl object-cover border border-slate-200"
                      />
                    </Link>

                    <div>
                      <Link
                        to={`/doctor-details/${appointment?.doctor?.doctorId}`}
                        className="text-base font-bold text-slate-900 hover:text-blue-600 transition-colors block line-clamp-1"
                      >
                        Dr. {appointment?.doctor?.name || "Specialist Physician"}
                      </Link>
                      <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                        <FaReceipt className="text-slate-400 text-[10px]" />
                        <span className="font-mono text-[11px]">Txn: {appointment.txnId || "UPI-CONFIRMED"}</span>
                      </p>
                    </div>
                  </div>

                  {/* Schedule Details Box */}
                  <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 grid grid-cols-2 gap-3 text-xs mb-4">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">
                        Date
                      </span>
                      <span className="font-bold text-slate-900 flex items-center gap-1">
                        <FaCalendarCheck className="text-blue-600 text-[10px]" />
                        {appointment.appointmentDate}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">
                        Time Slot
                      </span>
                      <span className="font-bold text-blue-600 flex items-center gap-1">
                        <FaClock className="text-[10px]" />
                        {appointment.appointmentTime}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="pt-3 border-t border-slate-100 flex items-center gap-3">
                  {appointment.clinicId && (
                    <Link
                      to={`/about-clinic/${appointment.clinicId}`}
                      className="flex-1 text-center py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold border border-slate-200 transition-colors"
                    >
                      View Clinic
                    </Link>
                  )}

                  {isPending ? (
                    <button
                      type="button"
                      onClick={() => downloadAppointmentDocPdf(appointment.appointmentId)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
                    >
                      <FaFileDownload className="text-xs" />
                      <span>Slip PDF</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => downloadReportDocPdf(appointment.appointmentId)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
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
      )}
    </div>
  );
};

export default TodaysAppointments;
