import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, Upload } from "lucide-react";
import { useLocation } from "react-router-dom";
import api from "../api";
import { useToast } from "../components/ToastProvider";

export default function MemberRegister2() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    date_of_birth: "",
    gender: "",
    emergency_contact_phone: "",
    address_line: "",
    state: "",
    profile_photo: null,
    plan: "600",
  });

  const [preview, setPreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { showToast } = useToast();
  const location = useLocation();

  const plans = [
    {
      value: "600",
      label: "Basic Plan",
      price: "₹600/month",
      desc: "Access to gym floor",
    },
    {
      value: "800",
      label: "Pro Plan",
      price: "₹800/month",
      desc: "Gym + Classes",
    },
    {
      value: "1000",
      label: "Prime Plan",
      price: "₹1,000/month",
      desc: "All Access + Personal Trainer",
    },
  ];

  const handleChange = async (e) => {
    const { name, value, files } = e.target;
    if (name === "profile_photo") {
      const file = files?.[0];
      setForm((prev) => ({ ...prev, profile_photo: file }));
      if (file) {
        const dataUrl = await new Promise((res, rej) => {
          const reader = new FileReader();
          reader.onload = () => res(reader.result);
          reader.onerror = rej;
          reader.readAsDataURL(file);
        });
        setPreview(dataUrl);
      } else setPreview(null);
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const newErrors = {};
    if (!form.full_name.trim()) newErrors.full_name = "Full name is required";
    if (!form.email.trim()) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(form.email))
      newErrors.email = "Enter a valid email";
    if (!form.phone.trim()) newErrors.phone = "Phone number is required";
    else if (!/^\d{10}$/.test(form.phone.replace(/\D/g, "")))
      newErrors.phone = "Enter 10-digit number";
    if (!form.date_of_birth) newErrors.date_of_birth = "Required";
    if (!form.gender) newErrors.gender = "Required";
    if (!form.emergency_contact_phone.trim())
      newErrors.emergency_contact_phone = "Required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setIsSubmitting(true);
    try {
      const payload = {
        name: form.full_name,
        email: form.email,
        phone: form.phone,
        gender: form.gender,
        date_of_birth: form.date_of_birth,
        emergency_contact_phone: form.emergency_contact_phone,
        address: `${form.address_line}, ${form.state}`,
        plan: plans.find((p) => p.value === form.plan)?.label,
        plan_value: Number(form.plan),
        profile_photo: preview,
        joined_at: new Date().toISOString(),
      };

      const created = await api.createMember(payload);
      // send OTP to member's email for verification, then navigate to OTP page
      try {
        const sendResp = await api.sendOtp(
          created._id || created.id || created._doc?._id
        );
        navigate("/members/register-otp", {
          state: {
            memberId: created._id || created.id || created._doc?._id,
            email: created.email,
            name: created.name || created.full_name || created.fullName,
            registerno:
              created.registerno ||
              (created.regno && String(created.regno).padStart(4, "0")),
            debugCode: sendResp?.debug?.code,
          },
        });
      } catch (e) {
        console.warn("OTP send failed", e);
        navigate("/members/register-otp", {
          state: {
            memberId: created._id || created.id || created._doc?._id,
            email: created.email,
          },
        });
      }
    } catch (err) {
      console.error(err);
      showToast(err?.message || "Failed to register member", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    const qr = location?.state?.qr;
    if (!qr) return;

    try {
      const parsed = typeof qr === "string" ? JSON.parse(qr) : qr;
      const allowed = [
        "full_name",
        "email",
        "phone",
        "date_of_birth",
        "gender",
        "emergency_contact_phone",
        "address_line",
        "state",
        "plan",
        "profile_photo",
      ];
      const mapped = {};
      allowed.forEach((k) => {
        if (parsed[k]) mapped[k] = parsed[k];
      });
      if (Object.keys(mapped).length)
        setForm((prev) => ({ ...prev, ...mapped }));
      if (parsed.profile_photo) setPreview(parsed.profile_photo);
    } catch (e) {
      // if qr is plain text, put it into full_name if full_name is empty
      setForm((prev) => ({ ...prev, full_name: prev.full_name || qr }));
    }
  }, [location]);

  return (
    <div className="min-h-screen flex items-start justify-center p-6 bg-gray-50">
      <div className="w-full max-w-3xl bg-white rounded-xl shadow-sm p-6">
        <div className="flex flex-col items-center text-center gap-3 mb-4">
          <div className="relative w-24 h-24 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden bg-gray-100">
            {preview ? (
              <img
                src={preview}
                className="w-full h-full object-cover"
                alt="preview"
              />
            ) : (
              <Camera className="text-gray-400 w-8 h-8" />
            )}
            <label className="absolute bottom-1 right-1 bg-indigo-600 p-2 rounded-full shadow cursor-pointer text-white">
              <Upload className="w-4 h-4" />
              <input
                type="file"
                name="profile_photo"
                accept="image/*"
                className="hidden"
                onChange={handleChange}
              />
            </label>
          </div>
          <p className="text-xs text-gray-500">Upload profile photo</p>
        </div>

        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4 md:grid md:grid-cols-2 md:gap-6 md:space-y-0">
            {[
              {
                label: "Full Name",
                name: "full_name",
                placeholder: "John Doe",
              },
              {
                label: "Email",
                name: "email",
                placeholder: "john@example.com",
                type: "email",
              },
              {
                label: "Phone Number",
                name: "phone",
                placeholder: "9876543210",
                type: "tel",
              },
            ].map((field) => (
              <div key={field.name}>
                <label className="text-sm font-medium text-gray-700">
                  {field.label} *
                </label>
                <input
                  type={field.type || "text"}
                  name={field.name}
                  value={form[field.name]}
                  placeholder={field.placeholder}
                  onChange={handleChange}
                  className={`w-full mt-1 px-4 py-3 rounded-lg border ${
                    errors[field.name] ? "border-red-500" : "border-gray-300"
                  } focus:ring-2 focus:ring-indigo-500`}
                />
                {errors[field.name] && (
                  <p className="text-xs text-red-600 mt-1">
                    {errors[field.name]}
                  </p>
                )}
              </div>
            ))}

            <div>
              <label className="text-sm font-medium text-gray-700">
                Date of Birth *
              </label>
              <input
                type="date"
                name="date_of_birth"
                value={form.date_of_birth}
                onChange={handleChange}
                className={`w-full mt-1 px-4 py-3 rounded-lg border ${
                  errors.date_of_birth ? "border-red-500" : "border-gray-300"
                } focus:ring-2 focus:ring-indigo-500`}
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">
                Gender *
              </label>
              <select
                name="gender"
                value={form.gender}
                onChange={handleChange}
                className={`w-full mt-1 px-4 py-3 rounded-lg border ${
                  errors.gender ? "border-red-500" : "border-gray-300"
                } focus:ring-2 focus:ring-indigo-500`}
              >
                <option value="">Select</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">
                Emergency Contact *
              </label>
              <input
                type="tel"
                name="emergency_contact_phone"
                value={form.emergency_contact_phone}
                placeholder="9876543210"
                onChange={handleChange}
                className="w-full mt-1 px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">
                Address
              </label>
              <input
                name="address_line"
                value={form.address_line}
                placeholder="Street / Area"
                onChange={handleChange}
                className="w-full mt-1 px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">State</label>
              <input
                name="state"
                value={form.state}
                placeholder="Tamil Nadu"
                onChange={handleChange}
                className="w-full mt-1 px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-semibold text-gray-700">
              Choose Plan *
            </label>
            {plans.map((plan) => (
              <label
                key={plan.value}
                className={`flex items-start p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  form.plan === plan.value
                    ? "border-indigo-600 bg-indigo-50"
                    : "border-gray-200"
                }`}
              >
                <input
                  type="radio"
                  name="plan"
                  value={plan.value}
                  checked={form.plan === plan.value}
                  onChange={handleChange}
                  className="mt-1 mr-3"
                />
                <div>
                  <p className="font-semibold text-gray-900">{plan.label}</p>
                  <p className="text-xl font-bold text-indigo-600">
                    {plan.price}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">{plan.desc}</p>
                </div>
              </label>
            ))}
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="flex-1 py-3 rounded-lg border border-gray-300 text-gray-700 font-medium"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-3 rounded-lg bg-indigo-600 text-white font-semibold shadow-md"
            >
              {isSubmitting ? "Registering..." : "Register Member"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Prefill support: if the page is opened with navigation state { qr: ... }
// the parent component will set fields accordingly via location.state.qr (see QRScanner page).
// Note: we use a small effect below to prefill after mount.
