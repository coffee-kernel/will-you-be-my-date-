"use client";

export default function AdminPage() {
  return (
    <main className="min-h-screen bg-gray-950 text-white px-4 py-10">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-1">Responses</h1>
        <p className="text-sm text-gray-400 mb-6">
          Responses are sent directly to the configured notification email and are not stored.
        </p>
      </div>
    </main>
  );
}
