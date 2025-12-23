const { capture } = require("./sentry");

const CATEGORIES = ["marketing", "tech", "hr", "travel", "office", "software", "sales", "other"];

function fallbackCategory(label = "") {
  const s = String(label).toLowerCase();

  if (s.includes("facebook") || s.includes("meta") || s.includes("google") || s.includes("ads") || s.includes("adwords") || s.includes("marketing"))
    return "marketing";

  if (s.includes("laptop") || s.includes("server") || s.includes("cloud") || s.includes("aws") || s.includes("api") || s.includes("hosting") || s.includes("tech"))
    return "tech";

  if (s.includes("salary") || s.includes("payroll") || s.includes("recruit") || s.includes("recrut") || s.includes("hr") || s.includes("rh"))
    return "hr";

  if (s.includes("hotel") || s.includes("train") || s.includes("flight") || s.includes("uber") || s.includes("taxi") || s.includes("travel"))
    return "travel";

  if (s.includes("notion") || s.includes("slack") || s.includes("github") || s.includes("license") || s.includes("subscription") || s.includes("software"))
    return "software";

  if (s.includes("desk") || s.includes("chair") || s.includes("rent") || s.includes("office") || s.includes("paper") || s.includes("printer"))
    return "office";

  if (s.includes("crm") || s.includes("sales") || s.includes("hubspot") || s.includes("lead"))
    return "sales";

  return "other";
}


async function categorizeExpense(label) {
  try {
    return fallbackCategory(label);
  } catch (e) {
    capture(e);
    return "other";
  }
}

module.exports = { categorizeExpense, CATEGORIES };
