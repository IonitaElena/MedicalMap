import { db } from "./firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";

export const saveFavorite = async (userId: string, favorite: any) => {
  try {
    await setDoc(
      doc(db, "favorites", userId),
      {
        favorites: favorite,
      },
      { merge: true }
    );
    console.log("Favorite saved successfully!");
  } catch (error) {
    console.error("Error saving favorite: ", error);
  }
};

export const getFavorites = async (userId: string) => {
  try {
    const docRef = doc(db, "favorites", userId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      console.log("Favorites data:", docSnap.data());
      return docSnap.data();
    } else {
      console.log("No such document!");
      return null;
    }
  } catch (error) {
    console.error("Error fetching favorites: ", error);
    return null;
  }
};
