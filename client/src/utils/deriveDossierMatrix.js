function readDossier(dossier) {
  return {
    playerID: dossier.playerID,
    displayName: dossier.player.displayName,
    caseStatus: dossier.case.status || '',
    evidenceCount: Array.isArray(dossier.case.evidence) ? dossier.case.evidence.length : 0,
    hasDecision: Boolean(dossier.case.decision?.trim()),
    deadlineMs: dossier.case.appealDeadlineAt ? new Date(dossier.case.appealDeadlineAt).getTime() : null,
  };
}

export default function deriveDossierMatrix(dossiers) {
  const rows = dossiers.filter(Boolean).map(readDossier);
  if (rows.length < 2) return { rows, comparison: null };

  const [first, second] = rows;
  const validDeadlines = Number.isFinite(first.deadlineMs) && Number.isFinite(second.deadlineMs);

  return {
    rows,
    comparison: {
      caseStatusMatches: first.caseStatus === second.caseStatus,
      evidenceCountDelta: Math.abs(first.evidenceCount - second.evidenceCount),
      decisionAvailabilityMatches: first.hasDecision === second.hasDecision,
      deadlineDeltaHours: validDeadlines ? Math.round(Math.abs(first.deadlineMs - second.deadlineMs) / 3_600_000) : null,
    },
  };
}
