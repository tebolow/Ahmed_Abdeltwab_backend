const triggerRebuild = async () => {
    const hookUrl = (process.env.VERCEL_DEPLOY_HOOK_URL || '').trim();
    if (!hookUrl) return;
    try {
        await fetch(hookUrl, {
            method: 'POST',
            signal: AbortSignal.timeout(2500)
        });
    } catch (err) {
        console.warn('Deploy hook trigger warning:', err?.message || err);
    }
};

module.exports = { triggerRebuild };
