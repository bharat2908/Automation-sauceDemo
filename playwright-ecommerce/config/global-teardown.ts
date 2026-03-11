import { FullConfig } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

async function globalTeardown(_config: FullConfig) {
  console.log('\n🏁 Global Teardown: Generating health report...');

  const resultsPath = path.join(__dirname, '..', 'test-results', 'results.json');
  const metaPath = path.join(__dirname, '..', 'test-results', 'meta.json');

  if (!fs.existsSync(resultsPath)) {
    console.log('  ℹ️  No results.json found, skipping report generation');
    return;
  }

  try {
    const results = JSON.parse(fs.readFileSync(resultsPath, 'utf-8'));
    const meta = fs.existsSync(metaPath)
      ? JSON.parse(fs.readFileSync(metaPath, 'utf-8'))
      : {};

    const stats = results.stats || {};
    const total = stats.expected + stats.unexpected + stats.flaky || 0;
    const passed = stats.expected || 0;
    const failed = stats.unexpected || 0;
    const skipped = stats.skipped || 0;
    const passRate = total > 0 ? ((passed / total) * 100).toFixed(1) : '0';

    const healthReport = {
      ...meta,
      endTime: new Date().toISOString(),
      duration: stats.duration,
      summary: { total, passed, failed, skipped, passRate: `${passRate}%` },
      status: failed === 0 ? '✅ HEALTHY' : failed <= 3 ? '⚠️ DEGRADED' : '🔴 FAILING',
      suites: results.suites?.map((s: { title: string; specs: { ok: boolean }[] }) => ({
        name: s.title,
        tests: s.specs?.length || 0,
        passed: s.specs?.filter((sp: { ok: boolean }) => sp.ok).length || 0,
      })),
    };

    fs.writeFileSync(
      path.join(__dirname, '..', 'test-results', 'health-report.json'),
      JSON.stringify(healthReport, null, 2)
    );

    console.log(`\n  📊 Test Health Report`);
    console.log(`  ─────────────────────`);
    console.log(`  Status   : ${healthReport.status}`);
    console.log(`  Total    : ${total}`);
    console.log(`  Passed   : ${passed}`);
    console.log(`  Failed   : ${failed}`);
    console.log(`  Skipped  : ${skipped}`);
    console.log(`  Pass Rate: ${passRate}%`);

    // Optional: POST to Slack webhook
    if (process.env.SLACK_WEBHOOK_URL && failed > 0) {
      await notifySlack(healthReport);
    }
  } catch (e) {
    console.warn('  ⚠️  Health report generation failed:', e);
  }

  console.log('\n  ✅ Teardown complete\n');
}

async function notifySlack(report: Record<string, unknown>) {
  const payload = {
    text: `🧪 *E2E Test Health Report*`,
    blocks: [
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*Status:* ${report.status}\n*Pass Rate:* ${(report.summary as { passRate: string })?.passRate}\n*Environment:* ${report.environment}\n*Build:* ${report.runId}`,
        },
      },
    ],
  };

  try {
    await fetch(process.env.SLACK_WEBHOOK_URL!, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    console.log('  📨 Slack notification sent');
  } catch {
    console.warn('  ⚠️  Failed to send Slack notification');
  }
}

export default globalTeardown;
