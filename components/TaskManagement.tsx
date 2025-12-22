import React, { useState } from 'react';
import { Icons } from '../constants';
import { User } from '../types';

interface TaskManagementProps {
  user: User;
  customers: any[]; // Changed from tasks to customers
  onComplete: () => void;
}

// Generate mock tasks from customers data
const generateTasksFromCustomers = (customers: any[]) => {
  if (!customers || customers.length === 0) {
    return [];
  }

  const tasks = [];
  
  // Convert customers to tasks for remediation
  customers.forEach(customer => {
    if (customer.predictedLiquidityStatus === 'Stress' || customer.predictedLiquidityStatus === 'Critical') {
      tasks.push({
        id: `task-${customer.id}`,
        customerId: customer.id,
        customerName: customer.name,
        title: `Review Liquidity Risk for ${customer.name}`,
        description: `Customer has ${customer.stressProbability}% probability of liquidity stress within ${customer.daysToPotentialStress} days`,
        priority: 'High',
        status: 'Open',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        controlCode: 'LIQ-RISK-001'
      });
    }
    
    if (customer.keyRiskFactors && customer.keyRiskFactors.length > 0) {
      customer.keyRiskFactors.forEach((factor: any, index: number) => {
        if (factor.impact > 70) {
          tasks.push({
            id: `task-${customer.id}-rf-${index}`,
            customerId: customer.id,
            customerName: customer.name,
            title: `Address ${factor.description.split(':')[0]}`,
            description: `${factor.description}. ${factor.suggestedAction}`,
            priority: factor.impact > 80 ? 'High' : 'Medium',
            status: 'Open',
            dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            controlCode: `RISK-${index + 1}`
          });
        }
      });
    }
  });

  // Add generic risk mitigation tasks if no customer-specific tasks
  if (tasks.length === 0 && customers.length > 0) {
    return [
      {
        id: 'task-portfolio-review',
        customerId: 'portfolio',
        customerName: 'Portfolio Review',
        title: 'Conduct Quarterly Portfolio Risk Review',
        description: 'Review all corporate customers for liquidity risk indicators and update risk ratings',
        priority: 'Medium',
        status: 'Open',
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        controlCode: 'PORT-REV-001'
      },
      {
        id: 'task-risk-models',
        customerId: 'system',
        customerName: 'System Update',
        title: 'Update Risk Assessment Models',
        description: 'Review and update AI risk prediction models based on latest market data',
        priority: 'Low',
        status: 'In Progress',
        dueDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        controlCode: 'MODEL-UPD-001'
      }
    ];
  }

  return tasks;
};

const TaskManagement: React.FC<TaskManagementProps> = ({ user, customers, onComplete }) => {
  const [tasks, setTasks] = useState(generateTasksFromCustomers(customers || []));
  const [filter, setFilter] = useState<'All' | 'Open' | 'In Progress' | 'Resolved'>('All');

  const filteredTasks = tasks.filter(t => filter === 'All' || t.status === filter);

  const updateTaskStatus = (id: string, status: 'Open' | 'In Progress' | 'Resolved') => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status } : t));
  };

  const stats = {
    total: tasks.length,
    resolved: tasks.filter(t => t.status === 'Resolved').length,
    high: tasks.filter(t => t.priority === 'High' && t.status !== 'Resolved').length,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-8 py-6 sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
               <div className="w-1.5 h-5 bg-blue-600 rounded-full" />
               <h2 className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">Step 6: Risk Mitigation</h2>
            </div>
            <h1 className="text-2xl font-black text-slate-900">Risk Mitigation Tasks</h1>
          </div>
          <div className="flex items-center gap-8">
            <div className="flex gap-4">
               <div className="text-center px-4 py-2 bg-slate-900 rounded-xl text-white">
                  <p className="text-[10px] font-black uppercase opacity-60">Pending</p>
                  <p className="text-xl font-black">{stats.total - stats.resolved}</p>
               </div>
               <div className="text-center px-4 py-2 bg-emerald-50 rounded-xl border border-emerald-100">
                  <p className="text-[10px] font-black text-emerald-600 uppercase">Resolved</p>
                  <p className="text-xl font-black text-emerald-700">{stats.resolved}</p>
               </div>
            </div>
            <button 
              onClick={onComplete}
              className="px-8 py-4 bg-blue-600 text-white font-black rounded-2xl shadow-xl hover:bg-blue-700 transition-all flex items-center gap-3 transform hover:scale-105"
            >
               Go to Dashboard
               <Icons.Check />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 p-8">
        <div className="max-w-6xl mx-auto">
          {/* Risk Summary */}
          {stats.high > 0 && (
            <div className="bg-red-50 border border-red-100 p-6 rounded-3xl mb-12 flex items-center justify-between animate-in zoom-in duration-500">
               <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-red-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-red-500/20">
                     <Icons.Alert />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-red-900">High Priority Attention Required</h3>
                    <p className="text-red-700 text-sm font-medium">You have {stats.high} critical risk mitigation tasks that require immediate action.</p>
                  </div>
               </div>
            </div>
          )}

          <div className="flex items-center justify-between mb-8">
             <div className="flex bg-white p-1 rounded-2xl border border-slate-200 shadow-sm">
                {(['All', 'Open', 'In Progress', 'Resolved'] as const).map(f => (
                  <button 
                    key={f}
                    onClick={() => setFilter(f)}
                    className={`px-6 py-2 rounded-xl text-xs font-black transition-all ${filter === f ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
                  >
                    {f}
                  </button>
                ))}
             </div>
             <button className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-black text-slate-600 hover:border-blue-500 transition-all">
                <Icons.Plus /> Create Manual Task
             </button>
          </div>

          <div className="space-y-4">
            {filteredTasks.map(task => (
              <div 
                key={task.id} 
                className={`bg-white rounded-3xl border border-slate-200 p-8 flex items-center justify-between transition-all hover:shadow-xl hover:border-blue-100 animate-in slide-in-from-right-4 duration-500`}
              >
                <div className="flex items-center gap-8 flex-1">
                   <div className={`w-3 h-12 rounded-full ${
                     task.priority === 'High' ? 'bg-red-500' : task.priority === 'Medium' ? 'bg-amber-500' : 'bg-blue-500'
                   }`} />
                   <div>
                      <div className="flex items-center gap-3 mb-1">
                         <span className="px-2 py-0.5 bg-slate-900 text-white text-[9px] font-black rounded uppercase tracking-tighter">{task.controlCode}</span>
                         <span className={`text-[9px] font-black uppercase tracking-widest ${
                           task.priority === 'High' ? 'text-red-500' : 'text-slate-400'
                         }`}>{task.priority} Priority</span>
                      </div>
                      <h3 className="text-xl font-black text-slate-900 mb-1">{task.title}</h3>
                      <p className="text-sm text-slate-500 font-medium">{task.description}</p>
                      {task.customerName && task.customerName !== 'Portfolio Review' && task.customerName !== 'System Update' && (
                        <div className="flex items-center gap-2 mt-2">
                          <Icons.Customer className="w-4 h-4 text-slate-400" />
                          <span className="text-xs text-slate-600 font-medium">{task.customerName}</span>
                        </div>
                      )}
                   </div>
                </div>

                <div className="flex items-center gap-6">
                   <div className="text-right">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Due Date</p>
                      <p className="text-xs font-bold text-slate-700">{task.dueDate}</p>
                   </div>
                   <div className="h-10 w-[1px] bg-slate-100" />
                   <div className="flex gap-2">
                      <select 
                        value={task.status}
                        onChange={(e) => updateTaskStatus(task.id, e.target.value as any)}
                        className={`px-4 py-2 rounded-xl text-xs font-black outline-none transition-all border-2 ${
                          task.status === 'Resolved' ? 'bg-emerald-50 border-emerald-500 text-emerald-600' : 
                          task.status === 'In Progress' ? 'bg-blue-50 border-blue-500 text-blue-600' : 
                          'bg-slate-50 border-slate-200 text-slate-500'
                        }`}
                      >
                         <option value="Open">Open</option>
                         <option value="In Progress">In Progress</option>
                         <option value="Resolved">Resolved</option>
                      </select>
                   </div>
                </div>
              </div>
            ))}
            
            {filteredTasks.length === 0 && (
              <div className="py-20 text-center">
                 <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-slate-300">
                    <Icons.Check />
                 </div>
                 <p className="text-slate-400 font-bold">No {filter.toLowerCase()} tasks found.</p>
                 <p className="text-sm text-slate-500 mt-2">All risk mitigation tasks have been completed.</p>
              </div>
            )}
          </div>
        </div>
      </main>
      
      <footer className="p-8 text-center text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
         CashFlowAI Risk Mitigation • Task Management
      </footer>
    </div>
  );
};

export default TaskManagement;