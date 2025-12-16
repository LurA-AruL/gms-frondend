import React from "react";
import { CheckCircle } from "lucide-react";
import MemberRow from "./MemberRow";

export default function PaidMembers({
  paidMembers,
  getMemberImage,
  openImage,
}) {
  return (
    <div className="bg-white rounded-2xl shadow-lg border overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b bg-gradient-to-r from-white to-gray-50">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-3">
          <CheckCircle size={22} className="text-blue-600" />
          Paid Members
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Members who have successfully paid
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
                Paid Date
              </th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-gray-700 uppercase tracking-wide">
                Amount
              </th>
            </tr>
          </thead>

          <tbody>
            {paidMembers.map((member, index) => (
              <MemberRow
                member={member}
                showDate={true}
                dateKey="paidDate"
                getMemberImage={getMemberImage}
                openImage={openImage}
              />
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="px-6 py-3 bg-gray-50 border-t flex justify-between text-sm text-gray-600">
        <span>Total paid members:</span>
        <span className="font-semibold">{paidMembers.length}</span>
      </div>
    </div>
  );
}
