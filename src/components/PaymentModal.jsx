import React, { useState, useEffect } from "react";
import {
  X,
  User,
  Hash,
  CreditCard,
  MessageSquare,
  Calendar,
} from "lucide-react";

export default function PaymentModal({ member, isOpen, onClose, onSubmit }) {
  const [form, setForm] = useState({
    amount: "",
    name: "",
    roll_no: "",
    payment_type: "cash",
    comment: "",
    payment_date: new Date().toISOString().split("T")[0], // Default to today (YYYY-MM-DD)
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (member && isOpen) {
      setForm((prev) => ({
        ...prev,
        name: member.name || "",
        roll_no: member.roll_no || "",
        payment_date: new Date().toISOString().split("T")[0],
      }));
    }
  }, [member, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const payload = {
      ...form,
      amount: Number(form.amount),
      type: form.payment_type,
      status: "Paid",
      memberId: member.id,
    };

    try {
      await onSubmit(payload);
    } finally {
      setIsSubmitting(false);
      onClose();
    }
  };

  if (!isOpen || !member) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-lg transform overflow-hidden rounded-xl bg-white shadow-2xl transition-all">
        <div className="flex items-center justify-between border-b border-gray-200 bg-gray-50 px-6 py-4">
          <h2 className="text-xl font-semibold text-gray-900">
            Record Payment
          </h2>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-gray-500 hover:bg-gray-200 hover:text-gray-700 transition-colors"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-6 py-5">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Name Field */}
            <div>
              <label
                htmlFor="name"
                className="flex items-center gap-2 text-sm font-medium text-gray-700"
              >
                <User className="h-4 w-4 text-gray-500" />
                Full Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                required
                className="mt-1.5 block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-colors"
                placeholder="Enter full name"
              />
            </div>

            {/* Payment Date - NEW FIELD */}
            {/* Amount */}
            <div>
              <label
                htmlFor="amount"
                className="flex items-center gap-2 text-sm font-medium text-gray-700"
              >
                <Hash className="h-4 w-4 text-gray-500" />
                Amount
              </label>
              <input
                id="amount"
                name="amount"
                type="number"
                value={form.amount}
                onChange={handleChange}
                required
                min="0"
                className="mt-1.5 block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-colors"
                placeholder="Enter amount"
              />
            </div>
            <div>
              <label
                htmlFor="payment_date"
                className="flex items-center gap-2 text-sm font-medium text-gray-700"
              >
                <Calendar className="h-4 w-4 text-gray-500" />
                Payment Date
              </label>
              <input
                id="payment_date"
                name="payment_date"
                type="date"
                value={form.payment_date}
                onChange={handleChange}
                required
                className="mt-1.5 block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-colors"
              />
            </div>

            {/* Payment Type */}
            <div>
              <label
                htmlFor="payment_type"
                className="flex items-center gap-2 text-sm font-medium text-gray-700"
              >
                <CreditCard className="h-4 w-4 text-gray-500" />
                Payment Method
              </label>
              <select
                id="payment_type"
                name="payment_type"
                value={form.payment_type}
                onChange={handleChange}
                className="mt-1.5 block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-colors"
              >
                <option value="cash">Cash</option>
                <option value="upi">UPI</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="card">Card</option>
              </select>
            </div>

            {/* Comment */}
            <div>
              <label
                htmlFor="comment"
                className="flex items-center gap-2 text-sm font-medium text-gray-700"
              >
                <MessageSquare className="h-4 w-4 text-gray-500" />
                Comment (Optional)
              </label>
              <textarea
                id="comment"
                name="comment"
                value={form.comment}
                onChange={handleChange}
                rows={3}
                className="mt-1.5 block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-colors resize-none"
                placeholder="Add any notes (e.g., transaction ID, purpose...)"
              />
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 mt-6">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-5 py-2.5 rounded-lg border border-gray-300 bg-white text-gray-700 font-medium hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500/20 transition-colors disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2.5 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                      <circle
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                        opacity="0.3"
                      />
                      <path fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                    Submitting...
                  </>
                ) : (
                  "Submit Payment"
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
