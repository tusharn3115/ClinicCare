import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  FaChevronLeft,
  FaDirections,
  FaFileDownload,
  FaStar,
  FaCalendarAlt,
  FaClock,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEnvelope,
  FaNotesMedical,
} from "react-icons/fa";
import { GiMedicines } from "react-icons/gi";
import { hideLoader, showLoader } from "../../redux/Slices/LoaderState";
import { calculateAge, extractFullDate } from "../../Utils/DateFormatFunction";
import { GenerateTreatmentPdf } from "../../components/PDF/GenerateTreatmentPdf";
import { showAlert } from "../../redux/Slices/AlertToggleState";
import { getMyAppointmentUserApiByIdApi } from "../../Utils/services/apis/User/AppointmentApi";

const getInitials = (name = "") => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PT";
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

const UserAppointmentDetails = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();
  const [data, setData] = useState({});

  const dataFetch = async () => {
    try {
      dispatch(showLoader());
      const res = await getMyAppointmentUserApiByIdApi(id);
      if (res?.status) {
        setData(res);
      }
    } catch (error) {
      console.error(error);
      dispatch(
        showAlert({
          message: error?.response?.data?.message || "Failed to load appointment details",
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

  const openGoogleMaps = (lat, lng) => {
    if (!lat || !lng) return;
    window.open(`https://www.google.com/maps?q=${lat},${lng}`, "_blank");
  };

  const medications = Array.isArray(data?.treatmentDetails?.medications)
    ? data.treatmentDetails.medications
    : [];
  const tests = Array.isArray(data?.treatmentDetails?.testPrescribed)
    ? data.treatmentDetails.testPrescribed.filter(Boolean)
    : [];

  return (
    <div className="min-h-screen bg-slate-50/60 font-sans text-slate-800 pb-20 sm:pb-14 overflow-x-hidden">
      <div className="max-w-5xl mx-auto px-6 sm:px-4 pt-6 sm:pt-4 space-y-6">
        {/* Top Nav Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="cc-btn-lift inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-blue-600 bg-white px-3.5 py-2 min-h-[38px] rounded-full border border-slate-200 shadow-xs cursor-pointer"
          >
            <FaChevronLeft className="text-[10px]" />
            <span>Back</span>
          </button>

          {data?.documentOwner && (
            <button
              type="button"
              onClick={() => GenerateTreatmentPdf(data)}
              className="cc-btn-lift inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 min-h-[38px] rounded-xl text-xs font-bold shadow-xs cursor-pointer"
            >
              <FaFileDownload className="text-xs" />
              <span>Download Report</span>
            </button>
          )}
        </div>

        {/* Header Profile Card */}
        <section
          data-enter
          className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 sm:p-4"
        >
          <div className="flex flex-row sm:flex-col items-center sm:items-start justify-between gap-5">
            <div className="flex items-center gap-4 min-w-0">
              {data?.user?.profileUrl ? (
                <img
                  src={data.user.profileUrl}
                  alt={data?.user?.name || "Patient"}
                  className="w-16 h-16 sm:w-14 sm:h-14 rounded-2xl object-cover border border-slate-200 shrink-0 bg-slate-100"
                />
              ) : (
                <div className="w-16 h-16 sm:w-14 sm:h-14 rounded-2xl bg-blue-100 text-blue-600 font-bold text-lg flex items-center justify-center shrink-0">
                  {getInitials(data?.user?.name)}
                </div>
              )}

              <div className="min-w-0">
                <span className="text-[11px] font-mono font-bold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100 inline-block mb-1">
                  #{data?.appointment?.appointmentNumber || "Appointment"}
                </span>
                <h1 className="text-2xl sm:text-xl font-bold text-slate-900 truncate">
                  {data?.user?.name || "Appointment Details"}
                </h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Patient Consultation Record
                </p>
              </div>
            </div>

            {data?.appointment?.status && (
              <span className="text-xs font-bold px-3 py-1 rounded-full capitalize bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                {data.appointment.status}
              </span>
            )}
          </div>

          <div className="grid grid-cols-3 md:grid-cols-2 sm:grid-cols-1 gap-3 mt-6 pt-5 border-t border-slate-100">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <FaCalendarAlt className="text-blue-600 shrink-0" />
              <span className="font-semibold text-slate-900">
                {data?.appointment?.appointmentDate || "—"}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <FaClock className="text-blue-600 shrink-0" />
              <span className="font-semibold text-slate-900">
                {data?.appointment?.appointmentTime || "—"}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <FaEnvelope className="text-blue-600 shrink-0" />
              <span className="font-semibold text-slate-900 truncate">
                {data?.user?.email || "—"}
              </span>
            </div>
          </div>
        </section>

        {/* Patient & Doctor Details */}
        <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 sm:p-4 space-y-5">
          <h2 className="text-base font-bold text-slate-900 pb-3 border-b border-slate-100">
            Appointment &amp; Patient Summary
          </h2>

          <div className="grid grid-cols-4 lg:grid-cols-3 md:grid-cols-2 sm:grid-cols-1 gap-3">
            <InfoRow label="Gender" value={data?.user?.gender} />
            <InfoRow label="Age" value={data?.user?.dob ? `${calculateAge(data.user.dob)} yrs` : "—"} />
            <InfoRow label="Phone" value={data?.user?.mobile} />
            <InfoRow label="Blood Group" value={data?.user?.bloodGroup} />
            <InfoRow label="Doctor" value={data?.doctor?.name ? `Dr. ${data.doctor.name}` : "—"} />
            <InfoRow label="Doctor Specialty" value={data?.doctor?.specialization} />
            <InfoRow label="Treatment" value={data?.appointment?.service?.treatmentName} />
            <InfoRow label="Specialty" value={data?.appointment?.service?.specialty} />
          </div>
        </section>

        {/* Clinic & Payment */}
        <div className="grid grid-cols-2 md:grid-cols-1 gap-6">
          <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 sm:p-4 space-y-4">
            <h2 className="text-base font-bold text-slate-900 pb-3 border-b border-slate-100">
              Clinic Information
            </h2>
            <div className="space-y-3">
              <InfoRow label="Clinic Name" value={data?.clinic?.name} />
              <InfoRow label="Address" value={data?.clinic?.address} />
              <InfoRow label="Pincode" value={data?.clinic?.postcode} />
            </div>

            <div className="flex flex-wrap sm:flex-col gap-2.5 pt-2">
              {data?.clinic?.lat && data?.clinic?.long && (
                <button
                  type="button"
                  onClick={() => openGoogleMaps(data.clinic.lat, data.clinic.long)}
                  className="cc-btn-lift flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-100 rounded-xl px-4 py-2.5 text-xs font-bold cursor-pointer"
                >
                  <FaDirections />
                  <span>Open in Maps</span>
                </button>
              )}
              {data?.doctor?.doctorId && (
                <Link
                  to={`/user/doctor-rating/${data.doctor.doctorId}`}
                  className="cc-btn-lift flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 rounded-xl px-4 py-2.5 text-xs font-bold"
                >
                  <FaStar />
                  <span>Rate Doctor</span>
                </Link>
              )}
            </div>
          </section>

          <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 sm:p-4 space-y-4">
            <h2 className="text-base font-bold text-slate-900 pb-3 border-b border-slate-100">
              Payment Summary
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-1 gap-3">
              <InfoRow label="Transaction ID" value={data?.transactionDetails?.txnId} />
              <InfoRow label="Status" value={data?.transactionDetails?.responseCode} />
              <InfoRow
                label="Consultation Fee"
                value={data?.transactionDetails?.totalAmount !== undefined ? `₹${data.transactionDetails.totalAmount}` : "—"}
              />
              <InfoRow
                label="Platform Fee"
                value={data?.transactionDetails?.platformFee !== undefined ? `₹${data.transactionDetails.platformFee}` : "—"}
              />
              <InfoRow
                label="Amount Paid"
                value={data?.transactionDetails?.amount !== undefined ? `₹${data.transactionDetails.amount}` : "—"}
              />
            </div>
          </section>
        </div>

        {/* Medical Details & Prescription */}
        <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 sm:p-4 space-y-5">
          <h2 className="text-base font-bold text-slate-900 pb-3 border-b border-slate-100 flex items-center gap-2">
            <FaNotesMedical className="text-blue-600" />
            <span>Medical Summary</span>
          </h2>

          <div className="grid grid-cols-3 md:grid-cols-1 gap-3">
            <InfoRow label="Diagnosis / Disease" value={data?.treatmentDetails?.diseaseName} />
            <InfoRow label="Symptoms" value={data?.treatmentDetails?.symptoms} />
            <InfoRow
              label="Follow-up Date"
              value={data?.treatmentDetails?.followUpDate ? extractFullDate(data.treatmentDetails.followUpDate) : "—"}
            />
          </div>

          {/* Medications */}
          <div>
            <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
              <GiMedicines className="text-blue-600" />
              <span>Medications Prescribed</span>
            </h3>
            {medications.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-1 gap-3">
                {medications.map((med, idx) => (
                  <div
                    key={`${med.name}-${idx}`}
                    className="bg-slate-50 rounded-xl border border-slate-200/80 p-4 space-y-2"
                  >
                    <h4 className="text-sm font-bold text-slate-900">{med.name || "—"}</h4>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Dose</span>
                        <span className="font-semibold text-slate-700">{med.dose || "—"}</span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Routine</span>
                        <span className="font-semibold text-slate-700">{med.routine || "—"}</span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Days</span>
                        <span className="font-semibold text-slate-700">{med.duration || "—"}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">No medications prescribed.</p>
            )}
          </div>

          {/* Diagnostic Tests */}
          <div>
            <h3 className="text-sm font-bold text-slate-900 mb-2">Tests Prescribed</h3>
            {tests.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {tests.map((test, idx) => (
                  <span
                    key={`${test}-${idx}`}
                    className="bg-blue-50 text-blue-700 border border-blue-100 px-3 py-1.5 rounded-full text-xs font-semibold"
                  >
                    {test}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">No tests prescribed.</p>
            )}
          </div>

          {/* Doctor Notes */}
          {data?.treatmentDetails?.notes && (
            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-2">Doctor&apos;s Notes</h3>
              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 text-sm sm:text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
                {data.treatmentDetails.notes}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default UserAppointmentDetails;
