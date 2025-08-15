import React, { useState, useEffect, useMemo } from "react";
import {
  Container,
  Row,
  Col,
  Card,
  Button,
  Badge,
  ProgressBar,
  Form,
  Toast,
  ListGroup,
} from "react-bootstrap";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { db } from "../firebase";
import {
  collection,
  addDoc,
  query,
  where,
  orderBy,
  getDocs,
  Timestamp,
  serverTimestamp,
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import "./Dasboard.css";
import book from "../Assert/book.jpg";
import { PiNotepadFill } from "react-icons/pi";
import { IoHomeOutline, IoSaveOutline } from "react-icons/io5";
import { IoIosSearch } from "react-icons/io";
import { GoPencil } from "react-icons/go";
import { BsCollection } from "react-icons/bs";

const startOfLocalDay = (d) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate());

const isoDateLocal = (d) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

export default function Dashboard({ user }) {
  const [date, setDate] = useState(new Date());
  const [entry, setEntry] = useState("");
  const [entries, setEntries] = useState([]);
  const [searchDate, setSearchDate] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard"); // NEW
  const [journals, setJournals] = useState([]);
  const [showToast, setShowToast] = useState(false);
  const [lastSavedJournal, setLastSavedJournal] = useState("");

  const fetchEntries = async () => {
    const q = query(
      collection(db, "entries"),
      where("uid", "==", user.uid),
      orderBy("date", "desc")
    );
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    setEntries(rows);
  };

  
  const filteredByDate = searchDate
    ? entries.filter((e) => {
        const entryDate = e.date?.toDate ? e.date.toDate() : new Date(e.date); // handle Firestore Timestamp or ISO string
        return (
          entryDate.getFullYear() === searchDate.getFullYear() &&
          entryDate.getMonth() === searchDate.getMonth() &&
          entryDate.getDate() === searchDate.getDate()
        );
      })
    : entries;
  

  useEffect(() => {
    fetchEntries();
  }, [user?.uid]);
  const handleSaveJournal = async () => {
    if (!entry.trim()) return;

    try {
      const sod = startOfLocalDay(date);

      // Save to Firestore
      const docRef = await addDoc(collection(db, "entries"), {
        uid: user.uid,
        text: entry.trim(),
        date: Timestamp.fromDate(sod),
        dateKey: isoDateLocal(sod),
        createdAt: serverTimestamp(),
      });

      // Create local journal object for immediate UI update
      const newJournal = {
        id: docRef.id,
        date: date,
        text: entry.trim(),
      };

      // Update UI and toast state
      setJournals((prev) => [newJournal, ...prev]);
      setLastSavedJournal(entry.trim());
      setEntry("");
      setShowToast(true);

      // Auto-hide toast after 6 seconds
      setTimeout(() => setShowToast(false), 6000);

      // Refresh from Firestore to keep everything in sync
      await fetchEntries();
    } catch (error) {
      console.error("Error saving journal:", error);
    }
  };
  async function fetchJournals(userId) {
    try {
      const q = query(
        collection(db, "entries"),
        where("uid", "==", userId),
        orderBy("createdAt", "desc")
      );

      const snap = await getDocs(q);
      setEntries(snap.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    } catch (err) {
      console.error("Error fetching journals:", err);
    }
  }

  const auth = getAuth();
  const userId = auth.currentUser?.uid;

  async function fetchJournals(uid) {
    try {
      const q = query(
        collection(db, "entries"),
        where("uid", "==", uid),
        orderBy("date", "desc") // changed from createdAt to date
      );
      const snap = await getDocs(q);
      setEntries(snap.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    } catch (err) {
      console.error("Error fetching journals:", err);
    }
  }

  useEffect(() => {
    if (userId) {
      fetchJournals(userId);
    }
  }, [userId]);

  return (
    <div className="d-flex">
      {/* Sidebar */}
      <div className="sidebar">
        <div
          className={`sidebar-icon ${
            activeTab === "dashboard" ? "active" : ""
          }`}
          onClick={() => setActiveTab("dashboard")}
        >
          <IoHomeOutline />
        </div>
        <div
          className={`sidebar-icon ${activeTab === "pick" ? "active" : ""}`}
          onClick={() => setActiveTab("pick")}
        >
          <IoIosSearch />
        </div>
        <div
          className={`sidebar-icon ${activeTab === "write" ? "active" : ""}`}
          onClick={() => setActiveTab("write")}
        >
                   <GoPencil />

        </div>
        <div
          className={`sidebar-icon ${activeTab === "save" ? "active" : ""}`}
          onClick={() => setActiveTab("save")}
        >
        <IoSaveOutline /> 
        </div>
        <div
          className={`sidebar-icon ${activeTab === "previous" ? "active" : ""}`}
          onClick={() => setActiveTab("previous")}
        >
          <BsCollection />
        </div>
      </div>

      {/* Main Content */}
      <Container fluid className="p-4 dashboard-container">
        {activeTab === "dashboard" && (
          <>
            <Row>
              <Col>
                <h4 className="section-title">Recent Journal Entries</h4>
              </Col>
            </Row>

            <Row>
              {entries.slice(0, 4).map((e) => {
                const d = e.date?.toDate ? e.date.toDate() : e.date;
                const when = d?.toLocaleDateString(undefined, {
                  month: "long",
                  day: "numeric",
                });

                return (
                  <Col md={3} key={e.id} className="mb-4">
                    <Card className="journal-card">
                      <Card.Img
                        variant="top"
                        src={book}
                        className="journal-img"
                      />
                      <Card.Body>
                        <Badge className="date-badge">{when}</Badge>
                        <Card.Text className="mt-2">{e.text}</Card.Text>
                        <div className="d-flex justify-content-between mt-3">
                          <Button size="sm" variant="outline-dark">
                            View
                          </Button>
                          <span className="rating">★ 4.8/5</span>
                          <Button size="sm" className="progress-bar">
                            Expand
                          </Button>
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                );
              })}
            </Row>

            {/* Previous Entries */}
            <Row className="mt-4">
              <Col>
                <h4 className="section-title">Previous Entries</h4>
                <div className="d-flex flex-wrap">
                  {entries.slice(4, 10).map((e) => {
                    const d = e.date?.toDate ? e.date.toDate() : null;
                    const when =
                      d?.toLocaleDateString(undefined, {
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                      }) || e.dateKey;
                    return (
                      <div className="previous-entry" key={e.id}>
                        <p className="nodepadicon">
                          <PiNotepadFill />
                        </p>
                        {when}
                      </div>
                    );
                  })}
                </div>
              </Col>
            </Row>

            {/* My Entries */}
            <Row className="mt-4">
              <Col>
                <h4 className="section-title">My Entries</h4>
              </Col>
            </Row>
            <Row>
              {entries.slice(0, 2).map((e, idx) => (
                <Col md={6} key={idx} className="mb-4 border-1px-red ">
                  <Card className="my-entry-card d-flex flex-column flex-md-row align-items-center">
                    <Card.Img
                      variant="left"
                      src={book}
                      className="my-entry-img"
                    />
                    <Card.Body className="progerss-staus">
                      <Card.Title>
                        {idx === 0 ? "Exploring My Thoughts" : "Reflections"}
                      </Card.Title>
                      <Card.Subtitle className="mb-2 text-muted">
                        {idx === 0 ? "Jamie Taylor" : "Morgan Lee"}
                      </Card.Subtitle>
                      <ProgressBar
                        now={idx === 0 ? 75 : 45}
                        label={`${idx === 0 ? 75 : 45}% complete`}
                        className="progress custom-progress"
                      />
                    </Card.Body>
                  </Card>
                </Col>
              ))}
            </Row>

            {/* View All Button */}
            <div className="text-center">
              <Button variant="success" className="view-all-btn">
                View All
              </Button>
            </div>
          </>
        )}
        {activeTab === "write" && (
          <>
            <h4 className="section-title">Write New Entry</h4>
            <Row className="my-4">
              <Col md={3}>
                <DatePicker
                  selected={date}
                  onChange={(d) => setDate(d)}
                  className="form-control"
                />
              </Col>
              <Col md={6}>
                <Form.Control
                  type="text"
                  placeholder="Write your journal entry..."
                  value={entry}
                  onChange={(e) => setEntry(e.target.value)}
                />
              </Col>
              <Col md={3}>
                <Button variant="success" onClick={handleSaveJournal}>
                  Save
                </Button>
              </Col>
            </Row>

            {/* Saved Journals List */}
            <Row className="mt-4">
              <Col>
                <h5>Saved Journals</h5>
                <ListGroup>
                  {journals.map((j) => (
                    <ListGroup.Item key={j.id}>
                      {j.text} - {j.date.toLocaleDateString()}
                    </ListGroup.Item>
                  ))}
                </ListGroup>
              </Col>
            </Row>

            {/* Toast Notification */}
            <Toast
              show={showToast}
              onClose={() => setShowToast(false)}
              delay={6000}
              autohide
              style={{
                position: "fixed",
                bottom: "20px",
                right: "20px",
                backgroundColor: "green",
                color: "white",
              }}
            >
              <Toast.Body>
                New journal saved: <strong>{lastSavedJournal}</strong>
              </Toast.Body>
            </Toast>
          </>
        )}
        {activeTab === "previous" && (
          <>
            <h4 className="section-title mb-3">Previous Entries</h4>
            <Row>
              {entries.map((e) => {
                const d = e.date?.toDate ? e.date.toDate() : null;
                return (
                  <Col md={4} sm={6} xs={12} key={e.id} className="mb-3">
                    <Card className="shadow-sm border-0 h-100">
                      <Card.Body
                        style={{
                          background:
                            "linear-gradient(135deg, #fff0f5, #ffe5b4)",
                          borderRadius: "10px",
                        }}
                      >
                        <Card.Text className="mt-2">{e.text}</Card.Text>
                        <Badge
                          className="date-badge"
                          style={{
                            backgroundColor: "#ff7eb9",
                            fontSize: "0.8rem",
                          }}
                        >
                          {d?.toLocaleDateString() || "No Date"}
                        </Badge>

                        <div className="d-flex justify-content-between mt-3">
                          <Button size="sm" variant="outline-dark">
                            View
                          </Button>
                          <Button size="sm" className="progress-bar">
                            Expand
                          </Button>
                        </div>
                      </Card.Body>
                    </Card>
                  </Col>
                );
              })}
            </Row>
          </>
        )}

        {activeTab === "save" && (
          <>
            <h4 className="section-title">Saved Entries</h4>
            <p>Coming soon...</p>
          </>
        )}

        {activeTab === "pick" && (
          <>
            <h4 className="section-title">Pick a Date to Search</h4>
            <Row className="mb-3">
              <Col md={3}>
                <DatePicker
                  selected={searchDate}
                  onChange={(d) => setSearchDate(d)}
                  placeholderText="Search by date"
                  className="form-control"
                  isClearable
                />
              </Col>
              <Col md={2}>
                <Button variant="secondary" onClick={() => setSearchDate(null)}>
                  Clear
                </Button>
              </Col>
            </Row>

            <Row>
              {filteredByDate.length > 0 ? (
                filteredByDate.map((e) => {
                  const d = e.date?.toDate ? e.date.toDate() : new Date(e.date);
                  const when = d.toLocaleDateString(undefined, {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  });

                  return (
                    <Col md={3} key={e.id} className="mb-4">
                      <Card className="journal-card">
                        <Card.Body>
                          <Badge bg="info" className="date-badge">
                            {when}
                          </Badge>
                          <Card.Text className="mt-2">{e.text}</Card.Text>
                        </Card.Body>
                      </Card>
                    </Col>
                  );
                })
              ) : (
                <Col>
                  <p>No journal entries found for this date.</p>
                </Col>
              )}
            </Row>
          </>
        )}
      </Container>
    </div>
  );
}
