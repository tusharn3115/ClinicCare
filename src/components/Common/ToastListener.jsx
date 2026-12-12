import React, { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import toast, { Toaster } from "react-hot-toast";
import { hideAlert } from "../../redux/Slices/AlertToggleState";

const ToastListener = () => {
  const dispatch = useDispatch();
  const { isVisible, message, alertType } = useSelector((state) => state.alert);

  useEffect(() => {
    if (isVisible && message) {
      const toastOptions = {
        id: message, // prevent duplicate toasts
      };

      if (alertType === "success") {
        toast.success(message, toastOptions);
      } else if (alertType === "failed" || alertType === "error") {
        toast.error(message, toastOptions);
      } else if (alertType === "warning") {
        toast(message, {
          ...toastOptions,
          icon: "⚠️",
          style: {
            border: "1px solid #f59e0b",
            background: "#1e293b",
            color: "#fef3c7",
          },
        });
      } else {
        toast(message, toastOptions);
      }

      // Reset alert state in redux
      dispatch(hideAlert());
    }
  }, [isVisible, message, alertType, dispatch]);

  return (
    <Toaster
      position="top-right"
      reverseOrder={false}
      gutter={8}
      toastOptions={{
        duration: 4000,
        style: {
          background: "#0f172a",
          color: "#ffffff",
          borderRadius: "16px",
          padding: "14px 20px",
          fontSize: "13px",
          fontWeight: "600",
          boxShadow: "0 20px 35px -10px rgba(0, 0, 0, 0.4), 0 0 1px 1px rgba(255, 255, 255, 0.1)",
          border: "1px solid rgba(255, 255, 255, 0.08)",
        },
        success: {
          iconTheme: {
            primary: "#10b981",
            secondary: "#ffffff",
          },
          style: {
            border: "1px solid rgba(16, 185, 129, 0.3)",
          },
        },
        error: {
          iconTheme: {
            primary: "#f43f5e",
            secondary: "#ffffff",
          },
          style: {
            border: "1px solid rgba(244, 63, 94, 0.3)",
          },
        },
      }}
    />
  );
};

export default ToastListener;
