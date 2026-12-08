/**
 * ChatIssues - AI Chat assistant page component
 * Refactored to use useChatIssues hook for state management
 * 
 * UI-only component (~220 lines, reduced from 663)
 */

import React from "react";
import { Dropdown, Offcanvas, Badge, Card } from "react-bootstrap";
import { History } from "lucide-react";
import { FaPaperPlane, FaTrashAlt, FaRobot, FaShieldAlt, FaLink, FaChartLine, FaExternalLinkAlt, FaCog, FaProjectDiagram, FaExclamationCircle } from "react-icons/fa";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useChatIssues } from "../hooks/useChatIssues";
import { renderFormattedText } from "../utils/textFormatters";
import { tracePath } from "../utils/linkTargets";
import SensitiveDataWarningModal from "./SensitiveDataWarningModal";
import SimilarIssues from "./SimilarIssues";
import "./ChatIssues.css";
import { formatDate, formatTime } from '../utils/dates';
import { useVisualViewportHeight } from "../hooks/usePublishedSize";

/**
 * Generate commit URL based on SCM provider
 */
const getCommitUrl = (commit) => {
  if (!commit || !commit.sha) return null;

  // For now, return null if provider is unknown
  // In the future, this could look up the project's SCM integration
  if (commit.provider === 'gitlab' && commit.project_id) {
    return `https://gitlab.com/projects/${commit.project_id}/-/commit/${commit.sha}`;
  }
  if (commit.provider === 'github' && commit.project_id) {
    return `https://github.com/${commit.project_id}/commit/${commit.sha}`;
  }
  return null;
};

/**
 * A span's operation, linked to its trace. Plain text when the trace was
 * not stored: there is no page to open.
 */
const TraceOperation = ({ span, title }) => {
  const to = tracePath(span);
  const label = span.operation_name || '?';
  return to
    ? <a href={to} className="text-decoration-none" title={title}>{label}</a>
    : <span title={title}>{label}</span>;
};

/**
 * Confidence badge color helper
 */
const getConfidenceBadge = (confidence) => {
  switch (confidence?.toUpperCase()) {
    case 'HIGH': return { bg: 'success', label: 'chat.correlation.confidenceHigh' };
    case 'MEDIUM': return { bg: 'warning', label: 'chat.correlation.confidenceMed' };
    case 'LOW': return { bg: 'secondary', label: 'chat.correlation.confidenceLow' };
    default: return null;
  }
};

/**
 * Metric anomaly label helper
 */
const getMetricLabel = (anomalyType) => {
  switch (anomalyType) {
    case 'sustained_high': return 'chat.correlation.sustainedHigh';
    case 'spike': return 'chat.correlation.metricSpike';
    default: return 'chat.correlation.metricSpike';
  }
};

const getMetricBadgeBg = (anomalyType) => {
  return anomalyType === 'sustained_high' ? 'warning' : 'info';
};

/**
 * Correlation Section - Shows commit and metric correlations
 */
const CorrelationSection = ({ issueContext }) => {
  const { t } = useTranslation();
  if (!issueContext) return null;

  const relatedTraces = issueContext.related_traces || null;
  const hasTraceContext = relatedTraces && (relatedTraces.span_count || 0) > 0;
  const hasCorrelations = issueContext.has_commit_correlation || issueContext.has_metric_correlation || issueContext.has_cicd_correlation || hasTraceContext;
  if (!hasCorrelations) return null;

  const confidence = issueContext.correlation_confidence || '';
  const confidenceBadge = getConfidenceBadge(confidence);
  const anomalyType = issueContext.metric_anomaly_type || '';
  const details = issueContext.correlation_details || {};
  const metricAnomaly = details.metric_anomaly || {};

  return (
    <div className="correlation-section mb-3">
      <h6 className="text-muted mb-2">
        <FaLink className="me-2" />
        {t('chat.correlation.title')}
        {confidenceBadge && (
          <Badge bg={confidenceBadge.bg} className="ms-2" style={{ fontSize: '0.65rem' }}>
            {t(confidenceBadge.label)}
          </Badge>
        )}
      </h6>

      <div className="d-flex flex-wrap gap-2">
        {/* Commit correlation card */}
        {issueContext.has_commit_correlation && issueContext.linked_commits?.length > 0 && (
          <Card className="correlation-card commit-card" style={{ minWidth: '200px', maxWidth: '300px' }}>
            <Card.Body className="py-2 px-3">
              <div className="d-flex align-items-center justify-content-between mb-1">
                <Badge bg="purple" style={{ backgroundColor: '#7c3aed' }}>
                  <FaLink size={10} className="me-1" />
                  {t('chat.correlation.codeChange')}
                </Badge>
                {confidenceBadge && (
                  <Badge bg={confidenceBadge.bg} style={{ fontSize: '0.6rem' }}>
                    {t(confidenceBadge.label)}
                  </Badge>
                )}
              </div>
              {issueContext.linked_commits.map((commit, idx) => {
                const sha = typeof commit === 'object' ? commit.sha : commit;
                const url = typeof commit === 'object' ? getCommitUrl(commit) : null;
                return (
                  <div key={idx} className="small">
                    <code className="text-primary">{String(sha).substring(0, 8)}</code>
                    {url && (
                      <a href={url} target="_blank" rel="noopener noreferrer" className="ms-2 text-muted">
                        <FaExternalLinkAlt size={10} />
                      </a>
                    )}
                  </div>
                );
              })}
            </Card.Body>
          </Card>
        )}

        {/* Metric correlation card */}
        {issueContext.has_metric_correlation && issueContext.metric_correlation_type && (
          <Card className="correlation-card metric-card" style={{ minWidth: '200px', maxWidth: '300px' }}>
            <Card.Body className="py-2 px-3">
              <div className="d-flex align-items-center justify-content-between mb-1">
                <Badge bg={getMetricBadgeBg(anomalyType)}>
                  <FaChartLine size={10} className="me-1" />
                  {t(getMetricLabel(anomalyType))}
                </Badge>
              </div>
              <div className="small">
                <span className="text-capitalize fw-medium">{issueContext.metric_correlation_type}</span>
                {metricAnomaly.peak_value != null && (
                  <span className="text-muted ms-1">{t('chat.correlation.peak', { value: metricAnomaly.peak_value })}</span>
                )}
                {metricAnomaly.duration_seconds > 0 && (
                  <span className="text-muted ms-1">
                    ({Math.round(metricAnomaly.duration_seconds / 60)}m)
                  </span>
                )}
              </div>
            </Card.Body>
          </Card>
        )}

        {/* CI/CD pipeline failure correlation card */}
        {/* Related distributed traces from the issue's originating batch.
            Top slow + top error spans, each linking to the trace waterfall.
            Rendered only when the batch snapshotted spans (see #10.5). */}
        {hasTraceContext && (
          <Card className="correlation-card trace-card" style={{ minWidth: '260px', maxWidth: '380px' }}>
            <Card.Body className="py-2 px-3">
              <div className="d-flex align-items-center justify-content-between mb-1">
                <Badge bg={(relatedTraces.error_span_count || 0) > 0 ? 'danger' : 'info'}>
                  <FaProjectDiagram size={10} className="me-1" />
                  {t('chat.correlation.traces')}
                </Badge>
                <small className="text-muted">
                  {t('chat.correlation.spans', { n: relatedTraces.span_count })}
                  {(relatedTraces.error_span_count || 0) > 0 && (
                    <span className="text-danger ms-1">
                      ({t('chat.correlation.errSpans', { n: relatedTraces.error_span_count })})
                    </span>
                  )}
                </small>
              </div>
              {(relatedTraces.top_errors || []).slice(0, 2).map((span, idx) => (
                <div key={`err-${idx}`} className="small text-truncate" style={{ maxWidth: '340px' }}>
                  <FaExclamationCircle size={9} className="me-1 text-danger" />
                  <span className="text-muted">{span.service_name || '?'}</span>
                  {' :: '}
                  <TraceOperation span={span} title={span.status_message || span.operation_name} />
                </div>
              ))}
              {(relatedTraces.top_slow || []).slice(0, 2).map((span, idx) => (
                <div key={`slow-${idx}`} className="small text-truncate" style={{ maxWidth: '340px' }}>
                  <span className="text-muted">{span.duration_ms}ms</span>{' '}
                  <span className="text-muted">{span.service_name || '?'}</span>
                  {' :: '}
                  <TraceOperation span={span} title={span.operation_name} />
                </div>
              ))}
            </Card.Body>
          </Card>
        )}

        {issueContext.has_cicd_correlation && (() => {
          const cicdDetail = details.cicd_correlation || {};
          const cicdConfidence = getConfidenceBadge(cicdDetail.confidence);
          return (
            <Card className="correlation-card cicd-card" style={{ minWidth: '200px', maxWidth: '320px' }}>
              <Card.Body className="py-2 px-3">
                <div className="d-flex align-items-center justify-content-between mb-1">
                  <Badge bg="secondary">
                    <FaCog size={10} className="me-1" />
                    {t('chat.correlation.pipelineFailure')}
                  </Badge>
                  {cicdConfidence && (
                    <Badge bg={cicdConfidence.bg} style={{ fontSize: '0.6rem' }}>
                      {t(cicdConfidence.label)}
                    </Badge>
                  )}
                </div>
                <div className="small">
                  {cicdDetail.job_name && (
                    <div><span className="text-muted">{t('chat.correlation.job')}</span> <span className="fw-medium">{cicdDetail.job_name}</span></div>
                  )}
                  {cicdDetail.pipeline_id && (
                    <div><span className="text-muted">{t('chat.correlation.pipeline')}</span> #{cicdDetail.pipeline_id}</div>
                  )}
                  {cicdDetail.commit_sha && (
                    <div><span className="text-muted">{t('chat.correlation.commit')}</span> <code className="text-primary">{cicdDetail.commit_sha}</code></div>
                  )}
                  {cicdDetail.trace_errors && (
                    <div className="mt-1 text-truncate" style={{ maxWidth: '280px' }} title={cicdDetail.trace_errors}>
                      <span className="text-danger" style={{ fontSize: '0.75rem' }}>{cicdDetail.trace_errors.substring(0, 80)}{cicdDetail.trace_errors.length > 80 ? '...' : ''}</span>
                    </div>
                  )}
                </div>
              </Card.Body>
            </Card>
          );
        })()}
      </div>
    </div>
  );
};


/**
 * AIAnalysisSection — shows the AI's reasoning chain, confidence, and
 * which past resolutions fed the prompt. Renders nothing when none of
 * those are present so old issues (analysed before this feature
 * shipped) stay clean.
 */
const AIAnalysisSection = ({ issueContext }) => {
  const { t } = useTranslation();
  if (!issueContext) return null;

  const reasoning = (issueContext.reasoning || '').trim();
  const confidence = (issueContext.confidence || '').toUpperCase();
  const confidenceLabel = issueContext.confidence_display || confidence;
  const informedBy = issueContext.informed_by || { count: 0, items: [] };

  if (!reasoning && !confidence && informedBy.count === 0) {
    return null;
  }

  // Numbered steps are stored as "1. ...\n2. ...\n3. ...". Split for
  // an ordered list; fall back to plain text if the format is loose.
  const steps = reasoning
    .split(/\n+/)
    .map((line) => line.replace(/^\d+\.\s*/, '').trim())
    .filter(Boolean);

  const confidenceBadgeBg = {
    HIGH: 'success',
    MEDIUM: 'warning',
    LOW: 'secondary',
  }[confidence] || 'light';

  return (
    <div className="correlation-section mb-3">
      <h6 className="text-muted mb-2 d-flex align-items-center">
        <FaRobot className="me-2" />
        {t('chat.reasoning.title')}
        {confidence && confidence !== 'UNKNOWN' && (
          <Badge
            bg={confidenceBadgeBg}
            className="ms-2"
            title={t('chat.reasoning.confidenceHint')}
            style={{ fontSize: '0.65rem' }}
          >
            {confidenceLabel || confidence}
          </Badge>
        )}
      </h6>

      {steps.length > 0 && (
        <Card className="mb-2">
          <Card.Body className="py-2 px-3">
            <ol className="mb-0 ps-3 small">
              {steps.map((step, idx) => (
                <li key={idx} className="mb-1">{step}</li>
              ))}
            </ol>
          </Card.Body>
        </Card>
      )}

      {informedBy.count > 0 && (
        <div
          className="small text-muted mt-2"
          title={informedBy.items
            .map((it) => `#${it.id} ${t('chat.reasoning.typeOnComponent', { type: it.issue_type, component: it.component })}`)
            .join('\n')}
        >
          <FaLink className="me-1" />
          {informedBy.count === 1
            ? t('chat.reasoning.informedByOne', { n: informedBy.count })
            : t('chat.reasoning.informedByMany', { n: informedBy.count })}
          {informedBy.items.length > 0 && (
            <>
              :&nbsp;
              {informedBy.items.slice(0, 3).map((it, idx) => (
                <span key={it.id}>
                  {idx > 0 && ', '}
                  <span className="fw-medium">#{it.id}</span>
                  {' '}
                  <span>({t('chat.reasoning.typeOnComponent', { type: it.issue_type, component: it.component })})</span>
                </span>
              ))}
              {informedBy.items.length > 3 && ` ${t('chat.reasoning.andMore', { n: informedBy.items.length - 3 })}`}
            </>
          )}
        </div>
      )}
    </div>
  );
};


const ChatIssues = () => {
  useVisualViewportHeight();
  const { t } = useTranslation();
  const {
    // Context
    contextMessages,
    issueContext,  // Added for correlation display

    // State
    messages,
    input,
    setInput,
    selectedModel,
    isLoading,
    error,
    isDemo,
    showHistory,
    chatHistory,
    messagesEndRef,
    loadedFromHistory,

    // Handlers
    handleSend,
    handleSelectModel,
    handleKeyPress,
    toggleHistory,
    loadChatFromHistory,
    deleteSession,

    // Sensitive data scan
    isScanning,
    showSensitiveWarning,
    availableModels, // Dynamic models list
    sensitiveFindings,
    handleSendAnyway,
    handleCancelSend,
  } = useChatIssues();

  // Helper to get display name for selected model. When no provider
  // is configured yet the toggle shows a prompt instead of a stale id.
  const getSelectedModelName = () => {
    if (!availableModels || availableModels.length === 0) {
      return t('chat.noModelConfigured', 'No AI provider');
    }
    const model = availableModels.find(m => m.id === selectedModel);
    return model ? model.name : selectedModel;
  };

  // Display name for a provider id ("gemini" -> "Google Gemini"). Messages
  // carry the model that answered them; older ones fall back to the current
  // selection. Unknown ids are shown as-is.
  const modelName = (id) => {
    const model = (availableModels || []).find(m => m.id === id);
    return model ? model.name : (id || 'SerOps');
  };

  return (
    <div className="chat-page-wrapper">
      <div className="chat-container-modern">
        {/* Chat header */}
        <div className="chat-header">
          <div className="chat-header-left">
            <button
              type="button"
              className="history-toggle-btn"
              onClick={toggleHistory}
              title={t('chat.history')}
              aria-label={t('chat.history')}
            >
              <History size={16} aria-hidden="true" />
            </button>
            <h1 className="chat-title">{t('chat.aiAssistant')}</h1>
          </div>
          <div className="chat-header-right">
            <Dropdown onSelect={handleSelectModel} className="app-picker model-dropdown">
              <Dropdown.Toggle as="button" type="button" className="app-picker-toggle">
                <span className="app-picker-key">{t('chat.model')}</span>
                <span>{getSelectedModelName()}</span>
              </Dropdown.Toggle>
              <Dropdown.Menu>
                {availableModels && availableModels.length > 0 ? (
                  availableModels.map(model => (
                    <Dropdown.Item key={model.id} eventKey={model.id}>
                      {model.name}
                    </Dropdown.Item>
                  ))
                ) : (
                  // Empty state — prior hardcoded [Gemini, DeepSeek]
                  // fallback would 500 on first chat message because the
                  // demo (or any freshly-installed org) has no matching
                  // API key. Point the admin at Settings instead.
                  <Dropdown.Item as={Link} to="/dash/settings/ai" className="text-muted">
                    {t('chat.configureAIInSettings', 'No AI provider configured — set one up in Settings → AI')}
                  </Dropdown.Item>
                )}
              </Dropdown.Menu>
            </Dropdown>
          </div>
        </div>

        {/* Messages area */}
        <div className="chat-messages-area">
          {/* AI reasoning + confidence + past-resolutions — only show for issue context */}
          {!loadedFromHistory && issueContext && (
            <AIAnalysisSection issueContext={issueContext} />
          )}

          {/* Correlation Section - only show for issue context */}
          {!loadedFromHistory && issueContext && (
            <CorrelationSection issueContext={issueContext} />
          )}

          {/* Similar past resolved incidents (Item #27) — hidden when
              this issue has no embedding yet or when there are no matches. */}
          {!loadedFromHistory && issueContext?.issueId && (
            <SimilarIssues issueId={issueContext.issueId} />
          )}

          {/* Context messages (analysis/issue context) - only show if NOT loaded from history */}
          {!loadedFromHistory && contextMessages.map((msg) => (
            <div
              key={msg.id}
              className={`message-row ${msg.sender === "bot" && !msg.isIssueContext ? "bot" : "user"
                }`}
            >
              <div
                className={`message-bubble ${msg.sender === "bot" ? "bot" : "user"} ${msg.isIssueContext ? "issue-context" : ""
                  }`}
              >
                <div className="message-sender">
                  {msg.sender === "bot" && !msg.isIssueContext
                    ? modelName(msg.model || selectedModel)
                    : msg.isIssueContext
                      ? t('chat.issueContext')
                      : t('chat.you')}
                </div>
                <div className="message-content">
                  {msg.sender === "bot" || msg.isIssueContext ? (
                    <div
                      dangerouslySetInnerHTML={{
                        __html: renderFormattedText(msg.text),
                      }}
                    />
                  ) : (
                    msg.text
                  )}
                </div>
                <div className="message-time">
                  {formatTime(msg.timestamp, { seconds: false, zone: true })}
                </div>
              </div>
            </div>
          ))}

          {/* Chat messages */}
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`message-row ${msg.sender === "bot" ? "bot" : "user"}`}
            >
              <div
                className={`message-bubble ${msg.sender === "bot" ? "bot" : "user"}`}
              >
                <div className="message-sender">
                  {msg.sender === "bot" ? modelName(msg.model || selectedModel) : t('chat.you')}
                  {msg.isError && (
                    <span className="text-danger ms-2">({t('common.error')})</span>
                  )}
                </div>
                <div className="message-content">
                  {msg.sender === "bot" ? (
                    <div
                      dangerouslySetInnerHTML={{
                        __html: renderFormattedText(msg.text),
                      }}
                    />
                  ) : (
                    msg.text
                  )}
                </div>
                <div className="message-time">
                  {formatTime(msg.timestamp, { seconds: false, zone: true })}
                </div>
              </div>
            </div>
          ))}

          {/* Loading indicator */}
          {isLoading && (
            <div className="message-loading">
              <FaRobot />
              <span>{t('chat.isThinking', { model: modelName(selectedModel) })}</span>
              <div className="typing-indicator">
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input area */}
        <div className="chat-input-area">
          {isDemo ? (
            <div className="chat-demo-notice" role="status">
              {t('chat.demoReadOnly')}{' '}
              <a
                href="https://serops.ai/docs/getting-started/quick-start-self-hosted/"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t('chat.demoSelfHost')} →
              </a>
              {chatHistory.length > 0 && (
                <div className="chat-demo-saved">
                  <span>{t('chat.demoSaved')}</span>
                  {chatHistory.map((session) => (
                    <button
                      key={session.chat_id}
                      type="button"
                      className="chat-demo-saved-item"
                      onClick={() => loadChatFromHistory(session)}
                    >
                      {session.title}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <>
              {error && <div className="chat-error-alert">{error}</div>}
              <Link to="/dash/investigate" className="chat-investigate-link">{t('investigate.chatSuggestion')}</Link>
            </>
          )}

          <div className="chat-input-wrapper">
            <textarea
              aria-label={isDemo ? t('chat.demoPlaceholder') : t('chat.placeholder')}
              placeholder={isDemo ? t('chat.demoPlaceholder') : t('chat.placeholder')}
              className="chat-textarea"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={isLoading || isDemo}
              rows={1}
            />
            <button
              className="send-button"
              aria-label={t('chat.send')}
              onClick={handleSend}
              disabled={isLoading || isDemo || !input.trim()}
            >
              <FaPaperPlane size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Chat history sidebar */}
      <Offcanvas
        show={showHistory}
        onHide={toggleHistory}
        placement="start"
        className="history-panel"
      >
        <Offcanvas.Header closeButton>
          <Offcanvas.Title>{t('chat.history')}</Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          {chatHistory.length === 0 ? (
            <div className="history-empty">{t('chat.noHistory')}</div>
          ) : (
            <div>
              {chatHistory.map((session, idx) => (
                <div
                  key={session.chat_id || idx}
                  className="history-item"
                  onClick={() => loadChatFromHistory(session)}
                >
                  <div className="history-item-content">
                    <div className="history-item-title">
                      {session.title || t('chat.untitledSession')}
                    </div>
                    <div className="history-item-meta">
                      {formatDate(session.created_at)}
                      <br />
                      {session.message_count} {t('chat.messages')}
                    </div>
                  </div>
                  <button
                    className="history-delete-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteSession(session.chat_id);
                    }}
                    title={t('chat.deleteChat')}
                  >
                    <FaTrashAlt />
                  </button>
                </div>
              ))}
            </div>
          )}
        </Offcanvas.Body>
      </Offcanvas>

      {/* Sensitive Data Warning Modal */}
      <SensitiveDataWarningModal
        show={showSensitiveWarning}
        onHide={handleCancelSend}
        onSendAnyway={handleSendAnyway}
        onCancel={handleCancelSend}
        findings={sensitiveFindings}
      />
    </div>
  );
};

export default ChatIssues;
