
# AgroChain: Farm-to-Fork Traceability

## Architecture
- **Blockchain**: Hyperledger Fabric (Go Chaincode). Stores the immutable supply chain graph (Lots and Activities).
- **Off-chain DB**: MongoDB. Stores rich metadata, organizations, and quality indicators (TakenMeasurements).
- **Backend**: Node.js/Express. Bridges Fabric and MongoDB.
- **Frontend**: React. Interactive traceability visualization with maps and AI insights.

## Prerequisites
- Docker & Docker Compose
- Node.js 18+
- Go 1.19+ (for chaincode development)

## Setup Instructions

### 1. Start Fabric Network (Dev Mode)
```bash
cd network
./startNetwork.sh
```

### 2. Deploy Chaincode
```bash
./deployChaincode.sh traceability
```

### 3. Start MongoDB & Backend
```bash
cd backend
npm install
# Ensure .env is configured
npm run dev
```

### 4. Start Web Application
```bash
cd web
npm install
npm run dev
```

## Traceability Algorithm
The system uses a graph-based traversal.
1. Given a `LotID`, fetch all `Activity` records from the blockchain world state.
2. Identify the activity where `LotID` is in `outputLots` (Creation).
3. Identify subsequent activities where `LotID` is in `inputLots`.
4. Recursively follow `inputLots` and `outputLots` to build the full genealogy.
