import { commonLabels } from "@/labels";

export default function Home() {
  const { appTitle, welcomeMessage } = commonLabels;

  return (
    <main className="h-screen overflow-y-auto p-8">
      <h1 className="page-title">{appTitle}</h1>
      <p className="text-slate-400">{welcomeMessage}</p>
    </main>
  );
}

