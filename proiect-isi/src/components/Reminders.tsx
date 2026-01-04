import React, { useEffect, useState } from "react";
import { useAuth } from "../context/authContext";
import "@arcgis/map-components/dist/components/arcgis-map";
import { doSignOut } from "../firebase/auth";
import { useReminders } from "../context/RemindersContext";
import NavBar from "./Navbar.tsx";
import { useNavigate } from "react-router-dom";
import { doc, getDoc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "../firebase/firebase.ts";

const Reminders = () => {
  // @ts-ignore
  const { currentUser } = useAuth();
  // @ts-ignore
  const { reminders, setReminders } = useReminders();
  const [persistedreminders, setPersistedreminders] = useState([]);
  const navigate = useNavigate();

  const onLogout = () => {
    doSignOut().then(() => {
      navigate("/login");
    });
  };

  // Function to fetch reminders from Firestore
  const fetchreminders = async () => {
    try {
      if (!currentUser) return;

      const docRef = doc(db, "reminders", currentUser.uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        const remindersList = data.reminders || [];
        setPersistedreminders(remindersList);
        setReminders(remindersList);
      } else {
        console.log("No reminders found in Firestore.");
      }
    } catch (error) {
      console.error("Error fetching reminders: ", error);
    }
  };

  // Fetch reminders on component mount
  useEffect(() => {
    fetchreminders();
  }, [currentUser]);

  const removeReminder = async (index: any) => {
    try {
      const updatedreminders = persistedreminders.filter((_, i) => i !== index);

      // Update local state
      setPersistedreminders(updatedreminders);
      setReminders(updatedreminders);

      // Update Firestore
      if (currentUser) {
        await setDoc(
          doc(db, "reminders", currentUser.uid),
          { reminders: updatedreminders },
          { merge: true }
        );
      }
    } catch (error) {
      console.error("Error removing reminder: ", error);
    }
  };

  return (
    <div style={{ padding: "20px", fontFamily: "Arial, sans-serif" }}>
      <NavBar onLogout={onLogout} />
      <p>
        Hello{" "}
        {currentUser.displayName ? currentUser.displayName : currentUser.email},
        you are now logged in.
      </p>
      <h2 style={{ fontSize: "24px", marginBottom: "20px" }}>Your reminders</h2>
      {persistedreminders.length > 0 ? (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "75px" }}>
          {persistedreminders.map(
            (
              reminder: {
                clinic: {
                  name: string;
                  amenity: string;
                  housenumber: string;
                  street: string;
                  city: string;
                  postcode: string;
                };
                date: string;
                time: string;
              },
              index
            ) => (
              <div
                key={index}
                style={{
                  border: "1px solid #ddd",
                  borderRadius: "8px",
                  padding: "16px",
                  boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                  backgroundColor: "rgba(229, 227, 227, 0.8)",
                  width: "300px",
                }}
              >
                <div style={{ fontWeight: "bold", color: "#ff5252" }}>
                  <p>
                    <b>Date:</b> {reminder.date || "Not available"}
                  </p>
                  <p>
                    <b>Hour:</b> {reminder.time || "Not available"}
                  </p>
                </div>
                <h3
                  style={{
                    fontSize: "18px",
                    fontWeight: "bold",
                    marginBottom: "10px",
                  }}
                >
                  {reminder.clinic.name || "Not available"}
                </h3>
                <p>
                  <b>Amenity:</b> {reminder.clinic.amenity || "Not available"}
                </p>
                <p>
                  <b>House Number:</b>{" "}
                  {reminder.clinic.housenumber || "Not available"}
                </p>
                <p>
                  <b>Street:</b> {reminder.clinic.street || "Not available"}
                </p>
                <p>
                  <b>City:</b> {reminder.clinic.city || "Not available"}
                </p>
                <p>
                  <b>Postcode:</b> {reminder.clinic.postcode || "Not available"}
                </p>

                <button
                  onClick={() => removeReminder(index)}
                  style={{
                    marginTop: "10px",
                    padding: "8px 12px",
                    backgroundColor: "#ff4d4d",
                    color: "#fff",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                  }}
                >
                  Remove from reminders
                </button>
              </div>
            )
          )}
        </div>
      ) : (
        <p>No reminders added yet.</p>
      )}
    </div>
  );
};

export default Reminders;
