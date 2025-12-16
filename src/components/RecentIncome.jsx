import React from "react";
import { formatCurrencyINR } from "../utils/formatCurrency";
import { TrendingUp } from "lucide-react";
import { format } from "date-fns";

export default function RecentIncome({
  incomeHistory,
  getMemberImage,
  openImage,
}) {
  return (
    <div className="bg-white rounded-2xl shadow-lg border overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b bg-gradient-to-r from-white to-gray-50">
        <h3 className="text-xl font-semibold text-gray-900 flex items-center gap-3">
          <TrendingUp size={22} className="text-green-600" />
          Recent Income
        </h3>
        <p className="text-sm text-gray-500 mt-1">
          Latest payments received from members
        </p>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-100 sticky top-0 z-10 border-b">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wide">
                Member
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wide">
                Date
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wide">
                Type
              </th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700 uppercase tracking-wide">
                Amount
              </th>
            </tr>
          </thead>

          <tbody>
            {incomeHistory.map((item, index) => (
              <tr
                key={item.id}
                className={`transition hover:bg-gray-50 ${
                  index % 2 === 0 ? "bg-white" : "bg-gray-50/60"
                }`}
              >
                {/* Member */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={getMemberImage(item.member)}
                      alt={item.member}
                      className="h-10 w-10 rounded-full cursor-pointer ring-2 ring-green-400 hover:ring-green-600 transition"
                      onClick={() =>
                        openImage(getMemberImage(item.member), item.member)
                      }
                    />
                    <span className="font-medium text-gray-900">
                      {item.member}
                    </span>
                  </div>
                </td>

                {/* Date */}
                <td className="px-6 py-4 text-sm text-gray-600">
                  {format(new Date(item.date), "MMM dd")}
                </td>

                {/* Type */}
                <td className="px-6 py-4 text-sm text-gray-600">
                  <span className="px-2 py-1 rounded-full bg-green-50 text-green-700 text-xs font-medium border border-green-200">
                    {item.type}
                  </span>
                </td>

                {/* Amount */}
                <td className="px-6 py-4 text-right font-semibold text-green-700">
                  {formatCurrencyINR(item.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Subtle Footer */}
      <div className="px-6 py-3 bg-gray-50 border-t text-sm text-gray-600 flex justify-between">
        <span>Total Transactions:</span>
        <span className="font-semibold">{incomeHistory.length}</span>
      </div>
    </div>
  );
}
