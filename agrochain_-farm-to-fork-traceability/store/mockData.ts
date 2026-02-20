
import { Organization, OrganizationType, Product, Lot, Activity, ActivityType, Status, Measurement } from '../types';

export const MOCK_ORGS: Organization[] = [
  {
    id: 'ORG-001',
    name: 'Green Valley Farms',
    type: OrganizationType.FARM,
    location: { lat: 34.0522, lng: -118.2437, address: 'California, USA' }
  },
  {
    id: 'ORG-002',
    name: 'QuickLogistics Solutions',
    type: OrganizationType.DISTRIBUTOR,
    location: { lat: 34.1425, lng: -118.1251, address: 'Pasadena Hub' }
  },
  {
    id: 'ORG-003',
    name: 'City Market Fresh',
    type: OrganizationType.RETAILER,
    location: { lat: 34.0407, lng: -118.2687, address: 'LA Downtown Retail' }
  }
];

export const MOCK_PRODUCTS: Product[] = [
  { id: 'PROD-001', name: 'Organic Red Apples', type: 'Fruit' },
  { id: 'PROD-002', name: 'Baby Spinach', type: 'Vegetable' }
];

export const MOCK_MEASUREMENTS: Measurement[] = [
  { id: 'M-TEMP', name: 'Temperature', unit: '°C', type: 'NUMBER' },
  { id: 'M-HUMID', name: 'Humidity', unit: '%', type: 'NUMBER' },
  { id: 'M-WEIGHT', name: 'Weight', unit: 'kg', type: 'NUMBER' },
  { id: 'M-CO2', name: 'CO2 Footprint', unit: 'kgCO2e', type: 'NUMBER' }
];

export const MOCK_LOTS: Lot[] = [
  { id: 'LOT-APP-001', productId: 'PROD-001', currentOrganizationId: 'ORG-003', createdAt: '2023-10-01T08:00:00Z' },
  { id: 'LOT-APP-002', productId: 'PROD-001', currentOrganizationId: 'ORG-001', createdAt: '2023-10-02T09:00:00Z' }
];

export const MOCK_ACTIVITIES: Activity[] = [
  {
    id: 'ACT-001',
    type: ActivityType.HARVEST,
    organizationId: 'ORG-001',
    operatorId: 'OP-001',
    startTime: '2023-10-01T08:00:00Z',
    endTime: '2023-10-01T12:00:00Z',
    status: Status.COMPLETED,
    inputLots: [],
    outputLots: ['LOT-APP-001'],
    location: { lat: 34.0522, lng: -118.2437 }
  },
  {
    id: 'ACT-002',
    type: ActivityType.TRANSPORT,
    organizationId: 'ORG-002',
    operatorId: 'OP-002',
    startTime: '2023-10-01T14:00:00Z',
    endTime: '2023-10-01T18:00:00Z',
    status: Status.COMPLETED,
    inputLots: ['LOT-APP-001'],
    outputLots: ['LOT-APP-001'],
    location: { lat: 34.0974, lng: -118.1844 }
  },
  {
    id: 'ACT-003',
    type: ActivityType.DISTRIBUTION,
    organizationId: 'ORG-003',
    operatorId: 'OP-003',
    startTime: '2023-10-02T07:00:00Z',
    status: Status.IN_PROGRESS,
    inputLots: ['LOT-APP-001'],
    outputLots: ['LOT-APP-001'],
    location: { lat: 34.0407, lng: -118.2687 }
  }
];

export const MOCK_TAKEN_MEASUREMENTS = [
  { activityId: 'ACT-001', measurementId: 'M-WEIGHT', value: 500, timestamp: '2023-10-01T12:00:00Z' },
  { activityId: 'ACT-002', measurementId: 'M-TEMP', value: 4.2, timestamp: '2023-10-01T16:00:00Z' },
  { activityId: 'ACT-003', measurementId: 'M-CO2', value: 12.5, timestamp: '2023-10-02T08:00:00Z' }
];
