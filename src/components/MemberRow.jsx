import React from "react";
import { format } from "date-fns";
import { formatCurrencyINR } from "../utils/formatCurrency";

export default function MemberRow({
  member,
  showDate,
  dateKey,
  showPlan = false,
  getMemberImage,
  openImage,
}) {
  return (
    <tr className="hover:bg-gray-50 transition">
      <td className="px-6 py-4">
        <div className="flex items-center space-x-4">
          <img
            src={member.profile_photo || getMemberImage(member.name)}
            alt={member.name}
            className="h-12 w-12 rounded-full ring-2 ring-orange-500 cursor-pointer hover:ring-orange-600 transition"
            onClick={() =>
              openImage(
                member.profile_photo || getMemberImage(member.name),
                member.name
              )
            }
          />
          <div>
            <p className="font-medium text-gray-900">{member.name}</p>
            <div className="flex items-center gap-2">
              {member.registerno && (
                <span className="text-xs text-gray-400">
                  #{member.registerno}
                </span>
              )}
              <p className="text-sm text-gray-500">{member.phone}</p>
            </div>
          </div>
        </div>
      </td>
      {showDate && (
        <td className="px-6 py-4 text-sm text-gray-600">
          {format(new Date(member[dateKey]), "MMM dd, yyyy")}
        </td>
      )}
      {showPlan && (
        <td className="px-6 py-4">
          <span className="px-3 py-1 text-xs font-medium rounded-full bg-orange-100 text-orange-800">
            {member.plan}
          </span>
        </td>
      )}
      {member.amount !== undefined && (
        <td className="px-6 py-4 text-right">
          <span
            className={`font-semibold ${
              member.amount > 50 ? "text-primary" : "text-gray-900"
            }`}
          >
            {formatCurrencyINR(member.amount)}
          </span>
        </td>
      )}
    </tr>
  );
}
