import React, { useState, useEffect } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from './firebase';
import Login from "./component/Login";
import Dashboard from "./component/Dasboard";
import { Button } from "react-bootstrap";
import { IoIosLogOut } from "react-icons/io";


export default function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    onAuthStateChanged(auth, (currentUser) => setUser(currentUser));
  }, []);

  if (!user) return <Login onLogin={setUser} />;

  return (
    <>
      <div className="p-3 d-flex justify-content-end">
  <Button
    onClick={() => signOut(auth)}
    style={{
      backgroundColor: "#008080",
      borderColor: "#008080",
      color: "white"
    }}
    onMouseOver={(e) => {
      e.target.style.backgroundColor = "#006666"; // darker teal on hover
      e.target.style.borderColor = "#006666";
    }}
    onMouseOut={(e) => {
      e.target.style.backgroundColor = "#008080";
      e.target.style.borderColor = "#008080";
    }}
  >
    <IoIosLogOut />
  </Button>
</div>

      <Dashboard user={user} />
    </>
  );
}
