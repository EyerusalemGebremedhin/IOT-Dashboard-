"use client";

import { useState, useEffect } from "react";

export default function IoTDashboard() {
  const [isOnline, setIsOnline] = useState(false);
  const [relay1On, setRelay1On] = useState(false);
  const [relay2On, setRelay2On] = useState(false);
  const [temperature, setTemperature] = useState("--.-");
  const [humidity, setHumidity] = useState("--");

  const ESP32_IP = "http://100.xx";

  useEffect(() => {
    const checkConnection = async () => {
      try {
        const response = await fetch(`${ESP32_IP}/status`, { 
          method: "GET",
          mode: "cors",
          signal: AbortController.timeout(2500)
        });

        if (response.ok) {
          const data = await response.json();
          setIsOnline(true);
          setTemperature(data.temperature);
          setHumidity(data.humidity);
          setRelay1On(data.relay1 === "ON");
          setRelay2On(data.relay2 === "ON");
        } else {
          setIsOnline(false);
        }
      } catch (error) {
        setIsOnline(false);
        console.log("ESP32 is unreachable. Device is offline.");
      }
    };

    checkConnection();
    const interval = setInterval(checkConnection, 3000);
    return () => clearInterval(interval);
  }, []);

  const toggleRelay = async (relayNumber, targetState) => {
    if (!isOnline) return;

    if (relayNumber === 1) {
      setRelay1On(targetState);
    } else if (relayNumber === 2) {
      setRelay2On(targetState);
    }

    try {
      await fetch(`${ESP32_IP}/toggle?relay=${relayNumber}&state=${targetState ? "ON" : "OFF"}`, {
        method: "GET",
        mode: "cors"
      });
    } catch (error) {
      console.error("Hardware toggle request failed:", error);
    }
  };

  const containerStyle = {
    fontFamily: "Arial, sans-serif",
    maxWidth: "800px",
    margin: "200px auto",
    padding: "20px",
    border: "2px solid #333333",
    borderRadius: "12px",
    backgroundColor: "#ffffff",
    color: "#333333",
  };

  const headerStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottom: "2px solid #333333",
    paddingBottom: "10px",
    marginBottom: "20px",
    color: "#333333",
  };

  const gridStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "15px",
    marginBottom: "20px",
    opacity: isOnline ? 1 : 0.5,
    pointerEvents: isOnline ? "auto" : "none",
  };

  const cardStyle = {
    border: "2px solid #333333",
    borderRadius: "10px",
    padding: "15px",
    textAlign: "center",
    backgroundColor: "#ffffff",
    color: "#333333",
  };

  const badgeStyle = (isOn, unknown) => ({
    border: "1px solid #333333",
    padding: "2px 8px",
    borderRadius: "4px",
    fontSize: "14px",
    fontWeight: "bold",
    backgroundColor: unknown ? "#E0E0E0" : isOn ? "#D4EDDA" : "#F8D7DA",
    color: unknown ? "#666666" : isOn ? "#155724" : "#721C24",
  });

  const btnStyle = (type, active) => ({
    padding: "6px 12px",
    border: "2px solid #333333",
    borderRadius: "4px",
    cursor: isOnline ? "pointer" : "not-allowed",
    fontWeight: "bold",
    backgroundColor: active 
      ? (type === "on" ? "#28a745" : "#dc3545") 
      : "#ffffff",
    color: active ? "#ffffff" : (type === "on" ? "#28a745" : "#dc3545"),
    margin: "0 5px",
  });

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <h2 style={{ margin: 0 }}>⚙️ IoT Dashboard</h2>
        <div>
          <strong>Device Status: </strong>
          <span style={{ color: isOnline ? "green" : "red", fontWeight: "bold" }}>
            ● {isOnline ? "ONLINE" : "OFFLINE"}
          </span>
        </div>
      </div>

      <p style={{ fontWeight: "bold", textTransform: "uppercase", color: "#333333" }}>
        IoT Dashboard - {isOnline ? "Normal / Online State" : "Offline State (ESP32 Unplugged)"}
      </p>

      <div style={gridStyle}>
        <div style={cardStyle}>
          <p style={{ margin: "0 0 10px 0", color: "#666666" }}>🌡️ Temperature</p>
          <span style={{ fontSize: "24px", fontWeight: "bold" }}>
            {isOnline ? `${temperature} °C` : "--.- °C"}
          </span>
        </div>

        <div style={cardStyle}>
          <p style={{ margin: "0 0 10px 0", color: "#666666" }}>💧 Humidity</p>
          <span style={{ fontSize: "24px", fontWeight: "bold" }}>
            {isOnline ? `${humidity} %` : "-- %"}
          </span>
        </div>

        <div style={cardStyle}>
          <p style={{ margin: "0 0 10px 0", color: "#666666" }}>Device Status</p>
          <span style={{ fontSize: "20px", fontWeight: "bold", color: isOnline ? "green" : "red" }}>
            {isOnline ? "📶 ONLINE" : "❌ OFFLINE"}
          </span>
        </div>
      </div>

      <div style={{ ...gridStyle, gridTemplateColumns: "repeat(2, 1fr)" }}>
        <div style={cardStyle}>
          <p style={{ textAlign: "left", margin: "0 0 15px 0" }}>
            <strong>Relay 1 State:</strong>{" "}
            <span style={badgeStyle(relay1On, !isOnline)}>
              {isOnline ? (relay1On ? "ON" : "OFF") : "UNKNOWN"}
            </span>
          </p>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <button 
              disabled={!isOnline} 
              onClick={() => toggleRelay(1, true)} 
              style={btnStyle("on", relay1On && isOnline)}
            >
              TURN ON
            </button>
            <button 
              disabled={!isOnline} 
              onClick={() => toggleRelay(1, false)} 
              style={btnStyle("off", !relay1On && isOnline)}
            >
              TURN OFF
            </button>
          </div>
        </div>

        <div style={cardStyle}>
          <p style={{ textAlign: "left", margin: "0 0 15px 0" }}>
            <strong>Relay 2 State:</strong>{" "}
            <span style={badgeStyle(relay2On, !isOnline)}>
              {isOnline ? (relay2On ? "ON" : "OFF") : "UNKNOWN"}
            </span>
          </p>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <button 
              disabled={!isOnline} 
              onClick={() => toggleRelay(2, true)} 
              style={btnStyle("on", relay2On && isOnline)}
            >
              TURN ON
            </button>
            <button 
              disabled={!isOnline} 
              onClick={() => toggleRelay(2, false)} 
              style={btnStyle("off", !relay2On && isOnline)}
            >
              TURN OFF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
