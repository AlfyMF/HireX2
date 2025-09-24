import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { RequisitionForm } from './components/RequisitionForm';
import { Profile } from './components/Profile';
import type { Requisition, User } from './types';
import { View } from './types';
import { MOCK_REQUISITIONS, MOCK_USER } from './constants';

const App: React.FC = () => {
  const [view, setView] = useState<View>(View.Dashboard);
  const [requisitions, setRequisitions] = useState<Requisition[]>(MOCK_REQUISITIONS);
  const [editingRequisition, setEditingRequisition] = useState<Requisition | null>(null);
  const [currentUser, setCurrentUser] = useState<User>(MOCK_USER);

  const handleCreateNew = useCallback(() => {
    setEditingRequisition(null);
    setView(View.CreateRequisition);
  }, []);
  
  const handleEdit = useCallback((id: string) => {
    const reqToEdit = requisitions.find(r => r.id === id);
    if(reqToEdit) {
      setEditingRequisition(reqToEdit);
      setView(View.CreateRequisition);
    }
  }, [requisitions]);

  const handleDelete = useCallback((id: string) => {
    if(window.confirm('Are you sure you want to delete this requisition?')) {
      setRequisitions(prev => prev.filter(r => r.id !== id));
    }
  }, []);

  const handleSaveRequisition = useCallback((requisition: Requisition) => {
    setRequisitions(prev => {
      const existingIndex = prev.findIndex(r => r.id === requisition.id);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex] = requisition;
        return updated;
      }
      return [...prev, requisition];
    });
    setView(View.Dashboard);
    setEditingRequisition(null);
  }, []);

  const renderContent = () => {
    switch (view) {
      case View.Dashboard:
        return <Dashboard 
                  requisitions={requisitions} 
                  onCreateNew={handleCreateNew} 
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />;
      case View.CreateRequisition:
        return <RequisitionForm 
                  onSave={handleSaveRequisition} 
                  onCancel={() => setView(View.Dashboard)} 
                  existingRequisition={editingRequisition} 
                />;
      case View.Profile:
        return <Profile user={currentUser} onSave={setCurrentUser} />;
      default:
        return <Dashboard 
                  requisitions={requisitions} 
                  onCreateNew={handleCreateNew} 
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      <Header onViewChange={setView} currentUser={currentUser} />
      <main className="p-4 sm:p-6 lg:p-8">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;
