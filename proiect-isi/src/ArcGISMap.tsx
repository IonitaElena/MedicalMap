import { useRef, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Map from "@arcgis/core/Map";
import MapView from "@arcgis/core/views/MapView";
import FeatureLayer from "@arcgis/core/layers/FeatureLayer";
import { useFavorites } from "./context/FavoritesContext";
import Locate from "@arcgis/core/widgets/Locate";
import Search from "@arcgis/core/widgets/Search";
import RouteParameters from "@arcgis/core/rest/support/RouteParameters";
import FeatureSet from "@arcgis/core/rest/support/FeatureSet";
import * as route from "@arcgis/core/rest/route.js";
import Graphic from "@arcgis/core/Graphic";
import GraphicsLayer from "@arcgis/core/layers/GraphicsLayer";
import { useAuth } from "./context/authContext";
import { arrayUnion, doc, getDoc, setDoc } from "firebase/firestore";
import { useReminders } from "./context/RemindersContext";

const ArcGISMap = () => {
  const mapDiv = useRef(null);
  const navigate = useNavigate();
  // @ts-ignore
  const { addToFavorites } = useFavorites();
  const { addToReminders } = useReminders();
  const [favorites, setFavorites] = useState([]);
  const [reminders, setReminders] = useState([]);
  const [filterType, setFilterType] = useState("all");
  const [userLocation, setUserLocation] = useState(null);
  const [routingLayer, setRoutingLayer] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState(null);
  // @ts-ignore
  const { currentUser } = useAuth();

  //rezervare programare(se activeaza doar daca avem si clinica selectata)
  const handleReservationClick = (clinic: any) => {
    const reservationPopup = document.createElement("div");
    reservationPopup.style.position = "absolute";
    reservationPopup.style.backgroundColor = "white";
    reservationPopup.style.border = "1px solid #ccc";
    reservationPopup.style.padding = "15px";
    reservationPopup.style.borderRadius = "5px";
    reservationPopup.style.boxShadow = "0 4px 8px rgba(0, 0, 0, 0.2)";
    reservationPopup.style.bottom = "20px";
    reservationPopup.style.right = "20px";
    reservationPopup.style.zIndex = "9999";
    reservationPopup.style.width = "300px";

    reservationPopup.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
        <h3 style="margin: 0;">Reservation for ${clinic.name}</h3>
        <button id="closeReservationPopup" style="background: none; border: none; font-size: 16px; cursor: pointer; color: #888;">&times;</button>
      </div>
      <form id="reservationForm">
        <div style="margin-bottom: 10px;">
          <label for="reservationDate">Date:</label><br />
          <input type="date" id="reservationDate" name="date" required style="width: 100%;" />
        </div>
        <div style="margin-bottom: 10px;">
          <label for="reservationTime">Time:</label><br />
          <input type="time" id="reservationTime" name="time" required style="width: 100%;" />
        </div>
        <div style="margin-bottom: 10px;">
          <label for="reservationComment">Comment:</label><br />
          <textarea id="reservationComment" name="comment" rows="3" style="width: 100%;"></textarea>
        </div>
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <button type="button" id="saveReservationButton" style="background-color: #4CAF50; color: white; border: none; padding: 10px 20px; cursor: pointer; border-radius: 5px;">
            Save
          </button>
          <button type="button" id="cancelReservationButton" style="background-color: #f44336; color: white; border: none; padding: 10px 20px; cursor: pointer; border-radius: 5px;">
            Close
          </button>
        </div>
      </form>
    `;

    document.body.appendChild(reservationPopup);

    const closeButton: any = document.getElementById("closeReservationPopup");
    const cancelButton: any = document.getElementById(
      "cancelReservationButton"
    );
    const closePopup = () => {
      document.body.removeChild(reservationPopup);
    };

    closeButton.addEventListener("click", closePopup);
    cancelButton.addEventListener("click", closePopup);

    const saveButton: any = document.getElementById("saveReservationButton");
    saveButton.addEventListener("click", async () => {
      const date = document.getElementById("reservationDate").value;
      const time = document.getElementById("reservationTime").value;
      const comment = document.getElementById("reservationComment").value;

      if (date && time) {
        const reminder = { date, time, comment, clinic };

        // Update local state
        setReminders((prev: any) => [...prev, reminder] as any);

        addToReminders(reminder);

        document.body.removeChild(reservationPopup);
      } else {
        alert("Please fill in both date and time!");
      }
    });
  };

  const handleAddToFavorites = (clinic) => {
    // Verific daca clinica exista deja în favorite
    const isAlreadyFavorite = favorites.some(
      (favorite) =>
        favorite.name === clinic.name &&
        favorite.housenumber === clinic.housenumber &&
        favorite.street === clinic.street &&
        favorite.city === clinic.city &&
        favorite.postcode === clinic.postcode
    );

    if (isAlreadyFavorite) {
      // Afisez notificarea in cazul in care clinica este deja în favorite
      const notification = document.createElement("div");
      notification.innerText = "This clinic is already in your favorites!";
      notification.style.position = "absolute";
      notification.style.backgroundColor = "rgba(255, 165, 0, 0.9)";
      notification.style.color = "white";
      notification.style.padding = "10px";
      notification.style.borderRadius = "5px";
      notification.style.bottom = "10px";
      notification.style.left = "50%";
      notification.style.transform = "translateX(-50%)";
      notification.style.zIndex = "9999";
      document.body.appendChild(notification);

      setTimeout(() => {
        document.body.removeChild(notification);
      }, 2000);
      return;
    }

    // Daca nu exista, o adaugam in favorite
    setFavorites([...favorites, clinic]);
    addToFavorites(clinic);

    //  Afisez notificarea in cazul in care a fost adăugată
    const notification = document.createElement("div");
    notification.innerText = "Added to Favorites!";
    notification.style.position = "absolute";
    notification.style.backgroundColor = "rgba(0, 0, 0, 0.8)";
    notification.style.color = "white";
    notification.style.padding = "10px";
    notification.style.borderRadius = "5px";
    notification.style.bottom = "10px";
    notification.style.left = "50%";
    notification.style.transform = "translateX(-50%)";
    notification.style.zIndex = "9999";
    document.body.appendChild(notification);

    setTimeout(() => {
      document.body.removeChild(notification);
    }, 2000);
  };

  const handleNoSelection = () => {
    // Afisez notificarea daca nicio clinica nu este selectata
    const notification = document.createElement("div");
    notification.innerText = "No clinic selected. Select a clinic first.";
    notification.style.position = "absolute";
    notification.style.backgroundColor = "rgba(255, 0, 0, 0.8)";
    notification.style.color = "white";
    notification.style.padding = "10px";
    notification.style.borderRadius = "5px";
    notification.style.bottom = "10px";
    notification.style.left = "50%";
    notification.style.transform = "translateX(-50%)";
    notification.style.zIndex = "9999";
    document.body.appendChild(notification);

    setTimeout(() => {
      document.body.removeChild(notification);
    }, 2000);
  };

  const calculateRoute = async () => {
    if (userLocation && selectedLocation && routingLayer) {
      routingLayer.removeAll();

      const location1 = new Graphic({
        geometry: {
          type: "point",
          longitude: userLocation.longitude,
          latitude: userLocation.latitude,
        },
        symbol: {
          type: "simple-marker",
          color: "blue",
          size: "10px",
          outline: {
            color: "white",
            width: 1,
          },
        },
      });

      const location2 = new Graphic({
        geometry: {
          type: "point",
          longitude: selectedLocation.geometry.longitude,
          latitude: selectedLocation.geometry.latitude,
        },
        symbol: {
          type: "simple-marker",
          color: "red",
          size: "10px",
          outline: {
            color: "white",
            width: 1,
          },
        },
      });

      // Define route parameters
      const routeParams = new RouteParameters({
        stops: new FeatureSet({
          features: [location1, location2],
        }),
        returnDirections: true,
      });

      try {
        const data = await route.solve(
          "https://route.arcgis.com/arcgis/rest/services/World/Route/NAServer/Route_World",
          routeParams
        );

        displayRoute(data);
        routingLayer.add(location1);
        routingLayer.add(location2);
      } catch (error) {
        console.error("Error calculating route:", error);
        alert("Error calculating route.");
      }
    } else {
      alert("Please select a location and ensure geolocation is enabled.");
    }
  };

  // Function to display the calculated route
  const displayRoute = (data) => {
    if (routingLayer) {
      routingLayer.removeAll(); // Ensure no duplicate routes

      const routeResult = data.routeResults[0].route;
      routeResult.symbol = {
        type: "simple-line",
        color: [5, 150, 255],
        width: 3,
      };

      const routeGraphic = new Graphic({
        geometry: routeResult.geometry,
        symbol: routeResult.symbol,
      });

      routingLayer.add(routeGraphic);
    }
  };

  useEffect(() => {
    if (mapDiv.current) {
      const map = new Map({
        basemap: "topo-vector",
      });

      const routingLayer = new GraphicsLayer();
      map.add(routingLayer);
      setRoutingLayer(routingLayer);

      const view = new MapView({
        container: mapDiv.current,
        map: map,
        center: [26.1, 44.4], //coordonate Bucuresti
        zoom: 5,
      });

      // pt locatie
      const locate = new Locate({
        view: view,
        useHeadingEnabled: true,
        goToOverride: (view, options) => {
          options.target.scale = 1500;
          return view.goTo(options.target);
        },
      });
      view.ui.add(locate, "top-left");

      // pt bara de cautare
      const search = new Search({
        view: view,
      });
      view.ui.add(search, "top-right");

      const layer = new FeatureLayer({
        url: "https://services-eu1.arcgis.com/zci5bUiJ8olAal7N/arcgis/rest/services/OSM_Medical_Facilities_EU/FeatureServer/0",
        //outFields: ["*"],
        outFields: [
          "name",
          "amenity",
          "addr:housenumber",
          "addr:street",
          "addr:city",
          "addr:postcode",
          "phone",
        ],
        popupTemplate: {
          title: "{name}",
          content: `
            <b>Amenity:</b> {amenity} <br/>
            <b>House Number:</b> {addr_housenumber} <br/>
            <b>Street:</b> {addr_street} <br/>
            <b>City:</b> {addr_city} <br/>
            <b>Post Code:</b> {addr_postcode} <br/>
            <b>Phone number:</b> {phone} <br/>
            `,
        },
      });

      // filtrul
      layer.definitionExpression =
        filterType === "all"
          ? ""
          : filterType === "phone"
          ? "amenity='clinic' AND phone IS NOT NULL"
          : `amenity='${filterType}'`;

      map.add(layer);

      // Am creat butonul pentru favorite
      const favoriteButton = document.createElement("button");
      favoriteButton.innerHTML = "&#10084;";
      favoriteButton.style = `
        background-color: white;
        border: 2px solid #4CAF50;
        border-radius: 50%;
        width: 40px;
        height: 40px;
        font-size: 18px;
        cursor: pointer;
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
      `;
      favoriteButton.title = "Add clinic to favorites";

      favoriteButton.addEventListener("click", () => {
        const selectedFeature = view.popup.selectedFeature;
        if (selectedFeature) {
          const attributes = selectedFeature.attributes;
          const clinic = {
            name: attributes.name || "Not available",
            amenity: attributes.amenity || "Not available",
            housenumber: attributes["addr_housenumber"] || "Not available",
            street: attributes["addr_street"] || "Not available",
            city: attributes["addr_city"] || "Not available",
            postcode: attributes["addr_postcode"] || "Not available",
          };
          handleAddToFavorites(clinic);
        } else {
          handleNoSelection();
        }
      });

      view.ui.add(favoriteButton, "top-right");

      view.on("click", (event) => {
        view.hitTest(event).then((response) => {
          const results = response.results;
          if (results.length > 0) {
            const graphic = results[0].graphic;
            setSelectedLocation(graphic);
            view.popup.open({
              title: graphic.attributes.name || "Clinic/Pharmacy",
              content: `
                <b>Amenity:</b> ${
                  graphic.attributes.amenity || "Not available"
                }<br/>
                <b>House Number:</b> ${
                  graphic.attributes["addr_housenumber"] || "Not available"
                }<br/>
                <b>Street:</b> ${
                  graphic.attributes["addr_street"] || "Not available"
                }<br/>
                <b>City:</b> ${
                  graphic.attributes["addr_city"] || "Not available"
                }<br/>
                <b>Post Code:</b> ${
                  graphic.attributes["addr_postcode"] || "Not available"
                }<br/>
                `,
              location: event.mapPoint,
            });
          }
        });
      });

      // adaugare buton de rezervare doar daca avem filtru de Make a Reservation
      if (filterType === "phone") {
        const reservationButton = document.createElement("button");
        reservationButton.innerText = "Make a Reservation";
        reservationButton.style = `
          position: absolute;
          bottom: 20px;
          right: 20px;
          background-color: #4CAF50;
          color: white;
          padding: 10px 20px;
          border: none;
          border-radius: 5px;
          font-size: 14px;
          cursor: pointer;
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
        `;
        // verific daca am clinica selectata ca sa am event
        reservationButton.addEventListener("click", () => {
          const selectedFeature = view.popup.selectedFeature;
          if (selectedFeature) {
            const attributes = selectedFeature.attributes;
            const clinic = {
              name: attributes.name || "Not available",
              amenity: attributes.amenity || "Not available",
              housenumber: attributes["addr_housenumber"] || "Not available",
              street: attributes["addr_street"] || "Not available",
              city: attributes["addr_city"] || "Not available",
              postcode: attributes["addr_postcode"] || "Not available",
            };
            handleReservationClick(clinic);
          } else {
            handleNoSelection();
          }
        });
        view.ui.add(reservationButton, "manual");
      }

      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((position) => {
          const userPoint = {
            longitude: position.coords.longitude,
            latitude: position.coords.latitude,
          };
          setUserLocation(userPoint);
          view.goTo(userPoint);
        });
      }
    }
  }, [addToFavorites, filterType]);

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "10px",
          backgroundColor: "#f8f9fa",
          borderBottom: "1px solid #ddd",
        }}>
        {/* Filter Type Dropdown */}
        <div style={{ display: "flex", alignItems: "center" }}>
          <label
            htmlFor='filterType'
            style={{ marginRight: "10px", fontWeight: "bold" }}>
            Show:
          </label>
          <select
            id='filterType'
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            style={{
              padding: "5px",
              border: "1px solid #ccc",
              borderRadius: "4px",
              backgroundColor: "white",
            }}>
            <option value='all'>All</option>
            <option value='pharmacy'>Pharmacies</option>
            <option value='clinic'>Clinics</option>
            <option value='doctors'>Doctors</option>
            <option value='hospital'>Hospitals</option>
            <option value='phone'>Make a reservation online</option>
          </select>
        </div>

        {/* Calculate Route Button */}
        <button
          onClick={calculateRoute}
          style={{
            padding: "10px 20px",
            backgroundColor: "#007bff",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
            fontWeight: "bold",
            boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
          }}>
          Calculate Route
        </button>
      </div>

      {/* Map Container */}
      <div
        style={{ width: "100%", height: "500px" }}
        ref={mapDiv}></div>
    </div>
  );
};

export default ArcGISMap;
