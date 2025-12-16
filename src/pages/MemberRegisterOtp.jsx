import React, { useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../api";
import { useToast } from "../components/ToastProvider";

export default function MemberRegisterOtp() {
  const location = useLocation();
  const navigate = useNavigate();
  const memberId = location?.state?.memberId;
  const email = location?.state?.email;
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const inputsRef = useRef([]);

  const handleChange = (value, index) => {
    if (!/^\d*$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      inputsRef.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputsRef.current[index - 1].focus();
    }
  };

  const [isVerifying, setIsVerifying] = useState(false);
  const [message, setMessage] = useState(null);
  const { showToast } = useToast();
  const [isResending, setIsResending] = useState(false);

  const handleSubmit = async () => {
    const finalOtp = otp.join("");
    if (finalOtp.length !== 6) {
      setMessage({ type: "error", text: "Enter a valid 6-digit OTP" });
      return;
    }
    if (!memberId) {
      setMessage({ type: "error", text: "Missing member information" });
      return;
    }
    setIsVerifying(true);
    setMessage(null);
    try {
      await api.verifyOtp(memberId, finalOtp);
      showToast("OTP verified — registration complete", "success");
      // navigate to a thank-you page with some member info
      setTimeout(() => {
        navigate("/members/register-otp/thankyou", {
          state: {
            member: {
              name: location?.state?.name,
              email: location?.state?.email,
              registerno: location?.state?.registerno,
            },
          },
        });
      }, 700);
    } catch (err) {
      console.error(err);
      setMessage({
        type: "error",
        text: err?.message || "Failed to verify code",
      });
      showToast(err?.message || "Failed to verify code", "error");
    } finally {
      setIsVerifying(false);
    }
  };

  async function handleResend() {
    if (!memberId) {
      setMessage({ type: "error", text: "Missing member information" });
      return;
    }
    setIsResending(true);
    setMessage(null);
    try {
      const resp = await api.sendOtp(memberId);
      showToast("OTP resent to " + (email || "provided email"), "success");
      // debug code (only in non-prod when backend returns debug code)
      if (resp?.debug?.code) {
        setMessage((m) => ({
          type: "success",
          text: `OTP resent — debug code: ${resp.debug.code}`,
        }));
        showToast(`Debug OTP: ${resp.debug.code}`, "info", 6000);
      }
    } catch (err) {
      console.error(err);
      setMessage({
        type: "error",
        text: err?.message || "Failed to resend OTP",
      });
      showToast(err?.message || "Failed to resend OTP", "error");
    } finally {
      setIsResending(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="w-full max-w-md bg-white p-6 rounded-xl shadow">
        <h2 className="text-2xl font-bold text-center mb-4">Verify OTP</h2>
        <p className="text-center text-gray-600 mb-6">
          Enter the 6-digit code sent to{" "}
          {email ? <strong>{email}</strong> : "the member email"}
        </p>

        {message && (
          <div
            className={`mb-3 text-center ${
              message.type === "error" ? "text-red-600" : "text-green-700"
            }`}
          >
            {message.text}
          </div>
        )}

        <div className="flex justify-between gap-2 mb-6">
          {otp.map((digit, i) => (
            <input
              key={i}
              type="text"
              maxLength="1"
              value={digit}
              ref={(el) => (inputsRef.current[i] = el)}
              onChange={(e) => handleChange(e.target.value, i)}
              onKeyDown={(e) => handleKeyDown(e, i)}
              className="w-12 h-14 text-center text-xl font-semibold border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          ))}
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleSubmit}
            disabled={isVerifying}
            className="flex-1 py-3 bg-indigo-600 text-white rounded-lg font-semibold shadow disabled:opacity-50"
          >
            {isVerifying ? "Verifying..." : "Verify OTP"}
          </button>
          <button
            onClick={handleResend}
            disabled={isResending}
            className="flex-1 py-3 border border-gray-300 rounded-lg font-semibold disabled:opacity-50"
          >
            {isResending ? "Resending..." : "Resend OTP"}
          </button>
        </div>
      </div>
    </div>
  );
}
