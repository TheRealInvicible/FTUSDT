const { TronWeb } = require('tronweb');
const fs = require('fs');
require('dotenv').config();

const PRIVATE_KEY = process.env.PRIVATE_KEY;
const NETWORK = process.env.NETWORK || 'nile'; // Default to Nile testnet

// Network configurations
const networks = {
    nile: {
        fullHost: 'https://api.nileex.io',
        network_id: '201910292',
    },
    mainnet: {
        fullHost: 'https://api.trongrid.io',
        network_id: '1',
    }
};

// Initialize TronWeb
const tronWeb = new TronWeb({
    fullHost: networks[NETWORK].fullHost,
    privateKey: PRIVATE_KEY
});

function toBase58(addr) {
    if (!addr) return addr;
    return addr.startsWith('41') ? tronWeb.address.fromHex(addr) : addr;
}

async function deployContract(contractName, ...args) {
    try {
        console.log(`Deploying ${contractName}...`);
        
        // Read contract artifact
        const contractPath = `./build/${contractName}.json`;
        const contractJson = JSON.parse(fs.readFileSync(contractPath, 'utf8'));
        
        // Deploy contract
        const contract = await tronWeb.contract().new({
            abi: contractJson.abi,
            bytecode: contractJson.bytecode,
            feeLimit: 1000000000,
            callValue: 0,
            parameters: args
        });

        const b58 = toBase58(contract.address);
        console.log(`${contractName} deployed at: ${contract.address} (${b58})`);
        return contract.address;
    } catch (error) {
        console.error(`Error deploying ${contractName}:`, error);
        throw error;
    }
}

async function main() {
    try {
        console.log(`Deploying from account: ${tronWeb.defaultAddress.base58}`);

        // 1. Deploy PriceOracle (0 params)
        const priceOracleAddress = await deployContract('PriceOracle');
        
        // 2. Deploy CollateralManager (0 params)
        const collateralManagerAddress = await deployContract('CollateralManager');
        
        // 3. Deploy Governance (0 params)
        const governanceAddress = await deployContract('Governance');

        // 4. Deploy FTUSDT (5 params: initialSupply, _priceOracle, _collateralManager, _governance, _insurancePool)
        // FTUSDT stores _insurancePool without external calls during deployment.
        // We pass the deployer address as initial placeholder, then deploy InsurancePool with FTUSDT address.
        const initialSupply = 1000000; // 1 million FTUSDT
        const ftusdtAddress = await deployContract(
            'FTUSDT',
            initialSupply,
            priceOracleAddress,
            collateralManagerAddress,
            governanceAddress,
            tronWeb.defaultAddress.base58
        );

        // 5. Deploy InsurancePool (1 param: _ftusdt)
        const insurancePoolAddress = await deployContract('InsurancePool', ftusdtAddress);

        // 6. Deploy UsualGovernanceToken (3 params: _ftusdt, _daoTreasury, initialSupplyWholeTokens)
        let usualGovTokenAddress = tronWeb.defaultAddress.base58;
        if (fs.existsSync('./build/UsualGovernanceToken.json')) {
            usualGovTokenAddress = await deployContract(
                'UsualGovernanceToken',
                ftusdtAddress,
                tronWeb.defaultAddress.base58,
                100000000 // 100M USUAL initial supply
            );
        }

        // 7. Deploy UsualRWAEngine (2 params: _ftusdt, _priceOracle)
        let usualRwaAddress = tronWeb.defaultAddress.base58;
        if (fs.existsSync('./build/UsualRWAEngine.json')) {
            usualRwaAddress = await deployContract('UsualRWAEngine', ftusdtAddress, priceOracleAddress);
        }

        // 8. Deploy UsualLiquidityVault (2 params: _ftusdt, _curator)
        let usualLiquidityVaultAddress = tronWeb.defaultAddress.base58;
        if (fs.existsSync('./build/UsualLiquidityVault.json')) {
            usualLiquidityVaultAddress = await deployContract(
                'UsualLiquidityVault',
                ftusdtAddress,
                tronWeb.defaultAddress.base58
            );
        }
        
        // Format all addresses to Base58 (T...)
        const poB58 = toBase58(priceOracleAddress);
        const cmB58 = toBase58(collateralManagerAddress);
        const govB58 = toBase58(governanceAddress);
        const ipB58 = toBase58(insurancePoolAddress);
        const ftB58 = toBase58(ftusdtAddress);
        const ugtB58 = toBase58(usualGovTokenAddress);
        const rwaB58 = toBase58(usualRwaAddress);
        const ulvB58 = toBase58(usualLiquidityVaultAddress);

        // Save addresses to frontend .env and .env.local (with NEXT_PUBLIC_ for browser access)
        const envContent = `
NEXT_PUBLIC_PRICE_ORACLE_ADDRESS=${poB58}
NEXT_PUBLIC_COLLATERAL_MANAGER_ADDRESS=${cmB58}
NEXT_PUBLIC_GOVERNANCE_ADDRESS=${govB58}
NEXT_PUBLIC_INSURANCE_POOL_ADDRESS=${ipB58}
NEXT_PUBLIC_FTUSDT_ADDRESS=${ftB58}
NEXT_PUBLIC_USUAL_GOV_TOKEN_ADDRESS=${ugtB58}
NEXT_PUBLIC_USUAL_RWA_ENGINE_ADDRESS=${rwaB58}
NEXT_PUBLIC_USUAL_LIQUIDITY_VAULT_ADDRESS=${ulvB58}
PRICE_ORACLE_ADDRESS=${poB58}
COLLATERAL_MANAGER_ADDRESS=${cmB58}
GOVERNANCE_ADDRESS=${govB58}
INSURANCE_POOL_ADDRESS=${ipB58}
CONTRACT_ADDRESS=${ftB58}
USUAL_GOV_TOKEN_ADDRESS=${ugtB58}
USUAL_RWA_ENGINE_ADDRESS=${rwaB58}
USUAL_LIQUIDITY_VAULT_ADDRESS=${ulvB58}
        `.trim();
        
        fs.writeFileSync('../frontend/.env', envContent + '\n');
        fs.writeFileSync('../frontend/.env.local', envContent + '\n');
        console.log('\n--- Deployment Complete ---');
        console.log('Contract addresses saved to frontend/.env and frontend/.env.local:');
        console.log(envContent);
        
    } catch (error) {
        console.error('Deployment failed:', error);
        process.exit(1);
    }
}

main();
