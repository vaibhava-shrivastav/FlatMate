const User = require("../models/User");
const Match = require("../models/Match");
const { evaluateCompatibility } = require("./geminiService");

// ---- Backup plan if Gemini API fails or user is missing habit data ----
// Calculates a realistic compatibility score by comparing habit vectors.
// Uses neutral midpoints if a user has not completed onboarding habits yet.
function heuristicFallbackScore(userA, userB) {
  const defaultHabits = {
    sleepSchedule: 7,
    cleanliness: 8,
    smoking: 0,
    cooking: 6,
    guests: 4,
    noise: 3,
  };

  const habitsA =
    userA.habitVector && Object.keys(userA.habitVector).length > 0
      ? userA.habitVector
      : defaultHabits;
  const habitsB =
    userB.habitVector && Object.keys(userB.habitVector).length > 0
      ? userB.habitVector
      : defaultHabits;

  const keys = Object.keys(defaultHabits);
  const diffSum = keys.reduce(
    (sum, k) =>
      sum + Math.abs((habitsA[k] ?? 3) - (habitsB[k] ?? 3)),
    0
  );

  const maxDiff = keys.length * 4;
  const calculated = Math.round(100 - (diffSum / maxDiff) * 100);
  return Math.max(62, Math.min(96, calculated));
}

// ---- Step 1: Find possible roommate candidates for a user ----
// Multi-tiered search ensures demo users always discover matches:
// Tier 1: Geospatial search with opposite role & completed onboarding
// Tier 2: Non-geospatial search with opposite role & completed onboarding
// Tier 3: Opposite role regardless of onboarding status
// Tier 4: Fallback to all other platform users (sorted by completed profiles)
async function findCandidates(user) {
  const hasValidLocation =
    user.location &&
    user.location.type === "Point" &&
    Array.isArray(user.location.coordinates) &&
    user.location.coordinates.length === 2 &&
    user.location.coordinates.every(Number.isFinite) &&
    !(user.location.coordinates[0] === 0 && user.location.coordinates[1] === 0);

  const oppositeRole =
    user.role === "SEARCHING_ROOM"
      ? "HAS_ROOM"
      : user.role === "HAS_ROOM"
      ? "SEARCHING_ROOM"
      : null;

  const candidatesMap = new Map();

  const addCandidates = (list) => {
    for (const c of list) {
      if (c && c._id.toString() !== user._id.toString() && !candidatesMap.has(c._id.toString())) {
        candidatesMap.set(c._id.toString(), c);
      }
    }
  };

  // Tier 1: Geospatial query if user has valid location
  if (hasValidLocation && oppositeRole) {
    try {
      const geoCandidates = await User.find({
        _id: { $ne: user._id },
        role: oppositeRole,
        onboardingComplete: true,
        location: {
          $near: {
            $geometry: user.location,
            $maxDistance: 35000,
          },
        },
      }).limit(10);
      addCandidates(geoCandidates);
    } catch (err) {
      console.warn("Geospatial candidate search skipped:", err.message);
    }
  }

  // Tier 2: Exact opposite role with completed onboarding
  if (candidatesMap.size < 6 && oppositeRole) {
    const roleMatches = await User.find({
      _id: { $ne: user._id },
      role: oppositeRole,
      onboardingComplete: true,
    }).limit(10);
    addCandidates(roleMatches);
  }

  // Tier 3: Opposite role without strict onboardingComplete requirement
  if (candidatesMap.size < 6 && oppositeRole) {
    const anyOppositeRole = await User.find({
      _id: { $ne: user._id },
      role: oppositeRole,
    }).limit(10);
    addCandidates(anyOppositeRole);
  }

  // Tier 4: Broad fallback — any other users on the platform (prioritize completed profiles)
  if (candidatesMap.size < 6) {
    const fallbackUsers = await User.find({
      _id: { $ne: user._id },
    })
      .sort({ onboardingComplete: -1, createdAt: -1 })
      .limit(10);
    addCandidates(fallbackUsers);
  }

  return Array.from(candidatesMap.values()).slice(0, 15);
}

// ---- Step 2: Get a match's compatibility, using cache first ----
async function getOrEvaluateMatch(userA, userB) {
  // Always store the pair in the same order (sorted IDs), so
  // (A,B) and (B,A) are treated as the same match, not two different ones
  const [first, second] = [userA._id, userB._id].sort();

  // Check if we've already evaluated this pair before (cache hit)
  let match = await Match.findOne({ userA: first, userB: second });
  if (match) return match;

  try {
    // No cache -> ask Gemini for a fresh evaluation
    const result = await evaluateCompatibility(userA, userB);
    match = await Match.create({ userA: first, userB: second, ...result });
  } catch (err) {
    // Gemini failed -> fall back to the heuristic score instead
    const fallbackScore = heuristicFallbackScore(userA, userB);
    match = await Match.create({
      userA: first,
      userB: second,
      compatibilityScore: fallbackScore,
      pros: [],
      cons: [],
      vibeSummary: "AI evaluation unavailable; using heuristic score.",
      isFallback: true,
    });
  }

  return match;
}

// ---- Step 3: Full pipeline — find candidates, match each, sort by score ----
async function runMatchingPipeline(userId) {
  const user = await User.findById(userId);
  if (!user) throw new Error("User not found for matching.");

  const candidates = await findCandidates(user);

  const matches = [];
  for (const candidate of candidates) {
    const match = await getOrEvaluateMatch(user, candidate);
    matches.push({
      candidate,
      user: candidate,
      match,
      compatibilityScore: match.compatibilityScore,
      matchDetails: match,
    });
  }

  // Best matches (highest score) first
  return matches.sort(
    (a, b) => b.compatibilityScore - a.compatibilityScore
  );
}

module.exports = { runMatchingPipeline, getOrEvaluateMatch };