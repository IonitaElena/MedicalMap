import { getAuth } from "firebase/auth";
import { arrayUnion, doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import React, { createContext, useContext, useState, useEffect } from "react";
import { db } from "../firebase/firebase";

// @ts-ignore
const RemindersContext = createContext();

export const RemindersProvider = ({ children }: { children: any }) => {
  const [Reminders, setReminders] = useState([]);
  const { currentUser } = getAuth();
  const userId = currentUser ? currentUser.uid : null;

  useEffect(() => {
    const fetchReminders = async () => {
      try {
        // @ts-ignore
        const docRef = doc(db, "reminders", userId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setReminders(docSnap.data().Reminders || []);
        } else {
          console.log("No reminders found in Firestore");
        }
      } catch (error) {
        console.error("Error fetching reminders:", error);
      }
    };
    fetchReminders();
  }, [userId]);

  const addToReminders = async (clinic: any) => {
    try {
      if (!currentUser) {
        console.error("User is not logged in.");
        return;
      }

      // Referință la documentul utilizatorului
      const docRef = doc(db, "reminders", currentUser.uid);

      // Verifică dacă documentul există
      const docSnap = await getDoc(docRef);
      if (!docSnap.exists()) {
        // Dacă documentul nu există, creează-l
        await setDoc(docRef, { Reminders: [] });
        console.log("Document created for user Reminders.");
      }

      // Actualizează array-ul în Firestore folosind arrayUnion
      await updateDoc(docRef, {
        reminders: arrayUnion(clinic),
      });

      // Actualizează starea locală
      setReminders((prevReminders) => [...prevReminders, clinic] as any);

      console.log("Reminder added successfully:", clinic);
    } catch (error) {
      console.error("Error adding to reminders:", error);
    }
  };

  return (
    <RemindersContext.Provider
      value={{ Reminders, addToReminders, setReminders }}>
      {children}
    </RemindersContext.Provider>
  );
};

export const useReminders = () => useContext(RemindersContext);
