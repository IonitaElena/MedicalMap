import React, { useEffect, useState } from "react";
import { useAuth } from "../context/authContext";
import "@arcgis/map-components/dist/components/arcgis-map";
import { doSignOut } from "../firebase/auth";
import { useFavorites } from "../context/FavoritesContext";
import NavBar from "./Navbar.tsx";
import { useNavigate } from "react-router-dom";
import { doc, getDoc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "../firebase/firebase.ts";

const Favorites = () => {
  // @ts-ignore
  const { currentUser } = useAuth();
  // @ts-ignore
  const { favorites, setFavorites } = useFavorites();
  const [persistedFavorites, setPersistedFavorites] = useState([]);
  const navigate = useNavigate();

  const onLogout = () => {
    doSignOut().then(() => {
      navigate("/login");
    });
  };

  // Function to fetch favorites from Firestore
  const fetchFavorites = async () => {
    try {
      if (!currentUser) return;

      const docRef = doc(db, "favorites", currentUser.uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        const favoritesList = data.favorites || [];
        setPersistedFavorites(favoritesList);
        setFavorites(favoritesList);
      } else {
        console.log("No favorites found in Firestore.");
      }
    } catch (error) {
      console.error("Error fetching favorites: ", error);
    }
  };

  // Fetch favorites on component mount
  useEffect(() => {
    fetchFavorites();
  }, [currentUser]);

  // Function to remove a favorite and update Firestore
  const removeFavorite = async (index: any) => {
    try {
      const updatedFavorites = persistedFavorites.filter((_, i) => i !== index);

      // Update local state
      setPersistedFavorites(updatedFavorites);
      setFavorites(updatedFavorites);

      // Update Firestore
      if (currentUser) {
        await setDoc(
          doc(db, "favorites", currentUser.uid),
          { favorites: updatedFavorites },
          { merge: true }
        );
      }
    } catch (error) {
      console.error("Error removing favorite: ", error);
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
      <h2 style={{ fontSize: "24px", marginBottom: "20px" }}>Your Favorites</h2>
      {persistedFavorites.length > 0 ? (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "75px" }}>
          {persistedFavorites.map(
            (
              clinic: {
                name: string;
                amenity: string;
                housenumber: string;
                street: string;
                city: string;
                postcode: string;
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
                }}>
                <h3
                  style={{
                    fontSize: "18px",
                    fontWeight: "bold",
                    marginBottom: "10px",
                  }}>
                  {clinic.name || "Not available"}
                </h3>
                <p>
                  <b>Amenity:</b> {clinic.amenity || "Not available"}
                </p>
                <p>
                  <b>House Number:</b> {clinic.housenumber || "Not available"}
                </p>
                <p>
                  <b>Street:</b> {clinic.street || "Not available"}
                </p>
                <p>
                  <b>City:</b> {clinic.city || "Not available"}
                </p>
                <p>
                  <b>Postcode:</b> {clinic.postcode || "Not available"}
                </p>
                <button
                  onClick={() => removeFavorite(index)}
                  style={{
                    marginTop: "10px",
                    padding: "8px 12px",
                    backgroundColor: "#ff4d4d",
                    color: "#fff",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                  }}>
                  Remove from Favorites
                </button>
              </div>
            )
          )}
        </div>
      ) : (
        <p>No favorites added yet.</p>
      )}
    </div>
  );
};

export default Favorites;
