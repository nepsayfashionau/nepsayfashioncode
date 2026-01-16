import { useEffect, useState } from "react";
import { toast } from 'react-toastify'

function CountryCodeSelect({ value, onChange }) {
  const [codes, setCodes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(
      "https://gist.githubusercontent.com/anubhavshrimal/75f6183458db8c453306f93521e93d37/raw/CountryCodes.json"
    )
      .then((res) => res.json())
      .then((data) => {
        setCodes(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load country codes", err);
        toast.error(err?.message || 'Failed to load country codes')
        setLoading(false);
      });
  }, []);

  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="
        h-12 px-3 rounded-lg w-32
        bg-[var(--color-surface)]
        border border-[var(--color-border)]
        shadow-sm
        text-[var(--color-text)]
        focus:border-[var(--color-primary)]
        focus:ring-2 focus:ring-[var(--color-primary)]/30
        outline-none
      "
    >
      {loading ? (
        <option style={{ backgroundColor: "var(--color-surface)", color: "var(--color-text)" }}>
          Loading...
        </option>
      ) : (
        codes.map((country) => (
          <option
            key={country.code}
            value={country.dial_code}
            data-country={country.code}
            style={{ backgroundColor: "var(--color-surface)", color: "var(--color-text)" }}
          >
            ({country.dial_code}) {country.name}
          </option>
        ))
      )}
    </select>
  );
}

export default CountryCodeSelect;
