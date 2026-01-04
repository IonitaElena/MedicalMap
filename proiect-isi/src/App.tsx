import "./App.css";

import "@arcgis/map-components/dist/components/arcgis-map";
// import { ArcgisLegend, ArcgisMap, ArcgisZoom } from "@arcgis/map-components-react";

import Home from "./components/Home";
import { useRoutes } from "react-router-dom";
import { AuthProvider } from "./context/authContext";
import Login from "./components/Login";
import Register from "./components/Register";
import Favorits from "./components/Favorits";
import Reminders from "./components/Reminders";
import { FavoritesProvider } from "./context/FavoritesContext";
import { RemindersProvider } from "./context/RemindersContext";
import Favorites from "./components/Favorits";

function App() {
  const routesArray = [
    {
      path: "*",
      element: <Login />,
    },
    {
      path: "/login",
      element: <Login />,
    },
    {
      path: "/register",
      element: <Register />,
    },
    {
      path: "/home",
      element: <Home />,
    },
    {
      path: "/favorites",
      element: <Favorites />,
    },
    {
      path: "/reminders",
      element: <Reminders />,
    },
  ];
  let routesElement = useRoutes(routesArray);

  return (
    <AuthProvider>
      <FavoritesProvider>
        <RemindersProvider>
          <div>{routesElement}</div>
        </RemindersProvider>
      </FavoritesProvider>
    </AuthProvider>
  );
}

export default App;
