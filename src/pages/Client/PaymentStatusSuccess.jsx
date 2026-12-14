import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FaCheck, FaCopy } from "react-icons/fa";
import { BsCheckCircleFill } from "react-icons/bs";
import { removeLocalStorage } from "../../Utils/LocalStorage";

const PaymentStatusSuccess = () => {
  const { id: transactionId } = useParams();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    const timer = setTimeout(() => {
      removeLocalStorage("selectedDate");
      removeLocalStorage("selectedDuration");
      removeLocalStorage("selectedTime");
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      navigate(0);
    };

    window.history.pushState(null, document.title, window.location.href);
    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [navigate]);

  const handleCopyTxnId = async () => {
    if (!transactionId) return;
    try {
      await navigator.clipboard.writeText(transactionId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f7fb] flex items-center justify-center px-6 sm:px-4 py-10">
      <div
        data-enter
        className="w-full max-w-md bg-white rounded-2xl border border-slate-200/90 shadow-sm p-8 sm:p-6 text-center"
      >
        <div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-5">
          <BsCheckCircleFill className="text-3xl" />
        </div>

        <h1 className="text-xl sm:text-lg font-bold text-slate-900">
          Payment Successful
        </h1>
        <p className="text-sm sm:text-xs text-slate-500 mt-1.5 leading-relaxed">
          Your appointment has been confirmed.
        </p>

        {transactionId && (
          <div className="mt-6 flex items-center justify-between gap-2 bg-slate-50 border border-slate-200/80 rounded-xl px-3.5 py-2.5 text-left">
            <div className="min-w-0">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 block">
                Transaction ID
              </span>
              <span className="text-xs font-mono font-semibold text-slate-800 block truncate">
                {transactionId}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopyTxnId}
              aria-label="Copy transaction ID"
              className="p-2 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-white transition-colors shrink-0 cursor-pointer"
            >
              {copied ? (
                <FaCheck className="text-emerald-600 text-xs" />
              ) : (
                <FaCopy className="text-xs" />
              )}
            </button>
          </div>
        )}

        <div className="mt-6 flex flex-row sm:flex-col gap-2.5">
          <button
            type="button"
            onClick={() => navigate("/user/user-appointment")}
            className="cc-btn-lift flex-1 sm:w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 px-4 rounded-xl text-xs font-semibold cursor-pointer"
          >
            My Appointments
          </button>
          <button
            type="button"
            onClick={() => navigate("/")}
            className="cc-btn-lift flex-1 sm:w-full bg-white hover:bg-slate-50 text-slate-700 py-2.5 px-4 rounded-xl text-xs font-semibold border border-slate-200 cursor-pointer"
          >
            Home
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentStatusSuccess;
