import { AlertTriangle } from "lucide-react";

export default function SetupNotice() {
  return (
    <div className="max-w-2xl mx-auto mt-10 rounded-xl border border-amber-500/40 bg-amber-500/10 p-6">
      <div className="flex items-center gap-3 mb-3">
        <AlertTriangle className="text-amber-400" size={22} />
        <h2 className="font-semibold text-amber-200">Firebase not configured</h2>
      </div>
      <p className="text-sm text-amber-100/80 mb-4">
        Add your Firebase project credentials to a{" "}
        <code className="bg-black/30 px-1.5 py-0.5 rounded">.env.local</code> file
        in the project root, then restart the dev server.
      </p>
      <pre className="text-xs bg-black/40 rounded-lg p-4 overflow-x-auto text-slate-300">
{`NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...`}
      </pre>
      <p className="text-xs text-amber-100/60 mt-4">
        Get these from the Firebase console → Project settings → Your apps → SDK
        setup and configuration. See the README for full steps.
      </p>
    </div>
  );
}
