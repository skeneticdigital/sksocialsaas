import { Link } from 'react-router-dom';
import { Clock, ArrowLeft } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';

export default function StagePlaceholderPage({ title, description }) {
  return (
    <DashboardLayout title={title} subtitle="Module in development">
      <div className="card-premium mx-auto max-w-xl p-10 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-50 text-navy-900">
          <Clock className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-xl font-bold text-navy-900">{title}</h2>
        <p className="mt-2 text-sm text-slate-500">{description}</p>
        <Link to="/dashboard" className="btn-primary mt-6">
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
      </div>
    </DashboardLayout>
  );
}
