import React, { useState, useEffect } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from './firebase';
import Login from "./component/Login";
import Dashboard from "./component/Dasboard";
import { Button } from "react-bootstrap";

export default function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    onAuthStateChanged(auth, (currentUser) => setUser(currentUser));
  }, []);

  if (!user) return <Login onLogin={setUser} />;

  return (
    <>
      <div className="p-3 d-flex justify-content-end">
        <Button variant="danger" onClick={() => signOut(auth)}>Logout</Button>
      </div>
      <Dashboard user={user} />
    </>
  );
}
