const baseUrl = (process.env.LIFE_TREE_URL ?? "http://localhost:3000").replace(/\/$/, "")

const checks = [
  { path: "/api/v1/health", validate: (body) => body.status === "ok" && body.checks?.database === "ok" },
  { path: "/api/v1/me", validate: (body) => typeof body.hasProfile === "boolean" && typeof body.hasTree === "boolean" },
  { path: "/api/v1/tree/render", validate: (body) => body.needsOnboarding === true || Boolean(body.tree?.id) },
]

let failed = false

for (const check of checks) {
  try {
    const response = await fetch(`${baseUrl}${check.path}`, { headers: { Accept: "application/json" } })
    const body = await response.json()
    const passed = response.ok && check.validate(body)
    console.log(`${passed ? "PASS" : "FAIL"} ${check.path} (${response.status})`)
    if (!passed) failed = true
  } catch (error) {
    failed = true
    console.log(`FAIL ${check.path} (${error instanceof Error ? error.message : "request failed"})`)
  }
}

if (failed) {
  console.error(`Smoke test failed for ${baseUrl}`)
  process.exitCode = 1
} else {
  console.log(`Life Tree is ready at ${baseUrl}`)
}
