import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  FaChevronLeft,
  FaChevronRight,
  FaClock,
  FaCalendarAlt,
  FaHospital,
  FaArrowRight,
  FaCheckCircle,
  FaRedoAlt,
  FaInfoCircle,
} from "react-icons/fa";
import { MdVerified } from "react-icons/md";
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

const shortMonthNames = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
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

const parseSlotToMinutes = (slot = "") => {
  const match = String(slot).trim().match(/^(\d{1,2}):(\d{2})(?:\s*(am|pm))?$/i);
  if (!match) return null;
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const period = match[3]?.toLowerCase();
  if (period === "pm" && hours < 12) hours += 12;
  if (period === "am" && hours === 12) hours = 0;
  return hours * 60 + minutes;
};

const groupSlotsByPeriod = (slots = []) => {
  const morning = [];
  const afternoon = [];
  const evening = [];
  const other = [];

  slots.forEach((slot) => {
    const mins = parseSlotToMinutes(slot);
    if (mins === null) {
      other.push(slot);
    } else if (mins < 12 * 60) {
      morning.push(slot);
    } else if (mins < 17 * 60) {
      afternoon.push(slot);
    } else {
      evening.push(slot);
    }
  });

  if (other.length > 0 && morning.length === 0 && afternoon.length === 0 && evening.length === 0) {
    return [{ label: "Available Slots", slots }];
  }

  const groups = [];
  if (morning.length) groups.push({ label: "Morning", slots: morning });
  if (afternoon.length) groups.push({ label: "Afternoon", slots: afternoon });
  if (evening.length) groups.push({ label: "Evening", slots: evening });
  if (other.length) groups.push({ label: "Other Times", slots: other });
  return groups;
};

const BookAppointmentForm = () => {
  const nowRef = useMemo(() => {
    const now = new Date();
    return {
      year: now.getFullYear(),
      month: now.getMonth(),
      date: now.getDate(),
      timeInMinutes: now.getHours() * 60 + now.getMinutes(),
    };
  }, []);

  const {
    year: currentYear,
    month: currentMonth,
    date: currentDate,
    timeInMinutes: currentTimeInMinutes,
  } = nowRef;

  const [availableTimeSlots, setAvailableTimeSlots] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState("");
  const [month, setMonth] = useState(currentMonth);
  const [year, setYear] = useState(currentYear);
  const [duration, setDuration] = useState(30);

  // Loading & error states
  const [isLoadingService, setIsLoadingService] = useState(true);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [slotsError, setSlotsError] = useState("");
  const [imgError, setImgError] = useState(false);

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
      setIsLoadingService(true);
      try {
        dispatch(showLoader());
        const res = await getServiceByIdApi(id);
        if (res?.success && res?.data) {
          setServiceDetails(res.data.service || {});
          setDoctorDetails(res.data.doctor || res.data.service?.doctorId || {});
          setClinicDetails(res.data.service?.clinicId || {});
          setImgError(false);
          if (res.data.service?.duration) {
            setDuration(res.data.service.duration);
          }
        }
      } catch (error) {
        console.error("Error fetching service info:", error);
      } finally {
        setIsLoadingService(false);
        dispatch(hideLoader());
      }
    };

    if (id) {
      fetchServiceInfo();
    } else {
      setIsLoadingService(false);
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
    if (!id) return;
    const storedDate = getLocalStorage("selectedDate");
    const storedTime = getLocalStorage("selectedTime");

    if (storedDate && storedTime) {
      const [storedYear, storedMonth, storedDay] = storedDate
        .split("-")
        .map(Number);
      const storedTimeInMin = parseSlotToMinutes(storedTime);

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
        (isStoredDateToday &&
          storedTimeInMin !== null &&
          storedTimeInMin < currentTimeInMinutes)
      ) {
        removeLocalStorage("selectedDate");
        removeLocalStorage("selectedTime");
      } else {
        setSelectedDate(storedDay);
        setSelectedTime(storedTime);
        setMonth(storedMonth - 1);
        setYear(storedYear);

        const fetchStoredSlots = async () => {
          setIsLoadingSlots(true);
          setSlotsError("");
          try {
            const res = await getAvailableTimeSlotApi(id, storedDate);
            if (res?.status) {
              setDuration(res.duration || 30);
              setAvailableTimeSlots(res.availableTimeSlots || []);
            } else {
              setAvailableTimeSlots([]);
            }
          } catch (error) {
            setAvailableTimeSlots([]);
            setSlotsError(
              error.response?.data?.error ||
                "Please login to check available time slots."
            );
          } finally {
            setIsLoadingSlots(false);
          }
        };
        fetchStoredSlots();
      }
    }
  }, [currentYear, currentMonth, currentDate, currentTimeInMinutes, id]);

  const handleMonthChange = (increment) => {
    const rawMonth = month + increment;
    const newYear = year + (rawMonth < 0 ? -1 : rawMonth > 11 ? 1 : 0);
    const newMonth = (rawMonth + 12) % 12;

    if (
      newYear < currentYear ||
      (newYear === currentYear && newMonth < currentMonth)
    ) {
      return;
    }

    setMonth(newMonth);
    setYear(newYear);
    setSelectedDate(null);
    setAvailableTimeSlots([]);
    setSelectedTime("");
    setSlotsError("");
  };

  const fetchSlotsForDay = async (targetYear, targetMonth, targetDate) => {
    const selectedFullDate = `${targetYear}-${String(targetMonth + 1).padStart(
      2,
      "0"
    )}-${String(targetDate).padStart(2, "0")}`;

    setIsLoadingSlots(true);
    setSlotsError("");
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
      const message =
        error.response?.data?.error ||
        "Please login to check available time slots.";
      setSlotsError(message);
      setAvailableTimeSlots([]);
      dispatch(
        showAlert({
          message,
          type: "failed",
        })
      );
    } finally {
      setIsLoadingSlots(false);
      dispatch(hideLoader());
    }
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
          message:
            "The doctor / clinic is closed on this day. Please select an available working day.",
          type: "warning",
        })
      );
      return;
    }

    setSelectedDate(date);
    setSelectedTime("");
    await fetchSlotsForDay(year, month, date);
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

  const isPrevMonthDisabled = month === currentMonth && year === currentYear;

  const formattedSelectedDate = selectedDate
    ? new Date(year, month, selectedDate).toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  const compactSelectedDate = selectedDate
    ? `${shortMonthNames[month]} ${selectedDate}`
    : null;

  const clinicLocationText = [clinicDetails?.address, clinicDetails?.city]
    .filter(Boolean)
    .join(", ");

  const openDaysSummary = useMemo(() => {
    if (!clinicDetails?.day || !Array.isArray(clinicDetails.day)) return null;
    const openDays = clinicDetails.day.filter(
      (d) => d?.status && d.status.toLowerCase() !== "closed"
    );
    if (!openDays.length) return null;
    if (openDays.length === 7) return "Open all 7 days";
    return openDays
      .map((d) => (d.name || "").slice(0, 3))
      .filter(Boolean)
      .join(", ");
  }, [clinicDetails]);

  const slotGroups = useMemo(
    () => groupSlotsByPeriod(availableTimeSlots),
    [availableTimeSlots]
  );

  const canProceed = Boolean(selectedDate && selectedTime);

  return (
    <div className="min-h-screen bg-[#f4f7fb] font-sans text-gray-800 py-8 px-6 md:py-6 md:px-4 sm:py-4 sm:px-3 sm:pb-28">
      <div className="max-w-5xl mx-auto">
        {/* Top Header Bar with Step Indicator */}
        <div
          data-enter
          className="mb-6 sm:mb-4 flex items-center justify-between gap-4 sm:gap-2"
        >
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="cc-btn-lift inline-flex items-center gap-2 text-xs font-semibold text-gray-600 hover:text-blue-600 bg-white px-4 py-2.5 sm:px-3 sm:py-2 rounded-xl border border-gray-200 shadow-sm shrink-0"
          >
            <FaChevronLeft className="text-[10px]" />
            <span className="sm:hidden">Back to Doctors</span>
            <span className="hidden sm:inline">Back</span>
          </button>

          {/* Compact 2-Step Indicator */}
          <div className="flex items-center gap-2 sm:gap-1.5 text-xs sm:text-[11px] font-semibold">
            <div className="flex items-center gap-1.5 text-blue-600 bg-white px-3 py-1.5 sm:px-2.5 sm:py-1 rounded-full border border-blue-200 shadow-sm">
              <span className="w-5 h-5 sm:w-4 sm:h-4 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                1
              </span>
              <span>Date &amp; Slot</span>
            </div>
            <div className="w-6 sm:w-3 h-[2px] bg-gray-200 rounded-full" />
            <div className="flex items-center gap-1.5 text-gray-400 px-2 py-1.5 sm:px-1.5 sm:py-1">
              <span className="w-5 h-5 sm:w-4 sm:h-4 rounded-full bg-gray-200 text-gray-500 text-[10px] font-bold flex items-center justify-center shrink-0">
                2
              </span>
              <span className="sm:hidden">Confirm</span>
            </div>
          </div>
        </div>

        {/* Main Unified Booking Console (Desktop-first: 12 cols -> tablet/mobile 1 col) */}
        <div
          data-enter="2"
          className="bg-white rounded-3xl sm:rounded-2xl border border-gray-200/90 shadow-sm overflow-hidden grid grid-cols-12 lg:grid-cols-1"
        >
          {/* Left Column: Doctor Profile & Consultation Overview */}
          <div className="col-span-5 lg:col-span-1 bg-slate-50/70 p-7 md:p-6 sm:p-4 border-r border-gray-200 lg:border-r-0 lg:border-b flex flex-col justify-between gap-6 sm:gap-4">
            <div className="space-y-5 sm:space-y-4">
              {/* Doctor Card */}
              {isLoadingService ? (
                <div className="flex items-center gap-4 animate-pulse">
                  <div className="w-20 h-20 sm:w-16 sm:h-16 rounded-2xl bg-gray-200 shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-5 bg-gray-200 rounded-lg w-3/4" />
                    <div className="h-3.5 bg-gray-200 rounded-lg w-1/2" />
                    <div className="h-4 bg-gray-200 rounded-full w-24" />
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-4 sm:gap-3.5">
                  <div className="relative shrink-0">
                    {doctorDetails?.profileUrl && !imgError ? (
                      <img
                        src={doctorDetails.profileUrl}
                        alt={formatDoctorName(doctorDetails?.name)}
                        onError={() => setImgError(true)}
                        className="w-20 h-20 sm:w-16 sm:h-16 rounded-2xl object-cover object-top ring-2 ring-white shadow-sm border border-gray-200 bg-white"
                      />
                    ) : (
                      <div className="w-20 h-20 sm:w-16 sm:h-16 rounded-2xl bg-blue-100 text-blue-600 font-bold text-xl sm:text-lg flex items-center justify-center ring-2 ring-white shadow-sm border border-blue-200/70">
                        {getInitials(doctorDetails?.name)}
                      </div>
                    )}
                    <span
                      className="absolute -bottom-1 -right-1 bg-blue-600 text-white p-1 rounded-full border-2 border-white shadow-sm"
                      title="Verified Specialist"
                    >
                      <MdVerified className="text-xs sm:text-[10px]" />
                    </span>
                  </div>

                  <div className="min-w-0">
                    <h1 className="text-xl sm:text-lg font-bold text-gray-900 leading-tight truncate">
                      {formatDoctorName(doctorDetails?.name)}
                    </h1>
                    {(doctorDetails?.specialization ||
                      serviceDetails?.specialty) && (
                      <p className="text-xs font-semibold text-blue-600 mt-1 truncate">
                        {doctorDetails?.specialization ||
                          serviceDetails?.specialty}
                      </p>
                    )}
                    {doctorDetails?.degree && (
                      <p className="text-[11px] text-gray-500 font-medium mt-0.5 truncate">
                        {doctorDetails.degree}
                      </p>
                    )}
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/70 mt-2">
                      Verified Specialist
                    </span>
                  </div>
                </div>
              )}

              {/* Clinic & Consultation Box */}
              <div className="bg-white rounded-2xl p-4 sm:p-3.5 border border-gray-200/80 shadow-sm space-y-3">
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 mt-0.5">
                    <FaHospital className="text-sm" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-gray-900 leading-snug">
                      {clinicDetails?.name || "Tricity Specialist Clinic"}
                    </p>
                    <p className="text-[11px] text-gray-500 mt-0.5 leading-relaxed">
                      {clinicLocationText || "Chandigarh"}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-gray-100 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-gray-500 shrink-0">Treatment</span>
                    <span className="font-bold text-gray-800 text-right truncate">
                      {serviceDetails?.treatmentName || "Consultation"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-gray-500 shrink-0">Duration</span>
                    <span className="font-bold text-gray-800 tabular-nums">
                      {duration} mins
                    </span>
                  </div>

                  {openDaysSummary && (
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-gray-500 shrink-0">Clinic Days</span>
                      <span className="font-semibold text-gray-700 text-right">
                        {openDaysSummary}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Fee & Instant Confirmation Card */}
            <div className="bg-white rounded-2xl p-4 sm:p-3.5 border border-gray-200/80 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
                    Consultation Fee
                  </span>
                  <span className="text-2xl sm:text-xl font-extrabold text-blue-600 tabular-nums">
                    ₹{serviceDetails?.fees || 0}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2.5 py-1.5 rounded-full border border-emerald-200/70 shrink-0">
                  <FaCheckCircle className="text-[10px]" />
                  Instant Confirmation
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Calendar & Slot Picker */}
          <div className="col-span-7 lg:col-span-1 p-7 md:p-6 sm:p-4 flex flex-col justify-between">
            <div>
              {/* Section 1: Choose Date */}
              <div className="mb-7 sm:mb-6">
                <div className="flex items-center justify-between gap-3 mb-4 sm:flex-col sm:items-stretch">
                  <div>
                    <h2 className="text-base sm:text-sm font-bold text-gray-900 flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 text-xs font-bold flex items-center justify-center shrink-0">
                        1
                      </span>
                      Select Appointment Date
                    </h2>
                    <p className="text-xs text-gray-400 mt-0.5 pl-8">
                      Choose an available day on the calendar
                    </p>
                  </div>

                  {/* Month Navigator */}
                  <div className="flex items-center justify-between gap-1 bg-slate-50 p-1 rounded-xl border border-gray-200 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleMonthChange(-1)}
                      disabled={isPrevMonthDisabled}
                      aria-label="Previous month"
                      className={`p-2 sm:p-1.5 rounded-lg transition-colors duration-150 ${
                        isPrevMonthDisabled
                          ? "text-gray-300 cursor-not-allowed"
                          : "text-gray-600 hover:bg-white hover:text-blue-600 hover:shadow-sm"
                      }`}
                    >
                      <FaChevronLeft className="text-[11px]" />
                    </button>

                    <span className="text-xs font-bold text-gray-800 min-w-[116px] text-center select-none">
                      {monthNames[month]} {year}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleMonthChange(1)}
                      aria-label="Next month"
                      className="p-2 sm:p-1.5 rounded-lg text-gray-600 hover:bg-white hover:text-blue-600 hover:shadow-sm transition-colors duration-150"
                    >
                      <FaChevronRight className="text-[11px]" />
                    </button>
                  </div>
                </div>

                {/* Week Headers */}
                <div className="grid grid-cols-7 gap-2 sm:gap-1 text-center mb-1.5">
                  {dayNames.map((d, index) => (
                    <span
                      key={d}
                      className={`text-[11px] sm:text-[10px] font-bold py-1 uppercase tracking-wide ${
                        index === 0 ? "text-rose-400" : "text-gray-400"
                      }`}
                    >
                      {d}
                    </span>
                  ))}
                </div>

                {/* Day Matrix */}
                <div className="grid grid-cols-7 gap-2 sm:gap-1 text-center">
                  {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                    <div
                      key={`empty-${i}`}
                      className="h-11 md:h-10 sm:h-9"
                      aria-hidden="true"
                    />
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
                        type="button"
                        key={dayNum}
                        disabled={disabled}
                        onClick={() => handleDateClick(dayNum)}
                        aria-label={`${dayNum} ${monthNames[month]} ${year}${
                          closed ? " (Closed)" : isPast ? " (Past)" : ""
                        }`}
                        aria-pressed={isSelected}
                        className={`h-11 md:h-10 sm:h-9 rounded-xl sm:rounded-lg text-xs font-bold transition-all duration-150 ease-out relative flex flex-col items-center justify-center tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 ${
                          isSelected
                            ? "bg-blue-600 text-white shadow-md shadow-blue-600/25 scale-[1.03]"
                            : disabled
                            ? "text-gray-300 bg-gray-50/50 cursor-not-allowed"
                            : "bg-white border border-gray-200 text-gray-800 hover:border-blue-500 hover:bg-blue-50/60 hover:text-blue-600 active:scale-95"
                        } ${
                          isToday && !isSelected
                            ? "border-blue-300 text-blue-700"
                            : ""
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

                {/* Calendar Legend */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-3.5 text-[11px] sm:text-[10px] text-gray-500 font-medium">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded bg-blue-600 inline-block" />
                    Selected
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded border border-blue-400 bg-white inline-flex items-center justify-center">
                      <span className="w-1 h-1 rounded-full bg-blue-600" />
                    </span>
                    Today
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded border border-gray-200 bg-white inline-block" />
                    Available
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded bg-gray-100 border border-gray-200/70 inline-block" />
                    Closed / Past
                  </span>
                </div>
              </div>

              {/* Section 2: Choose Time Slot */}
              <div className="pt-6 sm:pt-5 border-t border-gray-100">
                <div className="flex items-start justify-between gap-2 mb-4">
                  <div>
                    <h2 className="text-base sm:text-sm font-bold text-gray-900 flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-blue-50 text-blue-600 text-xs font-bold flex items-center justify-center shrink-0">
                        2
                      </span>
                      Select Time Slot
                    </h2>
                    <p className="text-xs text-gray-400 mt-0.5 pl-8">
                      {selectedDate
                        ? `Available slots for ${formattedSelectedDate}`
                        : "Pick an appointment date above to view slots"}
                    </p>
                  </div>
                  {selectedDate &&
                    !isLoadingSlots &&
                    availableTimeSlots.length > 0 && (
                      <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100 shrink-0 tabular-nums">
                        {availableTimeSlots.length} open
                      </span>
                    )}
                </div>

                {!selectedDate ? (
                  <div className="py-8 sm:py-6 px-4 bg-slate-50 rounded-2xl border border-dashed border-gray-200 text-center flex flex-col items-center gap-2">
                    <FaCalendarAlt className="text-gray-300 text-xl" />
                    <p className="text-xs text-gray-500 font-medium">
                      Select an available date on the calendar to see time slots
                    </p>
                  </div>
                ) : isLoadingSlots ? (
                  <div className="grid grid-cols-4 md:grid-cols-3 sm:grid-cols-2 gap-2.5 sm:gap-2">
                    {Array.from({ length: 8 }).map((_, idx) => (
                      <div
                        key={`slot-skel-${idx}`}
                        className="h-10 rounded-xl bg-gray-100 animate-pulse"
                      />
                    ))}
                  </div>
                ) : slotsError ? (
                  <div className="py-6 px-4 bg-rose-50/70 rounded-2xl border border-rose-200/80 text-center flex flex-col items-center gap-2.5">
                    <FaInfoCircle className="text-rose-500 text-lg" />
                    <p className="text-xs text-rose-700 font-medium max-w-sm">
                      {slotsError}
                    </p>
                    <button
                      type="button"
                      onClick={() => fetchSlotsForDay(year, month, selectedDate)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 bg-white px-3.5 py-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 transition-colors"
                    >
                      <FaRedoAlt className="text-[10px]" />
                      Try Again
                    </button>
                  </div>
                ) : availableTimeSlots.length === 0 ? (
                  <div className="py-7 px-4 bg-amber-50/80 rounded-2xl border border-dashed border-amber-200 text-center flex flex-col items-center gap-1.5">
                    <FaClock className="text-amber-500 text-lg" />
                    <p className="text-xs text-amber-800 font-semibold">
                      No slots available for this day
                    </p>
                    <p className="text-[11px] text-amber-700/80">
                      Please select another working date from the calendar.
                    </p>
                  </div>
                ) : (
                  <div className="cc-panel-enter space-y-4 max-h-64 overflow-y-auto pr-1">
                    {slotGroups.map((group) => (
                      <div key={group.label}>
                        {slotGroups.length > 1 && (
                          <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-2">
                            {group.label}
                          </p>
                        )}
                        <div className="grid grid-cols-4 md:grid-cols-3 sm:grid-cols-2 gap-2.5 sm:gap-2">
                          {group.slots.map((slot) => {
                            const isSelected =
                              selectedTime.toLowerCase() === slot.toLowerCase();
                            return (
                              <button
                                type="button"
                                key={slot}
                                onClick={() =>
                                  setSelectedTime(slot.toLowerCase())
                                }
                                aria-pressed={isSelected}
                                className={`py-2.5 px-2 rounded-xl text-xs font-bold transition-all duration-150 ease-out border flex items-center justify-center gap-1.5 tabular-nums whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 ${
                                  isSelected
                                    ? "bg-blue-600 border-blue-600 text-white shadow-sm shadow-blue-600/20"
                                    : "bg-white border-gray-200 text-gray-700 hover:border-blue-500 hover:bg-blue-50/60 hover:text-blue-600 active:scale-[0.97]"
                                }`}
                              >
                                {isSelected ? (
                                  <FaCheckCircle className="text-[10px] shrink-0" />
                                ) : (
                                  <FaClock className="text-[10px] opacity-60 shrink-0" />
                                )}
                                <span>{slot}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Desktop & Tablet Bottom Action Section */}
            <div className="sm:hidden pt-6 border-t border-gray-100 mt-6 flex items-center justify-between gap-4">
              <div className="text-xs min-w-0">
                {canProceed ? (
                  <div className="flex items-center gap-2 text-gray-900 font-semibold">
                    <FaCheckCircle className="text-emerald-500 shrink-0" />
                    <span className="truncate">
                      {formattedSelectedDate} at {selectedTime.toUpperCase()}
                    </span>
                  </div>
                ) : (
                  <p className="text-gray-400 font-medium">
                    Select both a date and time slot to continue
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={proceedToPayment}
                disabled={!canProceed}
                className={`px-6 py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all duration-150 ease-out shrink-0 ${
                  canProceed
                    ? "cc-btn-lift bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-600/25 cursor-pointer"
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

      {/* Sticky Mobile Action Bar (only on <=639px) */}
      <div className="hidden sm:flex fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200 px-4 py-3 items-center justify-between gap-3 shadow-[0_-4px_20px_rgba(15,23,42,0.06)]">
        <div className="min-w-0">
          {canProceed ? (
            <>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-emerald-600">
                Selected Slot
              </p>
              <p className="text-xs font-bold text-gray-900 truncate tabular-nums">
                {compactSelectedDate} • {selectedTime.toUpperCase()}
              </p>
            </>
          ) : (
            <>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                Consultation Fee
              </p>
              <p className="text-sm font-extrabold text-blue-600 tabular-nums">
                ₹{serviceDetails?.fees || 0}
              </p>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={proceedToPayment}
          disabled={!canProceed}
          className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all duration-150 shrink-0 ${
            canProceed
              ? "bg-blue-600 active:bg-blue-700 text-white shadow-md shadow-blue-600/25"
              : "bg-gray-100 text-gray-400 cursor-not-allowed"
          }`}
        >
          <span>Continue</span>
          <FaArrowRight className="text-[10px]" />
        </button>
      </div>
    </div>
  );
};

export default BookAppointmentForm;
