import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

function renderInlineFormatting(line) {
  const parts = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-charcoal-950">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic text-charcoal-700">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

const FormattedAssistantText = ({ text = '', actions = [], onNavigateAction }) => {
  const lines = String(text).split('\n');

  return (
    <div className="space-y-2">
      <div className="space-y-1">
        {lines.map((line, i) =>
          line.trim() === '' ? (
            <div key={i} className="h-1" />
          ) : (
            <p key={i} className="leading-relaxed">
              {renderInlineFormatting(line)}
            </p>
          )
        )}
      </div>

      {Array.isArray(actions) && actions.length > 0 && (
        <div className="pt-1.5 flex flex-wrap gap-1.5">
          {actions.map((action, idx) => (
            <Link
              key={`${action.path}-${idx}`}
              to={action.path}
              onClick={() => {
                if (onNavigateAction) onNavigateAction(action);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cream-100 hover:bg-forest hover:text-white text-forest border border-cream-300 text-[11px] font-semibold transition-colors duration-150"
            >
              <span>{action.label}</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default FormattedAssistantText;
