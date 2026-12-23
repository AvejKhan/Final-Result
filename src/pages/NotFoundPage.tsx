import { ArrowLeft, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/SeoHead';
import { useData } from '../context/DataContext';

export function NotFoundPage() {
  const { siteContent } = useData();

  return (
    <>
      <SeoHead
        title={`Page Not Found (404) | ${siteContent.businessName}`}
        description="The page you are looking for could not be found."
      />
      <section className="mx-auto flex max-w-2xl flex-col items-center px-4 py-20 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-navy-900/8 text-navy-900">
          <Compass className="h-8 w-8" aria-hidden="true" />
        </div>
        <p className="mt-5 text-xs font-bold tracking-widest text-saffron-600 uppercase">Error 404</p>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-slate-900">
          Page Not Found
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          The link you followed may be broken or the page has been moved. Return to our homepage or browse all services.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-3 text-sm font-bold text-white hover:bg-navy-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Go to Homepage</span>
          </Link>
          <Link
            to="/services"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Browse All Services
          </Link>
        </div>
      </section>
    </>
  );
}
