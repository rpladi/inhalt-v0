"use client";

import { useState } from "react";
import { PageHead, SectionTitle } from "@/components/ui";
import { MascotSays } from "@/components/mascot";
import { bookingOn, bookingsForEquipment, bookingsForMember, findConflicts, nextBooking } from "@/lib/calc";
import { formatDate, formatMoney } from "@/lib/format";
import { useStore } from "@/lib/store";

export default function ResourcesPage() {
  const { db, toggleMaintenance } = useStore();
  const [query, setQuery] = useState("");
  const conflicts = findConflicts(db.bookings);

  const members = db.members.filter((m) => `${m.name} ${m.role}`.toLowerCase().includes(query.toLowerCase()));
  const equipment = db.equipment.filter((q) => `${q.name} ${q.category}`.toLowerCase().includes(query.toLowerCase()));
  const freeCrew = db.members.filter((m) => !bookingOn(bookingsForMember(m.id, db.bookings))).length;
  const freeKit = db.equipment.filter((q) => !q.inMaintenance && !bookingOn(bookingsForEquipment(q.id, db.bookings))).length;
  const lent = db.agent.facts.filter((f) => f.subjectKind === "gear");

  return (
    <>
      <PageHead title="Resources and gear" lead="Who is free, what is free, and what is out on loan." />

      <div className="grid gap-3 sm:grid-cols-4 mb-5">
        <div className="stat bg-base-100 rounded-box border border-base-300">
          <p className="stat-title">Crew free today</p>
          <p className="stat-value text-2xl">{freeCrew}</p>
        </div>
        <div className="stat bg-base-100 rounded-box border border-base-300">
          <p className="stat-title">Kit free today</p>
          <p className="stat-value text-2xl">{freeKit}</p>
        </div>
        <div className="stat bg-base-100 rounded-box border border-base-300">
          <p className="stat-title">In maintenance</p>
          <p className="stat-value text-2xl">{db.equipment.filter((q) => q.inMaintenance).length}</p>
        </div>
        <div className="stat bg-base-100 rounded-box border border-base-300">
          <p className="stat-title">Clashes</p>
          <p className="stat-value text-2xl">{conflicts.length}</p>
        </div>
      </div>

      {lent.length > 0 && (
        <div className="alert alert-soft mb-5 items-start">
          <MascotSays size={24} title="Gear I am tracking from your messages">
            {lent.map((f) => f.text).join(" ")}
          </MascotSays>
        </div>
      )}

      <input
        type="search"
        className="input input-sm w-64 mb-4"
        placeholder="Filter by person or equipment"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label="Filter by person or equipment"
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <div>
          <SectionTitle>People</SectionTitle>
          <div className="overflow-x-auto card card-border bg-base-100">
            <table className="table table-sm">
              <thead>
                <tr>
                  <th>Person</th>
                  <th>Role</th>
                  <th>Day rate</th>
                  <th>Phone</th>
                  <th>Today</th>
                  <th>Next</th>
                </tr>
              </thead>
              <tbody>
                {members.map((m) => {
                  const own = bookingsForMember(m.id, db.bookings);
                  const today = bookingOn(own);
                  const next = nextBooking(own);
                  return (
                    <tr key={m.id}>
                      <td className="font-medium">
                        <span className={`status ${today ? "status-warning" : "status-success"} mr-2`} />
                        {m.name}
                      </td>
                      <td>
                        {m.role}
                        <span className="badge badge-xs badge-ghost ml-1">{m.kind}</span>
                      </td>
                      <td>{m.dayRate ? formatMoney(m.dayRate) : "On the team"}</td>
                      <td className="text-xs text-base-content/60">{m.phone}</td>
                      <td className="text-xs">{today ? today.title : "Free"}</td>
                      <td className="text-xs text-base-content/60">{next ? `${next.title}, ${formatDate(next.start)}` : "Nothing booked"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <SectionTitle>Equipment</SectionTitle>
          <div className="overflow-x-auto card card-border bg-base-100">
            <table className="table table-sm">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Category</th>
                  <th>Today</th>
                  <th>Next</th>
                  <th>Maintenance</th>
                </tr>
              </thead>
              <tbody>
                {equipment.map((q) => {
                  const own = bookingsForEquipment(q.id, db.bookings);
                  const today = bookingOn(own);
                  const next = nextBooking(own);
                  return (
                    <tr key={q.id}>
                      <td className="font-medium">
                        <span className={`status ${q.inMaintenance ? "status-error" : today ? "status-warning" : "status-success"} mr-2`} />
                        {q.name}
                      </td>
                      <td>{q.category}</td>
                      <td className="text-xs">{q.inMaintenance ? "In maintenance" : today ? today.title : "Free"}</td>
                      <td className="text-xs text-base-content/60">{next ? formatDate(next.start) : "Nothing booked"}</td>
                      <td>
                        <button type="button" className="btn btn-xs" onClick={() => toggleMaintenance(q.id)}>
                          {q.inMaintenance ? "Mark as working" : "Send to maintenance"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
