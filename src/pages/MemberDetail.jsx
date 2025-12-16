// src/pages/MemberDetail.jsx
import React from "react"; // ✔ Only 1 React import (fixed)
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { format } from "date-fns";

import {
  ArrowLeft,
  Mail,
  Phone,
  Calendar,
  DollarSign,
  Clock,
  User,
  CheckCircle,
} from "lucide-react";

import MainLayout from "../components/MainLayout";
import api from "../api";
import { formatCurrencyINR } from "../utils/formatCurrency";

// member data will be loaded from backend

export default function MemberDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [member, setMember] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const m = await api.getMember(id);
        if (!mounted) return;
        setMember(m);
      } catch (err) {
        console.error("Failed to load member", err);
        setMember(null);
      } finally {
        setLoading(false);
      }
    })();
    return () => (mounted = false);
  }, [id]);

  if (loading) {
    return (
      <MainLayout>
        <div className="p-8 text-center">Loading member…</div>
      </MainLayout>
    );
  }

  if (!member) {
    return (
      <MainLayout>
        <div className="p-8 text-center">
          <h2 className="text-2xl font-bold text-red-600">Member Not Found</h2>
          <button
            onClick={() => navigate("/members")}
            className="mt-4 text-orange-600 hover:underline"
          >
            ← Back to Members
          </button>
        </div>
      </MainLayout>
    );
  }

  const getMemberImage = (name) =>
    `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
      name
    )}`;

  const getStatusColor = () => {
    if (member.status === "new") return "bg-purple-100 text-purple-700";
    if (member.status === "active") return "bg-green-100 text-green-700";
    return "bg-red-100 text-red-700";
  };

  const getStatusText = () => {
    if (member.status === "new") return "New Member";
    if (member.status === "active") return "Active";
    return "Payment Due";
  };

  return (
    <MainLayout>
      <main className="lg:p-2 max-w-6xl mx-auto">
        {/* Back Button - navigate to origin if provided, otherwise go back */}
        {(() => {
          const origin = location?.state?.from;
          const originLabel =
            origin === "/unpaid"
              ? "Unpaid"
              : origin === "/members"
              ? "Members"
              : null;
          const handleBack = () => {
            if (origin) navigate(origin);
            else navigate(-1);
          };

          return (
            <div className="mb-6 flex items-center gap-3">
              <button
                onClick={handleBack}
                className="flex items-center gap-2 text-gray-600 hover:text-orange-600 transition"
              >
                <ArrowLeft size={20} />
                <span>{originLabel ? `Back to ${originLabel}` : "Back"}</span>
              </button>
            </div>
          );
        })()}

        {/* Profile Header */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
            <img
              src={member.profile_photo || getMemberImage(member.name)}
              alt={member.name}
              className="w-32 h-32 rounded-full ring-4 ring-orange-500 shadow-xl"
            />

            <div className="flex-1 text-center md:text-left">
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <span>{member.name}</span>
                {member.registerno && (
                  <span className="text-sm text-gray-500 px-3 py-1 rounded-lg border">
                    #{member.registerno}
                  </span>
                )}
              </h1>

              <div className="flex flex-wrap gap-3 mt-4 justify-center md:justify-start">
                {(() => {
                  const joined = new Date(
                    member.joined_at || member.joinDate || member.createdAt
                  );
                  const isNew =
                    Date.now() - joined.getTime() <= 7 * 24 * 60 * 60 * 1000;
                  return (
                    <>
                      <span
                        className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor()}`}
                      >
                        {getStatusText()}
                      </span>
                      {isNew && (
                        <span className="px-4 py-2 rounded-full text-sm font-semibold bg-purple-100 text-purple-700">
                          New
                        </span>
                      )}
                    </>
                  );
                })()}

                <span className="px-4 py-2 rounded-full bg-orange-100 text-orange-700 text-sm font-semibold">
                  {member.plan} Plan
                </span>
              </div>
            </div>

            <div className="text-center md:text-right">
              <p className="text-sm text-gray-600">Total Paid</p>
              <p className="text-4xl font-bold text-green-600">
                {formatCurrencyINR(member.totalPaid)}
              </p>
            </div>
          </div>

          {/* Contact Info */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10 pt-8 border-t">
            <div className="flex items-center gap-3">
              <Mail size={20} className="text-gray-500" />
              <div>
                <p className="text-sm text-gray-600">Email</p>
                <p className="font-medium">{member.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Phone size={20} className="text-gray-500" />
              <div>
                <p className="text-sm text-gray-600">Phone</p>
                <p className="font-medium">{member.phone}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Calendar size={20} className="text-gray-500" />
              <div>
                <p className="text-sm text-gray-600">Member Since</p>
                <p className="font-medium">
                  {format(
                    new Date(member.joined_at || member.joinDate),
                    "MMMM d, yyyy"
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Payment History */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-gradient-to-r from-orange-500 to-red-600 px-6 py-4">
            <h3 className="text-xl font-bold text-white flex items-center">
              <DollarSign size={24} className="mr-3" />
              Payment History
            </h3>
          </div>

          <div className="p-6">
            {member.payments.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <User size={48} className="mx-auto mb-4 text-gray-300" />
                <p>No payments recorded yet.</p>
                <p className="text-sm mt-2">This member just joined!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {member.payments.map((payment, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-5 rounded-xl border hover:bg-gray-50 transition"
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`p-3 rounded-full ${
                          payment.status === "Paid"
                            ? "bg-green-100"
                            : "bg-red-100"
                        }`}
                      >
                        {payment.status === "Paid" ? (
                          <CheckCircle size={20} className="text-green-600" />
                        ) : (
                          <Clock size={20} className="text-red-600" />
                        )}
                      </div>

                      <div>
                        <p className="font-semibold text-gray-900">
                          {payment.type}
                        </p>
                        <p className="text-sm text-gray-600">
                          {format(new Date(payment.date), "MMMM d, yyyy")}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <p
                        className={`text-2xl font-bold ${
                          payment.status === "Paid"
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {formatCurrencyINR(payment.amount)}
                      </p>
                      <span
                        className={`text-sm font-medium ${
                          payment.status === "Paid"
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {payment.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </MainLayout>
  );
}
