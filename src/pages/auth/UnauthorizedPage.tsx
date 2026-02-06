export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-red-100">
      <div className="bg-white p-8 rounded shadow text-center">
        <h1 className="text-2xl font-bold text-red-600 mb-4">Unauthorized</h1>
        <p className="text-gray-700 mb-4">
          You do not have permission to access this page.
        </p>
        <a
          href="/login"
          className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-500"
        >
          Back to Login
        </a>
      </div>
    </div>
  );
}