import React, { useState } from "react";
import "./App.css";

function App() {
  const [pincode, setPincode] = useState("");
  const [postOffices, setPostOffices] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [filterText, setFilterText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLookup = async () => {
    //  Safety check
    if (!pincode || pincode.length !== 6) {
      setError("Postal code must be exactly 6 digits");
      return;
    }

    setError("");
    setLoading(true);
    setPostOffices([]);
    setFilteredData([]);
    setFilterText("");

    try {
      const response = await fetch(
        `https://api.postalpincode.in/pincode/${pincode}`
      );
      const result = await response.json();

      //  API error check
      if (
        !Array.isArray(result) ||
        !result[0] ||
        result[0].Status !== "Success"
      ) {
        setError("Invalid Pincode");
        setLoading(false);
        return;
      }

      const offices = result[0].PostOffice || [];
      setPostOffices(offices);
      setFilteredData(offices);
    } catch (err) {
      setError("Something went wrong while fetching data");
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = (e) => {
    const value = e.target.value;
    setFilterText(value);

    const filtered = postOffices.filter((po) =>
      po.Name.toLowerCase().includes(value.toLowerCase())
    );

    setFilteredData(filtered);
  };

  return (
    <div className="container">
      <h1>Pincode Lookup</h1>

      {/* Numbers only input */}
      <input
        type="text"
        placeholder="Enter 6 digit pincode"
        value={pincode}
        maxLength={6}
        onChange={(e) => {
          const value = e.target.value;
          if (/^\d*$/.test(value)) {
            setPincode(value);
          }
        }}
      />

      <button onClick={handleLookup}>Lookup</button>

      {error && <p className="error">{error}</p>}

      {loading && <div className="loader"></div>}

      {postOffices.length > 0 && (
        <input
          type="text"
          placeholder="Filter by post office name"
          value={filterText}
          onChange={handleFilter}
        />
      )}

      <div className="cards">
        {filteredData.length > 0 ? (
          filteredData.map((po, index) => (
            <div className="card" key={index}>
              <p><b>Name:</b> {po.Name}</p>
              <p><b>Pincode:</b> {po.Pincode}</p>
              <p><b>District:</b> {po.District}</p>
              <p><b>State:</b> {po.State}</p>
            </div>
          ))
        ) : (
          postOffices.length > 0 && (
            <p className="error">
              Couldn’t find the postal data you’re looking for…
            </p>
          )
        )}
      </div>
    </div>
  );
}

export default App;
