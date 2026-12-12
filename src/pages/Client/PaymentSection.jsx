import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  FaMapMarkerAlt,
  FaShieldAlt,
  FaLock,
  FaCalendarCheck,
  FaChevronLeft,
  FaUserMd,
  FaHospital,
  FaClock,
  FaCheckCircle,
  FaDirections,
  FaGraduationCap,
  FaCreditCard,
  FaCheck,
} from "react-icons/fa";
import { MdVerified, MdOutlineSecurity, MdPayment, MdQrCodeScanner } from "react-icons/md";
import { HiOutlineSparkles, HiOutlineReceiptPercent } from "react-icons/hi2";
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

const PaymentSection = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [selectedPayment, setSelectedPayment] = useState("phonepe");
  const [doctorData, setDoctorData] = useState(null);
  const [fees, setFees] = useState(0);
  const [platformFee, setPlatformFee] = useState(0);
  const [grandTotal, setGrandTotal] = useState(0);

  const selectedDate = getLocalStorage("selectedDate");
  const selectedDuration = getLocalStorage("selectedDuration");
  const selectedTime = getLocalStorage("selectedTime");

  const fetchServiceData = async () => {
    try {
      dispatch(showLoader());
      const res = await getServiceByIdApi(id);
      if (res?.success && res?.data) {
        setDoctorData(res.data);
        setFees(res.data.service?.fees || 0);
      }
    } catch (error) {
      console.error(error);
      dispatch(
        showAlert({
          message: error?.response?.data?.message || "Error loading consultation data",
          type: "failed",
        })
      );
    } finally {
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
          if (paymentRes?.status && paymentRes?.data?.data?.instrumentResponse?.redirectInfo?.url) {
            window.location.href = paymentRes.data.data.instrumentResponse.redirectInfo.url;
          } else {
            navigate("/payment-success");
          }
        } catch (error) {
          console.error(error);
          dispatch(
            showAlert({
              message: error.response?.data?.message || "Payment initialization failed",
              type: "failed",
            })
          );
        }
      }
    } catch (error) {
      console.error(error);
      dispatch(
        showAlert({
          message: error.response?.data?.message || "Error scheduling consultation",
          type: "failed",
        })
      );
    } finally {
      dispatch(hideLoader());
    }
  };

  const openGoogleMaps = (lat, lng) => {
    if (!lat || !lng) return;
    const url = `https://www.google.com/maps?q=${lat},${lng}`;
    window.open(url, "_blank");
  };

  // Format date and time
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
    const dateObj = new Date(selectedDate);
    const [timeStr, period] = selectedTime.split(" ");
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
      endDateObj.setMinutes(endDateObj.getMinutes() + parseInt(selectedDuration, 10));

      const startTime = formatTime(dateObj);
      const endTime = formatTime(endDateObj);

      formattedDate = dateObj.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      });

      formattedTimeRange = `${startTime} - ${endTime}`;
    }
  }

  const doctor = doctorData?.doctor || {};
  const service = doctorData?.service || {};
  const clinic = service?.clinicId || {};

  return (
    <div className="min-h-screen bg-[#f8fafc] font-sans text-slate-800 pb-24">
      {/* Checkout Progress Stepper */}
      <div className="bg-white border-b border-slate-200/80 pt-8 pb-6">
        <div className="max-w-5xl mx-auto px-6">
          {/* Top Breadcrumb row */}
          <div className="flex items-center justify-between mb-6">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-blue-600 transition-colors bg-slate-50 hover:bg-slate-100 px-3.5 py-2 rounded-xl border border-slate-200 shadow-xs cursor-pointer"
            >
              <FaChevronLeft className="text-[10px]" /> Back
            </button>

            <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3.5 py-1 rounded-full border border-emerald-200 shadow-xs">
              <BsShieldCheck className="text-emerald-600 text-sm" /> 256-Bit SSL Encrypted Checkout
            </div>
          </div>

          {/* Stepper Progress Indicator */}
          <div className="flex items-center justify-center max-w-xl mx-auto py-2">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-600">
              <span className="w-6 h-6 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center text-[10px]">
                <FaCheck />
              </span>
              <span>1. Slot Selected</span>
            </div>

            <div className="w-12 h-0.5 bg-emerald-300 mx-3" />

            <div className="flex items-center gap-2 text-xs font-bold text-blue-600">
              <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] shadow-sm">
                2
              </span>
              <span>2. Review &amp; Pay</span>
            </div>

            <div className="w-12 h-0.5 bg-slate-200 mx-3" />

            <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
              <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-400 border border-slate-200 flex items-center justify-center text-[10px]">
                3
              </span>
              <span>3. Confirmed</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Payment Container */}
      <div className="max-w-5xl mx-auto px-6 pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Appointment Ticket & Consultation Voucher (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Dark Studio Appointment Ticket Card */}
            <div className="bg-slate-900 text-white rounded-3xl p-7 md:p-8 shadow-xl relative overflow-hidden border border-slate-800">
              {/* Radial Accent Glow */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />

              {/* Header Badge */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800/80">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs font-bold tracking-wider uppercase text-slate-300">
                    Clinical Appointment Ticket
                  </span>
                </div>
                <span className="text-[11px] font-mono text-slate-400">
                  ID: #{id ? id.slice(-8).toUpperCase() : "APT-2026"}
                </span>
              </div>

              {/* Doctor Details Row */}
              <div className="flex items-center gap-4 mb-6">
                <img
                  src={
                    doctor.profileUrl ||
                    "https://images.pexels.com/photos/8376277/pexels-photo-8376277.jpeg?auto=compress&cs=tinysrgb&w=300"
                  }
                  alt={doctor.name || "Doctor"}
                  className="w-16 h-16 rounded-2xl object-cover object-top border-2 border-white/20 shadow-md flex-shrink-0"
                />

                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg md:text-xl font-black text-white">
                      Dr. {doctor.name || "Specialist"}
                    </h3>
                    <span className="bg-blue-500/20 text-blue-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-blue-400/30 flex items-center gap-1">
                      <MdVerified className="text-xs" /> Verified
                    </span>
                  </div>

                  <p className="text-xs text-blue-400 font-semibold">
                    {doctor.specialization || service.specialty || "Medical Specialist"}
                    {doctor.degree && (
                      <span className="text-slate-400 font-normal">
                        {" "}
                        • {doctor.degree}
                      </span>
                    )}
                  </p>
                </div>
              </div>

              {/* Ticket Dashed Perforation with Side Notches */}
              <div className="relative my-6">
                <div className="border-t-2 border-dashed border-slate-700/80" />
              </div>

              {/* Schedule & Location Matrix */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="bg-slate-800/60 p-3.5 rounded-2xl border border-slate-700/60">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1 flex items-center gap-1">
                    <FaCalendarCheck className="text-blue-400" /> Date &amp; Slot
                  </span>
                  <span className="font-bold text-white block">
                    {formattedDate}
                  </span>
                  <span className="text-[11px] text-blue-300 font-semibold mt-0.5 block">
                    {formattedTimeRange} ({selectedDuration} Mins)
                  </span>
                </div>

                <div className="bg-slate-800/60 p-3.5 rounded-2xl border border-slate-700/60 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1 flex items-center gap-1">
                      <FaHospital className="text-blue-400" /> Facility
                    </span>
                    <span className="font-bold text-white line-clamp-1 block">
                      {clinic.name || "Tricity Clinical Center"}
                    </span>
                    <span className="text-[11px] text-slate-400 line-clamp-1 block mt-0.5">
                      {clinic.address}, {clinic.city || "Chandigarh"}
                    </span>
                  </div>

                  {clinic.lat && clinic.long && (
                    <button
                      type="button"
                      onClick={() => openGoogleMaps(clinic.lat, clinic.long)}
                      className="text-left text-[11px] font-bold text-blue-400 hover:text-blue-300 underline mt-2 flex items-center gap-1 cursor-pointer"
                    >
                      <FaDirections className="text-[10px]" /> View Location
                    </button>
                  )}
                </div>
              </div>

              {/* Treatment Overview */}
              <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Treatment
                  </span>
                  <span className="font-bold text-slate-200">
                    {service.treatmentName || "Specialist Clinical Consultation"}
                  </span>
                </div>
                <span className="text-xs font-semibold text-emerald-400 bg-emerald-950/60 px-3 py-1 rounded-full border border-emerald-800/60">
                  Confirmed Slot
                </span>
              </div>
            </div>

            {/* Patient Support & Assurance Box */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-xl flex-shrink-0 border border-blue-100">
                <BsLightningChargeFill />
              </div>
              <div className="text-xs">
                <h4 className="font-bold text-slate-900">
                  Instant Booking &amp; SMS Confirmation
                </h4>
                <p className="text-slate-500 mt-0.5">
                  Your appointment slot is immediately locked on the doctor&apos;s live schedule upon successful payment.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Price Matrix & Payment Method (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Price Details Card */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 md:p-7 shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <HiOutlineReceiptPercent className="text-blue-600 text-lg" /> Payment Summary
                </h3>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                  INR (₹)
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between text-slate-600">
                  <span>Consultation Fee</span>
                  <span className="font-bold text-slate-900">₹{fees}</span>
                </div>

                <div className="flex items-center justify-between text-slate-600">
                  <span>Healthcare Platform &amp; Scheduling Fee</span>
                  <span className="font-bold text-slate-900">₹{platformFee}</span>
                </div>

                <div className="flex items-center justify-between text-slate-600">
                  <span>Taxes &amp; GST</span>
                  <span className="font-semibold text-emerald-700">₹0 (Included)</span>
                </div>

                <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      Total Payable
                    </span>
                    <span className="text-3xl font-black text-blue-600">
                      ₹{grandTotal}
                    </span>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                    100% Refundable
                  </span>
                </div>
              </div>
            </div>

            {/* Payment Gateway Selector */}
            <div className="bg-white rounded-3xl border border-slate-200/80 p-6 md:p-7 shadow-sm space-y-4">
              <h4 className="text-sm font-bold text-slate-900">
                Choose Payment Method
              </h4>

              {/* PhonePe Gateway Box */}
              <div
                onClick={() => setSelectedPayment("phonepe")}
                className={`p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                  selectedPayment === "phonepe"
                    ? "border-blue-600 bg-blue-50/50 shadow-xs"
                    : "border-slate-200 hover:border-slate-300 bg-slate-50/60"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center p-1 shadow-xs">
                      <img
                        src={phonepeLogo}
                        alt="PhonePe"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-slate-900 block">
                        PhonePe UPI &amp; Cards
                      </span>
                      <span className="text-[10px] text-slate-400">
                        Google Pay, Paytm, UPI, Cards, NetBanking
                      </span>
                    </div>
                  </div>

                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      selectedPayment === "phonepe"
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-slate-300 bg-white"
                    }`}
                  >
                    {selectedPayment === "phonepe" && <FaCheck className="text-[9px]" />}
                  </div>
                </div>

                {/* Badges strip */}
                <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200/60 text-[10px] font-bold text-slate-500">
                  <span className="bg-white px-2 py-0.5 rounded border border-slate-200">UPI</span>
                  <span className="bg-white px-2 py-0.5 rounded border border-slate-200">GPay</span>
                  <span className="bg-white px-2 py-0.5 rounded border border-slate-200">Paytm</span>
                  <span className="bg-white px-2 py-0.5 rounded border border-slate-200">Cards</span>
                  <span className="bg-white px-2 py-0.5 rounded border border-slate-200">NetBanking</span>
                </div>
              </div>

              {/* Primary Action Button */}
              <button
                type="button"
                onClick={handlePay}
                className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white py-4 px-6 rounded-2xl text-sm font-bold shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
              >
                <FaLock className="text-xs" />
                <span>Pay ₹{grandTotal} &amp; Confirm Booking</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentSection;
