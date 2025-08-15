import React from "react";
import { Button, Container } from "react-bootstrap";
import { signInWithPopup } from "firebase/auth";
import { auth, provider } from "../firebase";


export default function Login({ onLogin }) {
  const handleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, provider);
      onLogin(result.user);
    } catch (error) {
      console.error(error);
    }

  };

  return (
    <Container className="d-flex flex-column align-items-center justify-content-center vh-100">
      <h1 className="mb-4">Daily Journal</h1>
      <p>Welcome to Daily Journal</p>
      <Button variant="warning" onClick={handleLogin}>
        Sign in with Google
      </Button>
    </Container>
  );
}
