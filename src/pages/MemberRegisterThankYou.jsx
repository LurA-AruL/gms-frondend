import React from "react";
import { CheckCircle2 } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

export default function MemberRegisterThankYou() {
  const location = useLocation();
  const navigate = useNavigate();
  const member = location?.state?.member || {};

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="w-full max-w-lg bg-white p-8 rounded-xl shadow text-center">
        <div className="flex items-center justify-center mb-4">
          <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center">
            <CheckCircle2 size={36} className="text-green-600" />
          </div>
        </div>
        <h2 className="text-2xl font-bold mb-2">Thank you!</h2>
        <p className="text-gray-600 mb-6">
          Registration verified successfully.
        </p>
        {member?.name && (
          <div className="mb-4 text-sm text-gray-700 border rounded p-3 bg-gray-50">
            <strong>Member:</strong> {member.name} <br />
            {member.email && (
              <span>
                <strong>Email:</strong> {member.email}
              </span>
            )}
            {member.registerno && (
              <div className="mt-2 text-xs text-gray-500">
                Reg No: #{member.registerno}
              </div>
            )}
          </div>
        )}

        {/* <div className="flex gap-3 justify-center">
          <button
            className="px-6 py-2 rounded-md bg-indigo-600 text-white font-semibold"
            onClick={() => navigate("/members")}
          >
            Go to members
          </button>
          <button
            className="px-6 py-2 rounded-md border border-gray-300 text-gray-700"
            onClick={() => navigate("/dashboard")}
          >
            Go to dashboard
          </button>
        </div> */}
      </div>
    </div>
  );
}
