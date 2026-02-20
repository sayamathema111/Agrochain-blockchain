
export enum OrganizationType {
  FARM = 'FARM',
  PROCESSOR = 'PROCESSOR',
  DISTRIBUTOR = 'DISTRIBUTOR',
  RETAILER = 'RETAILER'
}

export enum ActivityType {
  HARVEST = 'HARVEST',
  POST_HARVEST = 'POST_HARVEST',
  PROCESSING = 'PROCESSING',
  TRANSPORT = 'TRANSPORT',
  STORAGE = 'STORAGE',
  DISTRIBUTION = 'DISTRIBUTION'
}

export enum Status {
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export interface Organization {
  id: string;
  name: string;
  type: OrganizationType;
  location: {
    lat: number;
    lng: number;
    address: string;
  };
}

export interface Operator {
  id: string;
  name: string;
  role: 'PLATFORM_ADMIN' | 'OPERATOR_ADMIN' | 'OPERATOR_NORMAL';
  organizationId: string;
}

export interface Product {
  id: string;
  name: string;
  type: string;
}

export interface Lot {
  id: string;
  productId: string;
  currentOrganizationId: string;
  createdAt: string;
}

export interface Activity {
  id: string;
  type: ActivityType;
  organizationId: string;
  operatorId: string;
  startTime: string;
  endTime?: string;
  status: Status;
  inputLots: string[]; // Lot IDs
  outputLots: string[]; // Lot IDs
  location: {
    lat: number;
    lng: number;
  };
}

export interface Measurement {
  id: string;
  name: string;
  unit: string;
  type: 'NUMBER' | 'STRING' | 'BOOLEAN';
}

export interface TakenMeasurement {
  activityId: string;
  measurementId: string;
  value: any;
  timestamp: string;
}

export interface TraceRoute {
  lot: Lot;
  product: Product;
  activities: Activity[];
  measurements: Record<string, TakenMeasurement[]>;
  organizations: Record<string, Organization>;
}
