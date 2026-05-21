import React, { useEffect, useState } from "react";
import { State, City } from "country-state-city";

const StateCitySelect = ({
  countryCode = "IN",
  stateValue,
  cityValue,
  onStateChange,
  onCityChange,
  disabled = false,
  errors = {},
}) => {
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);

  useEffect(() => {
    const stateList = State.getStatesOfCountry(countryCode);
    setStates(stateList);
  }, [countryCode]);

  useEffect(() => {
    if (stateValue) {
      const cityList = City.getCitiesOfState(countryCode, stateValue);
      setCities(cityList);
    } else {
      setCities([]);
    }
  }, [stateValue, countryCode]);

  return (
    <>
      <style jsx>{`
        .form-input {
          width: 100%;
          height: 48px;
          padding: 12px 14px;
          border-radius: 12px;
          border: 1.5px solid #bfe6ef;

          font-size: 1rem;
          background: #ffffff;
          transition: all 0.2s ease;
        }

        .form-input:focus {
          outline: none;
          box-shadow: 0 0 0 4px rgba(90, 197, 216, 0.2);
        }

        .form-input.error {
          border-color: #f87171;
        }

        /* Disabled city */
        .form-input:disabled {
          background: #f3f4f6;
          cursor: not-allowed;
        }
        .label: {
          font-weight: 600;
          margin-bottom: 6;
          color: #333;
        }
           .form-input {
    width: 100%;
    height: 48px;
    padding: 12px 14px;
    border-radius: 12px;
    border: 1.5px solid #bfe6ef;
    font-size: 1rem;
    background: #ffffff;
    transition: all 0.2s ease;
  }

  .form-input:focus {
    outline: none;
    box-shadow: 0 0 0 4px rgba(90, 197, 216, 0.2);
  }

  .form-input.error {
    border-color: #f87171;
  }

  .form-input:disabled {
    background: #f3f4f6;
    cursor: not-allowed;
  }

  /* ✅ FIXED */
  .label {
    font-weight: 600;
    margin-bottom: 6px;
    color: #333;
  }

  /* ✅ MISSING PART */
  .error-text {
    color: #f87171;
    font-size: 12px;
    margin-top: 4px;
  }
      `}</style>
      {/* STATE */}
      <div className="input-group">
        <label className="label">State *</label>
        <select
          value={stateValue}
          className={`form-input ${errors.state ? "error" : ""}`}
          disabled={disabled}
          onChange={(e) => {
            if (disabled) return; // ✅ SAFETY
            onStateChange(e.target.value);
          }}
        >
          <option value="">Select State</option>
          {states.map((state) => (
            <option key={state.isoCode} value={state.isoCode}>
              {state.name}
            </option>
          ))}
        </select>
        {errors.state && <p className="error-text">{errors.state}</p>}
      </div>

      {/* CITY */}
      <div className="input-group">
        <label className="label">City *</label>
        <select
          className={`form-input ${errors.city ? "error" : ""}`}
          value={cityValue}
          disabled={disabled || !stateValue}
          onChange={(e) => {
            if (disabled) return; // ✅ SAFETY
            onCityChange(e.target.value);
          }}
        >
          <option value="">Select City</option>
          {cities.map((city) => (
            <option key={city.name} value={city.name}>
              {city.name}
            </option>
          ))}
        </select>
        {errors.city && <p className="error-text">{errors.city}</p>}
      </div>
    </>
  );
};

export default StateCitySelect;
