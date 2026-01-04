import { MouseEvent, useState } from "react";
import { Navigate, Link } from "react-router-dom";

import { useAuth } from "../context/authContext";
import { doSignInWithEmailAndPassword } from "../firebase/auth";

import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import { FormControl } from "@mui/material";

const Login = () => {
  // @ts-ignore
  const { userLoggedIn } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const onSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
    console.log(isSigningIn);
    if (!isSigningIn) {
      setIsSigningIn(true);
      await doSignInWithEmailAndPassword(email, password);
      // doSendEmailVerification()
    }
  };

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",

        flexDirection: "column",
        gap: "20px",
      }}>
      {userLoggedIn && (
        <Navigate
          to={"/home"}
          replace={true}
        />
      )}
      <div style={{ fontWeight: "bold", fontSize: 50 }}>WELCOME</div>
      <FormControl style={{ width: "300px", gap: "20px" }}>
        <TextField
          id='email'
          label='Email'
          variant='outlined'
          value={email}
          onChange={(ev) => setEmail(ev.target.value)}
          fullWidth
        />
        <TextField
          id='password'
          label='Password'
          type='password'
          variant='outlined'
          value={password}
          onChange={(ev) => setPassword(ev.target.value)}
          fullWidth
        />
        <Button
          variant='contained'
          onClick={onSubmit}>
          LogIn
        </Button>
      </FormControl>
      <p>
        Don't have an account? <Link to={"/register"}>Sign up</Link>
      </p>
    </div>
  );
};

export default Login;
