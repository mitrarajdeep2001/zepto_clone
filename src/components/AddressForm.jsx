import { useState } from "react";

/**
 * AddressForm — controlled form for adding a delivery address.
 *
 * Props:
 *  - onSubmit(addressData): fired with { name, line, city, pincode } after
 *    a successful submit. The form clears itself once the callback runs.
 *
 * All fields are required. Pincode is constrained to 6 digits via HTML
 * pattern + inputMode="numeric" so mobile keyboards default to digits.
 */
const INITIAL_STATE = { name: "", line: "", city: "", pincode: "" };

const LABEL_CLASSES =
  "block text-xs font-semibold text-gray-700 uppercase tracking-wide mb-1.5";

const INPUT_CLASSES =
  "mt-1 block w-full rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:bg-white focus:outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/30 transition";

export default function AddressForm({ onSubmit }) {
  const [form, setForm] = useState(INITIAL_STATE);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (typeof onSubmit === "function") {
      onSubmit({ ...form });
    }
    setForm(INITIAL_STATE);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl bg-white p-5 border border-gray-100 shadow-sm"
    >
      <div>
        <label htmlFor="address-name" className={LABEL_CLASSES}>
          Address Label
        </label>
        <input
          id="address-name"
          type="text"
          required
          placeholder="Home, Office, etc."
          value={form.name}
          onChange={handleChange("name")}
          className={INPUT_CLASSES}
        />
      </div>

      <div>
        <label htmlFor="address-line" className={LABEL_CLASSES}>
          Address Line
        </label>
        <input
          id="address-line"
          type="text"
          required
          placeholder="Flat / House no., Street"
          value={form.line}
          onChange={handleChange("line")}
          className={INPUT_CLASSES}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="address-city" className={LABEL_CLASSES}>
            City
          </label>
          <input
            id="address-city"
            type="text"
            required
            placeholder="City"
            value={form.city}
            onChange={handleChange("city")}
            className={INPUT_CLASSES}
          />
        </div>

        <div>
          <label htmlFor="address-pincode" className={LABEL_CLASSES}>
            Pincode
          </label>
          <input
            id="address-pincode"
            type="text"
            required
            pattern="\d{6}"
            inputMode="numeric"
            maxLength={6}
            placeholder="6-digit pincode"
            value={form.pincode}
            onChange={handleChange("pincode")}
            className={INPUT_CLASSES}
          />
        </div>
      </div>

      <button
        type="submit"
        className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 px-4 py-3 text-sm font-bold uppercase tracking-wide text-white shadow-lg shadow-violet-500/30 hover:from-violet-700 hover:to-fuchsia-600 active:scale-[0.98] transition-all"
      >
        Save Address
      </button>
    </form>
  );
}
