"use client";

import { MascotSays } from "@/components/mascot";
import { PageHead, SectionTitle } from "@/components/ui";

const ROWS = [
  ["WhatsApp and Gmail", "Scripted messages you play from a panel", "Read-only access the owner grants"],
  ["Voice notes and bill photos", "Scripted transcripts and placeholder bills", "Processed inside the studio's deployment"],
  ["Bank messages", "One scripted SMS", "Read-only. Inhalt never moves money"],
  ["Messages to clients", "Nothing is sent", "Sent only when the owner taps send"],
  ["Where it is stored", "Your browser, on this device", "The studio's own deployment"],
];

export default function PrivacyPage() {
  return (
    <>
      <PageHead title="Privacy and deployment" lead="How Inhalt is designed to run for your studio." />

      <div className="alert alert-soft mb-5 items-start">
        <MascotSays size={24} title="This prototype runs entirely in your browser on scripted data.">
          Nothing described on this page is connected yet. It is the intended setup, written plainly.
        </MascotSays>
      </div>

      <div className="grid gap-4 lg:grid-cols-3 mb-6">
        <div className="card card-border bg-base-100">
          <div className="card-body gap-2">
            <SectionTitle>Where the data lives</SectionTitle>
            <p className="text-sm text-base-content/80">
              Your studio gets its own deployment. Briefs, rates, client messages and everything Inhalt reads stay inside it.
            </p>
          </div>
        </div>
        <div className="card card-border bg-base-100">
          <div className="card-body gap-2">
            <SectionTitle>The model</SectionTitle>
            <p className="text-sm text-base-content/80">
              An open-weight model, installed and maintained for your studio by the Inhalt team. Which model has not been chosen yet, so this page does not name one.
            </p>
          </div>
        </div>
        <div className="card card-border bg-base-100">
          <div className="card-body gap-2">
            <SectionTitle>Training</SectionTitle>
            <p className="text-sm text-base-content/80">
              Nothing you record is used to train anyone else&apos;s model.
            </p>
          </div>
        </div>
      </div>

      <SectionTitle>What this prototype actually does</SectionTitle>
      <div className="overflow-x-auto card card-border bg-base-100">
        <table className="table table-sm">
          <thead>
            <tr>
              <th>Part</th>
              <th>In this prototype</th>
              <th>As designed</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([part, now, designed]) => (
              <tr key={part}>
                <td className="font-medium">{part}</td>
                <td className="text-base-content/70">{now}</td>
                <td className="text-base-content/70">{designed}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-base-content/50 mt-3">
        No certifications, encryption details or model names are claimed here, because none have been decided.
      </p>
    </>
  );
}
