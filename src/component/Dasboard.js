import React, { useState, useEffect, useMemo } from "react";
import { Container, Row, Col, Card, Form, Button } from "react-bootstrap";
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

const startOfLocalDay = (d) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate()); // local midnight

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

  // fetch entries for this user ordered by Timestamp date (desc)
  const fetchEntries = async () => {
    const q = query(
      collection(db, "entries"),
      where("uid", "==", user.uid),
      orderBy("date", "desc") // 'date' is a Timestamp
    );
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    setEntries(rows);
  };

  // save using Timestamp + dateKey
  const handleSave = async () => {
    if (!entry.trim()) return;
    const sod = startOfLocalDay(date);
    await addDoc(collection(db, "entries"), {
      uid: user.uid,
      text: entry.trim(),
      date: Timestamp.fromDate(sod),      // for sorting and ranges
      dateKey: isoDateLocal(sod),         // for equality search (YYYY-MM-DD)
      createdAt: serverTimestamp(),
    });
    setEntry("");
    await fetchEntries();
  };

  // filter by exact day using the string key (no timezone surprises)
  const filteredEntries = useMemo(() => {
    if (!searchDate) return entries;
    const key = isoDateLocal(startOfLocalDay(searchDate));
    return entries.filter((e) => e.dateKey === key);
  }, [entries, searchDate]);

  useEffect(() => {
    fetchEntries();
  }, [user?.uid]);

  return (
    <Container fluid className="p-4">
      <h3>Welcome, {user.displayName || user.email}</h3>

      {/* Add New Entry */}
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
          <Button variant="success" onClick={handleSave}>
            Save
          </Button>
        </Col>
      </Row>

      {/* Search by Date */}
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

      {/* Journal Entries */}
      <Row>
        {filteredEntries.map((e) => {
          const d = e.date?.toDate ? e.date.toDate() : null; 
          const when =
            d?.toLocaleDateString(undefined, {
              year: "numeric",
              month: "short",
              day: "2-digit",
            }) || e.dateKey;
          return (
            <Col md={4} key={e.id} className="mb-3">
              <Card>
                <Card.Body>
                  <Card.Title>{when}</Card.Title>
                  <Card.Text>{e.text}</Card.Text>
                </Card.Body>
              </Card>
            </Col>
          );
        })}
      </Row>
    </Container>
  );
}
