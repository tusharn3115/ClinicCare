import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  FaLock,
  FaCalendarCheck,
  FaChevronLeft,
  FaHospital,
  FaDirections,
  FaCheck,
  FaSpinner,
} from "react-icons/fa";
import { MdVerified } from "react-icons/md";
import { HiOutlineReceiptPercent } from "react-icons/hi2";
import { BsShieldCheck, BsLightningChargeFill } from "react-icons/bs";
import phonepeLogo from "../../assets/phonepe-logo.png";
import {
  getPlatformFeeApi,
  getServiceByIdApi,
} from "../../Utils/services/apis/User/ServiceApi";
import { useDispatch } from "react-redux";
import { hideLoader, showLoader } from "../../redux/Slices/LoaderState";
import { showAlert } from "../../redux/Slices/AlertToggleState";
import { bookAppointmentTempApi } from "../../Utils/services/apis/User/AppointmentApi";
import { getLocalStorage } from "../../Utils/LocalStorage";
import { createPaymentApi } from "../../Utils/services/apis/User/TransactionApi";

const getInitials = (name = "") => {
  const cleaned = name.replace(/^dr\.?\s+/i, "").trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "DR";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const formatDoctorName = (name = "") => {
  const trimmed = (name || "").trim();
  if (!trimmed) return "Dr. Specialist";
  return /^dr\.?\s+/i.test(trimmed) ? trimmed : `Dr. ${trimmed}`;
};

const PaymentSection = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [selectedPayment, setSelectedPayment] = useState("phonepe");
  const [doctorData, setDoctorData] = useState(null);
  const [fees, setFees] = useState(0);
  const [platformFee, setPlatformFee] = useState(0);
  const [grandTotal, setGrandTotal] = useState(0);
  const [isLoadingService, setIsLoadingService] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imgError, setImgError] = useState(false);

  const selectedDate = getLocalStorage("selectedDate");
  const selectedDuration = getLocalStorage("selectedDuration");
  const selectedTime = getLocalStorage("selectedTime");

  const fetchServiceData = async () => {
    setIsLoadingService(true);
    try {
      dispatch(showLoader());
      const res = await getServiceByIdApi(id);
      if (res?.success && res?.data) {
        setDoctorData(res.data);
        setFees(res.data.service?.fees || 0);
        setImgError(false);
      }
    } catch (error) {
      console.error(error);
      dispatch(
        showAlert({
          message:
            error?.response?.data?.message || "Error loading consultation data",
          type: "failed",
        })
      );
    } finally {
      setIsLoadingService(false);
      dispatch(hideLoader());
    }
  };

  const getPlatformFee = async () => {
    try {
      const res = await getPlatformFeeApi(id);
      if (res?.success) {
        setPlatformFee(res.fees || 0);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!selectedDate || !selectedDuration || !selectedTime) {
      navigate(`/user/book-appointment-form/${id}`);
    } else {
      fetchServiceData();
      getPlatformFee();
    }
  }, [id, navigate]);

  useEffect(() => {
    setGrandTotal(Number(fees) + Number(platformFee));
  }, [fees, platformFee]);

  const handlePay = async () => {
    if (isSubmitting) return;
    if (!selectedPayment) {
      dispatch(
        showAlert({
          message: "Please select a payment method to proceed.",
          type: "failed",
        })
      );
      return;
    }

    const payload = {
      selectedDate,
      selectedTime,
      serviceId: id,
    };

    try {
      setIsSubmitting(true);
      dispatch(showLoader());
      const res = await bookAppointmentTempApi(payload);

      if (res?.status) {
        const paymentPayload = {
          MUID: "MUIDW" + Date.now(),
          transactionId: "T" + Date.now(),
          appointmentId: res.appointmentId,
        };

        try {
          const paymentRes = await createPaymentApi(paymentPayload);
          if (
            paymentRes?.status &&
            paymentRes?.data?.data?.instrumentResponse?.redirectInfo?.url
          ) {
            window.location.href =
              paymentRes.data.data.instrumentResponse.redirectInfo.url;
          } else {
            navigate("/payment-success");
          }
        } catch (error) {
          console.error(error);
          dispatch(
            showAlert({
              message:
                error.response?.data?.message ||
                "Payment initialization failed",
              type: "failed",
            })
          );
        }
      }
    } catch (error) {
      console.error(error);
      dispatch(
        showAlert({
          message:
            error.response?.data?.message || "Error scheduling consultation",
          type: "failed",
        })
      );
    } finally {
      setIsSubmitting(false);
      dispatch(hideLoader());
    }
  };

  const openGoogleMaps = (lat, lng) => {
    if (!lat || !lng) return;
    const url = `https://www.google.com/maps?q=${lat},${lng}`;
    window.open(url, "_blank");
  };

  // Format date and time safely (avoid UTC shift on YYYY-MM-DD)
  const formatTime = (dateObj) => {
    return dateObj.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  let formattedDate = "";
  let formattedTimeRange = "";

  if (selectedDate && selectedTime && selectedDuration) {
    const dateParts = String(selectedDate).split("-").map(Number);
    const dateObj =
      dateParts.length === 3 && dateParts.every((n) => !Number.isNaN(n))
        ? new Date(dateParts[0], dateParts[1] - 1, dateParts[2])
        : new Date(selectedDate);

    const [timeStr, period] = selectedTime.trim().split(/\s+/);
    if (timeStr) {
      let [hours, minutes] = timeStr.split(":");
      hours = parseInt(hours, 10);
      minutes = parseInt(minutes, 10);

      if (period?.toLowerCase() === "pm" && hours < 12) {
        hours += 12;
      } else if (period?.toLowerCase() === "am" && hours === 12) {
        hours = 0;
      }

      dateObj.setHours(hours);
      dateObj.setMinutes(minutes);

      const endDateObj = new Date(dateObj);
      endDateObj.setMinutes(
        endDateObj.getMinutes() + parseInt(selectedDuration, 10)
      );

      formattedDate = dateObj.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      });

      formattedTimeRange = `${formatTime(dateObj)} - ${formatTime(endDateObj)}`;
    }
  }

  const doctor = doctorData?.doctor || {};
  const service = doctorData?.service || {};
  const clinic = service?.clinicId || {};
  const clinicLocationText = [clinic.address, clinic.city]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="min-h-screen bg-[#f4f7fb] font-sans text-slate-800 pb-20 sm:pb-28">
      {/* Checkout Progress Stepper */}
      <div className="bg-white border-b border-slate-200/80 pt-7 pb-5 sm:pt-4 sm:pb-4">
        <div className="max-w-5xl mx-auto px-6 md:px-4 sm:px-3">
          {/* Top Breadcrumb row */}
          <div className="flex items-center justify-between gap-3 mb-5 sm:mb-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="cc-btn-lift inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-blue-600 bg-slate-50 hover:bg-slate-100 px-3.5 py-2 sm:px-3 sm:py-1.5 rounded-xl border border-slate-200 shadow-xs cursor-pointer shrink-0"
            >
              <FaChevronLeft className="text-[10px]" />
              <span>Back</span>
            </button>

            <div className="flex items-center gap-1.5 text-xs sm:text-[10px] font-bold text-emerald-700 bg-emerald-50 px-3.5 py-1.5 sm:px-2.5 sm:py-1 rounded-full border border-emerald-200/80 shadow-xs">
              <BsShieldCheck className="text-emerald-600 text-sm sm:text-xs shrink-0" />
              <span className="sm:hidden">256-Bit SSL Encrypted Checkout</span>
              <span className="hidden sm:inline">256-Bit SSL Secure</span>
            </div>
          </div>

          {/* Stepper Progress Indicator */}
          <div className="flex items-center justify-center max-w-xl mx-auto py-1">
            <div className="flex items-center gap-2 sm:gap-1.5 text-xs sm:text-[11px] font-bold text-emerald-600 shrink-0">
              <span className="w-6 h-6 sm:w-5 sm:h-5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center text-[10px] shrink-0">
                <FaCheck />
              </span>
              <span className="sm:hidden">1. Slot Selected</span>
              <span className="hidden sm:inline">Slot</span>
            </div>

            <div className="w-14 sm:w-6 h-0.5 bg-emerald-300 mx-3 sm:mx-2 rounded-full" />

            <div className="flex items-center gap-2 sm:gap-1.5 text-xs sm:text-[11px] font-bold text-blue-600 shrink-0">
              <span className="w-6 h-6 sm:w-5 sm:h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] shadow-sm shrink-0">
                2
              </span>
              <span className="sm:hidden">2. Review &amp; Pay</span>
              <span className="hidden sm:inline">Pay</span>
            </div>

            <div className="w-14 sm:w-6 h-0.5 bg-slate-200 mx-3 sm:mx-2 rounded-full" />

            <div className="flex items-center gap-2 sm:gap-1.5 text-xs sm:text-[11px] font-semibold text-slate-400 shrink-0">
              <span className="w-6 h-6 sm:w-5 sm:h-5 rounded-full bg-slate-100 text-slate-400 border border-slate-200 flex items-center justify-center text-[10px] shrink-0">
                3
              </span>
              <span className="sm:hidden">3. Confirmed</span>
              <span className="hidden sm:inline">Done</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Payment Container (Desktop-first: 12 cols -> tablet/mobile 1 col) */}
      <div className="max-w-5xl mx-auto px-6 md:px-4 sm:px-3 pt-8 sm:pt-5">
        <div
          data-enter
          className="grid grid-cols-12 lg:grid-cols-1 gap-7 lg:gap-5 items-start"
        >
          {/* Left Column: Appointment Ticket & Consultation Voucher */}
          <div className="col-span-7 lg:col-span-1 space-y-5 sm:space-y-4">
            {/* Dark Studio Appointment Ticket Card */}
            <div className="bg-slate-900 text-white rounded-3xl sm:rounded-2xl p-7 md:p-6 sm:p-5 shadow-xl relative overflow-hidden border border-slate-800">
              {/* Radial Accent Glow */}
              <div className="absolute -top-12 -right-12 w-64 h-64 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />

              {/* Header Badge */}
              <div className="flex items-center justify-between gap-2 mb-6 sm:mb-4 pb-4 sm:pb-3 border-b border-slate-800/80 relative">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                  <span className="text-xs sm:text-[10px] font-bold tracking-wider uppercase text-slate-300 truncate">
                    Clinical Appointment Ticket
                  </span>
                </div>
                <span className="text-[11px] sm:text-[10px] font-mono text-slate-400 shrink-0 tabular-nums">
                  ID: #{id ? id.slice(-8).toUpperCase() : "APT-2026"}
                </span>
              </div>

              {/* Doctor Details Row */}
              {isLoadingService ? (
                <div className="flex items-center gap-4 animate-pulse relative">
                  <div className="w-16 h-16 sm:w-14 sm:h-14 rounded-2xl bg-slate-800 shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-5 bg-slate-800 rounded-lg w-2/3" />
                    <div className="h-3.5 bg-slate-800 rounded-lg w-1/2" />
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-4 sm:gap-3.5 relative">
                  {doctor.profileUrl && !imgError ? (
                    <img
                      src={doctor.profileUrl}
                      alt={formatDoctorName(doctor.name)}
                      onError={() => setImgError(true)}
                      className="w-16 h-16 sm:w-14 sm:h-14 rounded-2xl object-cover object-top border-2 border-white/20 shadow-md shrink-0 bg-slate-800"
                    />
                  ) : (
                    <div className="w-16 h-16 sm:w-14 sm:h-14 rounded-2xl bg-blue-600/30 text-blue-200 font-bold text-lg sm:text-base flex items-center justify-center border-2 border-blue-400/30 shadow-md shrink-0">
                      {getInitials(doctor.name)}
                    </div>
                  )}

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h1 className="text-xl sm:text-lg font-extrabold text-white leading-tight truncate">
                        {formatDoctorName(doctor.name)}
                      </h1>
                      <span className="bg-blue-500/20 text-blue-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-blue-400/30 inline-flex items-center gap-1 shrink-0">
                        <MdVerified className="text-xs" /> Verified
                      </span>
                    </div>

                    <p className="text-xs text-blue-400 font-semibold leading-snug">
                      {doctor.specialization ||
                        service.specialty ||
                        "Medical Specialist"}
                      {doctor.degree && (
                        <span className="text-slate-400 font-normal">
                          {" "}
                          • {doctor.degree}
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              )}

              {/* Ticket Dashed Perforation with Side Notches */}
              <div className="relative my-6 sm:my-5 flex items-center">
                <span
                  aria-hidden="true"
                  className="absolute -left-9 md:-left-8 sm:-left-7 w-5 h-5 rounded-full bg-[#f4f7fb]"
                />
                <div className="w-full border-t-2 border-dashed border-slate-700/80" />
                <span
                  aria-hidden="true"
                  className="absolute -right-9 md:-right-8 sm:-right-7 w-5 h-5 rounded-full bg-[#f4f7fb]"
                />
              </div>

              {/* Schedule & Location Matrix */}
              <div className="grid grid-cols-2 sm:grid-cols-1 gap-3.5 text-xs relative">
                <div className="bg-slate-800/70 p-4 sm:p-3.5 rounded-2xl border border-slate-700/60">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-1.5">
                    <FaCalendarCheck className="text-blue-400 shrink-0" /> Date
                    &amp; Slot
                  </span>
                  <span className="font-bold text-white block text-sm sm:text-xs">
                    {formattedDate || "—"}
                  </span>
                  <span className="text-[11px] text-blue-300 font-semibold mt-1 block tabular-nums">
                    {formattedTimeRange}
                    {selectedDuration ? ` (${selectedDuration} Mins)` : ""}
                  </span>
                </div>

                <div className="bg-slate-800/70 p-4 sm:p-3.5 rounded-2xl border border-slate-700/60 flex flex-col justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-1.5">
                      <FaHospital className="text-blue-400 shrink-0" /> Facility
                    </span>
                    <span className="font-bold text-white block text-sm sm:text-xs truncate">
                      {clinic.name || "Tricity Clinical Center"}
                    </span>
                    <span className="text-[11px] text-slate-400 line-clamp-2 block mt-1 leading-relaxed">
                      {clinicLocationText || "Chandigarh"}
                    </span>
                  </div>

                  {clinic.lat && clinic.long && (
                    <button
                      type="button"
                      onClick={() => openGoogleMaps(clinic.lat, clinic.long)}
                      className="text-left text-[11px] font-bold text-blue-400 hover:text-blue-300 underline inline-flex items-center gap-1 cursor-pointer w-fit"
                    >
                      <FaDirections className="text-[10px]" /> View Location
                    </button>
                  )}
                </div>
              </div>

              {/* Treatment Overview */}
              <div className="mt-5 sm:mt-4 pt-4 border-t border-slate-800 flex items-center justify-between gap-3 text-xs relative">
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Treatment
                  </span>
                  <span className="font-bold text-slate-100 block truncate mt-0.5">
                    {service.treatmentName ||
                      "Specialist Clinical Consultation"}
                  </span>
                </div>
                <span className="text-[11px] sm:text-[10px] font-semibold text-emerald-400 bg-emerald-950/70 px-3 py-1 rounded-full border border-emerald-800/70 shrink-0">
                  Slot Held
                </span>
              </div>
            </div>

            {/* Patient Support & Assurance Box */}
            <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-4 shadow-sm flex items-start sm:items-center gap-3.5">
              <div className="w-11 h-11 sm:w-10 sm:h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center text-lg sm:text-base shrink-0 border border-blue-100">
                <BsLightningChargeFill />
              </div>
              <div className="text-xs leading-relaxed">
                <h2 className="font-bold text-slate-900">
                  Instant Booking &amp; Confirmation
                </h2>
                <p className="text-slate-500 mt-0.5">
                  Your appointment slot is immediately locked on the
                  doctor&apos;s live schedule upon successful payment.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Price Matrix & Payment Method */}
          <div className="col-span-5 lg:col-span-1 space-y-5 sm:space-y-4">
            {/* Price Details Card */}
            <div className="bg-white rounded-3xl sm:rounded-2xl border border-slate-200/80 p-6 md:p-5 sm:p-4 shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <h2 className="text-base sm:text-sm font-bold text-slate-900 flex items-center gap-2">
                  <HiOutlineReceiptPercent className="text-blue-600 text-lg shrink-0" />
                  Payment Summary
                </h2>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100 shrink-0">
                  INR (₹)
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between gap-2 text-slate-600">
                  <span>Consultation Fee</span>
                  <span className="font-bold text-slate-900 tabular-nums">
                    ₹{fees}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 text-slate-600">
                  <span>Platform &amp; Scheduling Fee</span>
                  <span className="font-bold text-slate-900 tabular-nums">
                    ₹{platformFee}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 text-slate-600">
                  <span>Taxes &amp; GST</span>
                  <span className="font-semibold text-emerald-700 tabular-nums">
                    ₹0 (Included)
                  </span>
                </div>

                <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">
                      Total Payable
                    </span>
                    <span className="text-3xl sm:text-2xl font-extrabold text-blue-600 tabular-nums">
                      ₹{grandTotal}
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100 shrink-0">
                    100% Refundable
                  </span>
                </div>
              </div>
            </div>

            {/* Payment Gateway Selector */}
            <div className="bg-white rounded-3xl sm:rounded-2xl border border-slate-200/80 p-6 md:p-5 sm:p-4 shadow-sm space-y-4">
              <h2 className="text-sm font-bold text-slate-900">
                Choose Payment Method
              </h2>

              {/* PhonePe Gateway Box */}
              <button
                type="button"
                role="radio"
                aria-checked={selectedPayment === "phonepe"}
                onClick={() => setSelectedPayment("phonepe")}
                className={`w-full text-left p-4 sm:p-3.5 rounded-2xl border-2 transition-all duration-150 ease-out cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 ${
                  selectedPayment === "phonepe"
                    ? "border-blue-600 bg-blue-50/50 shadow-xs"
                    : "border-slate-200 hover:border-slate-300 bg-slate-50/60"
                }`}
              >
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center p-1.5 shadow-xs shrink-0">
                      <img
                        src={phonepeLogo}
                        alt="PhonePe"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-slate-900 block">
                        PhonePe UPI &amp; Cards
                      </span>
                      <span className="text-[10px] text-slate-500 block truncate">
                        GPay, Paytm, UPI, Cards, NetBanking
                      </span>
                    </div>
                  </div>

                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                      selectedPayment === "phonepe"
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-slate-300 bg-white"
                    }`}
                  >
                    {selectedPayment === "phonepe" && (
                      <FaCheck className="text-[9px]" />
                    )}
                  </div>
                </div>

                {/* Badges strip */}
                <div className="flex flex-wrap items-center gap-1.5 pt-2.5 border-t border-slate-200/70 text-[10px] font-bold text-slate-500">
                  <span className="bg-white px-2 py-0.5 rounded border border-slate-200">
                    UPI
                  </span>
                  <span className="bg-white px-2 py-0.5 rounded border border-slate-200">
                    GPay
                  </span>
                  <span className="bg-white px-2 py-0.5 rounded border border-slate-200">
                    Paytm
                  </span>
                  <span className="bg-white px-2 py-0.5 rounded border border-slate-200">
                    Cards
                  </span>
                  <span className="bg-white px-2 py-0.5 rounded border border-slate-200">
                    NetBanking
                  </span>
                </div>
              </button>

              {/* Desktop & Tablet Primary Action Button */}
              <button
                type="button"
                onClick={handlePay}
                disabled={isSubmitting || isLoadingService}
                className={`sm:hidden w-full py-3.5 px-6 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 transition-all duration-150 ${
                  isSubmitting || isLoadingService
                    ? "bg-blue-400 text-white cursor-not-allowed"
                    : "cc-btn-lift bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-600/20 cursor-pointer"
                }`}
              >
                {isSubmitting ? (
                  <>
                    <FaSpinner className="animate-spin text-xs" />
                    <span>Redirecting to Payment...</span>
                  </>
                ) : (
                  <>
                    <FaLock className="text-xs" />
                    <span className="tabular-nums">
                      Pay ₹{grandTotal} &amp; Confirm Booking
                    </span>
                  </>
                )}
              </button>

              <p className="sm:hidden text-[11px] text-center text-slate-400">
                By proceeding, you agree to ClinicCare&apos;s booking &amp;
                cancellation policy.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Mobile Pay Bar (only on <=639px) */}
      <div className="hidden sm:flex fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-3 items-center justify-between gap-3 shadow-[0_-4px_20px_rgba(15,23,42,0.06)]">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
            Total Payable
          </p>
          <p className="text-lg font-extrabold text-blue-600 leading-tight tabular-nums">
            ₹{grandTotal}
          </p>
        </div>

        <button
          type="button"
          onClick={handlePay}
          disabled={isSubmitting || isLoadingService}
          className={`px-5 py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all duration-150 shrink-0 ${
            isSubmitting || isLoadingService
              ? "bg-blue-400 text-white cursor-not-allowed"
              : "bg-blue-600 active:bg-blue-700 text-white shadow-md shadow-blue-600/25"
          }`}
        >
          {isSubmitting ? (
            <>
              <FaSpinner className="animate-spin text-xs" />
              <span>Processing...</span>
            </>
          ) : (
            <>
              <FaLock className="text-[11px]" />
              <span>Pay &amp; Confirm</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default PaymentSection;
