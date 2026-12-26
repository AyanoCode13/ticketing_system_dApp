const fs = require("fs");
const path = require("path");

const artifactPath = path.join(
  __dirname,
  "..",
  "artifacts",
  "contracts",
  "NFTicket.sol",
  "NFTicket.json"
);
const frontendAbiPath = path.join(
  __dirname,
  "..",
  "..",
  "frontend",
  "src",
  "artifacts",
  "NFTicket.json"
);

if (!fs.existsSync(artifactPath)) {
  throw new Error(
    `NFTicket artifact not found at ${artifactPath}. Run hardhat compile first.`
  );
}

const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
if (!Array.isArray(artifact.abi)) {
  throw new Error("NFTicket artifact is missing an ABI array.");
}

fs.mkdirSync(path.dirname(frontendAbiPath), { recursive: true });
fs.writeFileSync(
  frontendAbiPath,
  `${JSON.stringify({ abi: artifact.abi }, null, 2)}\n`
);

console.log(`Copied NFTicket ABI to ${frontendAbiPath}`);
