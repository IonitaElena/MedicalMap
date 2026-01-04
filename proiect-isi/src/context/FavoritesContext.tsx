import { getAuth } from "firebase/auth";
import { arrayUnion, doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import React, { createContext, useContext, useState, useEffect } from "react";
import { db } from "../firebase/firebase";

// @ts-ignore
const FavoritesContext = createContext();

export const FavoritesProvider = ({ children }: { children: any }) => {
  const [favorites, setFavorites] = useState([]);
  const { currentUser } = getAuth();
  const userId = currentUser ? currentUser.uid : null;

  useEffect(() => {
    const fetchFavorites = async () => {
      try {
        // @ts-ignore
        const docRef = doc(db, "favorites", userId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setFavorites(docSnap.data().favorites || []);
        } else {
          console.log("No favorites found in Firestore");
        }
      } catch (error) {
        console.error("Error fetching favorites:", error);
      }
    };
    fetchFavorites();
  }, [userId]);

  // Adăugare clinică la locurile favorite și salvare în Firestore
  const addToFavorites = async (clinic: any) => {
    try {
      if (!currentUser) {
        console.error("User is not logged in.");
        return;
      }

      // Referință la documentul utilizatorului
      const docRef = doc(db, "favorites", currentUser.uid);

      // Verifică dacă documentul există
      const docSnap = await getDoc(docRef);
      if (!docSnap.exists()) {
        // Dacă documentul nu există, creează-l
        await setDoc(docRef, { favorites: [] });
        console.log("Document created for user favorites.");
      }

      // Verifică dacă clinică există deja în starea locală
      if (
        favorites.some(
          (fav: any) => fav.name === clinic.name && fav.city === clinic.city
        )
      ) {
        console.log("Clinic is already in favorites:", clinic);
        return;
      }

      // Actualizează array-ul în Firestore folosind arrayUnion
      await updateDoc(docRef, {
        favorites: arrayUnion(clinic),
      });

      // Actualizează starea locală
      setFavorites((prevFavorites) => [...prevFavorites, clinic] as any);

      console.log("Favorite added successfully:", clinic);
    } catch (error) {
      console.error("Error adding to favorites:", error);
    }
  };

  return (
    <FavoritesContext.Provider
      value={{ favorites, addToFavorites, setFavorites }}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => useContext(FavoritesContext);
