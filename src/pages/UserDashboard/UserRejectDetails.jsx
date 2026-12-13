import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { FaChevronLeft, FaUserMd, FaCalendarAlt, FaClock } from "react-icons/fa";
import { hideLoader, showLoader } from "../../redux/Slices/LoaderState";
import { showAlert } from "../../redux/Slices/AlertToggleState";
import { calculateAge } from "../../Utils/DateFormatFunction";
import { rejectedAppointmentUserByIdApi } from "../../Utils/services/apis/User/AppointmentApi";

const getInitials = (name = "") => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "DR";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const InfoRow = ({ label, value }) => (
  <div className="bg-slate-50 rounded-xl border border-slate-200/70 p-3.5 min-w-0">
    <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
      {label}
    </span>
    <span className="block text-sm sm:text-xs font-semibold text-slate-900 break-words">
      {value !== undefined && value !== null && value !== "" ? value : "—"}
    </span>
  </div>
);

const UserRejectDetails = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();
  const [data, setData] = useState({});

  const dataFetch = async () => {
    try {
      dispatch(showLoader());
      const res = await rejectedAppointmentUserByIdApi(id);
      if (res?.status) {
        setData(res);
      }
    } catch (error) {
      console.error(error);
      dispatch(
        showAlert({
          message: error?.response?.data?.message || "Failed to load rejected appointment details",
          type: "failed",
        })
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    dataFetch();
  }, [id]);

  const totalAmount = data?.transaction?.totalAmount;
  const platformFee = data?.transaction?.platformFee;
  const consultationFee =
    typeof totalAmount === "number" && typeof platformFee === "number"
      ? `₹${totalAmount - platformFee}`
      : "—";
  const amountReceived =
    typeof data?.transaction?.amount === "number"
      ? `₹${(data.transaction.amount / 100).toFixed(2)}`
      : "—";

  return (
    <div className="min-h-screen bg-slate-50/60 font-sans text-slate-800 pb-20 sm:pb-14 overflow-x-hidden">
      <div className="max-w-5xl mx-auto px-6 sm:px-4 pt-6 sm:pt-4 space-y-6">
        {/* Back Button */}
        <div>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="cc-btn-lift inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-blue-600 bg-white px-3.5 py-2 min-h-[38px] rounded-full border border-slate-200 shadow-xs cursor-pointer"
          >
            <FaChevronLeft className="text-[10px]" />
            <span>Back</span>
          </button>
        </div>

        {/* Header Doctor Card */}
        <section
          data-enter
          className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 sm:p-4"
        >
          <div className="flex flex-row sm:flex-col items-center sm:items-start justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              {data?.doctor?.profileUrl ? (
                <img
                  src={data.doctor.profileUrl}
                  alt={data?.doctor?.name ? `Dr. ${data.doctor.name}` : "Doctor"}
                  className="w-16 h-16 sm:w-14 sm:h-14 rounded-2xl object-cover object-top border border-slate-200 shrink-0 bg-slate-100"
                />
              ) : (
                <div className="w-16 h-16 sm:w-14 sm:h-14 rounded-2xl bg-blue-100 text-blue-600 font-bold text-lg flex items-center justify-center shrink-0">
                  {getInitials(data?.doctor?.name)}
                </div>
              )}

              <div className="min-w-0">
                <span className="text-[11px] font-mono font-bold text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-200 inline-block mb-1">
                  #{data?.appointment?.number || "Appointment"}
                </span>
                <h1 className="text-2xl sm:text-xl font-bold text-slate-900 truncate">
                  {data?.doctor?.name ? `Dr. ${data.doctor.name}` : "Rejected Appointment"}
                </h1>
                <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                  <FaUserMd className="text-blue-600 shrink-0" />
                  <span>{data?.doctor?.specialization || "Specialist"}</span>
                </p>
              </div>
            </div>

            <span className="text-xs font-bold px-3 py-1 rounded-full capitalize bg-rose-50 text-rose-700 border border-rose-200 shrink-0">
              {data?.appointment?.status || "Rejected"}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-1 gap-3 mt-5 pt-4 border-t border-slate-100 text-xs">
            <div className="flex items-center gap-2 text-slate-600">
              <FaCalendarAlt className="text-blue-600 shrink-0" />
              <span className="font-semibold text-slate-900">{data?.appointment?.date || "—"}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-600">
              <FaClock className="text-blue-600 shrink-0" />
              <span className="font-semibold text-slate-900">{data?.appointment?.time || "—"}</span>
            </div>
          </div>
        </section>

        {/* Appointment & Doctor Details */}
        <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 sm:p-4 space-y-5">
          <h2 className="text-base font-bold text-slate-900 pb-3 border-b border-slate-100">
            Appointment &amp; Clinic Details
          </h2>
          <div className="grid grid-cols-4 lg:grid-cols-3 md:grid-cols-2 sm:grid-cols-1 gap-3">
            <InfoRow label="Doctor Email" value={data?.doctor?.email} />
            <InfoRow label="Doctor Gender" value={data?.doctor?.gender} />
            <InfoRow label="Doctor Age" value={data?.doctor?.dob ? `${calculateAge(data.doctor.dob)} yrs` : "—"} />
            <InfoRow label="Doctor Phone" value={data?.doctor?.mobile} />
            <InfoRow label="Experience" value={data?.doctor?.experience ? `${data.doctor.experience} Yrs` : "—"} />
            <InfoRow label="Treatment" value={data?.appointment?.service?.treatmentName} />
            <InfoRow label="Specialty" value={data?.appointment?.service?.specialty} />
            <InfoRow label="Clinic Name" value={data?.clinic?.name} />
            <InfoRow label="Clinic Address" value={data?.clinic?.address} />
            <InfoRow label="Pincode" value={data?.clinic?.postcode} />
          </div>
        </section>

        {/* Transaction Details */}
        <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 sm:p-4 space-y-5">
          <h2 className="text-base font-bold text-slate-900 pb-3 border-b border-slate-100">
            Transaction Details
          </h2>
          <div className="grid grid-cols-4 lg:grid-cols-3 md:grid-cols-2 sm:grid-cols-1 gap-3">
            <InfoRow label="Transaction ID" value={data?.transaction?.txnId} />
            <InfoRow label="Consultation Fee" value={consultationFee} />
            <InfoRow label="Platform Fee" value={platformFee !== undefined ? `₹${platformFee}` : "—"} />
            <InfoRow label="Amount Received" value={amountReceived} />
            <InfoRow label="Status" value={data?.transaction?.responseCode} />
            <InfoRow label="Payment Type" value={data?.transaction?.paymentInstrumentType} />
            <InfoRow label="Payment Method" value={data?.transaction?.paymentMethod} />
            <InfoRow label="Merchant ID" value={data?.transaction?.merchantId} />
          </div>
        </section>
      </div>
    </div>
  );
};

export default UserRejectDetails;
