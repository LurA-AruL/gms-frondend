import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { X, ArrowRight, Search } from "lucide-react";
import MainLayout from "../components/MainLayout";
import PaymentModal from "../components/PaymentModal";
import { formatCurrencyINR } from "../utils/formatCurrency";

const ImageModal = ({ isOpen, imageSrc, memberName, onClose }) => {
  if (!isOpen) return null;
  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="relative max-w-4xl max-h-full"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute -top-12 right-0 text-white hover:text-gray-300 p-2"
          aria-label="Close image modal"
        >
          <X size={36} />
        </button>
        <img
          src={imageSrc}
          alt={memberName}
          className="max-w-full max-h-screen rounded-xl shadow-2xl object-contain"
        />
        <p className="text-center text-white text-lg mt-6 font-semibold">
          {memberName}
        </p>
      </div>
    </div>
  );
};

import api from "../api";
import { useToast } from "../components/ToastProvider";

export default function Unpaid() {
  const [selectedImage, setSelectedImage] = useState(null);
  const [paymentMember, setPaymentMember] = useState(null);
  const { showToast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  const getMemberImage = (name) =>
    `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
      name
    )}`;

  const openImage = (src, name) => setSelectedImage({ src, name });
  const closeImage = () => setSelectedImage(null);
  const openPayment = (member) => setPaymentMember(member);
  const closePayment = () => setPaymentMember(null);

  const [allMembers, setAllMembers] = useState([]);
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        const results = await api.getMembers({ status: "unpaid" });
        if (!mounted) return;
        const normalized = results.map((m) => {
          const joined = new Date(m.joined_at || m.joinDate || m.createdAt);
          const isNew =
            Date.now() - joined.getTime() <= 7 * 24 * 60 * 60 * 1000;
          return {
            id: m._id || m.id,
            name: m.name || m.full_name || m.email,
            phone: m.phone || "",
            joinDate: m.joined_at || m.joinDate || m.createdAt,
            plan: m.plan || "",
            status: m.status || "unpaid",
            lastPaid:
              m.payments && m.payments.length
                ? m.payments[m.payments.length - 1].date
                : undefined,
            dueAmount: m.dueAmount || 0,
            isNew,
          };
        });
        setAllMembers(normalized);
      } catch (err) {
        console.error("Failed to load unpaid members", err);
      } finally {
        setLoading(false);
      }
    })();
    return () => (mounted = false);
  }, []);

  const filteredMembers = useMemo(() => {
    return allMembers.filter((member) => {
      const matchesSearch =
        member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.phone.includes(searchTerm);
      return matchesSearch;
    });
  }, [searchTerm, allMembers]);

  const handleMemberClick = (memberId) => {
    const member = allMembers.find((m) => m.id === memberId);
    navigate(`/members/${memberId}`, { state: { member, from: "/unpaid" } });
  };

  return (
    <MainLayout title="Unpaid Members">
      <main className="lg:px-2 max-w-7xl mx-auto">
        <div className="mb-4">
          <div className="sticky top-0 z-20 py-3">
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                size={18}
              />
              <input
                type="text"
                placeholder="Search unpaid members..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 p-1"
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Showing unpaid members only; search above filters results */}
          </div>

          <p className="text-xs text-gray-600 mt-2">
            Showing <strong>{filteredMembers.length}</strong> unpaid members
          </p>
        </div>

        <div className="space-y-3">
          {filteredMembers.length === 0 ? (
            <div className="col-span-full text-center py-12 text-gray-500">
              <p className="text-lg">No unpaid members found.</p>
            </div>
          ) : loading ? (
            <div className="col-span-full text-center py-12 text-gray-500">
              Loading…
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredMembers.map((member) => (
                <div
                  key={member.id}
                  onClick={() => handleMemberClick(member.id)}
                  className="group bg-white rounded-xl shadow-sm hover:shadow-md transition-all cursor-pointer border border-gray-200 p-4 flex items-start gap-4"
                >
                  <img
                    src={member.profile_photo || getMemberImage(member.name)}
                    alt={member.name}
                    className="w-16 h-16 rounded-full ring-2 ring-orange-200 object-cover flex-shrink-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      openImage(
                        member.profile_photo || getMemberImage(member.name),
                        member.name
                      );
                    }}
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-bold text-gray-900 text-sm truncate">
                          {member.name}
                        </h3>
                        <p className="text-xs text-gray-500 truncate">
                          {member.phone}
                        </p>
                      </div>

                      <div className="hidden sm:flex sm:flex-col sm:items-end">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                            member.status === "active"
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {member.status.charAt(0).toUpperCase() +
                            member.status.slice(1)}
                        </span>
                        {member.isNew && (
                          <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-700">
                            New
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-2 text-xs space-y-1">
                      <p className="flex justify-between text-gray-600">
                        <span>Plan</span>
                        <span className="font-medium text-orange-600">
                          {member.plan}
                        </span>
                      </p>

                      {member.status === "new" && member.joinDate && (
                        <p className="flex justify-between">
                          <span className="text-gray-600">Joined</span>
                          <span className="text-purple-600 font-medium">
                            {format(new Date(member.joinDate), "MMM d")}
                          </span>
                        </p>
                      )}

                      {member.status === "active" && member.lastPaid && (
                        <p className="flex justify-between">
                          <span className="text-gray-600">Last Paid</span>
                          <span className="text-green-600 font-medium">
                            {format(new Date(member.lastPaid), "MMM d")}
                          </span>
                        </p>
                      )}

                      {member.status === "unpaid" && member.dueAmount && (
                        <p className="flex justify-between">
                          <span className="text-gray-600">Due</span>
                          <span className="text-red-600 font-bold">
                            {formatCurrencyINR(member.dueAmount)}
                          </span>
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between mt-3 sm:hidden">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                          member.status === "new"
                            ? "bg-purple-100 text-purple-700"
                            : member.status === "active"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {member.status.charAt(0).toUpperCase() +
                          member.status.slice(1)}
                      </span>

                      <ArrowRight
                        className="text-gray-400 group-hover:text-orange-600 transition"
                        size={16}
                      />
                    </div>
                    {member.status === "unpaid" && (
                      <div className="mt-3">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openPayment(member);
                          }}
                          className="px-3 py-1 rounded bg-green-500 w-full text-white text-md"
                        >
                          Pay Now
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <ImageModal
        isOpen={!!selectedImage}
        imageSrc={selectedImage?.src}
        memberName={selectedImage?.name}
        onClose={closeImage}
      />
      <PaymentModal
        member={paymentMember}
        isOpen={!!paymentMember}
        onClose={closePayment}
        onSubmit={async (data) => {
          try {
            await api.addPayment(paymentMember.id, data);
            // refresh unpaid list
            const results = await api.getMembers({ status: "unpaid" });
            const normalized = results.map((m) => {
              const joined = new Date(
                m.joined_at || m.joinDate || m.createdAt || Date.now()
              );
              const isNew =
                Date.now() - joined.getTime() <= 7 * 24 * 60 * 60 * 1000;
              return {
                isNew,
                id: m._id || m.id,
                name: m.name || m.full_name || m.email,
                phone: m.phone || "",
                joinDate: m.joined_at || m.joinDate || m.createdAt,
                plan: m.plan || "",
                status: m.status || "unpaid",
                lastPaid:
                  m.payments && m.payments.length
                    ? m.payments[m.payments.length - 1].date
                    : undefined,
                dueAmount: m.dueAmount || 0,
              };
            });
            setAllMembers(normalized);
          } catch (err) {
            console.error("Failed to record payment", err);
            showToast(err?.message || "Failed to record payment", "error");
          }
        }}
      />
    </MainLayout>
  );
}
