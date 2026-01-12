
import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { History, Search } from 'lucide-react';

function ActivityLog() {
  const { activityLog } = useAuth();

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-900/50 p-6 overflow-hidden">
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col h-full overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
            <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <History className="w-5 h-5 text-blue-500" />
                System Activity Log
            </h3>
            <div className="text-xs text-slate-500">
                Total Records: {activityLog.length}
            </div>
        </div>

        <div className="overflow-auto flex-1 p-0">
            <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 uppercase text-xs sticky top-0">
                    <tr>
                        <th className="px-6 py-3 font-medium">Timestamp</th>
                        <th className="px-6 py-3 font-medium">Admin User</th>
                        <th className="px-6 py-3 font-medium">Action Type</th>
                        <th className="px-6 py-3 font-medium">Details</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                    {activityLog.length === 0 ? (
                        <tr>
                            <td colSpan="4" className="px-6 py-8 text-center text-slate-500">No activity recorded yet.</td>
                        </tr>
                    ) : (
                        activityLog.map(log => (
                            <tr key={log.id} className="bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                                <td className="px-6 py-3 whitespace-nowrap text-slate-600 dark:text-slate-300 font-mono text-xs">
                                    {new Date(log.timestamp).toLocaleString()}
                                </td>
                                <td className="px-6 py-3 font-medium text-slate-900 dark:text-white">
                                    {log.adminName}
                                </td>
                                <td className="px-6 py-3">
                                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                                        log.action.includes('DELETE') ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300' :
                                        log.action.includes('CREATE') ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300' :
                                        'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300'
                                    }`}>
                                        {log.action}
                                    </span>
                                </td>
                                <td className="px-6 py-3 text-slate-600 dark:text-slate-300">
                                    {log.details}
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
      </div>
    </div>
  );
}

export default ActivityLog;
