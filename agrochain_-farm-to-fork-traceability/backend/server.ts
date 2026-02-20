
import express, { Request, Response } from 'express';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import { Gateway, Wallets } from 'fabric-network';
import path from 'path';
import fs from 'fs';

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/agrochain';
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key';

// Mongoose Models
const OrgSchema = new mongoose.Schema({ name: String, type: String, location: Object });
const Organization = mongoose.model('Organization', OrgSchema);

const MeasurementSchema = new mongoose.Schema({ activityId: String, mId: String, value: mongoose.Schema.Types.Mixed, ts: Date });
const TakenMeasurement = mongoose.model('TakenMeasurement', MeasurementSchema);

// Fabric Connection Helper
async function getContract() {
    // This is a stub for actual Fabric SDK initialization
    /*
    const ccpPath = path.resolve(__dirname, '..', 'network', 'connection-org1.json');
    const ccp = JSON.parse(fs.readFileSync(ccpPath, 'utf8'));
    const walletPath = path.join(process.cwd(), 'wallet');
    const wallet = await Wallets.newFileSystemWallet(walletPath);
    const gateway = new Gateway();
    await gateway.connect(ccp, { wallet, identity: 'appUser', discovery: { enabled: true, asLocalhost: true } });
    const network = await gateway.getNetwork('mychannel');
    return network.getContract('traceability');
    */
    return {
        evaluateTransaction: async (name: string, ...args: any[]) => JSON.stringify([{ id: 'ACT-001', type: 'HARVEST' }]),
        submitTransaction: async (name: string, ...args: any[]) => "Success"
    };
}

// API Routes
app.post('/auth/login', async (req, res) => {
    // Mock login
    const token = jwt.sign({ id: 'user123', role: 'OPERATOR_ADMIN' }, JWT_SECRET);
    res.json({ token });
});

app.get('/trace/:lotKey', async (req: Request, res: Response) => {
    try {
        const contract: any = await getContract();
        const fabricData = await contract.evaluateTransaction('ReadData');
        const activities = JSON.parse(fabricData.toString());

        // Here we'd perform the Graph Traversal for the specific lotKey
        // then fetch measurements from MongoDB
        const measurements = await TakenMeasurement.find({ activityId: { $in: activities.map((a: any) => a.id) } });

        res.json({
            lotKey: req.params.lotKey,
            activities,
            measurements
        });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/activities', async (req, res) => {
    const { type, orgId, inputLots, outputLots } = req.body;
    const contract: any = await getContract();
    
    // Write immutable link to Blockchain
    const actId = `ACT-${Date.now()}`;
    await contract.submitTransaction('WriteData', actId, 'activity', JSON.stringify({
        type, orgId, inputLots, outputLots, timestamp: new Date().toISOString()
    }));

    res.status(201).json({ id: actId });
});

app.post('/activities/:id/measurements', async (req, res) => {
    const { mId, value } = req.body;
    // Store indicator-heavy data in MongoDB
    const tm = new TakenMeasurement({
        activityId: req.params.id,
        mId,
        value,
        ts: new Date()
    });
    await tm.save();
    res.status(201).json(tm);
});

// Start Server
app.listen(PORT, () => {
    console.log(`AgroChain Backend running on port ${PORT}`);
    mongoose.connect(MONGO_URI).then(() => console.log('Connected to MongoDB'));
});
