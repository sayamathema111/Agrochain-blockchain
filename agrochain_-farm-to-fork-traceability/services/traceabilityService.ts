
import { Lot, Activity, TraceRoute, Status } from '../types';
import { MOCK_LOTS, MOCK_ACTIVITIES, MOCK_ORGS, MOCK_PRODUCTS, MOCK_TAKEN_MEASUREMENTS } from '../store/mockData';

export const getTraceRoute = (lotId: string): TraceRoute | null => {
  const lot = MOCK_LOTS.find(l => l.id === lotId);
  if (!lot) return null;

  const product = MOCK_PRODUCTS.find(p => p.id === lot.productId)!;
  
  // In a real Fabric implementation, we'd query all activities and filter.
  // Here we use a graph traversal to find all activities involving this lot.
  // This lot could have been an input to a processing activity that created a new lot, 
  // or it could be the direct output of a harvest.

  const involvedActivities: Activity[] = [];
  const processedLotIds = new Set<string>([lotId]);
  const queue = [lotId];

  // Backward and Forward traversal
  while (queue.length > 0) {
    const currentId = queue.shift()!;
    
    const related = MOCK_ACTIVITIES.filter(act => 
      act.inputLots.includes(currentId) || act.outputLots.includes(currentId)
    );

    related.forEach(act => {
      if (!involvedActivities.some(a => a.id === act.id)) {
        involvedActivities.push(act);
        
        // Add related lots to queue to explore further
        act.inputLots.forEach(id => {
          if (!processedLotIds.has(id)) {
            processedLotIds.add(id);
            queue.push(id);
          }
        });
        act.outputLots.forEach(id => {
          if (!processedLotIds.has(id)) {
            processedLotIds.add(id);
            queue.push(id);
          }
        });
      }
    });
  }

  // Sort activities by start time
  involvedActivities.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

  const measurements: Record<string, any[]> = {};
  involvedActivities.forEach(act => {
    measurements[act.id] = MOCK_TAKEN_MEASUREMENTS.filter(m => m.activityId === act.id);
  });

  const organizations: Record<string, any> = {};
  involvedActivities.forEach(act => {
    organizations[act.organizationId] = MOCK_ORGS.find(o => o.id === act.organizationId)!;
  });

  return {
    lot,
    product,
    activities: involvedActivities,
    measurements,
    organizations
  };
};
