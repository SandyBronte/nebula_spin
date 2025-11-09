import { ethers, artifacts } from "hardhat";
import { writeFileSync, mkdirSync, existsSync } from "fs";
import { join } from "path";

async function main() {
  const factory = await ethers.getContractFactory("NebulaSpinFHE");
  const contract = await factory.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  const network = await ethers.provider.getNetwork();

  const outDir = join(__dirname, "..", "deployments", network.name);
  if (!existsSync(outDir)) {
    mkdirSync(outDir, { recursive: true });
  }
  const outfile = join(outDir, "NebulaSpinFHE.json");
  const data = {
    address,
    chainId: Number(network.chainId),
    chainName: network.name,
    abi: (await artifacts.readArtifact("NebulaSpinFHE")).abi
  };
  writeFileSync(outfile, JSON.stringify(data, null, 2), { encoding: "utf-8" });

  console.log(`NebulaSpinFHE deployed to ${address} on ${network.name}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});



