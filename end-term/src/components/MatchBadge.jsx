import { matchLabel } from "../utils/matching";

// The compatibility score of a pet, with a color: green, yellow or red.
export default function MatchBadge({ score }) {
  const tone = score >= 70 ? "high" : score >= 45 ? "mid" : "low";
  return (
    <span className={`match ${tone}`} title={matchLabel(score)}>
      {score}% match
    </span>
  );
}
