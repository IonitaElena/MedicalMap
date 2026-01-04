import React from "react";
import ArcGISMap from "../ArcGISMap";
import { useAuth } from "../context/authContext";
import "@arcgis/map-components/dist/components/arcgis-map";
import { doSignOut } from "../firebase/auth";
import { useNavigate } from "react-router-dom";
import NavBar from "./Navbar.tsx";
import Button from "@mui/material/Button";

const Home = () => {
  // @ts-ignore
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const onLogout = () => {
    doSignOut().then(() => {
      navigate("/login");
    });
  };

  return (
    <div className="text-2xl font-bold pt-14">
      <NavBar onLogout={onLogout} />
      <p>
        Hello{" "}
        {currentUser.displayName ? currentUser.displayName : currentUser.email},
        you are now logged in.
      </p>
      <p>Zoom in to find medical facilities.</p>
      <h2
        style={{
          textAlign: "center",
          marginBottom: "-50px",
          color: "#007BFF", 
          fontSize: "2.5rem", 
          fontFamily: "'Roboto', sans-serif", 
          textShadow: "2px 2px 4px rgba(0,0,0,0.2)",
        }}
      >
        Medical Map
      </h2>
      <div style={{ height: 50 }} />
      <ArcGISMap />
    </div>
  );
};

export default Home;
