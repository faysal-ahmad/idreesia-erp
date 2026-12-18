interface BaggageCardFields {
  baggageDetails?: string | null;
  bagLocation?: string | null;
}

/**
 * A baggage card in one line, for places with room for a single line of details:
 * where the bags are kept, then what they are, e.g. "Location: Rack 3 · 1 black suitcase".
 */
const baggageSummary = ({ baggageDetails, bagLocation }: BaggageCardFields) =>
  [bagLocation ? `Location: ${bagLocation}` : null, baggageDetails].filter(Boolean).join(' · ');

export default baggageSummary;
