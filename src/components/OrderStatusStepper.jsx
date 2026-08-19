/**
 * OrderStatusStepper — 4-stage progress indicator for an order.
 *
 * Props:
 *  - status: "confirmed" | "packed" | "out-for-delivery" | "delivered".
 *    Defaults to "confirmed". Any unknown value collapses to the first
 *    stage.
 *
 * Layout:
 *  - md+ screens: a horizontal row with the label and a small emoji hint
 *    beneath each node.
 *  - Smaller screens: a vertical timeline with the label on the right and
 *    an "In progress" hint next to the current step.
 *
 * Connector colouring:
 *  - Between two completed steps -> solid violet.
 *  - Between the current step and the next -> marching stripes to signal
 *    live progress.
 *  - Between two upcoming steps -> flat gray.
 */

const STEPS = [
  { id: "confirmed", label: "Order Confirmed", emoji: "\u{2705}" },
  { id: "packed", label: "Order Packed", emoji: "\u{1F4E6}" },
  { id: "out-for-delivery", label: "Out for Delivery", emoji: "\u{1F6F5}" },
  { id: "delivered", label: "Delivered", emoji: "\u{1F389}" },
];

function currentIndex(status) {
  const idx = STEPS.findIndex((s) => s.id === status);
  return idx === -1 ? 0 : idx;
}

/**
 * Class list for the connector at position `connectorIdx`, which sits
 * between STEPS[connectorIdx] and STEPS[connectorIdx + 1].
 */
function connectorColorClasses(connectorIdx, activeIdx) {
  if (connectorIdx < activeIdx) return "bg-violet-500";
  if (connectorIdx === activeIdx) return "bg-violet-200 progress-marching";
  return "bg-gray-200";
}

function nodeClasses(i, activeIdx) {
  const base = "h-10 w-10 rounded-full grid place-items-center";
  const isCompleted = i < activeIdx;
  const isCurrent = i === activeIdx;
  if (isCompleted || isCurrent) {
    return `${base} bg-gradient-to-br from-violet-600 to-fuchsia-500 text-white shadow-md shadow-violet-500/40${
      isCurrent ? " bounce-in" : ""
    }`;
  }
  return `${base} bg-white border-2 border-gray-200 text-gray-400`;
}

function NodeContent({ index, activeIdx }) {
  if (index < activeIdx) {
    return <span aria-hidden="true">{"\u2713"}</span>;
  }
  if (index === activeIdx) {
    return <span className="font-bold">{index + 1}</span>;
  }
  return <span>{index + 1}</span>;
}

function horizontalLabelClasses(i, activeIdx) {
  if (i <= activeIdx) {
    return "text-xs font-semibold text-gray-900 mt-2 text-center max-w-[80px]";
  }
  return "text-xs text-gray-400 mt-2 text-center max-w-[80px]";
}

function verticalLabelClasses(i, activeIdx) {
  return i <= activeIdx
    ? "text-sm font-semibold text-gray-900"
    : "text-sm text-gray-400";
}

export default function OrderStatusStepper({ status = "confirmed" }) {
  const activeIdx = currentIndex(status);
  const lastIdx = STEPS.length - 1;

  return (
    <div className="w-full">
      {/* Horizontal timeline (md and up) */}
      <ol className="hidden md:flex items-start justify-between">
        {STEPS.map((step, i) => (
          <li
            key={step.id}
            className="flex-1 flex flex-col items-center relative"
          >
            <div className="flex items-center w-full">
              {i > 0 ? (
                <div
                  className={`flex-1 h-1 rounded-full ${connectorColorClasses(
                    i - 1,
                    activeIdx
                  )}`}
                />
              ) : (
                <div className="flex-1" />
              )}
              <div
                className={nodeClasses(i, activeIdx)}
                aria-current={i === activeIdx ? "step" : undefined}
              >
                <NodeContent index={i} activeIdx={activeIdx} />
              </div>
              {i < lastIdx ? (
                <div
                  className={`flex-1 h-1 rounded-full ${connectorColorClasses(
                    i,
                    activeIdx
                  )}`}
                />
              ) : (
                <div className="flex-1" />
              )}
            </div>
            <div className="text-sm mt-2" aria-hidden="true">
              {step.emoji}
            </div>
            <div className={horizontalLabelClasses(i, activeIdx)}>
              {step.label}
            </div>
          </li>
        ))}
      </ol>

      {/* Vertical timeline (below md) */}
      <ol className="md:hidden">
        {STEPS.map((step, i) => (
          <li key={step.id} className="flex items-start gap-4 py-1">
            <div className="flex flex-col items-center self-stretch">
              <div
                className={nodeClasses(i, activeIdx)}
                aria-current={i === activeIdx ? "step" : undefined}
              >
                <NodeContent index={i} activeIdx={activeIdx} />
              </div>
              {i < lastIdx && (
                <div
                  className={`w-1 flex-1 min-h-[36px] rounded-full mt-1 ${connectorColorClasses(
                    i,
                    activeIdx
                  )}`}
                />
              )}
            </div>
            <div className="flex-1 pt-2 pb-4">
              <div className={verticalLabelClasses(i, activeIdx)}>
                <span aria-hidden="true">{step.emoji}</span> {step.label}
              </div>
              {i === activeIdx && i < lastIdx && (
                <div className="text-xs text-violet-600 font-medium mt-0.5">
                  In progress
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
