/**
 * OnboardingWizard — shell that drives the computed-state wizard.
 *
 * Reworked 2026-08-30 (item #11). See the plan file and the backend
 * OnboardingStatus model docstring for design rationale. Summary:
 *
 *   - No "Mark Complete" buttons anywhere. The backend recomputes
 *     step-by-step completion on every status GET from real DB state.
 *   - Each step renders its own action (modal trigger, skip button).
 *   - The shell only handles: polling, stepper display, dismiss.
 *
 * Interface with the parent (Dashboard.jsx) is preserved: onComplete
 * fires once `status.is_completed` flips true; onSkip fires when the
 * user dismisses the wizard via the top-right X.
 */

import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
    Link as MuiLink,
    Alert,
    Box,
    Card,
    CardContent,
    CircularProgress,
    IconButton,
    LinearProgress,
    Step,
    StepLabel,
    Stepper,
    Typography,
} from '@mui/material';
import { SAMPLE_PATH } from '../../sample/sampleIncident';
import { FaArrowLeft, FaTimes } from 'react-icons/fa';

import { useOnboardingStatus } from './hooks/useOnboardingStatus';
import WelcomeStep from './steps/WelcomeStep';
import AIProviderStep from './steps/AIProviderStep';
import ObservabilityStep from './steps/ObservabilityStep';
import CreateProjectStep from './steps/CreateProjectStep';
import LinkServiceStep from './steps/LinkServiceStep';
import SCMStep from './steps/SCMStep';
import CICDStep from './steps/CICDStep';
import WaitingAnalysisStep from './steps/WaitingAnalysisStep';
import './OnboardingWizard.css';

// Steps rendered in the stepper header. Excludes 'welcome' + 'completed'
// so the visual step count matches user-visible required work.
const HEADER_STEPS = [
    { code: 'connect_ai_provider', labelKey: 'onboarding.steps.aiModel' },
    { code: 'connect_observability', labelKey: 'onboarding.steps.observability' },
    { code: 'create_project', labelKey: 'onboarding.steps.project' },
    { code: 'link_service', labelKey: 'onboarding.steps.service' },
    { code: 'connect_scm', labelKey: 'onboarding.steps.sourceControl' },
    { code: 'connect_cicd', labelKey: 'onboarding.steps.cicd' },
    { code: 'waiting_for_first_analysis', labelKey: 'onboarding.steps.firstAnalysis' },
];

function renderStepBody(step, status, actions) {
    switch (step) {
        case 'welcome':
            return <WelcomeStep onContinue={actions.refresh} />;
        case 'connect_ai_provider':
            return <AIProviderStep status={status} onDone={actions.refresh} />;
        case 'connect_observability':
            return <ObservabilityStep status={status} onDone={actions.refresh} />;
        case 'create_project':
            return <CreateProjectStep status={status} onDone={actions.refresh} />;
        case 'link_service':
            return <LinkServiceStep status={status} onDone={actions.refresh} />;
        case 'connect_scm':
            return (
                <SCMStep
                    status={status}
                    onDone={actions.refresh}
                    onSkip={actions.skipStep}
                />
            );
        case 'connect_cicd':
            return (
                <CICDStep
                    status={status}
                    onDone={actions.refresh}
                    onSkip={actions.skipStep}
                />
            );
        case 'waiting_for_first_analysis':
            return <WaitingAnalysisStep status={status} />;
        default:
            return null;
    }
}

const MINIMIZED_KEY = 'serops.onboardingWizard.minimized';

export default function OnboardingWizard({ onComplete, onSkip }) {
    const { t } = useTranslation();
    // Remembered across pages: the panel reopened on every page and covered
    // the page's top-right buttons (journey suite, B5).
    const [minimized, setMinimizedState] = React.useState(() => {
        try { return localStorage.getItem(MINIMIZED_KEY) === '1'; } catch { return false; }
    });
    const setMinimized = (value) => {
        setMinimizedState(value);
        try { localStorage.setItem(MINIMIZED_KEY, value ? '1' : '0'); } catch { /* private mode */ }
    };
    const {
        status, loading, error,
        refresh, skipStep, storeData, dismiss,
    } = useOnboardingStatus({ enabled: true });

    // Notify parent when onboarding resolves (completed or dismissed).
    // Uses refs to avoid re-firing on every re-render.
    const notifiedCompleteRef = React.useRef(false);
    const notifiedSkipRef = React.useRef(false);
    React.useEffect(() => {
        if (!status) return;
        if (status.is_completed && !notifiedCompleteRef.current) {
            notifiedCompleteRef.current = true;
            onComplete?.();
        }
        if (status.is_skipped && !notifiedSkipRef.current) {
            notifiedSkipRef.current = true;
            onSkip?.();
        }
    }, [status, onComplete, onSkip]);

    // Guard: hide immediately when resolved. Parent will unmount us.
    if (status?.is_completed || status?.is_skipped) {
        return null;
    }

    if (loading && !status) {
        return (
            <Card className="onboarding-wizard loading">
                <CardContent sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
                    <CircularProgress aria-label={t('onboarding.loading')} />
                </CardContent>
            </Card>
        );
    }

    if (minimized) {
        return (
            <Card
                className="onboarding-wizard minimized"
                onClick={() => setMinimized(false)}
            >
                <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2, '&:last-child': { pb: 2 } }}>
                    <CircularProgress aria-label={t('onboarding.setupProgress')}
                        variant="determinate"
                        value={status?.progress_percentage || 0}
                        size={40}
                        thickness={4}
                    />
                    <Box sx={{ flex: 1 }}>
                        <Typography variant="body2" fontWeight={600}>
                            {t('onboarding.setupPercent', { percent: status?.progress_percentage || 0 })}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                            {t('onboarding.clickToExpand')}
                        </Typography>
                    </Box>
                </CardContent>
            </Card>
        );
    }

    const currentStep = status?.current_step || 'welcome';
    const currentIndex = Math.max(
        0,
        HEADER_STEPS.findIndex((s) => s.code === currentStep),
    );

    const actions = { refresh, skipStep, storeData };

    return (
        <Card className="onboarding-wizard">
            <CardContent>
                {/* Header */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
                    <Box>
                        <Typography variant="h5" fontWeight={600} gutterBottom>
                            {t('onboarding.title')}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            {t('onboarding.subtitle')}
                        </Typography>
                        {/* The wizard covers part of the page: it moves aside. */}
                        <MuiLink component={RouterLink} to={SAMPLE_PATH} variant="body2" onClick={() => setMinimized(true)}>
                            {t('onboarding.viewSample')}
                        </MuiLink>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                        <IconButton
                            size="small"
                            onClick={() => setMinimized(true)}
                            title={t('onboarding.minimize')}
                            aria-label={t('onboarding.minimizeWizard')}
                        >
                            <FaArrowLeft />
                        </IconButton>
                        <IconButton
                            size="small"
                            onClick={dismiss}
                            title={t('onboarding.dismissTitle')}
                            aria-label={t('onboarding.dismissWizard')}
                        >
                            <FaTimes />
                        </IconButton>
                    </Box>
                </Box>

                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {/* The hook stores a translation key */}
                        {t(error)}
                    </Alert>
                )}

                {/* Progress bar */}
                <Box sx={{ mb: 3 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="caption" color="text.secondary">
                            {t('onboarding.progress')}
                        </Typography>
                        <Typography variant="caption" fontWeight={600}>
                            {status?.progress_percentage || 0}%
                        </Typography>
                    </Box>
                    <LinearProgress
                        variant="determinate"
                        value={status?.progress_percentage || 0}
                        sx={{ height: 8, borderRadius: 4 }}
                    />
                </Box>

                {/* Stepper */}
                <Stepper activeStep={currentIndex} alternativeLabel sx={{ mb: { xs: 1, sm: 4 } }}>
                    {HEADER_STEPS.map((s) => {
                        const isCompleted = status?.completed_steps?.includes(s.code)
                            || status?.skipped_steps?.includes(s.code);
                        return (
                            <Step key={s.code} completed={isCompleted}>
                                <StepLabel>
                                    <Typography variant="caption">{t(s.labelKey)}</Typography>
                                </StepLabel>
                            </Step>
                        );
                    })}
                </Stepper>
                {/* Phones: the seven labels do not fit, so the dots stand alone
                    and the current step is named here (hidden above 600 px). */}
                <Typography variant="caption" component="p" className="onboarding-step-now">
                    {t('onboarding.stepOf', {
                        n: Math.min(currentIndex + 1, HEADER_STEPS.length),
                        total: HEADER_STEPS.length,
                        name: t(HEADER_STEPS[currentIndex].labelKey),
                    })}
                </Typography>

                {/* Current step body */}
                {renderStepBody(currentStep, status, actions)}
            </CardContent>
        </Card>
    );
}
