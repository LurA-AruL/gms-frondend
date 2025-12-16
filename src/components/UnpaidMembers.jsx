import React from "react";
import { AlertCircle } from "lucide-react";
import MemberRow from "./MemberRow";

export default function UnpaidMembers({
  unpaidMembers,
  getMemberImage,
  openImage,
}) {
  return (
    <div className="bg-white rounded-2xl shadow-lg border overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b bg-gradient-to-r from-white to-gray-50">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-3">
          <AlertCircle size={22} className="text-red-500" />
          Unpaid Members
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Members with pending payments
        </p>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-100 sticky top-0 z-10">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wide">
                Member
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700 uppercase tracking-wide">
                Due Date
              </th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700 uppercase tracking-wide">
                Amount
              </th>
            </tr>
          </thead>

          <tbody>
            {unpaidMembers.map((member, i) => (
              <MemberRow
                member={member}
                showDate={true}
                dateKey="dueDate"
                getMemberImage={getMemberImage}
                openImage={openImage}
              />
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="px-6 py-3 bg-gray-50 border-t flex gap-1 text-sm text-gray-600">
        <span>Total unpaid members:</span>
        <span className="font-semibold">{unpaidMembers.length}</span>
      </div>
    </div>
  );
}
