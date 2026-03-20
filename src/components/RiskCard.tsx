interface Props {
  risk: any
  onClick: (risk: any) => void
}

export default function RiskCard({ risk, onClick }: Props) {
  return (
    <div
      onClick={() => onClick(risk)}
      style={{
        background: "#ffffff",
        padding: "16px",
        borderRadius: "12px",
        border: "1px solid #E2E8F0",
        marginBottom: "12px",
        cursor: "pointer",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h3 style={{ fontSize: "14px", fontWeight: 600 }}>
          {risk.name}
        </h3>

        <span style={{ color: "#00338D", fontWeight: "bold" }}>
          {(risk.score * 100).toFixed(0)}
        </span>
      </div>

      <div style={{ marginTop: "8px", height: "6px", background: "#eee" }}>
        <div
          style={{
            width: `${risk.score * 100}%`,
            height: "6px",
            background: "#00338D",
          }}
        />
      </div>
    </div>
  )
}