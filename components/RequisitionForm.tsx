import React, { useState, useMemo, useCallback } from 'react';
import type { Requisition } from '../types';
import { RequisitionStatus, WorkArrangement, JobType, OnsiteWorkMode } from '../types';
import { DROPDOWN_OPTIONS } from '../constants';

interface RequisitionFormProps {
    onSave: (requisition: Requisition) => void;
    onCancel: () => void;
    existingRequisition: Requisition | null;
}

const initialRequisitionState: Omit<Requisition, 'id' | 'requisitionNumber'> = {
    status: RequisitionStatus.Draft,
    workArrangement: WorkArrangement.Onsite,
    jobType: JobType.Permanent,
    jobTitle: '',
    requestedDate: new Date().toISOString().split('T')[0],
    department: '',
    requestedBy: '',
    hiringManager: '',
    numberOfPositions: 1,
    isBillable: false,
    totalBudget: { min: 0, max: 0 },
    primarySkills: [],
    secondarySkills: [],
    certifications: [],
    experience: 0,
    projectName: '',
    clientName: '',
    businessUnit: '',
    jobPurpose: '',
    primaryDuties: '',
    jobSpecifications: '',
    onsiteWorkMode: OnsiteWorkMode.Hybrid,
    workShift: ''
};

const FormStep: React.FC<{ title: string; children: React.ReactNode; }> = ({ title, children }) => (
    <div className="space-y-6">
        <h2 className="text-xl font-semibold text-gray-700 border-b pb-2">{title}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">{children}</div>
    </div>
);

const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label: string }> = ({ label, ...props }) => (
    <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
        <input {...props} className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-brand-primary focus:border-brand-primary" />
    </div>
);
const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement> & { label: string, options: string[] }> = ({ label, options, ...props }) => (
    <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
        <select {...props} className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-brand-primary focus:border-brand-primary">
            <option value="">Select...</option>
            {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
    </div>
);
const Textarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }> = ({ label, ...props }) => (
    <div className="md:col-span-2">
        <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
        <textarea {...props} rows={4} className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-brand-primary focus:border-brand-primary" />
    </div>
);


export const RequisitionForm: React.FC<RequisitionFormProps> = ({ onSave, onCancel, existingRequisition }) => {
    const [formData, setFormData] = useState<Omit<Requisition, 'id' | 'requisitionNumber'>>(() => {
        if(existingRequisition) {
            // make a copy to avoid mutating prop
            const {id, requisitionNumber, ...rest} = existingRequisition;
            return JSON.parse(JSON.stringify(rest));
        }
        return initialRequisitionState;
    });

    const [currentStep, setCurrentStep] = useState(1);

    const STEPS_OFFSHORE = [ "Basic Details", "Skills & Qualifications", "Project & Client Info", "Shift Details", "Job Descriptions" ];
    const STEPS_ONSITE = [ "Basic Details", "Skills & Qualifications", "Project & Client Info", "Location Details", "Job Descriptions", "Onsite Specific" ];
    
    const steps = useMemo(() => formData.workArrangement === WorkArrangement.Onsite ? STEPS_ONSITE : STEPS_OFFSHORE, [formData.workArrangement]);
    const totalSteps = steps.length;

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        
        if (type === 'checkbox') {
             const { checked } = e.target as HTMLInputElement;
             setFormData(prev => ({...prev, [name]: checked}));
             return;
        }

        setFormData(prev => ({...prev, [name]: value}));
    }, []);

    const handleBudgetChange = (field: 'min' | 'max', value: string) => {
        setFormData(prev => ({
            ...prev,
            totalBudget: { ...prev.totalBudget, [field]: Number(value) }
        }));
    }

    const handleNext = () => setCurrentStep(prev => Math.min(prev + 1, totalSteps));
    const handlePrev = () => setCurrentStep(prev => Math.max(prev - 1, 1));
    
    const handleSubmit = () => {
        // Basic validation
        if (!formData.jobTitle || !formData.department || !formData.hiringManager) {
            alert('Please fill all required fields before submitting.');
            setCurrentStep(1);
            return;
        }
        const finalRequisition: Requisition = {
            ...formData,
            id: existingRequisition?.id || `req-${Date.now()}`,
            requisitionNumber: existingRequisition?.requisitionNumber || `REQ-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000)}`,
            status: RequisitionStatus.Submitted,
        };
        onSave(finalRequisition);
    }

    return (
        <div className="max-w-4xl mx-auto bg-white p-8 rounded-lg shadow-lg">
            <h1 className="text-3xl font-bold mb-2">{existingRequisition ? 'Edit' : 'Create'} Job Requisition</h1>
            <p className="text-gray-600 mb-6">Step {currentStep} of {totalSteps}: {steps[currentStep-1]}</p>

            {/* Progress Bar */}
            <div className="w-full bg-gray-200 rounded-full h-2.5 mb-8">
                <div className="bg-brand-primary h-2.5 rounded-full" style={{ width: `${(currentStep / totalSteps) * 100}%` }}></div>
            </div>

            {/* Form Content */}
            <div className="space-y-8">
                 {currentStep === 1 && (
                    <FormStep title="Basic Details">
                        <Select label="Work Arrangement *" name="workArrangement" value={formData.workArrangement} onChange={handleChange} options={Object.values(WorkArrangement)} />
                        <Select label="Job Type *" name="jobType" value={formData.jobType} onChange={handleChange} options={Object.values(JobType)} />
                        <Select label="Job Title *" name="jobTitle" value={formData.jobTitle} onChange={handleChange} options={DROPDOWN_OPTIONS.jobTitles} />
                        <Input label="Requested Date *" name="requestedDate" type="date" value={formData.requestedDate} onChange={handleChange} />
                        <Select label="Department *" name="department" value={formData.department} onChange={handleChange} options={DROPDOWN_OPTIONS.departments} />
                        <Select label="Requested By *" name="requestedBy" value={formData.requestedBy} onChange={handleChange} options={DROPDOWN_OPTIONS.users} />
                        <Select label="Hiring Manager *" name="hiringManager" value={formData.hiringManager} onChange={handleChange} options={DROPDOWN_OPTIONS.users} />
                        <Input label="Number of Positions *" name="numberOfPositions" type="number" value={formData.numberOfPositions} onChange={handleChange} min="1" />
                        <div className="flex items-center space-x-2">
                           <input type="checkbox" name="isBillable" id="isBillable" checked={formData.isBillable} onChange={handleChange} className="h-4 w-4 text-brand-primary focus:ring-brand-secondary border-gray-300 rounded" />
                           <label htmlFor="isBillable">Billable</label>
                        </div>
                        {formData.isBillable && <Input label="Client Billing Rate ($/hr)" name="clientBillingRate" type="number" value={formData.clientBillingRate || ''} onChange={handleChange} />}
                        <div className="md:col-span-2 grid grid-cols-2 gap-4">
                           <Input label="Min Budget ($)" name="totalBudgetMin" type="number" value={formData.totalBudget.min} onChange={(e) => handleBudgetChange('min', e.target.value)} />
                           <Input label="Max Budget ($)" name="totalBudgetMax" type="number" value={formData.totalBudget.max} onChange={(e) => handleBudgetChange('max', e.target.value)} />
                        </div>
                    </FormStep>
                )}

                {currentStep === 2 && (
                    <FormStep title="Skills & Qualifications">
                        <Input label="Primary Skills (comma-separated) *" name="primarySkills" value={formData.primarySkills.join(', ')} onChange={e => setFormData({...formData, primarySkills: e.target.value.split(',').map(s=>s.trim())})} />
                        <Input label="Secondary Skills (comma-separated)" name="secondarySkills" value={formData.secondarySkills.join(', ')} onChange={e => setFormData({...formData, secondarySkills: e.target.value.split(',').map(s=>s.trim())})} />
                        <Input label="Certifications (comma-separated)" name="certifications" value={formData.certifications.join(', ')} onChange={e => setFormData({...formData, certifications: e.target.value.split(',').map(s=>s.trim())})} />
                        <Input label="Experience (Years) *" name="experience" type="number" value={formData.experience} onChange={handleChange} />
                        <Input label="Education" name="education" value={formData.education || ''} onChange={handleChange} />
                    </FormStep>
                )}

                {currentStep === 3 && (
                    <FormStep title="Project & Client Info">
                        <Input label="Project Name *" name="projectName" value={formData.projectName} onChange={handleChange} />
                        <Input label="Client Name *" name="clientName" value={formData.clientName} onChange={handleChange} />
                        <Select label="Business Unit *" name="businessUnit" value={formData.businessUnit} onChange={handleChange} options={DROPDOWN_OPTIONS.businessUnits} />
                        <Input label="Project Location" name="projectLocation" value={formData.projectLocation || ''} onChange={handleChange} />
                    </FormStep>
                )}

                {currentStep === 4 && formData.workArrangement === WorkArrangement.Offshore && (
                     <FormStep title="Shift Details">
                        <Select label="Work Shift *" name="workShift" value={formData.workShift || ''} onChange={handleChange} options={DROPDOWN_OPTIONS.workShifts} />
                        <Input label="Preferred Timezone" name="preferredTimezone" value={formData.preferredTimezone || ''} onChange={handleChange} />
                    </FormStep>
                )}

                {currentStep === 4 && formData.workArrangement === WorkArrangement.Onsite && (
                    <FormStep title="Location Details">
                        <Select label="Onsite Work Mode *" name="onsiteWorkMode" value={formData.onsiteWorkMode || ''} onChange={handleChange} options={Object.values(OnsiteWorkMode)} />
                         {formData.onsiteWorkMode !== OnsiteWorkMode.Remote && <>
                             <Input label="Onsite Location *" name="onsiteLocation" value={formData.onsiteLocation || ''} onChange={handleChange} />
                             <Input label="Days in Office (per week) *" name="onsiteDaysInOffice" type="number" value={formData.onsiteDaysInOffice || ''} onChange={handleChange} min="1" max="5" />
                         </>}
                    </FormStep>
                )}
                
                {currentStep === 5 && (
                     <FormStep title="Job Descriptions & Expectations">
                        <Textarea label="Job Purpose *" name="jobPurpose" value={formData.jobPurpose} onChange={handleChange} />
                        <Textarea label="Primary Duties *" name="primaryDuties" value={formData.primaryDuties} onChange={handleChange} />
                        <Textarea label="Good to Have" name="goodToHave" value={formData.goodToHave || ''} onChange={handleChange} />
                        <Textarea label="Job Specifications *" name="jobSpecifications" value={formData.jobSpecifications} onChange={handleChange} />
                        <Textarea label="Additional Notes" name="additionalNotes" value={formData.additionalNotes || ''} onChange={handleChange} />
                    </FormStep>
                )}
                
                 {currentStep === 6 && formData.workArrangement === WorkArrangement.Onsite && (
                    <FormStep title="Onsite Specific">
                         <Select label="Work Shift *" name="workShift" value={formData.workShift || ''} onChange={handleChange} options={DROPDOWN_OPTIONS.workShifts} />
                         <Input label="Preferred Timezone" name="preferredTimezone" value={formData.preferredTimezone || ''} onChange={handleChange} />
                         <Textarea label="Additional Instructions" name="additionalInstructions" value={formData.additionalInstructions || ''} onChange={handleChange} />
                    </FormStep>
                )}
            </div>

            {/* Navigation Buttons */}
            <div className="mt-8 pt-6 border-t flex justify-between items-center">
                <button
                    onClick={onCancel}
                    className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg"
                >
                    Cancel
                </button>
                <div className="space-x-4">
                    {currentStep > 1 && (
                        <button
                            onClick={handlePrev}
                            className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded-lg"
                        >
                            Previous
                        </button>
                    )}
                    {currentStep < totalSteps && (
                        <button
                            onClick={handleNext}
                            className="bg-brand-secondary hover:bg-brand-primary text-white font-bold py-2 px-4 rounded-lg"
                        >
                            Next
                        </button>
                    )}
                     {currentStep === totalSteps && (
                        <button
                            onClick={handleSubmit}
                            className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded-lg"
                        >
                           {existingRequisition ? 'Update & Submit' : 'Final Submit'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};
