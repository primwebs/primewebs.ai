// Legacy 3D model catalogue retired as part of the PrimeWebs travel-platform rebuild.
// No 3D website assets are served by the active product.
module.exports = async (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  return res.status(410).json({
    error: "The 3D website builder has been retired. This project is now a travel platform."
  });
};
