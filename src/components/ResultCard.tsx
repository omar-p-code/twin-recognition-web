import React from 'react';
import './ResultCard.css';

type MatchLabel = 'same_person' | 'twins' | 'different';

interface ResultCardProps {
   label: MatchLabel;
   confidence: number;
   distance: number;
}

const LABEL_COLORS: Record<MatchLabel, string> = {
   same_person: 'var(--success)',
   twins: 'var(--warning)',
   different: 'var(--destructive)',
};

const LABEL_NAMES: Record<MatchLabel, string> = {
   same_person: 'Same Person',
   twins: 'Likely Twins',
   different: 'Different',
};

const ResultCard: React.FC<ResultCardProps> = ({ label, confidence, distance }) => {
   return (
      <div className="result-card">
         <span
            className="result-label"
            style={{ color: LABEL_COLORS[label] }}
         >
            {LABEL_NAMES[label]}
         </span>
         <span
            className="result-confidence"
            style={{ color: LABEL_COLORS[label] }}
         >
            {Math.round(confidence)}%
         </span>
         <span className="result-distance">
            Distance: {distance.toFixed(4)}
         </span>
      </div>
   );
};

export default ResultCard;