import React, { useState } from "react";
import { Navigate, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/authContext";
import { doCreateUserWithEmailAndPassword } from "../firebase/auth";

import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import { FormControl } from "@mui/material";

const Register = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setconfirmPassword] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // @ts-ignore
  const { userLoggedIn } = useAuth();

  // @ts-ignore
  const onSubmit = async (e) => {
    e.preventDefault();
    if (!isRegistering) {
      setIsRegistering(true);
      await doCreateUserWithEmailAndPassword(email, password);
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
      <div style={{ fontWeight: "bold", fontSize: 40 }}>CREATE ACCOUNT</div>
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
        <TextField
          id='password'
          label='Confirm Password'
          type='password'
          variant='outlined'
          value={confirmPassword}
          onChange={(ev) => setconfirmPassword(ev.target.value)}
          fullWidth
        />
        <Button
          variant='contained'
          onClick={onSubmit}>
          LogIn
        </Button>
      </FormControl>
      <p>
        Already have an account? <Link to={"/login"}>Log In</Link>
      </p>
    </div>
  );
};

export default Register;
