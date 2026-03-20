import RiskCard from "./RiskCard"

interface Props {
  risks: any[]
  onSelect: (risk: any) => void
}

export default function RiskList({ risks, onSelect }: Props) {
  return (
    <div>
      {risks.map((risk) => (
        <RiskCard key={risk.id} risk={risk} onClick={onSelect} />
      ))}
    </div>
  )
}