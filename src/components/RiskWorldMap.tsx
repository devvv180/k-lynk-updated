import { riskEvents } from "../data/riskData"

type Props = {
    events: any[]
}

function severityColor(s: number) {
    if (s >= 0.8) return "#ff3b3b"
    if (s >= 0.6) return "#ff8c00"
    return "#ffd000"
}

export default function RiskWorldMap({ events }: Props) {

    return (
        <div
            style={{
                position: "relative",
                height: 260,
                background: "#0b1626",
                borderRadius: 8,
                overflow: "hidden"
            }}
        >

            {events.map((e, i) => (

                <div
                    key={i}
                    style={{
                        position: "absolute",
                        left: `${20 + (i * 7) % 70}%`,
                        top: `${30 + (i * 5) % 40}%`,
                        width: 10,
                        height: 10,
                        borderRadius: "50%",
                        background: severityColor(e.severity),
                        boxShadow: `0 0 12px ${severityColor(e.severity)}`,
                        opacity: 0.9
                    }}
                />

            ))}

        </div>
    )
}