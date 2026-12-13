import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  FaSearch,
  FaFileDownload,
  FaFilter,
  FaEye,
  FaCalendarCheck,
  FaClock,
} from "react-icons/fa";
import { MdOutlineHistory } from "react-icons/md";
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

const getInitials = (name = "") => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "DR";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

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
      if (res?.status && Array.isArray(res?.appointments)) {
        setHasMore(Boolean(res.hasMore));
        setAppointments(res.appointments);
      } else {
        setAppointments([]);
        setHasMore(false);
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

      if (res?.status && Array.isArray(res?.data)) {
        setHasMore(Boolean(res.hasMore));
        setAppointments(res.data);
      } else {
        setAppointments([]);
        setHasMore(false);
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

  const handleResetFilters = () => {
    setSearchParams({
      appointmentNumber: "",
      txnId: "",
      appointmentDate: "",
      status: "",
    });
    dataFetch(limit);
  };

  const renderStatusBadge = (status) => {
    const isCompleted = status === "completed";
    const isPending = status === "pending";
    return (
      <span
        className={`inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full capitalize border shrink-0 ${
          isCompleted
            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
            : isPending
            ? "bg-amber-50 text-amber-700 border-amber-200"
            : "bg-rose-50 text-rose-700 border-rose-200"
        }`}
      >
        {status || "Active"}
      </span>
    );
  };

  return (
    <div className="space-y-5">
      {/* Search & Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-4 shadow-xs space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
          <FaFilter className="text-blue-600" />
          <span>Filter Past &amp; Upcoming Records</span>
        </div>

        <div className="grid grid-cols-4 lg:grid-cols-2 sm:grid-cols-1 gap-3">
          <input
            type="text"
            placeholder="Appointment ID..."
            name="appointmentNumber"
            value={searchParams.appointmentNumber}
            onChange={handleSearchChange}
            className="w-full min-h-[42px] px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:bg-white transition-[border-color,box-shadow,background-color] duration-150"
          />

          <input
            type="text"
            placeholder="Transaction ID..."
            name="txnId"
            value={searchParams.txnId}
            onChange={handleSearchChange}
            className="w-full min-h-[42px] px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:bg-white transition-[border-color,box-shadow,background-color] duration-150"
          />

          <input
            type="date"
            name="appointmentDate"
            value={searchParams.appointmentDate}
            onChange={handleSearchChange}
            className="w-full min-h-[42px] px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:bg-white transition-[border-color,box-shadow,background-color] duration-150"
          />

          <select
            name="status"
            value={searchParams.status}
            onChange={handleSearchChange}
            className="w-full min-h-[42px] px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 focus:bg-white transition-[border-color,box-shadow,background-color] duration-150 cursor-pointer"
          >
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        <div className="flex flex-row sm:flex-col items-center sm:items-stretch justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleResetFilters}
            className="cc-btn-lift px-4 py-2.5 min-h-[40px] rounded-xl text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 border border-slate-200 cursor-pointer"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={searchFetch}
            className="cc-btn-lift inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 min-h-[40px] rounded-xl text-xs font-bold shadow-xs cursor-pointer"
          >
            <FaSearch className="text-[11px]" />
            <span>Search Records</span>
          </button>
        </div>
      </div>

      {/* Empty State */}
      {appointments.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/90 p-12 sm:p-8 text-center shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-2xl mx-auto mb-3 border border-blue-100">
            <MdOutlineHistory />
          </div>
          <h3 className="text-base font-bold text-slate-900">
            No Appointment Records Found
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
            No medical appointments matched your search or filters.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
          {/* Desktop Table View */}
          <div className="overflow-x-auto md:hidden">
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
                  const isPending = appointment?.appointmentStatus === "pending";
                  const isRejected = appointment?.appointmentStatus === "rejected";

                  return (
                    <tr
                      key={appointment.appointmentId}
                      className="hover:bg-slate-50/60 transition-colors"
                    >
                      <td className="p-4 pl-6">
                        <div className="flex items-center gap-3">
                          <Link
                            to={`/doctor-details/${appointment?.doctor?.doctorId}`}
                            className="shrink-0"
                          >
                            {appointment?.doctor?.profileUrl ? (
                              <img
                                src={appointment.doctor.profileUrl}
                                alt={appointment?.doctor?.name || "Doctor"}
                                className="w-10 h-10 rounded-xl object-cover object-top border border-slate-200"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 font-bold text-xs flex items-center justify-center">
                                {getInitials(appointment?.doctor?.name)}
                              </div>
                            )}
                          </Link>
                          <div className="min-w-0">
                            <span className="text-[10px] font-mono text-slate-400 block font-bold">
                              #{appointment?.appointmentNumber || appointment?.appointmentId?.slice(-6)}
                            </span>
                            <Link
                              to={`/doctor-details/${appointment?.doctor?.doctorId}`}
                              className="font-bold text-slate-900 hover:text-blue-600 transition-colors block truncate"
                            >
                              Dr. {appointment?.doctor?.name || "Doctor"}
                            </Link>
                          </div>
                        </div>
                      </td>

                      <td className="p-4">
                        <span className="font-semibold text-slate-800 block">
                          {appointment?.appointmentDate}
                        </span>
                        <span className="text-[11px] text-blue-600 font-medium block">
                          {appointment?.appointmentTime}
                        </span>
                      </td>

                      <td className="p-4 font-mono text-[11px] text-slate-500">
                        {appointment?.txnId || "—"}
                      </td>

                      <td className="p-4">
                        {renderStatusBadge(appointment?.appointmentStatus)}
                      </td>

                      <td className="p-4 pr-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {isPending ? (
                            <button
                              type="button"
                              onClick={() => downloadAppointmentDocPdf(appointment?.appointmentId)}
                              className="cc-btn-lift inline-flex items-center gap-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 px-3 py-1.5 min-h-[34px] rounded-xl border border-slate-200 text-xs font-bold cursor-pointer"
                            >
                              <FaFileDownload className="text-xs text-blue-600" />
                              <span>Slip PDF</span>
                            </button>
                          ) : (
                            <>
                              <Link
                                to={
                                  !isRejected
                                    ? `/user/user-appointment-details/${appointment?.patientTreatmentId}`
                                    : `/user/user-reject-details/${appointment?.appointmentId}`
                                }
                                className="cc-btn-lift inline-flex items-center gap-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 px-3 py-1.5 min-h-[34px] rounded-xl border border-slate-200 text-xs font-bold"
                              >
                                <FaEye className={`text-xs ${isRejected ? "text-rose-600" : "text-blue-600"}`} />
                                <span>Details</span>
                              </Link>

                              {!isRejected && (
                                <button
                                  type="button"
                                  onClick={() => downloadReportDocPdf(appointment?.appointmentId)}
                                  className="cc-btn-lift inline-flex items-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-1.5 min-h-[34px] rounded-xl border border-blue-100 text-xs font-bold cursor-pointer"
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

          {/* Mobile / Tablet Card View */}
          <div className="hidden md:block divide-y divide-slate-100">
            {appointments.map((appointment) => {
              const isPending = appointment?.appointmentStatus === "pending";
              const isRejected = appointment?.appointmentStatus === "rejected";

              return (
                <div key={appointment.appointmentId} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      {appointment?.doctor?.profileUrl ? (
                        <img
                          src={appointment.doctor.profileUrl}
                          alt={appointment?.doctor?.name || "Doctor"}
                          className="w-11 h-11 rounded-xl object-cover object-top border border-slate-200 shrink-0"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-xl bg-blue-100 text-blue-600 font-bold text-xs flex items-center justify-center shrink-0">
                          {getInitials(appointment?.doctor?.name)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <span className="text-[10px] font-mono font-bold text-slate-400 block">
                          #{appointment?.appointmentNumber || appointment?.appointmentId?.slice(-6)}
                        </span>
                        <Link
                          to={`/doctor-details/${appointment?.doctor?.doctorId}`}
                          className="text-sm font-bold text-slate-900 truncate block"
                        >
                          Dr. {appointment?.doctor?.name || "Doctor"}
                        </Link>
                      </div>
                    </div>
                    {renderStatusBadge(appointment?.appointmentStatus)}
                  </div>

                  <div className="bg-slate-50 rounded-xl p-3 border border-slate-200/70 grid grid-cols-2 gap-2 text-xs">
                    <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                      <FaCalendarCheck className="text-blue-600 text-[11px] shrink-0" />
                      <span className="truncate">{appointment?.appointmentDate}</span>
                    </div>
                    <div className="flex items-center gap-1.5 font-semibold text-blue-600">
                      <FaClock className="text-[11px] shrink-0" />
                      <span className="truncate">{appointment?.appointmentTime}</span>
                    </div>
                  </div>

                  {appointment?.txnId && (
                    <p className="text-[11px] font-mono text-slate-500 truncate">
                      Txn: {appointment.txnId}
                    </p>
                  )}

                  <div className="flex items-center gap-2">
                    {isPending ? (
                      <button
                        type="button"
                        onClick={() => downloadAppointmentDocPdf(appointment?.appointmentId)}
                        className="cc-btn-lift flex-1 inline-flex items-center justify-center gap-1.5 bg-blue-600 text-white py-2.5 min-h-[40px] rounded-xl text-xs font-bold cursor-pointer"
                      >
                        <FaFileDownload className="text-xs" />
                        <span>Slip PDF</span>
                      </button>
                    ) : (
                      <>
                        <Link
                          to={
                            !isRejected
                              ? `/user/user-appointment-details/${appointment?.patientTreatmentId}`
                              : `/user/user-reject-details/${appointment?.appointmentId}`
                          }
                          className="cc-btn-lift flex-1 inline-flex items-center justify-center gap-1.5 bg-slate-50 text-slate-700 py-2.5 min-h-[40px] rounded-xl border border-slate-200 text-xs font-bold"
                        >
                          <FaEye className={`text-xs ${isRejected ? "text-rose-600" : "text-blue-600"}`} />
                          <span>Details</span>
                        </Link>

                        {!isRejected && (
                          <button
                            type="button"
                            onClick={() => downloadReportDocPdf(appointment?.appointmentId)}
                            className="cc-btn-lift flex-1 inline-flex items-center justify-center gap-1.5 bg-blue-600 text-white py-2.5 min-h-[40px] rounded-xl text-xs font-bold cursor-pointer"
                          >
                            <FaFileDownload className="text-xs" />
                            <span>Report PDF</span>
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Load More Button */}
          {hasMore && (
            <div className="p-4 text-center border-t border-slate-100">
              <button
                type="button"
                onClick={loadMoreData}
                className="cc-btn-lift inline-flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-5 py-2.5 min-h-[40px] sm:w-full rounded-xl text-xs font-bold cursor-pointer"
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
