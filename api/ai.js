// The previous 3D website-generator endpoint is retired.
// Gemini and Claude credentials remain in Vercel environment variables.
// This endpoint will be replaced by a travel-planning assistant after the
// travel product and partner-data integrations are ready.
module.exports = async (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  return res.status(410).json({
    error: "The website builder has been retired. PrimeWebs is now a travel discovery platform."
  });
};
