import React from "react";
import { State } from "country-state-city";
import StateCitySelect from "../../components/StateCitySelect";

const IllnessCertificate = ({
  details,
  updateDetail,
  today,
}) => {
  return (
    <div className="section">
      <h4>Illness Certificate</h4>

      {/* Diagnosis */}
      <div className="form-row">
        <label>Diagnosis</label>
        <input
          placeholder="Enter diagnosis"
          value={details.diagnosis || ""}
          onChange={(e) => updateDetail("diagnosis", e.target.value)}
        />
      </div>

      {/* Date Range */}
      <div className="row">
        <div className="form-row">
          <label>From Date</label>
          <input
            type="date"
            value={details.fromDate || today}
            onChange={(e) => updateDetail("fromDate", e.target.value)}
          />
        </div>

        <div className="form-row">
          <label>To Date</label>
          <input
            type="date"
            value={details.toDate || ""}
            onChange={(e) => updateDetail("toDate", e.target.value)}
          />
        </div>
      </div>

      {/* Rest Days */}
      <div className="form-row">
        <label>Rest Days</label>
        <input
          placeholder="Enter number of rest days"
          value={details.restDays || ""}
          onChange={(e) => updateDetail("restDays", e.target.value)}
        />
      </div>

      {/* Institution Info */}
      <div className="form-row">
        <label>Institution Name</label>
        <input
          placeholder="School / College / Company"
          value={details.institutionName || ""}
          onChange={(e) =>
            updateDetail("institutionName", e.target.value)
          }
        />
      </div>

      <div className="form-row">
        <label>Class / Roll Number</label>
        <input
          placeholder="Enter class / roll number"
          value={details.classSection || ""}
          onChange={(e) =>
            updateDetail("classSection", e.target.value)
          }
        />
      </div>

      {/* Address */}
      <h5>Address Details</h5>

      <div className="row">
        <div className="form-row">
          <label>Village</label>
          <input
            value={details.village || ""}
            onChange={(e) => updateDetail("village", e.target.value)}
          />
        </div>

        <div className="form-row">
          <label>District</label>
          <input
            value={details.district || ""}
            onChange={(e) => updateDetail("district", e.target.value)}
          />
        </div>
      </div>

      <StateCitySelect
        countryCode="IN"
        stateValue={details.stateCode || ""}
        cityValue={details.city || ""}
        onStateChange={(stateCode) => {
          updateDetail("stateCode", stateCode);
          const stateObj = State.getStateByCodeAndCountry(
            stateCode,
            "IN"
          );
          updateDetail("state", stateObj?.name || "");
          updateDetail("city", "");
        }}
        onCityChange={(cityName) =>
          updateDetail("city", cityName)
        }
      />

      {/* Doctor Advice */}
      <div className="form-row">
        <label>Doctor's Advice</label>

        <select
          value={details.doctorAdviceType || ""}
          onChange={(e) => {
            const value = e.target.value;
            updateDetail("doctorAdviceType", value);

            if (value !== "other") {
              updateDetail("doctorAdvice", value);
            } else {
              updateDetail("doctorAdvice", "");
            }
          }}
        >
          <option value="">Select doctor's advice</option>
          <option value="Continue prescribed medication and follow up as advised.">
            Continue prescribed medication and follow up as advised.
          </option>
          <option value="Maintain proper diet, exercise regularly, and take adequate rest.">
            Maintain proper diet, exercise regularly, and take adequate rest.
          </option>
          <option value="Further investigation required; review after reports.">
            Further investigation required; review after reports.
          </option>
          <option value="other">Other</option>
        </select>

        {details.doctorAdviceType === "other" && (
          <textarea
            rows="3"
            placeholder="Enter custom doctor's advice"
            value={details.doctorAdvice || ""}
            onChange={(e) =>
              updateDetail("doctorAdvice", e.target.value)
            }
          />
        )}
      </div>
    </div>
  );
};

export default IllnessCertificate;
