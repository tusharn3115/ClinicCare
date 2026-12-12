import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  FaChevronLeft,
  FaChevronRight,
  FaMapMarkerAlt,
  FaClock,
  FaShieldAlt,
  FaCalendarAlt,
  FaUserMd,
  FaHospital,
  FaArrowRight,
  FaCheckCircle,
} from "react-icons/fa";
import { getAvailableTimeSlotApi } from "../../Utils/services/apis/User/AppointmentApi";
import { getServiceByIdApi } from "../../Utils/services/apis/User/ServiceApi";
import { showAlert } from "../../redux/Slices/AlertToggleState";
import { useDispatch } from "react-redux";
import { hideLoader, showLoader } from "../../redux/Slices/LoaderState";
import {
  getLocalStorage,
  removeLocalStorage,
  setLocalStorage,
} from "../../Utils/LocalStorage";

const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const fullDayNames = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

const BookAppointmentForm = () => {
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  const currentDate = today.getDate();
  const currentHour = today.getHours();
  const currentMinute = today.getMinutes();
  const currentTimeInMinutes = currentHour * 60 + currentMinute;

  const [availableTimeSlots, setAvailableTimeSlots] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState("");
  const [month, setMonth] = useState(currentMonth);
  const [year, setYear] = useState(currentYear);
  const [duration, setDuration] = useState(30);

  // Service & Doctor Data
  const [serviceDetails, setServiceDetails] = useState(null);
  const [doctorDetails, setDoctorDetails] = useState(null);
  const [clinicDetails, setClinicDetails] = useState(null);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { id } = useParams();

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchServiceInfo = async () => {
      try {
        dispatch(showLoader());
        const res = await getServiceByIdApi(id);
        if (res?.success && res?.data) {
          setServiceDetails(res.data.service || {});
          setDoctorDetails(res.data.doctor || res.data.service?.doctorId || {});
          setClinicDetails(res.data.service?.clinicId || {});
          if (res.data.service?.duration) {
            setDuration(res.data.service.duration);
          }
        }
      } catch (error) {
        console.error("Error fetching service info:", error);
      } finally {
        dispatch(hideLoader());
      }
    };

    if (id) {
      fetchServiceInfo();
    }
  }, [id, dispatch]);

  const getDaysInMonth = (m, y) => new Date(y, m + 1, 0).getDate();
  const daysInMonth = getDaysInMonth(month, year);
  const firstDayOfWeek = new Date(year, month, 1).getDay();

  // Check if clinic/doctor is closed on day
  const isDayClosed = (y, m, d) => {
    const jsDay = new Date(y, m, d).getDay();
    const dayName = fullDayNames[jsDay];

    if (!clinicDetails?.day || !Array.isArray(clinicDetails.day)) {
      return jsDay === 0; // Default Sunday closed
    }
    const schedule = clinicDetails.day.find(
      (item) => item.name?.toLowerCase() === dayName
    );
    if (!schedule) return jsDay === 0;
    return schedule.status === "closed";
  };

  // Restore stored date/time if valid
  useEffect(() => {
    const storedDate = getLocalStorage("selectedDate");
    const storedTime = getLocalStorage("selectedTime");

    if (storedDate && storedTime) {
      const [storedYear, storedMonth, storedDay] = storedDate
        .split("-")
        .map(Number);
      const [storedHours, storedMinutes] = storedTime
        .split(/[:\s]/)
        .slice(0, 2)
        .map(Number);
      const isPM = storedTime.toLowerCase().includes("pm");
      const storedTimeInMin =
        (storedHours % 12 + (isPM ? 12 : 0)) * 60 + storedMinutes;

      const isStoredDateToday =
        storedYear === currentYear &&
        storedMonth - 1 === currentMonth &&
        storedDay === currentDate;

      const isPastStoredDate =
        storedYear < currentYear ||
        (storedYear === currentYear && storedMonth - 1 < currentMonth) ||
        (storedYear === currentYear &&
          storedMonth - 1 === currentMonth &&
          storedDay < currentDate);

      if (
        isPastStoredDate ||
        (isStoredDateToday && storedTimeInMin < currentTimeInMinutes)
      ) {
        removeLocalStorage("selectedDate");
        removeLocalStorage("selectedTime");
      } else {
        setSelectedDate(storedDay);
        setSelectedTime(storedTime);
        setMonth(storedMonth - 1);
        setYear(storedYear);

        const fetchStoredSlots = async () => {
          try {
            const res = await getAvailableTimeSlotApi(id, storedDate);
            if (res?.status) {
              setDuration(res.duration || 30);
              setAvailableTimeSlots(res.availableTimeSlots || []);
            }
          } catch (error) {
            setAvailableTimeSlots([]);
          }
        };
        fetchStoredSlots();
      }
    }
  }, [currentYear, currentMonth, currentDate, currentTimeInMinutes, id]);

  const handleMonthChange = (increment) => {
    const newMonth = month + increment;
    const newYear = year + (newMonth < 0 ? -1 : newMonth > 11 ? 1 : 0);

    if (
      newYear < currentYear ||
      (newYear === currentYear && (newMonth + 12) % 12 < currentMonth)
    ) {
      return;
    }

    setMonth((newMonth + 12) % 12);
    setYear(newYear);
    setSelectedDate(null);
    setAvailableTimeSlots([]);
    setSelectedTime("");
  };

  const handleDateClick = async (date) => {
    const isPast =
      year < currentYear ||
      (year === currentYear && month < currentMonth) ||
      (year === currentYear && month === currentMonth && date < currentDate);

    if (isPast) return;

    if (isDayClosed(year, month, date)) {
      dispatch(
        showAlert({
          message: "The doctor / clinic is closed on this day. Please select an available working day.",
          type: "warning",
        })
      );
      return;
    }

    const selectedFullDate = `${year}-${String(month + 1).padStart(2, "0")}-${String(
      date
    ).padStart(2, "0")}`;

    setSelectedDate(date);
    setSelectedTime("");
    dispatch(showLoader());

    try {
      const res = await getAvailableTimeSlotApi(id, selectedFullDate);
      if (res?.status) {
        setDuration(res.duration || 30);
        setAvailableTimeSlots(res.availableTimeSlots || []);
      } else {
        setAvailableTimeSlots([]);
      }
    } catch (error) {
      dispatch(
        showAlert({
          message:
            error.response?.data?.error ||
            "Please login to check available time slots.",
          type: "failed",
        })
      );
      setAvailableTimeSlots([]);
    } finally {
      dispatch(hideLoader());
    }
  };

  const proceedToPayment = () => {
    if (!selectedDate) {
      dispatch(
        showAlert({
          message: "Please choose an appointment date from the calendar.",
          type: "warning",
        })
      );
      return;
    }
    if (!selectedTime) {
      dispatch(
        showAlert({
          message: "Please select a consultation time slot.",
          type: "warning",
        })
      );
      return;
    }

    const formattedFullDate = `${year}-${String(month + 1).padStart(
      2,
      "0"
    )}-${String(selectedDate).padStart(2, "0")}`;
    setLocalStorage("selectedDate", formattedFullDate);
    setLocalStorage("selectedTime", selectedTime);
    setLocalStorage("selectedDuration", duration);
    navigate(`/user/payment-section/${id}`);
  };

  const isPrevMonthDisabled =
    month === currentMonth && year === currentYear;

  const formattedSelectedDate = selectedDate
    ? new Date(year, month, selectedDate).toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  return (
    <div className="min-h-screen bg-slate-50/70 font-sans text-gray-800 py-10 px-4 md:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Top Header Bar */}
        <div className="mb-6 flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-xs font-semibold text-gray-600 hover:text-blue-600 transition-colors bg-white px-4 py-2 rounded-xl border border-gray-200 shadow-sm"
          >
            <FaChevronLeft className="text-[10px]" /> Back to Doctors
          </button>
          <span className="text-xs font-medium text-gray-400">
            Step 1 of 2 • Select Date &amp; Slot
          </span>
        </div>

        {/* Main Unified Booking Console */}
        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Column: Doctor Profile & Consultation Overview (5 cols) */}
          <div className="lg:col-span-5 bg-slate-50/60 p-6 md:p-8 border-b lg:border-b-0 lg:border-r border-gray-200 flex flex-col justify-between">
            <div>
              {/* Doctor Card */}
              <div className="flex items-center gap-4 mb-6">
                <img
                  src={
                    doctorDetails?.profileUrl ||
                    "https://images.pexels.com/photos/8376277/pexels-photo-8376277.jpeg?auto=compress&cs=tinysrgb&w=300"
                  }
                  alt={doctorDetails?.name || "Doctor"}
                  className="w-20 h-20 rounded-2xl object-cover object-top ring-2 ring-white shadow-sm border border-gray-200 flex-shrink-0"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold text-gray-900">
                      Dr. {doctorDetails?.name || "Specialist"}
                    </h2>
                  </div>
                  <p className="text-xs font-semibold text-blue-600 mt-0.5">
                    {doctorDetails?.specialization || serviceDetails?.specialty}
                  </p>
                  {doctorDetails?.degree && (
                    <p className="text-[11px] text-gray-500 font-medium mt-0.5">
                      {doctorDetails?.degree}
                    </p>
                  )}
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100 mt-2">
                    <FaShieldAlt className="text-[8px]" /> Verified Specialist
                  </span>
                </div>
              </div>

              {/* Clinic Location Box */}
              <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm space-y-3 mb-6">
                <div className="flex items-start gap-2.5">
                  <FaHospital className="text-blue-600 text-sm mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-gray-900">
                      {clinicDetails?.name || "Tricity Specialist Clinic"}
                    </p>
                    <p className="text-[11px] text-gray-500 mt-0.5 leading-relaxed">
                      {clinicDetails?.address || clinicDetails?.city},{" "}
                      {clinicDetails?.city || "Chandigarh"}
                    </p>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-gray-100 flex items-center justify-between text-xs">
                  <span className="text-gray-500">Treatment:</span>
                  <span className="font-bold text-gray-800">
                    {serviceDetails?.treatmentName || "Consultation"}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">Duration:</span>
                  <span className="font-bold text-gray-800">
                    {duration} Minutes Session
                  </span>
                </div>
              </div>
            </div>

            {/* Price & Summary Tag */}
            <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
                    Consultation Fee
                  </span>
                  <span className="text-2xl font-black text-blue-600">
                    ₹{serviceDetails?.fees || 0}
                  </span>
                </div>
                <span className="text-[11px] text-emerald-600 font-bold bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                  Instant Confirmation
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Minimal Calendar & Slot Picker (7 cols) */}
          <div className="lg:col-span-7 p-6 md:p-8 flex flex-col justify-between">
            <div>
              {/* Section 1: Choose Date */}
              <div className="mb-8">
                {/* Month Navigator Header */}
                <div className="flex items-center justify-between mb-5">
                  <div>
                    <h3 className="text-base font-bold text-gray-900">
                      1. Select Appointment Date
                    </h3>
                    <p className="text-xs text-gray-400 mt-0.5">
                      Choose an available day on the calendar
                    </p>
                  </div>

                  <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-xl border border-gray-200">
                    <button
                      onClick={() => handleMonthChange(-1)}
                      disabled={isPrevMonthDisabled}
                      className={`p-1.5 rounded-lg transition-colors ${
                        isPrevMonthDisabled
                          ? "text-gray-300 cursor-not-allowed"
                          : "text-gray-600 hover:bg-white hover:text-blue-600 shadow-sm"
                      }`}
                      title="Previous Month"
                    >
                      <FaChevronLeft className="text-[10px]" />
                    </button>

                    <span className="text-xs font-bold text-gray-800 min-w-[110px] text-center">
                      {monthNames[month]} {year}
                    </span>

                    <button
                      onClick={() => handleMonthChange(1)}
                      className="p-1.5 rounded-lg text-gray-600 hover:bg-white hover:text-blue-600 shadow-sm transition-colors"
                      title="Next Month"
                    >
                      <FaChevronRight className="text-[10px]" />
                    </button>
                  </div>
                </div>

                {/* Week Headers */}
                <div className="grid grid-cols-7 gap-1.5 text-center mb-1">
                  {dayNames.map((d, index) => (
                    <span
                      key={d}
                      className={`text-[11px] font-bold py-1 ${
                        index === 0 ? "text-rose-400 font-extrabold" : "text-gray-400"
                      }`}
                    >
                      {d}
                    </span>
                  ))}
                </div>

                {/* Day Matrix */}
                <div className="grid grid-cols-7 gap-1.5 text-center">
                  {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                    <div key={`empty-${i}`} className="h-10 md:h-11" />
                  ))}

                  {Array.from({ length: daysInMonth }, (_, i) => {
                    const dayNum = i + 1;
                    const isPast =
                      year < currentYear ||
                      (year === currentYear && month < currentMonth) ||
                      (year === currentYear &&
                        month === currentMonth &&
                        dayNum < currentDate);
                    const closed = isDayClosed(year, month, dayNum);
                    const disabled = isPast || closed;
                    const isSelected = selectedDate === dayNum;
                    const isToday =
                      year === currentYear &&
                      month === currentMonth &&
                      dayNum === currentDate;

                    return (
                      <button
                        key={dayNum}
                        disabled={disabled}
                        onClick={() => handleDateClick(dayNum)}
                        className={`h-10 md:h-11 rounded-xl text-xs font-bold transition-all relative flex flex-col items-center justify-center ${
                          isSelected
                            ? "bg-blue-600 text-white shadow-md shadow-blue-600/30 scale-105"
                            : disabled
                            ? "text-gray-300 bg-transparent cursor-not-allowed opacity-40"
                            : "bg-white border border-gray-200 text-gray-800 hover:border-blue-500 hover:bg-blue-50/50 hover:text-blue-600"
                        }`}
                      >
                        <span>{dayNum}</span>
                        {isToday && !isSelected && (
                          <span className="w-1 h-1 bg-blue-600 rounded-full absolute bottom-1" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Section 2: Choose Time Slot */}
              <div className="pt-6 border-t border-gray-100">
                <h3 className="text-base font-bold text-gray-900 mb-1">
                  2. Select Time Slot
                </h3>
                <p className="text-xs text-gray-400 mb-4">
                  {selectedDate
                    ? `Available consultation slots for ${monthNames[month]} ${selectedDate}`
                    : "Please pick an appointment date above"}
                </p>

                {!selectedDate ? (
                  <div className="py-6 bg-slate-50 rounded-2xl border border-dashed border-gray-200 text-center text-xs text-gray-400 font-medium">
                    Select a date on the calendar to see available slots
                  </div>
                ) : availableTimeSlots.length === 0 ? (
                  <div className="py-6 bg-amber-50 rounded-2xl border border-dashed border-amber-200 text-center text-xs text-amber-800 font-medium">
                    No slots available for this day. Please select another date.
                  </div>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-48 overflow-y-auto pr-1">
                    {availableTimeSlots.map((slot) => {
                      const isSelected =
                        selectedTime.toLowerCase() === slot.toLowerCase();
                      return (
                        <button
                          key={slot}
                          onClick={() => setSelectedTime(slot.toLowerCase())}
                          className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all border flex items-center justify-center gap-1.5 ${
                            isSelected
                              ? "bg-blue-600 border-blue-600 text-white shadow-sm font-bold scale-[1.02]"
                              : "bg-white border-gray-200 text-gray-700 hover:border-blue-500 hover:bg-blue-50/50 hover:text-blue-600"
                          }`}
                        >
                          <FaClock className="text-[9px] opacity-70" />
                          <span>{slot}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Action Section */}
            <div className="pt-6 border-t border-gray-100 mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-gray-500">
                {formattedSelectedDate && selectedTime ? (
                  <p className="font-semibold text-gray-900 flex items-center gap-1.5">
                    <FaCheckCircle className="text-emerald-500" />
                    <span>
                      {formattedSelectedDate} at {selectedTime.toUpperCase()}
                    </span>
                  </p>
                ) : (
                  <p className="text-gray-400">Please select date and time</p>
                )}
              </div>

              <button
                onClick={proceedToPayment}
                disabled={!selectedDate || !selectedTime}
                className={`w-full sm:w-auto px-7 py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                  selectedDate && selectedTime
                    ? "bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-600/30 cursor-pointer transform hover:-translate-y-0.5"
                    : "bg-gray-100 text-gray-400 cursor-not-allowed"
                }`}
              >
                <span>Continue to Confirmation</span>
                <FaArrowRight className="text-[10px]" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookAppointmentForm;
