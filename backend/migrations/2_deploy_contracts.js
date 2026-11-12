const PriceOracle = artifacts.require("PriceOracle");
const CollateralManager = artifacts.require("CollateralManager");
const Governance = artifacts.require("Governance");
const FTUSDT = artifacts.require("FTUSDT");
const InsurancePool = artifacts.require("InsurancePool");

module.exports = async function(deployer, network, accounts) {
  try {
    const deployerAddress = accounts[0];

    // Deploy PriceOracle
    await deployer.deploy(PriceOracle);
    const priceOracle = await PriceOracle.deployed();
    console.log('PriceOracle deployed at:', priceOracle.address);

    // Deploy CollateralManager
    await deployer.deploy(CollateralManager);
    const collateralManager = await CollateralManager.deployed();
    console.log('CollateralManager deployed at:', collateralManager.address);

    // Deploy Governance
    await deployer.deploy(Governance);
    const governance = await Governance.deployed();
    console.log('Governance deployed at:', governance.address);

    // Deploy FTUSDT with 5 parameters
    const initialSupply = 1000000; // 1 million FTUSDT
    await deployer.deploy(
      FTUSDT,
      initialSupply,
      priceOracle.address,
      collateralManager.address,
      governance.address,
      deployerAddress
    );
    const ftusdt = await FTUSDT.deployed();
    console.log('FTUSDT deployed at:', ftusdt.address);

    // Deploy InsurancePool
    await deployer.deploy(InsurancePool, ftusdt.address);
    const insurancePool = await InsurancePool.deployed();
    console.log('InsurancePool deployed at:', insurancePool.address);

    // Save addresses to file
    const fs = require('fs');
    const envContent = `
NEXT_PUBLIC_PRICE_ORACLE_ADDRESS=${priceOracle.address}
NEXT_PUBLIC_COLLATERAL_MANAGER_ADDRESS=${collateralManager.address}
NEXT_PUBLIC_GOVERNANCE_ADDRESS=${governance.address}
NEXT_PUBLIC_INSURANCE_POOL_ADDRESS=${insurancePool.address}
NEXT_PUBLIC_FTUSDT_ADDRESS=${ftusdt.address}
PRICE_ORACLE_ADDRESS=${priceOracle.address}
COLLATERAL_MANAGER_ADDRESS=${collateralManager.address}
GOVERNANCE_ADDRESS=${governance.address}
INSURANCE_POOL_ADDRESS=${insurancePool.address}
CONTRACT_ADDRESS=${ftusdt.address}
    `.trim();
    
    fs.writeFileSync('../frontend/.env', envContent + '\n');
    fs.writeFileSync('../frontend/.env.local', envContent + '\n');
    console.log('Contract addresses saved to frontend/.env and frontend/.env.local');

  } catch (error) {
    console.error('Deployment failed:', error);
    throw error;
  }
};
