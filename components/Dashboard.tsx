import React, { useState, useMemo } from 'react';
import type { Requisition } from '../types';
import { RequisitionStatus } from '../types';

interface DashboardProps {
  requisitions: Requisition[];
  onCreateNew: () => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
}

const StatusBadge: React.FC<{ status: RequisitionStatus }> = ({ status }) => {
  const baseClasses = "px-2.5 py-0.5 text-xs font-medium rounded-full inline-block";
  const statusClasses = {
    [RequisitionStatus.Draft]: "bg-yellow-100 text-yellow-800",
    [RequisitionStatus.Submitted]: "bg-blue-100 text-blue-800",
    [RequisitionStatus.Approved]: "bg-green-100 text-green-800",
    [RequisitionStatus.Rejected]: "bg-red-100 text-red-800",
    [RequisitionStatus.OnHold]: "bg-gray-100 text-gray-800",
  };
  return <span className={`${baseClasses} ${statusClasses[status]}`}>{status}</span>;
};

const SummaryWidget: React.FC<{ title: string; value: string | number; icon: JSX.Element; color: string; }> = ({ title, value, icon, color }) => (
    <div className="bg-white p-6 rounded-lg shadow-sm flex items-center space-x-4">
        <div className={`rounded-full p-3 ${color}`}>
            {icon}
        </div>
        <div>
            <p className="text-sm font-medium text-gray-500">{title}</p>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
    </div>
);

export const Dashboard: React.FC<DashboardProps> = ({ requisitions, onCreateNew, onEdit, onDelete }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const summaryData = useMemo(() => {
      const total = requisitions.length;
      const openPositions = requisitions.reduce((acc, req) => acc + (req.status === RequisitionStatus.Approved ? req.numberOfPositions : 0), 0);
      const submitted = requisitions.filter(r => r.status === RequisitionStatus.Submitted).length;
      return { total, openPositions, submitted };
  }, [requisitions]);

  const filteredRequisitions = useMemo(() => {
    return requisitions.filter(req =>
      (req.jobTitle.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (req.requisitionNumber.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (req.department.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (req.requestedBy.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [requisitions, searchTerm]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Requisitions Dashboard</h1>
        <button
          onClick={onCreateNew}
          className="bg-brand-primary hover:bg-brand-secondary text-white font-bold py-2 px-4 rounded-lg shadow-sm transition-transform transform hover:scale-105"
        >
          Create New Requisition
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <SummaryWidget title="Total Requisitions" value={summaryData.total} color="bg-blue-100 text-blue-600" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>} />
          <SummaryWidget title="Open Positions" value={summaryData.openPositions} color="bg-green-100 text-green-600" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.653-.124-1.282-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.653.124-1.282.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>} />
          <SummaryWidget title="Pending Review" value={summaryData.submitted} color="bg-yellow-100 text-yellow-600" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} />
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm">
        <div className="mb-4">
          <input
            type="text"
            placeholder="Search by title, req number, department..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-brand-primary focus:border-brand-primary"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Job Title</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Requested Date</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Positions</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hiring Manager</th>
                <th scope="col" className="relative px-6 py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredRequisitions.map((req) => (
                <tr key={req.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{req.jobTitle}</div>
                    <div className="text-sm text-gray-500">{req.requisitionNumber}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{req.department}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{req.requestedDate}</td>
                  <td className="px-6 py-4 whitespace-nowrap"><StatusBadge status={req.status} /></td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-center">{req.numberOfPositions}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{req.hiringManager}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                    <button onClick={() => onEdit(req.id)} className="text-brand-primary hover:text-brand-dark">Edit</button>
                    <button onClick={() => onDelete(req.id)} className="text-red-600 hover:text-red-900">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
