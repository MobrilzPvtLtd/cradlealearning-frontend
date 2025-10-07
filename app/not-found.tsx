import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 text-center">
        {/* Error Number */}
        <div className="flex justify-center">
          <h1 className="text-8xl font-black text-gray-900 tracking-tight">404</h1>
        </div>

        {/* Error Title */}
        <h2 className="text-3xl font-bold text-gray-900">Oops! Page Not Found</h2>

        {/* Error Description */}
        <p className="text-lg text-gray-600">
          It seems like the page you&apos;re looking for doesn&apos;t exist. Maybe it moved, or perhaps you took a wrong turn in the internet woods.
        </p>

        {/* Home Link */}
        <div className="pt-6">
          <Link
            href="/"
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
          >
            ← Go Back Home
          </Link>
        </div>
      </div>
    </div>
  );
}