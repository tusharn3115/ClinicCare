import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  FaSearch,
  FaCalendarAlt,
  FaFileDownload,
  FaFilter,
  FaEye,
  FaReceipt,
} from "react-icons/fa";
import { MdOutlineHistory, MdVerified } from "react-icons/md";
import { hideLoader, showLoader } from "../../redux/Slices/LoaderState";
import { showAlert } from "../../redux/Slices/AlertToggleState";
import {
  downloadAppointmentPdfDataApi,
  downloadReportPdfDataApi,
  getAllAppointmentsActiveUserApi,
  searchUserAllAppointmentsApi,
} from "../../Utils/services/apis/User/AppointmentApi";
import { useDispatch } from "react-redux";
import {
  GenerateAppointmentPdf,
  GenerateTreatmentReportUserPdf,
} from "../../components/PDF/GenerateTreatmentPdf";

const AllAppointments = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [searchParams, setSearchParams] = useState({
    appointmentNumber: "",
    txnId: "",
    appointmentDate: "",
    status: "",
  });

  const queryParams = new URLSearchParams(location.search);
  const [limit, setLimit] = useState(parseInt(queryParams.get("limit"), 10) || 10);
  const [appointments, setAppointments] = useState([]);
  const [hasMore, setHasMore] = useState(false);

  const dataFetch = async (limitParam) => {
    try {
      dispatch(showLoader());
      const currentLimit = limitParam || limit;
      const res = await getAllAppointmentsActiveUserApi(currentLimit);
      if (res?.status && res?.appointments) {
        setHasMore(res.hasMore);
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
  }, [limit]);

  const updateLimitInUrl = (newLimit) => {
    const currentParams = new URLSearchParams(location.search);
    currentParams.set("limit", newLimit);
    navigate(`${location.pathname}?${currentParams.toString()}`, { replace: true });
  };

  const loadMoreData = () => {
    const newLimit = limit + 5;
    setLimit(newLimit);
    updateLimitInUrl(newLimit);
  };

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
          message: error?.response?.data?.message || "Error generating slip PDF",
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

  const searchFetch = useCallback(async () => {
    try {
      dispatch(showLoader());
      const { appointmentNumber, txnId, appointmentDate, status } = searchParams;
      const res = await searchUserAllAppointmentsApi(
        appointmentNumber,
        txnId,
        appointmentDate,
        status
      );

      if (res?.status && res?.data) {
        setHasMore(res.hasMore);
        setAppointments(res.data);
      }
    } catch (error) {
      console.error("Error searching appointments:", error);
    } finally {
      dispatch(hideLoader());
    }
  }, [dispatch, searchParams]);

  const handleSearchChange = (e) => {
    setSearchParams({
      ...searchParams,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="space-y-6">
      {/* Search & Filter Bar */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
          <FaFilter className="text-blue-600" /> Filter Past &amp; Upcoming Records
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          <input
            type="text"
            placeholder="Appointment ID..."
            name="appointmentNumber"
            value={searchParams.appointmentNumber}
            onChange={handleSearchChange}
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
          />

          <input
            type="text"
            placeholder="Transaction ID..."
            name="txnId"
            value={searchParams.txnId}
            onChange={handleSearchChange}
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
          />

          <input
            type="date"
            name="appointmentDate"
            value={searchParams.appointmentDate}
            onChange={handleSearchChange}
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors"
          />

          <select
            name="status"
            value={searchParams.status}
            onChange={handleSearchChange}
            className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white transition-colors cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={searchFetch}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer"
          >
            <FaSearch className="text-[11px]" />
            <span>Search Records</span>
          </button>
        </div>
      </div>

      {/* Appointments List / Table */}
      {appointments.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-2xl mx-auto mb-4 border border-blue-100">
            <MdOutlineHistory />
          </div>
          <h3 className="text-lg font-bold text-slate-900">
            No Appointment Records Found
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
            No medical appointments matched your search query or filters.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="p-4 pl-6">ID &amp; Doctor</th>
                  <th className="p-4">Date &amp; Time</th>
                  <th className="p-4">Transaction ID</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 pr-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {appointments.map((appointment) => {
                  const isCompleted = appointment?.appointmentStatus === "completed";
                  const isPending = appointment?.appointmentStatus === "pending";
                  const isRejected = appointment?.appointmentStatus === "rejected";

                  return (
                    <tr
                      key={appointment.appointmentId}
                      className="hover:bg-slate-50/60 transition-colors"
                    >
                      {/* ID & Doctor */}
                      <td className="p-4 pl-6">
                        <div className="flex items-center gap-3">
                          <Link
                            to={`/doctor-details/${appointment?.doctor?.doctorId}`}
                            className="flex-shrink-0"
                          >
                            <img
                              src={
                                appointment?.doctor?.profileUrl ||
                                "https://images.pexels.com/photos/8376277/pexels-photo-8376277.jpeg?auto=compress&cs=tinysrgb&w=300"
                              }
                              alt={appointment?.doctorName || "Doctor"}
                              className="w-10 h-10 rounded-xl object-cover border border-slate-200"
                            />
                          </Link>
                          <div>
                            <span className="text-[10px] font-mono text-slate-400 block font-bold">
                              #{appointment?.appointmentNumber || appointment?.appointmentId?.slice(-6)}
                            </span>
                            <Link
                              to={`/doctor-details/${appointment?.doctor?.doctorId}`}
                              className="font-bold text-slate-900 hover:text-blue-600 transition-colors block line-clamp-1"
                            >
                              Dr. {appointment?.doctor?.name || "Consultant"}
                            </Link>
                          </div>
                        </div>
                      </td>

                      {/* Date & Time */}
                      <td className="p-4">
                        <span className="font-semibold text-slate-800 block">
                          {appointment?.appointmentDate}
                        </span>
                        <span className="text-[11px] text-blue-600 font-medium block">
                          {appointment?.appointmentTime}
                        </span>
                      </td>

                      {/* Txn ID */}
                      <td className="p-4 font-mono text-[11px] text-slate-500">
                        {appointment?.txnId || "UPI-PAYMENT"}
                      </td>

                      {/* Status */}
                      <td className="p-4">
                        <span
                          className={`inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full capitalize border ${
                            isCompleted
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : isPending
                              ? "bg-amber-50 text-amber-700 border-amber-200"
                              : "bg-rose-50 text-rose-700 border-rose-200"
                          }`}
                        >
                          {appointment?.appointmentStatus || "Active"}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="p-4 pr-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {isPending ? (
                            <button
                              type="button"
                              onClick={() => downloadAppointmentDocPdf(appointment?.appointmentId)}
                              className="inline-flex items-center gap-1 bg-slate-50 hover:bg-slate-100 text-slate-700 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold transition-colors cursor-pointer"
                            >
                              <FaFileDownload className="text-xs text-blue-600" />
                              <span>Slip PDF</span>
                            </button>
                          ) : (
                            <>
                              {!isRejected ? (
                                <Link
                                  to={`/user/user-appointment-details/${appointment?.patientTreatmentId}`}
                                  className="inline-flex items-center gap-1 bg-slate-50 hover:bg-slate-100 text-slate-700 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold transition-colors"
                                >
                                  <FaEye className="text-xs text-blue-600" />
                                  <span>Details</span>
                                </Link>
                              ) : (
                                <Link
                                  to={`/user/user-reject-details/${appointment?.appointmentId}`}
                                  className="inline-flex items-center gap-1 bg-slate-50 hover:bg-slate-100 text-slate-700 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold transition-colors"
                                >
                                  <FaEye className="text-xs text-rose-600" />
                                  <span>Details</span>
                                </Link>
                              )}

                              {!isRejected && (
                                <button
                                  type="button"
                                  onClick={() => downloadReportDocPdf(appointment?.appointmentId)}
                                  className="inline-flex items-center gap-1 bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-1.5 rounded-xl border border-blue-100 text-xs font-bold transition-colors cursor-pointer"
                                >
                                  <FaFileDownload className="text-xs" />
                                  <span>Report PDF</span>
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Load More Button */}
          {hasMore && (
            <div className="p-4 text-center border-t border-slate-100">
              <button
                type="button"
                onClick={loadMoreData}
                className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Load More Records
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AllAppointments;
