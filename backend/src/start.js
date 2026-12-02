'use strict';
/**
 * Production entry point.
 *
 * Applies a changed content bundle (bank + execution-verification report) once
 * before the API starts. A failed sync stops the deployment instead of serving
 * a half-updated bank. When the bundle is unchanged this adds one small SQLite
 * read and no writes.
 */
const { syncContent } = require('./content_sync');

(async () => {
  try {
    const result = await syncContent();
    if (result.skipped) {
      console.log(`Content bundle: ${result.reason}; starting API.`);
    } else {
      console.log(`Content bundle applied: ${result.files} topic files, ` +
        `${result.verified} verified, ${result.failed} non-pass, ${result.missing} missing.`);
    }
  } catch (err) {
    console.error('Content bundle sync failed:', err.stack || err.message);
    process.exit(1);
  }
  require('./index');
})();
