import React, { useState } from "react";
import { formatCurrencyINR } from "../utils/formatCurrency";
import {
  DollarSign,
  Users,
  AlertCircle,
  CheckCircle,
  TrendingUp,
  X,
  UserCheck,
  UserPlus,
  Calendar,
} from "lucide-react";
import { format } from "date-fns";
import api from "../api";
import RecentIncome from "../components/RecentIncome";
import UnpaidMembers from "../components/UnpaidMembers";
import PaidMembers from "../components/PaidMembers";
import NewMembers from "../components/NewMembers";
import MainLayout from "../components/MainLayout";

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
          className="absolute -top-12 right-0 text-white hover:text-gray-300 transition"
        >
          <X size={36} />
        </button>
        <img
          src={imageSrc}
          alt={memberName}
          className="max-w-full max-h-screen rounded-xl shadow-2xl object-contain"
        />
        <p className="text-center text-white text-lg mt-4 font-medium">
          {memberName}
        </p>
      </div>
    </div>
  );
};

// MainLayout provides the aside, header and mobile drawer

export default function Dashboard() {
  const [selectedImage, setSelectedImage] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const getMemberImage = (name) =>
    `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(
      name
    )}`;

  const [members, setMembers] = React.useState([]);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      try {
        const m = await api.getMembers();
        if (!mounted) return;
        setMembers(m);
      } catch (err) {
        console.error("Failed to load members", err);
      } finally {
        setLoading(false);
      }
    })();
    return () => (mounted = false);
  }, []);

  // derive dashboard data
  const allPayments = members.flatMap((m) =>
    (m.payments || []).map((p) => ({
      id: `${m._id}-${p.date}`,
      member: m.name || m.full_name || m.email,
      profile_photo: m.profile_photo || null,
      amount: p.amount,
      date: p.date,
      type: p.type || "Payment",
    }))
  );

  // recent income - most recent 10
  const incomeHistory = allPayments
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 10);

  const unpaidMembers = members
    .filter((m) => m.status === "unpaid" || (m.dueAmount && m.dueAmount > 0))
    .map((m) => ({
      id: m._id,
      name: m.name,
      phone: m.phone,
      profile_photo: m.profile_photo || null,
      dueDate: null,
      amount: m.dueAmount || 0,
    }));

  const paidMembers = members
    .filter((m) => m.payments && m.payments.length > 0)
    .map((m) => ({
      id: m._id,
      name: m.name,
      phone: m.phone,
      profile_photo: m.profile_photo || null,
      paidDate:
        m.payments && m.payments.length
          ? m.payments[m.payments.length - 1].date
          : null,
      amount:
        m.payments && m.payments.length
          ? m.payments[m.payments.length - 1].amount
          : 0,
    }));

  const newMembers = members
    .filter((m) => {
      const joined = new Date(m.joined_at || m.joinDate || m.createdAt);
      const diff = Date.now() - joined.getTime();
      return diff <= 7 * 24 * 60 * 60 * 1000; // joined within 7 days
    })
    .map((m) => ({
      id: m._id,
      name: m.name,
      phone: m.phone,
      profile_photo: m.profile_photo || null,
      joinDate: m.joined_at || m.joinDate,
      plan: m.plan,
    }));

  const totalIncome = incomeHistory.reduce((sum, item) => sum + item.amount, 0);
  const totalUnpaid = unpaidMembers.reduce((sum, item) => sum + item.amount, 0);

  const openImage = (src, name) => setSelectedImage({ src, name });
  const closeImage = () => setSelectedImage(null);

  return (
    <MainLayout>
      <main className="p-2">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[
            {
              label: "Total Income",
              value: formatCurrencyINR(totalIncome),
              sub: "+12% from last week",
              icon: <DollarSign />,
              color: "primary",
            },
            {
              label: "Unpaid Fees",
              value: formatCurrencyINR(totalUnpaid),
              sub: "4 members pending",
              icon: <AlertCircle />,
              color: "red-600",
            },
            {
              label: "Active Members",
              value: paidMembers.length,
              sub: "Paid this week",
              icon: <UserCheck />,
              color: "emerald-600",
            },
            {
              label: "New Members",
              value: newMembers.length,
              sub: "This week",
              icon: <UserPlus />,
              color: "blue-600",
            },
          ].map((card, i) => (
            <div
              key={i}
              className={`bg-white rounded-2xl shadow-sm p-6 border-l-4 border-${card.color} hover:shadow-md transition-transform transform hover:-translate-y-1`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 text-sm font-medium">
                    {card.label}
                  </p>
                  <p className="text-4xl font-semibold text-gray-900 mt-2">
                    {card.value}
                  </p>
                  <p className={`text-xs mt-3 text-${card.color} font-medium`}>
                    {card.sub}
                  </p>
                </div>
                <div className="p-3 bg-gray-100 rounded-xl">{card.icon}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Tables */}
        <div className="space-y-8">
          <UnpaidMembers
            unpaidMembers={unpaidMembers}
            getMemberImage={getMemberImage}
            openImage={openImage}
          />

          {/* Income History */}
          <RecentIncome
            incomeHistory={incomeHistory}
            getMemberImage={getMemberImage}
            openImage={openImage}
          />

          <PaidMembers
            paidMembers={paidMembers}
            getMemberImage={getMemberImage}
            openImage={openImage}
          />

          <NewMembers
            newMembers={newMembers}
            getMemberImage={getMemberImage}
            openImage={openImage}
          />
        </div>
      </main>

      {/* Image Modal */}
      <ImageModal
        isOpen={!!selectedImage}
        imageSrc={selectedImage?.src}
        memberName={selectedImage?.name}
        onClose={closeImage}
      />
    </MainLayout>
  );
}
