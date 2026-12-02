'use strict';

const { SAMPLE_BANNER, buildSampleInputs } = require('./sample-incident-fixture');
const { buildInvestigationResult } = require('./investigation-result');

function buildSampleIncident(mode = 'partial') {
  const result = buildInvestigationResult(buildSampleInputs(mode));

  return {
    ...result,
    isSample: true,
    sampleCase: mode,
    sampleBanner: SAMPLE_BANNER,
    sampleNote: mode === 'permission-denied'
      ? 'Permission-denied simulation: Teamwork Graph returned an error and no records. This does not test your account permissions.'
      : 'Partial Graph simulation: synthetic goal, deployment and pull-request records are shown while an upstream category reports an error.',
    accessBoundary: 'This is a local synthetic sample. No Jira or Teamwork Graph request is made for the sample data.',
    evidenceBoundary: 'All records in this sample are synthetic. Relationships and timestamps are context only, not proof of causation.'
  };
}

module.exports = { SAMPLE_BANNER, buildSampleInputs, buildSampleIncident };
