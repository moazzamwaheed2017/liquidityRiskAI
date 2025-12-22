
// import React, { useState } from 'react';
// import { Icons } from '../constants';
// import { Company } from '../types';

// interface CompanySetupProps {
//   domain: string;
//   onComplete: (company: Company) => void;
// }

// const CompanySetup: React.FC<CompanySetupProps> = ({ domain, onComplete }) => {
//   const [step, setStep] = useState(1);
//   const [companyData, setCompanyData] = useState<Company>({
//     name: '',
//     industry: '',
//     size: '',
//     targetFramework: ''
//   });

//   const industries = [
//     'SaaS / Technology',
//     'Fintech / Finance',
//     'Healthcare / HealthTech',
//     'E-commerce / Retail',
//     'Manufacturing',
//     'Professional Services'
//   ];

//   const sizes = [
//     '1-10 employees (Early Stage)',
//     '11-50 employees (Growth)',
//     '51-200 employees (Mid-market)',
//     '201-500 employees (Scale-up)',
//     '500+ employees (Enterprise)'
//   ];

//   const frameworks = [
//     { id: 'soc2', name: 'SOC 2 Type I / II', desc: 'System and Organization Controls' },
//     { id: 'iso27001', name: 'ISO 27001', desc: 'Global Information Security Standard' },
//     { id: 'hipaa', name: 'HIPAA', desc: 'US Health Data Protection' },
//     { id: 'gdpr', name: 'GDPR', desc: 'EU General Data Protection Regulation' },
//     { id: 'fbr_sbp_secp', name: 'FBR / SBP / SECP', desc: 'Regional Regulatory Compliance' },
//     { id: 'custom', name: 'Upload Your Own Policy', desc: 'Custom Framework or Existing Policy' }
//   ];

//   const handleNext = () => {
//     if (step < 2) {
//       setStep(step + 1);
//     } else {
//       onComplete(companyData);
//     }
//   };

//   const selectFramework = (id: string) => {
//     setCompanyData({ ...companyData, targetFramework: id });
//   };

//   return (
//     <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50">
//       <div className="max-w-2xl w-full">
//         {/* Progress bar */}
//         <div className="flex items-center gap-4 mb-8 px-4">
//           <div className="flex-1 h-2 bg-indigo-600 rounded-full"></div>
//           <div className={`flex-1 h-2 rounded-full ${step >= 2 ? 'bg-indigo-600' : 'bg-slate-200'}`}></div>
//           <div className="flex-1 h-2 bg-slate-200 rounded-full"></div>
//         </div>

//         <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-10">
//           {step === 1 ? (
//             <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
//               <header className="mb-10">
//                 <h1 className="text-3xl font-bold text-slate-900">Company Profile</h1>
//                 <p className="text-slate-500 mt-2">Help us customize your ReguLattice workspace for <span className="text-indigo-600 font-semibold">{domain}</span>.</p>
//               </header>

//               <div className="space-y-6">
//                 <div>
//                   <label className="block text-sm font-bold text-slate-700 mb-2 tracking-wide uppercase">Legal Company Name</label>
//                   <input
//                     type="text"
//                     required
//                     className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all font-medium text-slate-900"
//                     placeholder="e.g. Acme Tech Solutions Inc."
//                     value={companyData.name}
//                     onChange={(e) => setCompanyData({ ...companyData, name: e.target.value })}
//                   />
//                 </div>

//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                   <div>
//                     <label className="block text-sm font-bold text-slate-700 mb-2 tracking-wide uppercase">Primary Industry</label>
//                     <select
//                       className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all font-medium text-slate-900"
//                       value={companyData.industry}
//                       onChange={(e) => setCompanyData({ ...companyData, industry: e.target.value })}
//                     >
//                       <option value="">Select industry...</option>
//                       {industries.map(i => <option key={i} value={i}>{i}</option>)}
//                     </select>
//                   </div>
//                   <div>
//                     <label className="block text-sm font-bold text-slate-700 mb-2 tracking-wide uppercase">Company Size</label>
//                     <select
//                       className="w-full px-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all font-medium text-slate-900"
//                       value={companyData.size}
//                       onChange={(e) => setCompanyData({ ...companyData, size: e.target.value })}
//                     >
//                       <option value="">Select size...</option>
//                       {sizes.map(s => <option key={s} value={s}>{s}</option>)}
//                     </select>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           ) : (
//             <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
//               <header className="mb-10">
//                 <div className="flex items-center gap-2 mb-2">
//                    <div className="w-1.5 h-6 bg-indigo-600 rounded-full" />
//                    <h2 className="text-xs font-black uppercase tracking-[0.2em] text-indigo-600">Screen 4</h2>
//                 </div>
//                 <h1 className="text-3xl font-bold text-slate-900">Select Compliance</h1>
//                 <p className="text-slate-500 mt-2">Choose the primary framework you need to comply with. <span className="text-amber-600 font-semibold italic text-sm">⚠️ Only one selectable at a time.</span></p>
//               </header>

//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 {frameworks.map((f) => (
//                   <button
//                     key={f.id}
//                     onClick={() => selectFramework(f.id)}
//                     className={`text-left p-6 rounded-2xl border-2 transition-all group relative overflow-hidden ${
//                       companyData.targetFramework === f.id
//                         ? 'border-indigo-600 bg-indigo-50/50 shadow-md ring-4 ring-indigo-500/10'
//                         : 'border-slate-100 hover:border-indigo-300 bg-white hover:bg-slate-50/50'
//                     }`}
//                   >
//                     <div className="flex items-center justify-between mb-2">
//                       <span className={`text-lg font-bold ${companyData.targetFramework === f.id ? 'text-indigo-900' : 'text-slate-900'}`}>
//                         {f.name}
//                       </span>
//                       {companyData.targetFramework === f.id && (
//                         <div className="w-6 h-6 bg-indigo-600 text-white rounded-full flex items-center justify-center animate-in zoom-in duration-300">
//                           <Icons.Check />
//                         </div>
//                       )}
//                     </div>
//                     <p className="text-sm text-slate-500 leading-snug">{f.desc}</p>
                    
//                     {companyData.targetFramework === f.id && (
//                        <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-600/5 -mr-8 -mt-8 rounded-full blur-2xl" />
//                     )}
//                   </button>
//                 ))}
//               </div>
//             </div>
//           )}

//           <div className="mt-12 flex gap-4">
//             {step > 1 && (
//               <button
//                 onClick={() => setStep(1)}
//                 className="flex-1 py-4 text-slate-500 font-bold hover:text-slate-700 transition-colors"
//               >
//                 Back
//               </button>
//             )}
//             <button
//               onClick={handleNext}
//               disabled={
//                 (step === 1 && (!companyData.name || !companyData.industry || !companyData.size)) ||
//                 (step === 2 && !companyData.targetFramework)
//               }
//               className="flex-[2] py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2"
//             >
//               {step === 1 ? 'Next: Compliance Selection' : 'Next: Policy Creation'}
//               {step === 2 && <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
//                 <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
//               </svg>}
//             </button>
//           </div>
//         </div>
        
//         <p className="text-center text-slate-400 text-xs mt-8">
//           This data helps our AI Auditor provide context-aware risk assessments and policy recommendations.
//         </p>
//       </div>
//     </div>
//   );
// };

// export default CompanySetup;
