import React from "react";
import Box from "@mui/material/Box";
import Drawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import Divider from "@mui/material/Divider";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import Button from "@mui/material/Button";
import { useNavigate } from "react-router-dom";

const NavBar = ({ onLogout }: { onLogout: () => void }) => {
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const navigate = useNavigate();

  const toggleDrawer =
    (newOpen: boolean | ((prevState: boolean) => boolean)) => () => {
      setDrawerOpen(newOpen);
    };

  const DrawerList = (
    <Box
      sx={{ width: 250 }}
      role='presentation'
      onClick={toggleDrawer(false)}>
      <List>
        {["Home", "Favorites", "Reminders"].map((text) => (
          <ListItem
            key={text}
            disablePadding>
            <ListItemButton onClick={() => navigate(`/${text.toLowerCase()}`)}>
              <ListItemText primary={text} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
      <Divider />
      <List>
        {["Logout"].map((text) => (
          <ListItem
            key={text}
            disablePadding>
            <ListItemButton onClick={text === "Logout" ? onLogout : undefined}>
              <ListItemText primary={text} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );

  return (
    <div>
      <Button
        variant='outlined'
        onClick={toggleDrawer(true)}
        sx={{
          position: "absolute",
          top: 10,
          left: 10,
          color: "green",
          borderColor: "green",
        }}>
        Open Menu
      </Button>
      <Drawer
        open={drawerOpen}
        onClose={toggleDrawer(false)}>
        {DrawerList}
      </Drawer>
    </div>
  );
};

export default NavBar;
