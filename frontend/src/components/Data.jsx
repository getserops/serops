import React, { useState, useEffect, useRef } from "react";
import { useCluster } from "../context/ClusterContext";
import useFilterUrlSync from "../hooks/useFilterUrlSync";
import useScrollCue from "../hooks/useScrollCue";
import PostmortemModal from "./PostmortemModal";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import PageHeader from "./PageHeader";
import {
  Table,
  Pagination,
  Form,
  Dropdown,
  Spinner,
} from "react-bootstrap";
import { FaEye, FaSearch, FaBolt } from "react-icons/fa";
import { useTranslation } from "react-i18next";
import DataService from "../services/data.service";
import CorrelationStrip from "./CorrelationStrip";
import "./Data.css";

import { useQuery } from "@tanstack/react-query";
import { batchTrigger, sentinelOutcome, sentinelReasonLabels } from "../utils/batchTrigger";
import { formatAbsolute, formatRelative } from '../utils/dates';
import { SAMPLE_PATH } from "../sample/sampleIncident";

const Data = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const isDetailRoute = location.pathname.includes("/details/");
  const searchInputRef = useRef(null);
  // Tablet: the table scrolls sideways; say so (A10).
  const tableWrapRef = useRef(null);
  // Phone: a card shows the key facts; "Details" shows the rest (A9).
  const [expandedRows, setExpandedRows] = useState(() => new Set());
  const toggleRow = (id) => setExpandedRows((prev) => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });
  useScrollCue(tableWrapRef);
  // Read the composed filter via useCluster (aliased to useDeployment).
  // Prefer ``currentCluster?.id`` over raw ``clusterId`` so we never
  // forward an ID that doesn't match a loaded cluster — that's what
  // used to silently return zero batches when a user visited the
  // demo with a stale filter from a different org (Batch 54 fix).
  const { currentCluster, loading: clustersLoading, filter: deploymentFilter, setField } = useCluster();
  const clusterId = clustersLoading ? null : (currentCluster?.id ?? null);
  // The environment is the global filter (top bar), like every page, and
  // both it and the cluster live in the URL.
  useFilterUrlSync();
  const selectedEnvironment = deploymentFilter.environment || "all";

  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const pageSize = 5;
  const [selectedDeepseek, setSelectedDeepseek] = useState("Gemini"); // DEPRECATED - keeping for potential future use
  const [selectedProject, setSelectedProject] = useState("all");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  // Item #28: which batch id (if any) has the post-mortem modal open.
  const [postmortemBatchId, setPostmortemBatchId] = useState(null);
  const [notification, setNotification] = useState(null); // { type: 'success'|'error'|'warning', message: string }

  // Debounce search term to avoid excessive API calls
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      if (searchTerm !== debouncedSearch) {
        setCurrentPage(1);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [searchTerm]); // eslint-disable-line react-hooks/exhaustive-deps

  // Fetch available AI models for re-analysis (dynamic based on org's API keys)
  const { data: availableModels = [] } = useQuery({
    queryKey: ['available-models'],
    queryFn: () => DataService.getAvailableModels(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch all projects for the dropdown
  const { data: projectsData = ["all"] } = useQuery({
    queryKey: ["projects"],
    queryFn: async () => {
      const response = await DataService.getBatches({ limit: 1000 });
      const uniqueProjects = new Set();
      response.results.forEach((item) => {
        // Use project_name from API if available, fallback to extracting from batch_id
        const projectName = item.project_name || extractProjectNameFromBatch(item.batch_id);
        if (projectName) uniqueProjects.add(projectName);
      });
      return ["all", ...Array.from(uniqueProjects).sort()];
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  const projects = projectsData;

  // Read project filter from URL query parameter
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const projectFromUrl = searchParams.get('project');
    if (projectFromUrl) {
      // Try to match with projects in dropdown (case-insensitive)
      if (projects.length > 1) {
        const normalizedUrl = projectFromUrl.toLowerCase().replace(/[-_]/g, ' ').trim();
        const matchedProject = projects.find(p =>
          p.toLowerCase().replace(/[-_]/g, ' ').trim() === normalizedUrl ||
          p.toLowerCase() === projectFromUrl.toLowerCase()
        );
        if (matchedProject && matchedProject !== selectedProject) {
          setSelectedProject(matchedProject);
          return;
        }
      }
      // If not found in dropdown but URL has a project, use URL value directly
      // This handles cases where the project exists but has no batches yet
      if (projectFromUrl !== selectedProject) {
        setSelectedProject(projectFromUrl);
      }
    }
  }, [location.search, projects]); // eslint-disable-line react-hooks/exhaustive-deps

  // Fetch batches with query management
  const {
    data: batchesResponse,
    isLoading,
    isPlaceholderData,
  } = useQuery({
    queryKey: ["batches", currentPage, selectedProject, selectedEnvironment, debouncedSearch, clusterId],
    queryFn: async () => {
      // Send both project and environment filters to API for server-side filtering
      const params = {
        limit: pageSize,
        offset: (currentPage - 1) * pageSize,
        order_by: "-timestamp",
        environment: selectedEnvironment,  // Send environment filter to API
        project: selectedProject,  // Send project filter to API
        ...(debouncedSearch && { search: debouncedSearch }),  // Send search to API
        ...(clusterId != null && { cluster: clusterId }),  // Cluster picker (Item #19)
      };

      const response = await DataService.getBatches(params);

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      let todayCount = 0;
      const processedData = response.results.map((item) => {
        const itemDate = new Date(item.timestamp);
        const isToday = itemDate >= today;
        if (isToday) todayCount++;

        let modelDisplayName = "Not found";
        if (item.model_name) {
          modelDisplayName =
            item.model_name.toLowerCase() === "gemini"
              ? "Gemini"
              : item.model_name.toLowerCase() === "deepseek"
                ? "Deepseek"
                : item.model_name;
        }
        // Use project_name from API if available, fallback to extracting from batch_id
        const projectName = item.project_name || extractProjectNameFromBatch(item.batch_id) || t('data.unknownProject', "Unknown Project");

        return {
          id: item.batch_id,
          // Relative in the table, the exact time and zone in the title.
          timestamp: formatRelative(itemDate),
          timestampFull: formatAbsolute(itemDate),
          batch: item.batch_id,
          issue_count: item.issue_count || 0,
          issues: item.issue_count || 0,
          selected: false,
          rawTimestamp: itemDate,
          isToday: isToday,
          model: modelDisplayName,
          model_name: item.model_name || null,
          analyzed_at: item.analyzed_at || null,
          rawModel: item.model_name || null,
          project_id: item.project_id || "not found",
          project_name: projectName,
          environment: item.environment || "production",
          sentinel_decision: item.sentinel_decision || "shadow",
          sentinel_triggers: item.sentinel_triggers || [],
          ai_skipped: item.ai_skipped || false,
          trigger: item.trigger || "scheduled",
        };
      });

      return {
        results: processedData,
        todayCount,
        pagination: response.pagination || {
          total: processedData.length,
          count: processedData.length,
          next_offset: null,
          previous_offset: null
        },
      };
    },
    placeholderData: (prev) => prev,
  });

  // Local state for batch selection (needs to be kept local as it's UI state per render)
  const [selectedBatches, setSelectedBatches] = useState({});

  const data = batchesResponse?.results || [];
  const todayBatchesCount = batchesResponse?.todayCount || 0;
  const pagination = batchesResponse?.pagination || null;
  const totalCount = pagination?.total || 0;

  function extractProjectNameFromBatch(batchName) {
    if (!batchName) return null;

    const parts = batchName.toLowerCase().split("-batch-");
    if (parts.length > 0) {
      const projectPart = parts[0];

      return projectPart
        .split("-")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
    }
    return null;
  }

  const goToPage = (pageNumber) => {
    if (pageNumber < 1 || pageNumber > totalPages) return;
    setCurrentPage(pageNumber);
  };

  const nextPage = () => {
    if (currentPage < totalPages) {
      goToPage(currentPage + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      goToPage(currentPage - 1);
    }
  };

  // Use server pagination total since filtering is done server-side
  const totalPages = pagination?.total
    ? Math.ceil(pagination.total / pageSize)
    : 0;

  const highlightSearchTerm = (text) => {
    if (!searchTerm) return text;

    const parts = text.split(new RegExp(`(${searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, "gi"));
    return parts.map((part, i) =>
      part.toLowerCase() === searchTerm.toLowerCase() ? (
        <strong key={i} style={{ backgroundColor: "var(--highlight-bg, #fff3cd)" }}>
          {part}
        </strong>
      ) : (
        part
      )
    );
  };

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  // DEPRECATED: Model filter removed - model info shown in each row
  // const handleDeepseekChange = (Deepseek) => {
  //   setSelectedDeepseek(Deepseek);
  // };

  const handleProjectChange = (project) => {
    setSelectedProject(project);
    setCurrentPage(1);
  };

  const handleEnvironmentChange = (environment) => {
    setField("environment", environment === "all" ? "" : environment);
    setCurrentPage(1);
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  // Re-analyze selected batches. Two modes (RCA audit finding #11):
  //   'primary' — rewrites the batch's primary analysis + refreshes
  //     Issues via fingerprint dedup. This is what a non-expert user
  //     expects "re-analyze" to do.
  //   'compare' — appends to analysis_history so the Compare view can
  //     put multiple models side-by-side.
  // On completion the toast upgrades to a CTA the user can click to
  // see the result: Issues (primary mode) or Compare (compare mode).
  const handleReanalyze = async (model, mode = 'compare') => {
    if (selectedBatchIds.length === 0) return;

    setIsAnalyzing(true);
    setNotification(null);
    // Snapshot the history size on the FIRST selected batch — we poll
    // this endpoint to know when the celery worker has appended its
    // new entry. Single-batch is the common case; for multi-batch
    // primary re-runs we just keep the initial "queued" toast.
    const firstBatchId = selectedBatchIds[0];
    const isSingleBatch = selectedBatchIds.length === 1;
    let startingHistorySize = 0;
    if (isSingleBatch) {
      try {
        const before = await DataService.getAnalysisHistory(firstBatchId);
        startingHistorySize = before?.analysis_count || 0;
      } catch (_e) { /* non-fatal — polling will just no-op */ }
    }

    try {
      const result = await DataService.reanalyzeBatches(selectedBatchIds, model, mode);
      setNotification({
        type: 'info',
        message: mode === 'primary'
          ? t('data.reanalyze.primaryQueued', { model, n: selectedBatchIds.length })
          : t('data.reanalyze.compareQueued', { model, n: selectedBatchIds.length }),
      });
      setSelectedBatches({});

      // Poll for completion (single-batch only). Give the AI ~2 min.
      if (isSingleBatch) {
        const started = Date.now();
        const poll = async () => {
          if (Date.now() - started > 120_000) {
            setNotification({
              type: 'warning',
              message: t('data.reanalyze.stillRunning', { model }),
            });
            return;
          }
          try {
            const after = await DataService.getAnalysisHistory(firstBatchId);
            if ((after?.analysis_count || 0) > startingHistorySize) {
              const latest = (after.analysis_history || []).slice(-1)[0];
              const issueCount = latest?.issue_count ?? 0;
              if (mode === 'primary') {
                setNotification({
                  type: 'success',
                  message: t('data.reanalyze.primaryDone', { model, issueCount }),
                  cta: { label: t('data.viewAnalysis', 'View analysis'), href: `/dash/data/details/${firstBatchId}` },
                });
              } else {
                setNotification({
                  type: 'success',
                  message: t('data.reanalyze.compareDone', { model, issueCount }),
                  cta: { label: t('data.reanalyze.openComparison'), href: `/dash/data/details/${firstBatchId}?compare=true` },
                });
              }
              return;
            }
          } catch (_e) { /* keep polling */ }
          setTimeout(poll, 4000);
        };
        setTimeout(poll, 4000);
      }
    } catch (error) {
      console.error('Error reanalyzing batches:', error);
      setNotification({
        type: 'error',
        message: t('data.errorMessage', { message: error.response?.data?.error || error.message }),
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  // View comparison of model results for a single batch
  const handleViewComparison = async () => {
    const batchId = selectedBatchIds[0];
    if (!batchId) return;

    try {
      const history = await DataService.getAnalysisHistory(batchId);

      if (history.analysis_count < 2) {
        setNotification({
          type: 'warning',
          message: t('data.onlyOneAnalysis')
        });
        return;
      }

      // Navigate to detail page with comparison mode
      navigate(`/dash/data/details/${batchId}?compare=true`);
    } catch (error) {
      console.error('Error viewing comparison:', error);
      setNotification({
        type: 'error',
        message: t('data.errorMessage', { message: error.message })
      });
    }
  };

  const handleSendToIA = async () => {
    const selectedBatchId = Object.keys(selectedBatches).find(key => selectedBatches[key]);
    const selectedBatch = data.find((item) => item.id === selectedBatchId);
    if (!selectedBatch) return;

    setIsAnalyzing(true);

    try {
      // Only send batch_id, not model
      const response = await DataService.triggerBatchAnalysis(selectedBatch.id);

      let formattedAnalysis = "Batch Analysis Results:\n\n";

      if (response.analysisResult) {
        if (typeof response.analysisResult === "string") {
          try {
            const parsed = JSON.parse(
              response.analysisResult.replace(/'/g, '"')
            );
            if (parsed.analysis_text) {
              formattedAnalysis += formatAnalysisText(
                JSON.parse(parsed.analysis_text)
              );
            } else if (parsed.correlated_issues) {
              formattedAnalysis += formatAnalysisText(parsed);
            } else {
              formattedAnalysis += response.analysisResult;
            }
          } catch (e) {
            formattedAnalysis += response.analysisResult;
          }
        } else if (response.analysisResult.correlated_issues) {
          formattedAnalysis += formatAnalysisText(response.analysisResult);
        } else {
          formattedAnalysis += JSON.stringify(response.analysisResult, null, 2);
        }
      } else {
        formattedAnalysis += "No analysis available for this batch";
      }

      // Pass chat_id if returned by backend
      navigate(`/dash/chat`, {
        state: {
          batchId: selectedBatch.id,
          model: selectedDeepseek,
          analysisResult: response.analysisResult || null,
          initialMessage: formattedAnalysis,
          sessionId: response.data?.chat_id || null, // <-- Add this line
        },
      });
    } catch (error) {
      console.error("Analysis error:", error);
      navigate(`/dash/chat`, {
        state: {
          initialMessage: `Error analyzing batch: ${error.message}`,
        },
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const formatAnalysisText = (analysis) => {
    if (!analysis) return "No analysis available";

    let formatted = "";

    if (analysis.correlated_issues) {
      analysis.correlated_issues.forEach((issue, index) => {
        formatted += `=== Issue ${index + 1} ===\n`;
        formatted += `Root Cause: ${issue.root_cause || "Not specified"}\n`;
        formatted += `Solution: ${issue.solution || "Not specified"}\n`;

        if (issue.related_errors && issue.related_errors.length > 0) {
          formatted += `Related Errors:\n`;
          issue.related_errors.forEach((error, i) => {
            formatted += `- ${error}\n`;
          });
        }

        formatted += "\n";
      });
    } else {
      formatted = JSON.stringify(analysis, null, 2);
    }

    return formatted;
  };

  const handleIssueClick = (id) => {
    navigate(`/dash/issues/${id}`, { state: { from: location.pathname } });
  };

  const handleSelectBatch = (id, event) => {
    // Multi-select: toggle individual batch, keep others selected
    setSelectedBatches((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleSelectAllBatches = () => {
    const allSelected = paginatedData.every((item) => selectedBatches[item.id]);
    if (allSelected) {
      // Deselect all
      setSelectedBatches({});
    } else {
      // Select all visible batches
      const newSelection = {};
      paginatedData.forEach((item) => {
        newSelection[item.id] = true;
      });
      setSelectedBatches(newSelection);
    }
  };

  const selectedBatchIds = Object.keys(selectedBatches).filter((id) => selectedBatches[id]);
  const selectedBatchCount = selectedBatchIds.length;
  const isAnyBatchSelected = selectedBatchCount > 0;
  // Server handles search and pagination
  const paginatedData = data;

  return (
    <div className="data-page-container">
      {!isDetailRoute && (
        <PageHeader
          title={t('nav.analyses')}
          subtitle={t('data.pageSubtitle')}
        />
      )}
      {/* How many issues the AI tied to a commit, a metric spike or a
          failed pipeline (was a card on the Overview). */}
      {!isDetailRoute && <CorrelationStrip environment={selectedEnvironment} clusterId={clusterId} />}
      <div className={isDetailRoute ? "data-detail-wrap" : "data-card"}>
        {notification && (
          <div className={`data-notification data-notification-${notification.type}`}>
            <span>{notification.message}</span>
            {notification.cta && (
              <Link
                to={notification.cta.href}
                className="data-notification-cta"
                style={{ marginLeft: 12, fontWeight: 600 }}
              >
                {notification.cta.label} →
              </Link>
            )}
            <button onClick={() => setNotification(null)} className="data-notification-close">&times;</button>
          </div>
        )}
        {!isDetailRoute && (
          <>
            <div className="data-toolbar">
              <div className="search-wrapper">
                <FaSearch className="search-icon" aria-hidden="true" />
                <input
                  ref={searchInputRef}
                  type="search"
                  placeholder={t('data.searchPlaceholder')}
                  aria-label={t('data.searchPlaceholder')}
                  className="search-input"
                  value={searchTerm}
                  onChange={handleSearchChange}
                />
              </div>

              <Dropdown className="filter-dropdown">
                <Dropdown.Toggle variant="light">
                  {selectedProject === 'all' ? t('projects.title') : selectedProject}
                </Dropdown.Toggle>
                <Dropdown.Menu style={{ maxHeight: "300px", overflowY: "auto" }}>
                  {projects.map((project) => (
                    <Dropdown.Item
                      key={project}
                      onClick={() => handleProjectChange(project)}
                    >
                      {project === 'all' ? t('common.all') : project}
                    </Dropdown.Item>
                  ))}
                </Dropdown.Menu>
              </Dropdown>

              <Dropdown className="filter-dropdown">
                <Dropdown.Toggle variant="light">
                  {t('data.environment')}: {selectedEnvironment === 'all' ? t('common.all') : t(`data.${selectedEnvironment}`, { defaultValue: selectedEnvironment })}
                </Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Item onClick={() => handleEnvironmentChange("all")}>
                    {t('data.allEnvironments')}
                  </Dropdown.Item>
                  <Dropdown.Item onClick={() => handleEnvironmentChange("development")}>
                    {t('data.development')}
                  </Dropdown.Item>
                  <Dropdown.Item onClick={() => handleEnvironmentChange("staging")}>
                    {t('data.staging')}
                  </Dropdown.Item>
                  <Dropdown.Item onClick={() => handleEnvironmentChange("production")}>
                    {t('data.production')}
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>

              {/* Greyed until a row is ticked: say so. A disabled button gets
                  no hover, so the reason sits on its wrapper. */}
              <Dropdown
                className="filter-dropdown"
                title={!isAnyBatchSelected && !isAnalyzing ? t('data.analyzeNeedsSelection') : undefined}
              >
                <Dropdown.Toggle
                  variant={isAnyBatchSelected ? "primary" : "light"}
                  disabled={!isAnyBatchSelected || isAnalyzing}
                  className={isAnyBatchSelected ? "action-btn" : ""}
                  aria-describedby={!isAnyBatchSelected && !isAnalyzing ? "analyze-needs-selection" : undefined}
                >
                  {isAnalyzing ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-1" />
                      {t('chat.thinking')}
                    </>
                  ) : (
                    <>
                      <FaBolt className="me-1" />
                      {selectedBatchCount > 0
                        ? `${t('data.analyzeWithAI')} (${selectedBatchCount})`
                        : t('data.analyzeWithAI')}
                    </>
                  )}
                </Dropdown.Toggle>
                {!isAnyBatchSelected && !isAnalyzing && (
                  <span id="analyze-needs-selection" className="visually-hidden">{t('data.analyzeNeedsSelection')}</span>
                )}
                <Dropdown.Menu>
                  <Dropdown.Header>{t('data.menu.rerunPrimaryHeader')}</Dropdown.Header>
                  {availableModels.length > 0 ? (
                    availableModels.map((model) => (
                      <Dropdown.Item
                        key={`primary-${model.id}`}
                        onClick={() => handleReanalyze(model.id, 'primary')}
                      >
                        {t('data.menu.rerunWith', { model: model.name })}
                      </Dropdown.Item>
                    ))
                  ) : (
                    <Dropdown.Item disabled className="text-muted small">
                      {t('data.menu.noProvider')}
                    </Dropdown.Item>
                  )}
                  <Dropdown.Divider />
                  <Dropdown.Header>{t('data.menu.compareHeader')}</Dropdown.Header>
                  {availableModels.length > 0 && availableModels.map((model) => (
                    <Dropdown.Item
                      key={`compare-${model.id}`}
                      onClick={() => handleReanalyze(model.id, 'compare')}
                    >
                      {t('data.menu.compareWith', { model: model.name })}
                    </Dropdown.Item>
                  ))}
                  <Dropdown.Divider />
                  <Dropdown.Item onClick={handleSendToIA}>
                    {t('data.menu.chatAboutBatch')}
                  </Dropdown.Item>
                  {selectedBatchCount === 1 && (
                    <>
                      <Dropdown.Divider />
                      <Dropdown.Item onClick={handleViewComparison}>
                        {t('data.menu.openComparisonView')}
                      </Dropdown.Item>
                      <Dropdown.Item onClick={() => setPostmortemBatchId(selectedBatchIds[0])}>
                        {t('data.menu.generatePostmortem')}
                      </Dropdown.Item>
                    </>
                  )}
                </Dropdown.Menu>
              </Dropdown>
            </div>

            <div className="ds-scroll-cue">
            <div className="table-responsive data-table-wrap" ref={tableWrapRef}>
              <table className="modern-table table-stack data-compact">
                <thead>
                  <tr>
                    <th style={{ width: "60px" }}></th>
                    <th>{t('data.timestamp')}</th>
                    <th>{t('data.analysisId', 'Analysis ID')}</th>
                    <th>{t('projects.title')}</th>
                    <th>{t('data.environment')}</th>
                    <th>{t('data.trigger')}</th>
                    <th>{t('data.sentinel', 'Sentinel')}</th>
                    <th>{t('issues.title')}</th>
                    <th>{t('data.status')}</th>
                    <th className="text-end" style={{ width: "80px" }}>{t('data.actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading && data.length === 0 ? (
                    <tr>
                      <td colSpan="10" className="table-loading">
                        <Spinner animation="border" variant="primary" />
                        <p className="mt-2">{t('data.loading')}</p>
                      </td>
                    </tr>
                  ) : data.length === 0 ? (
                    <tr>
                      <td colSpan="10" className="table-loading">
                        <p>{t('data.noBatches')}</p>
                        {/* Nothing yet, not nothing matching: say how they come. */}
                        {!debouncedSearch && selectedProject === 'all' && selectedEnvironment === 'all' && (
                          <p className="data-empty-next">
                            {t('dashboard.noAnalysisData')}{' '}
                            <Link to={SAMPLE_PATH}>{t('onboarding.viewSample')}</Link>
                          </p>
                        )}
                      </td>
                    </tr>
                  ) : (
                    paginatedData.map((item) => {
                      const getStatusBadge = () => {
                        if (item.model_name && item.model_name.startsWith("FAILED")) {
                          const reasonMatch = item.model_name.match(/\(([^)]+)\)/);
                          const reasonCode = reasonMatch ? reasonMatch[1] : null;
                          const tooltipMap = {
                            'TRUNCATED': t('data.failReason.truncated'),
                            'QUOTA_EXCEEDED': t('data.failReason.quotaExceeded'),
                            'OUT_OF_CREDIT': t('data.failReason.outOfCredit'),
                            'SPEND_LIMIT': t('data.failReason.spendLimit'),
                            'OVERLOADED': t('data.failReason.overloaded'),
                            'SERVER_ERROR': t('data.failReason.serverError'),
                            'REDACTION_FAILED': t('data.failReason.redactionFailed'),
                            'AUTH_ERROR': t('data.failReason.authError'),
                            'NETWORK_ERROR': t('data.failReason.networkError'),
                            'TIMEOUT': t('data.failReason.timeout'),
                            'PARSE ERROR': t('data.failReason.parseError'),
                          };
                          const tooltip = reasonCode ? (tooltipMap[reasonCode] || reasonCode) : t('data.failReason.generic');
                          return <span className="status-badge failed" title={tooltip}>{t('data.statusBadge.failed')}</span>;
                        }
                        if (item.issue_count > 0 || item.analyzed_at) {
                          return <span className="status-badge analyzed" title={item.model && item.model !== "Not found" ? item.model : undefined}>{t('data.statusBadge.analyzed')}</span>;
                        }
                        if (item.ai_skipped) {
                          return <span className="status-badge skipped">{t('data.statusBadge.skipped')}</span>;
                        }
                        // Sentinel put the batch in shadow/quiet mode
                        // and the AI pipeline deliberately did not run.
                        // Prior to this, we labelled these as "Pending"
                        // which read as "waiting for a worker" — users
                        // opened them expecting an in-flight analysis.
                        if (item.sentinel_decision === 'shadow') {
                          return <span className="status-badge skipped" title={t('data.statusBadge.sentinelShadowHint')}>{t('data.statusBadge.sentinelShadow')}</span>;
                        }
                        if (item.sentinel_decision === 'quiet') {
                          return <span className="status-badge skipped" title={t('data.statusBadge.sentinelQuietHint')}>{t('data.statusBadge.sentinelQuiet')}</span>;
                        }
                        return <span className="status-badge pending">{t('data.statusBadge.pending')}</span>;
                      };

                      return (
                        <tr key={item.id} className={`data-row${expandedRows.has(item.id) ? ' is-expanded' : ''}`}>
                          <td className="data-cell-select">
                            <input
                              type="checkbox"
                              className="custom-checkbox"
                              aria-label={t('data.selectBatch', { batch: item.batch })}
                              checked={!!selectedBatches[item.id]}
                              onChange={() => handleSelectBatch(item.id)}
                            />
                          </td>
                          <td className="data-cell-time" data-label={t('data.timestamp')} title={item.timestampFull}>{highlightSearchTerm(item.timestamp)}</td>
                          <td data-label={t('data.analysisId', 'Analysis ID')} className="ds-mono data-cell-id" style={{ whiteSpace: 'nowrap', maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis' }} title={item.batch}>
                            {highlightSearchTerm(item.batch)}
                          </td>
                          <td className="data-cell-project" data-label={t('projects.title')} style={{ fontWeight: "500" }}>
                            {highlightSearchTerm(item.project_name)}
                          </td>
                          <td className="data-cell-env" data-label={t('data.environment')}>
                            <span style={{ textTransform: 'capitalize' }}>
                              {item.environment || 'production'}
                            </span>
                          </td>
                          <td className="data-cell-trigger" data-label={t('data.trigger')}>
                            {/* What created the batch, then what Sentinel decided:
                                two different things (a scheduled run Sentinel let
                                through is not an alert). */}
                            {(() => {
                              const trig = batchTrigger(item);
                              return <span className={`ds-chip ${trig.klass}`}>{t(trig.label, trig.fallback)}</span>;
                            })()}
                          </td>
                          <td className="data-cell-sentinel" data-label={t('data.sentinel', 'Sentinel')}>
                            {(() => {
                              const outcome = sentinelOutcome(item);
                              if (!outcome) return <span className="text-secondary" title={t('batchTrigger.sentinel.notConsultedHint', 'An investigation always runs the AI')}>{t('batchTrigger.sentinel.notConsulted', 'Not consulted')}</span>;
                              const tooltip = sentinelReasonLabels(outcome.reasons, t).join(', ') || undefined;
                              return <span className={`sentinel-badge ${outcome.klass}`} title={tooltip}>{t(outcome.label, outcome.fallback)}</span>;
                            })()}
                          </td>
                          <td className="data-cell-issues" data-label={t('issues.title')}>
                            {item.issue_count > 0 ? (
                              <span
                                className="fw-bold text-danger clickable-issue"
                                style={{ cursor: "pointer" }}
                                onClick={() => handleIssueClick(item.id)}
                              >
                                {item.issue_count}
                              </span>
                            ) : (
                              <span className="text-secondary">{t('common.none')}</span>
                            )}
                          </td>
                          <td className="data-cell-status" data-label={t('data.status')}>
                            <div className="d-flex align-items-center gap-2">
                              {/* The model is in the badge's tooltip and on the analysis
                                  page: printed here it pushed Actions out of the table
                                  once the Sentinel column was added. */}
                              {getStatusBadge()}
                            </div>
                          </td>
                          <td className="text-end data-cell-open">
                            <Link to={`/dash/data/details/${item.id}`} className="view-btn ds-row-link"
                                  aria-label={t('data.openBatch', { id: item.id })} title={t('data.openBatch', { id: item.id })}>
                              <FaEye size={18} />
                            </Link>
                            {/* Phone only: the rest of the card. In this cell, so the
                                table keeps its ten columns everywhere else. */}
                            <button type="button" className="btn btn-link btn-sm p-0 data-row-more" aria-expanded={expandedRows.has(item.id)}
                                    onClick={() => toggleRow(item.id)}>
                              {t('data.details')}
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            </div>

            {/* "Showing 1-0 of 0" under an empty list said nothing. */}
            {!(pagination && pagination.total === 0) && (
              <div className="pagination-footer">
                <div className="pagination-info">
                  {pagination && typeof pagination.offset !== 'undefined' ? (
                    <>
                      {t('common.showing')} <strong>{pagination.offset + 1}-{Math.min(pagination.offset + data.length, pagination.total)}</strong> {t('common.of')} <strong>{pagination.total}</strong>
                    </>
                  ) : (
                    <>{t('data.pageN', { page: currentPage })}</>
                  )}
                </div>

                <div className="modern-pagination">
                  <button
                    className="page-btn"
                    onClick={prevPage}
                    disabled={currentPage === 1}
                  >
                    &lt;
                  </button>

                  {/* Dynamic Pagination Buttons */}
                  {(() => {
                    const pages = [];
                    const maxVisible = 5;

                    if (totalPages <= 7) {
                      for (let i = 1; i <= totalPages; i++) pages.push(i);
                    } else {
                      pages.push(1);

                      if (currentPage > 3) pages.push("...");

                      let start = Math.max(2, currentPage - 1);
                      let end = Math.min(totalPages - 1, currentPage + 1);

                      if (currentPage <= 3) {
                        end = 4;
                      } else if (currentPage >= totalPages - 2) {
                        start = totalPages - 3;
                      }

                      for (let i = start; i <= end; i++) pages.push(i);

                      if (currentPage < totalPages - 2) pages.push("...");

                      pages.push(totalPages);
                    }

                    return pages.map((page, index) => (
                      <button
                        key={index}
                        className={`page-btn ${page === currentPage ? "active" : ""} ${page === "..." ? "dots" : ""}`}
                        onClick={() => typeof page === "number" && goToPage(page)}
                        disabled={page === "..."}
                      >
                        {page}
                      </button>
                    ));
                  })()}
                  <button
                    className="page-btn"
                    onClick={nextPage}
                    disabled={currentPage === totalPages}
                  >
                    &gt;
                  </button>
                </div>
              </div>
            )}
          </>
        )}
        <Outlet />
      </div>
      {/* Item #28 — post-mortem draft modal, controlled by dropdown item above. */}
      <PostmortemModal
        show={!!postmortemBatchId}
        batchId={postmortemBatchId}
        onHide={() => setPostmortemBatchId(null)}
      />
    </div >
  );
};

export default Data;
