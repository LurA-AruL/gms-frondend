import { QRCodeCanvas } from "qrcode.react";

const ShowQR = () => {
  const registerURL = `${window.location.origin}/members/register-own`;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white w-full max-w-sm rounded-3xl shadow-xl p-6 text-center">
        {/* Profile Image */}
        <div className="flex justify-center">
          <img
            src="https://i.pinimg.com/736x/f0/9d/3c/f09d3c930f2517c6cbce94a981b9abd6.jpg"
            alt="User"
            className="w-24 h-24 rounded-full border-4 border-gray-200 shadow-md object-cover"
          />
        </div>

        {/* Organization Name */}
        <h2 className="mt-3 font-semibold text-xl text-gray-800">
          {"orgName"}
        </h2>
        <p className="text-gray-500 text-sm">@owner</p>

        {/* Description */}
        <p className="mt-4 text-gray-700 leading-relaxed">
          Welcome to the <span className="font-semibold">GYM</span>!
          <br />
          Scan the QR below to register.
        </p>

        {/* QR Code */}
        <div className="mt-5  p-4 rounded-xl shadow-inner bg-white border-2 border-gray-300">
          <QRCodeCanvas value={registerURL} size={270} className="mx-auto" />
        </div>

        {/* Link Section */}
        <div className="mt-5 break-all text-gray-600 text-sm bg-gray-50 p-3 rounded-xl">
          <span className="font-semibold">Link:</span> {registerURL}
        </div>
      </div>
    </div>
  );
};

export default ShowQR;
