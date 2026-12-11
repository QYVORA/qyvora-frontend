'use strict';

const noArbitraryColor = require('./rules/no-arbitrary-color.cjs');
const noStatusPalette = require('./rules/no-status-palette.cjs');
const noLegacyAppStyle = require('./rules/no-legacy-app-style.cjs');
const noLocalCardShell = require('./rules/no-local-card-shell.cjs');
const noFeatureImportsFromShared = require('./rules/no-feature-imports-from-shared.cjs');

module.exports = {
  rules: {
    'no-arbitrary-color': noArbitraryColor,
    'no-status-palette': noStatusPalette,
    'no-legacy-app-style': noLegacyAppStyle,
    'no-local-card-shell': noLocalCardShell,
    'no-feature-imports-from-shared': noFeatureImportsFromShared,
  },
};
