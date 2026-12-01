import React from 'react';
import type { EvaluationTest, Fragrance, Perceptions } from '../types';

const PERCEPTION_FIELDS: { key: keyof Perceptions; label: string }[] = [
  { key: 'sweetness', label: 'Sweetness' },
  { key: 'freshness', label: 'Freshness' },
  { key: 'warmth', label: 'Warmth' },
  { key: 'intensity', label: 'Intensity' },
];

function formatIntensityLabel(value: number): string {
  if (value > 70) return `Strong (${value}/100)`;
  if (value > 40) return `Moderate (${value}/100)`;
  return `Intimate (${value}/100)`;
}

function formatPerceptionDisplay(
  key: keyof Perceptions,
  value: number | undefined
): string {
  if (value === undefined || value === null) return 'Unrated';
  if (key === 'intensity') return formatIntensityLabel(value);
  return `${value}/100`;
}

export interface PrintJournalProps {
  tests: EvaluationTest[];
  mode?: 'all' | 'single';
  fragrance?: Fragrance;
  generatedDate?: string;
}

export const PrintJournal: React.FC<PrintJournalProps> = ({
  tests,
  mode = 'all',
  fragrance,
  generatedDate,
}) => {
  const [fallbackDate] = React.useState(() =>
    new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  );
  const dateStr = generatedDate ?? fallbackDate;

  const isSingle = mode === 'single';
  const orderedTests = isSingle
    ? [...tests].sort((a, b) => {
        if (a.testNumber !== b.testNumber) return a.testNumber - b.testNumber;
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      })
    : tests;

  const singleName =
    fragrance?.name || orderedTests[0]?.fragranceName || 'Fragrance Report';
  const singleBrand = fragrance?.brand || orderedTests[0]?.brand;
  const singleConcentration =
    fragrance?.concentration || orderedTests[0]?.concentration;
  const singleSubMeta = [singleBrand, singleConcentration]
    .filter(Boolean)
    .join(' · ');

  const uniqueFragranceCount = new Set(
    orderedTests.map((t) => t.fragranceId || t.fragranceName.toLowerCase())
  ).size;

  return (
    <div
      style={{
        fontFamily: 'Georgia, "Times New Roman", serif',
        color: '#111111',
        background: '#ffffff',
        padding: '0',
        maxWidth: '720px',
        margin: '0 auto',
      }}
    >
      {/* Document Header */}
      <div
        style={{
          borderBottom: '2px solid #70020F',
          paddingBottom: '14px',
          marginBottom: '24px',
        }}
      >
        {isSingle ? (
          <>
            <p
              style={{
                fontFamily: 'system-ui, -apple-system, sans-serif',
                fontSize: '10px',
                fontWeight: '700',
                letterSpacing: '0.1em',
                color: '#70020F',
                margin: '0 0 4px',
                textTransform: 'uppercase',
              }}
            >
              Olfact — Single Fragrance Report
            </p>
            <h1
              style={{
                fontSize: '26px',
                fontWeight: '700',
                color: '#1a1214',
                margin: '0 0 4px',
                letterSpacing: '-0.3px',
              }}
            >
              {singleName}
            </h1>
            {singleSubMeta && (
              <p style={{ fontSize: '13px', color: '#5a4a4f', margin: '0 0 6px' }}>
                {singleSubMeta}
              </p>
            )}
            <p
              style={{
                fontFamily: 'system-ui, -apple-system, sans-serif',
                fontSize: '11px',
                color: '#7a6a6f',
                margin: '0',
              }}
            >
              {orderedTests.length} test{orderedTests.length !== 1 ? 's' : ''} recorded · Generated {dateStr}
            </p>
          </>
        ) : (
          <>
            <h1
              style={{
                fontSize: '28px',
                fontWeight: '700',
                color: '#1a1214',
                margin: '0 0 4px',
                letterSpacing: '-0.5px',
              }}
            >
              Olfact
            </h1>
            <p style={{ fontSize: '14px', color: '#5a4a4f', margin: '0' }}>
              Personal Scent Journal — Generated {dateStr}
            </p>
            <p
              style={{
                fontFamily: 'system-ui, -apple-system, sans-serif',
                fontSize: '11px',
                color: '#7a6a6f',
                margin: '6px 0 0',
              }}
            >
              {orderedTests.length} evaluation{orderedTests.length !== 1 ? 's' : ''} ·{' '}
              {uniqueFragranceCount} fragrance{uniqueFragranceCount !== 1 ? 's' : ''}
            </p>
          </>
        )}
      </div>

      {/* Empty State */}
      {orderedTests.length === 0 && (
        <p
          style={{
            fontSize: '14px',
            color: '#7a6a6f',
            textAlign: 'center',
            padding: '48px 0',
          }}
        >
          No fragrance evaluations recorded in your journal yet.
        </p>
      )}

      {/* Test Cards */}
      {orderedTests.map((test) => {
        const modeLabel =
          test.mode === 'shop' ? 'Shop Testing' : 'Home Testing';
        const hasRating =
          test.personalRating !== undefined && test.personalRating !== null;
        const validCheckpoints =
          test.mode === 'home' && test.checkpoints
            ? test.checkpoints.filter((cp) => cp.notes || cp.timeLabel)
            : [];

        return (
          <div
            key={test.id}
            className="print-test-card"
            style={{
              border: '1px solid #e1dadc',
              borderLeft: '4px solid #70020F',
              borderRadius: '6px',
              padding: '14px 16px',
              marginBottom: '16px',
              background: '#fcfafa',
            }}
          >
            {/* Card Header Row: Title + Single Rating Line */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'baseline',
                gap: '12px',
                marginBottom: '4px',
              }}
            >
              <h2
                style={{
                  fontSize: '17px',
                  fontWeight: '700',
                  color: '#1a1214',
                  margin: 0,
                }}
              >
                {isSingle
                  ? `Test #${test.testNumber} · ${modeLabel}`
                  : test.fragranceName}
              </h2>

              <span
                style={{
                  fontFamily: 'system-ui, -apple-system, sans-serif',
                  fontSize: '12px',
                  fontWeight: '700',
                  color: hasRating ? '#70020F' : '#7a6a6f',
                  whiteSpace: 'nowrap',
                }}
              >
                {hasRating
                  ? `Rating: ★ ${test.personalRating!.toFixed(1)} / 5.0`
                  : 'Rating: Unrated'}
              </span>
            </div>

            {/* Metadata Line */}
            <p
              style={{
                fontFamily: 'system-ui, -apple-system, sans-serif',
                fontSize: '11px',
                color: '#6e6264',
                margin: '0 0 12px',
              }}
            >
              {isSingle
                ? [
                    `${test.date}${test.timeString ? ` at ${test.timeString}` : ''}`,
                    test.concentration && test.concentration !== singleConcentration
                      ? test.concentration
                      : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')
                : [
                    test.brand || null,
                    test.concentration || null,
                    `Test #${test.testNumber}`,
                    modeLabel,
                    `${test.date}${test.timeString ? ` at ${test.timeString}` : ''}`,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
            </p>

            {/* Aligned Perception Metrics */}
            <div style={{ marginBottom: '10px' }}>
              <p
                style={{
                  fontFamily: 'system-ui, -apple-system, sans-serif',
                  fontWeight: '700',
                  fontSize: '10px',
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  color: '#463c40',
                  margin: '0 0 6px',
                }}
              >
                Perception Metrics
              </p>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  columnGap: '24px',
                  rowGap: '4px',
                  fontFamily: 'system-ui, -apple-system, sans-serif',
                  fontSize: '11px',
                }}
              >
                {PERCEPTION_FIELDS.map(({ key, label }) => {
                  const val = test.perceptions?.[key];
                  const isRated = val !== undefined && val !== null;
                  const display = formatPerceptionDisplay(key, val);

                  return (
                    <div
                      key={key}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        borderBottom: '1px dotted #e5dde0',
                        paddingBottom: '2px',
                      }}
                    >
                      <span style={{ fontWeight: '600', color: '#3a2a2f' }}>
                        {label}
                      </span>
                      <span
                        style={{
                          fontVariantNumeric: 'tabular-nums',
                          fontWeight: isRated ? '600' : '400',
                          color: isRated ? '#70020F' : '#82787c',
                        }}
                      >
                        {display}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Home Testing Fields */}
            {test.mode === 'home' && (test.setting || test.longevityNotes) && (
              <div
                style={{
                  fontFamily: 'system-ui, -apple-system, sans-serif',
                  fontSize: '11px',
                  color: '#3a2a2f',
                  marginBottom: '8px',
                }}
              >
                {test.setting && (
                  <span style={{ marginRight: '14px' }}>
                    <strong>Setting:</strong> {test.setting}
                  </span>
                )}
                {test.longevityNotes && (
                  <span>
                    <strong>Wear feel:</strong> {test.longevityNotes}
                  </span>
                )}
              </div>
            )}

            {/* Tags */}
            {test.tags && test.tags.length > 0 && (
              <div
                style={{
                  fontFamily: 'system-ui, -apple-system, sans-serif',
                  fontSize: '11px',
                  marginBottom: '8px',
                }}
              >
                <strong style={{ color: '#463c40' }}>Tags: </strong>
                <span style={{ color: '#70020F' }}>{test.tags.join(', ')}</span>
              </div>
            )}

            {/* Home Checkpoints */}
            {validCheckpoints.length > 0 && (
              <div
                style={{
                  fontFamily: 'system-ui, -apple-system, sans-serif',
                  fontSize: '11px',
                  marginBottom: '8px',
                }}
              >
                <p
                  style={{
                    fontWeight: '700',
                    color: '#463c40',
                    margin: '0 0 3px',
                  }}
                >
                  Evolution Checkpoints
                </p>
                {validCheckpoints.map((cp, ci) => (
                  <div key={cp.id || ci} style={{ marginBottom: '2px', paddingLeft: '8px' }}>
                    <span style={{ fontWeight: '600', color: '#3a2a2f' }}>
                      • {cp.timeLabel}
                      {cp.timestamp ? ` (${cp.timestamp})` : ''}:{' '}
                    </span>
                    <span style={{ color: '#5a4a4f' }}>
                      {cp.notes || '(no notes)'}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Personal Review */}
            {test.review?.trim() && (
              <div style={{ marginTop: '8px' }}>
                <p
                  style={{
                    fontSize: '12px',
                    fontStyle: 'italic',
                    color: '#282022',
                    margin: '0',
                    lineHeight: '1.55',
                    borderLeft: '2px solid #70020F',
                    paddingLeft: '10px',
                  }}
                >
                  “{test.review.trim()}”
                </p>
              </div>
            )}
          </div>
        );
      })}

      {/* Document Footer */}
      {orderedTests.length > 0 && (
        <div
          style={{
            borderTop: '1px solid #ddd',
            paddingTop: '10px',
            marginTop: '12px',
            fontFamily: 'system-ui, -apple-system, sans-serif',
            fontSize: '10px',
            color: '#9a8a8f',
            textAlign: 'center',
          }}
        >
          Project Olfact — Local-First Personal Scent Journal · {dateStr} ·{' '}
          {orderedTests.length} evaluation{orderedTests.length !== 1 ? 's' : ''} exported
        </div>
      )}
    </div>
  );
};
