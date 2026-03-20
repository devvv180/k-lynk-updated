/** @jsxImportSource react */
import type { EventType } from "../types";

interface Props {
  event: EventType;
}

export default function EventCard({ event }: Props) {
  return (
    <div
      style={{
        background: "#ffffff",
        padding: "18px",
        borderRadius: "12px",
        border: "1px solid #E2E8F0",
        boxShadow: "0 6px 18px rgba(0,0,0,0.05)",
      }}
    >
      <h2
        style={{
          fontSize: "16px",
          fontWeight: 600,
          color: "#00205B",
          marginBottom: "8px",
        }}
      >
        {event.title}
      </h2>

      <p
        style={{
          fontSize: "12px",
          color: "#8A96A8",
          marginBottom: "10px",
        }}
      >
        Category: {event.category}
      </p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
        {event.tags.map((tag, index) => (
          <span
            key={index}
            style={{
              fontSize: "10px",
              background: "#EEF2FF",
              color: "#4F46E5",
              padding: "4px 8px",
              borderRadius: "20px",
            }}
          >
            #{tag}
          </span>
        ))}
      </div>
    </div>
  );
}