import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate, useParams, Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { FiSearch, FiX } from "react-icons/fi";
import { FaChevronLeft, FaStar } from "react-icons/fa";
import { BsChatSquareHeart } from "react-icons/bs";
import {
  getAllRatingOfDoctorSortBy,
  searchAllRatingOfDoctor,
} from "../../Utils/services/apis/User/RatingApi";
import { getDoctorServicesByIdApi } from "../../Utils/services/apis/CommonApi";
import { showAlert } from "../../redux/Slices/AlertToggleState";

const getInitials = (name = "") => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "P";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export default function ShowRatings() {
  const dispatch = useDispatch();
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const searchTimeoutRef = useRef(null);

  const queryParams = new URLSearchParams(location.search);
  const initialSort = queryParams.get("sortBy") === "oldest" ? "oldest" : "latest";
  const initialLimit = Math.max(parseInt(queryParams.get("limit"), 10) || 10, 10);

  const [doctorInfo, setDoctorInfo] = useState(null);
  const [averageRating, setAverageRating] = useState(null);

  const [reviews, setReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sortBy, setSortBy] = useState(initialSort);
  const [searchTerm, setSearchTerm] = useState("");
  const [limit, setLimit] = useState(initialLimit);
  const [hasMore, setHasMore] = useState(false);

  const fetchDoctorSummary = async () => {
    try {
      const res = await getDoctorServicesByIdApi(doctorId);
      if (res?.success && res?.data) {
        setDoctorInfo(res.data.doctorInfo || null);
        setAverageRating(
          typeof res.data.averageRating === "number" ? res.data.averageRating : null
        );
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchReviews = async (nextLimit = limit, nextSort = sortBy) => {
    try {
      setIsLoading(true);
      const res = await getAllRatingOfDoctorSortBy(doctorId, nextLimit, nextSort);
      if (res?.status && Array.isArray(res.data)) {
        setReviews(res.data);
        setHasMore(Boolean(res.hasMore));
      } else {
        setReviews([]);
        setHasMore(false);
      }
    } catch (error) {
      console.error(error);
      setReviews([]);
      setHasMore(false);
      dispatch(
        showAlert({
          message: error?.response?.data?.message || "Failed to load reviews",
          type: "failed",
        })
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchDoctorSummary();
  }, [doctorId]);

  useEffect(() => {
    if (searchTerm.trim() !== "") return;
    fetchReviews(limit, sortBy);
  }, [doctorId, limit, sortBy]);

  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  const handleSortChange = (e) => {
    const nextSort = e.target.value;
    setSortBy(nextSort);
    setSearchTerm("");
    navigate(`/show-ratings/${doctorId}?limit=${limit}&sortBy=${nextSort}`, {
      replace: true,
    });
  };

  const handleLoadMore = () => {
    const newLimit = limit + 10;
    setLimit(newLimit);
    navigate(`/show-ratings/${doctorId}?limit=${newLimit}&sortBy=${sortBy}`, {
      replace: true,
    });
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (value.trim() === "") {
      fetchReviews(limit, sortBy);
      return;
    }

    searchTimeoutRef.current = setTimeout(async () => {
      try {
        setIsLoading(true);
        const res = await searchAllRatingOfDoctor(doctorId, value.trim());
        if (res?.status && Array.isArray(res.data)) {
          setReviews(res.data);
          setHasMore(false);
        } else {
          setReviews([]);
          setHasMore(false);
        }
      } catch (error) {
        console.error(error);
        setReviews([]);
        setHasMore(false);
      } finally {
        setIsLoading(false);
      }
    }, 300);
  };

  const handleClearSearch = () => {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    setSearchTerm("");
    fetchReviews(limit, sortBy);
  };

  const handleBack = () => {
    if (window.history.length > 2) {
      navigate(-1);
    } else {
      navigate(`/doctor-details/${doctorId}`);
    }
  };

  // Compute star breakdown strictly from loaded reviews
  const starBreakdown = useMemo(() => {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach((item) => {
      const rounded = Math.min(5, Math.max(1, Math.round(Number(item.rating) || 0)));
      if (rounded >= 1 && rounded <= 5) {
        counts[rounded] += 1;
      }
    });
    return [5, 4, 3, 2, 1].map((star) => ({
      star,
      count: counts[star],
      percent: reviews.length > 0 ? Math.round((counts[star] / reviews.length) * 100) : 0,
    }));
  }, [reviews]);

  return (
    <div className="min-h-screen bg-slate-50/60 font-sans text-gray-800 pb-20 sm:pb-14 overflow-x-hidden">
      <div className="max-w-4xl mx-auto px-6 sm:px-4 pt-6 sm:pt-4">
        {/* Top Back Navigation */}
        <div className="flex items-center justify-between gap-3 mb-5 sm:mb-4">
          <button
            type="button"
            onClick={handleBack}
            className="cc-btn-lift inline-flex items-center gap-2 text-xs font-semibold text-gray-600 hover:text-blue-600 bg-white px-3.5 py-2 min-h-[38px] rounded-full border border-gray-200 shadow-xs cursor-pointer"
          >
            <FaChevronLeft className="text-[10px]" />
            <span>Back</span>
          </button>

          <Link
            to={`/doctor-details/${doctorId}`}
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 cc-underline"
          >
            View Doctor Profile
          </Link>
        </div>

        {/* Summary Header Card */}
        <div
          data-enter
          className="bg-white rounded-2xl border border-gray-200/90 shadow-xs p-6 sm:p-4 mb-6"
        >
          <div className="flex flex-row sm:flex-col items-center sm:items-start justify-between gap-6 sm:gap-4">
            {/* Doctor Identity */}
            <div className="flex items-center gap-4 min-w-0">
              {doctorInfo?.profileUrl ? (
                <img
                  src={doctorInfo.profileUrl}
                  alt={doctorInfo.name ? `Dr. ${doctorInfo.name}` : "Doctor"}
                  className="w-16 h-16 sm:w-14 sm:h-14 rounded-2xl object-cover object-top border border-gray-100 shrink-0 bg-slate-100"
                />
              ) : (
                <div className="w-16 h-16 sm:w-14 sm:h-14 rounded-2xl bg-blue-100 text-blue-600 font-bold text-lg flex items-center justify-center shrink-0">
                  {getInitials(doctorInfo?.name || "DR")}
                </div>
              )}

              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-0.5 flex items-center gap-1.5">
                  <BsChatSquareHeart />
                  <span>Patient Reviews</span>
                </p>
                <h1 className="text-2xl sm:text-xl font-bold text-gray-900 truncate">
                  {doctorInfo?.name ? `Dr. ${doctorInfo.name}` : "Doctor Reviews"}
                </h1>
                {doctorInfo?.specialization && (
                  <p className="text-xs text-gray-500 truncate mt-0.5">
                    {doctorInfo.specialization}
                  </p>
                )}
              </div>
            </div>

            {/* Average Score Box */}
            <div className="bg-slate-50 border border-gray-200/80 rounded-2xl px-5 py-3.5 sm:w-full flex sm:flex-row flex-col items-center sm:justify-between justify-center shrink-0 min-w-[130px]">
              <div className="flex items-center gap-1.5">
                <FaStar className="text-amber-400 text-lg" />
                <span className="text-2xl font-bold text-gray-900 tabular-nums">
                  {averageRating !== null ? averageRating.toFixed(1) : "—"}
                </span>
              </div>
              <span className="text-xs font-medium text-gray-500 mt-0.5 sm:mt-0">
                {reviews.length} {reviews.length === 1 ? "review" : "reviews"} shown
              </span>
            </div>
          </div>

          {/* Dynamic Rating Breakdown Bars */}
          {!isLoading && reviews.length > 0 && (
            <div className="mt-6 pt-5 border-t border-gray-100 space-y-2">
              {starBreakdown.map(({ star, count, percent }) => (
                <div key={star} className="flex items-center gap-3 text-xs">
                  <span className="w-8 font-semibold text-gray-700 inline-flex items-center gap-1 shrink-0 tabular-nums">
                    {star} <FaStar className="text-amber-400 text-[10px]" />
                  </span>
                  <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-400 rounded-full transition-[width] duration-300"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <span className="w-8 text-right text-gray-500 tabular-nums shrink-0">
                    {count}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Search & Sort Toolbar */}
        <div className="bg-white rounded-2xl border border-gray-200/90 shadow-xs p-4 sm:p-3 mb-5 flex flex-row sm:flex-col items-center gap-3">
          <div className="relative flex-1 w-full">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-base pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={handleSearchChange}
              placeholder="Search by patient name or comment..."
              aria-label="Search reviews"
              className="w-full min-h-[42px] bg-slate-50 border border-gray-200 rounded-xl pl-10 pr-10 py-2 text-sm text-gray-800 placeholder-gray-400 focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 transition-[border-color,box-shadow,background-color] duration-150"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Clear search"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-700"
              >
                <FiX className="text-base" />
              </button>
            )}
          </div>

          <select
            value={sortBy}
            name="sortBy"
            onChange={handleSortChange}
            aria-label="Sort reviews"
            className="w-44 sm:w-full min-h-[42px] bg-slate-50 border border-gray-200 rounded-xl px-3.5 py-2 text-sm font-medium text-gray-700 focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 cursor-pointer shrink-0"
          >
            <option value="latest">Latest Reviews</option>
            <option value="oldest">Oldest Reviews</option>
          </select>
        </div>

        {/* Reviews List */}
        {isLoading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((skeleton) => (
              <div
                key={skeleton}
                className="bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-4 animate-pulse"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-11 h-11 rounded-full bg-slate-200 shrink-0" />
                  <div className="space-y-2 flex-1">
                    <div className="h-3.5 w-32 bg-slate-200 rounded" />
                    <div className="h-3 w-20 bg-slate-100 rounded" />
                  </div>
                </div>
                <div className="h-3.5 w-full bg-slate-100 rounded mb-2" />
                <div className="h-3.5 w-4/5 bg-slate-100 rounded" />
              </div>
            ))}
          </div>
        ) : reviews.length > 0 ? (
          <div className="space-y-3.5">
            {reviews.map((item, index) => {
              const numericRating = Number(item.rating) || 0;
              const filledStars = Math.round(numericRating);
              const reviewerName = item.userName || "Verified Patient";

              return (
                <article
                  key={`${reviewerName}-${item.date || index}-${index}`}
                  className="cc-card-hover bg-white rounded-2xl border border-gray-200/90 p-5 sm:p-4 shadow-xs hover:border-blue-200"
                >
                  <div className="flex items-start gap-3.5">
                    {item.profileUrl ? (
                      <img
                        src={item.profileUrl}
                        alt={reviewerName}
                        className="w-11 h-11 sm:w-10 sm:h-10 rounded-full object-cover border border-gray-100 shrink-0"
                      />
                    ) : (
                      <div className="w-11 h-11 sm:w-10 sm:h-10 rounded-full bg-blue-100 text-blue-600 font-bold text-sm flex items-center justify-center shrink-0">
                        {getInitials(reviewerName)}
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-row sm:flex-col items-center sm:items-start justify-between gap-1 mb-1.5">
                        <h2 className="text-sm font-bold text-gray-900 truncate">
                          {reviewerName}
                        </h2>
                        {item.date && (
                          <span className="text-xs text-gray-400 shrink-0">
                            {item.date}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1 mb-2.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <FaStar
                            key={star}
                            className={`text-xs ${
                              star <= filledStars ? "text-amber-400" : "text-gray-200"
                            }`}
                          />
                        ))}
                        {numericRating > 0 && (
                          <span className="ml-1 text-xs font-semibold text-gray-600 tabular-nums">
                            {numericRating.toFixed(1)}
                          </span>
                        )}
                      </div>

                      {item.comment && (
                        <p className="text-sm sm:text-xs text-gray-700 leading-relaxed">
                          {item.comment}
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-gray-200/90 p-12 sm:p-8 text-center shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-2xl mx-auto mb-3 border border-blue-100">
              <BsChatSquareHeart />
            </div>
            <h3 className="text-base font-bold text-gray-900 mb-1">
              No reviews found
            </h3>
            <p className="text-xs text-gray-500 max-w-xs mx-auto mb-5">
              {searchTerm.trim()
                ? "Try clearing your search to view all patient reviews."
                : "No patient reviews have been posted for this doctor yet."}
            </p>
            {searchTerm.trim() && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="cc-btn-lift bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-5 py-2.5 min-h-[40px] rounded-xl"
              >
                Clear Search
              </button>
            )}
          </div>
        )}

        {/* Load More Button */}
        {hasMore && !isLoading && (
          <div className="flex justify-center mt-6">
            <button
              type="button"
              onClick={handleLoadMore}
              className="cc-btn-lift bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-7 py-3 min-h-[44px] sm:w-full rounded-xl shadow-xs"
            >
              Load More Reviews
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
