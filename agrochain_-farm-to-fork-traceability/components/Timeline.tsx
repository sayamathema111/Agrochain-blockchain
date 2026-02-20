
import React from 'react';
import { Activity, Organization, TakenMeasurement } from '../types';
import { MOCK_MEASUREMENTS } from '../store/mockData';

interface Props {
  activities: Activity[];
  organizations: Record<string, Organization>;
  measurements: Record<string, TakenMeasurement[]>;
}

const Timeline: React.FC<Props> = ({ activities, organizations, measurements }) => {
  return (
    <div className="flow-root">
      <ul className="-mb-8">
        {activities.map((activity, idx) => {
          const org = organizations[activity.organizationId];
          const actMeasurements = measurements[activity.id] || [];
          const isLast = idx === activities.length - 1;

          return (
            <li key={activity.id}>
              <div className="relative pb-8">
                {!isLast && (
                  <span className="absolute left-5 top-5 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true" />
                )}
                <div className="relative flex items-start space-x-3">
                  <div className="relative">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-full ring-8 ring-white ${
                      activity.status === 'COMPLETED' ? 'bg-green-600' : 'bg-yellow-500'
                    }`}>
                      {/* Dynamic Icon Based on Activity Type */}
                      {activity.type === 'HARVEST' && (
                        <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                      )}
                      {activity.type === 'TRANSPORT' && (
                        <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                      )}
                      {(activity.type !== 'HARVEST' && activity.type !== 'TRANSPORT') && (
                        <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                        </svg>
                      )}
                    </div>
                  </div>
                  <div className="min-w-0 flex-1 py-1.5">
                    <div className="text-sm text-gray-500 flex justify-between">
                      <div>
                        <span className="font-bold text-gray-900">{activity.type}</span> at{' '}
                        <span className="font-medium text-green-700">{org?.name}</span>
                      </div>
                      <time dateTime={activity.startTime} className="whitespace-nowrap text-xs font-mono">
                        {new Date(activity.startTime).toLocaleDateString()}
                      </time>
                    </div>
                    <div className="mt-2 text-sm text-gray-700 bg-white border border-gray-100 rounded-lg p-3 shadow-sm">
                      <p className="text-xs text-gray-400 mb-2">Blockchain Transaction Verified</p>
                      
                      {actMeasurements.length > 0 && (
                        <div className="grid grid-cols-2 gap-2 mt-1">
                          {actMeasurements.map(m => {
                            const def = MOCK_MEASUREMENTS.find(d => d.id === m.measurementId);
                            return (
                              <div key={m.measurementId} className="flex flex-col border-l-2 border-green-200 pl-2">
                                <span className="text-[10px] uppercase font-bold text-gray-400">{def?.name}</span>
                                <span className="text-sm font-semibold">{m.value} {def?.unit}</span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                      
                      {actMeasurements.length === 0 && (
                        <p className="italic text-gray-400 text-xs">No quality indicators recorded for this step.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default Timeline;
