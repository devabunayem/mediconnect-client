export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-slate-50 px-6 py-16 text-slate-900">
      <div className="max-w-3xl text-center">
        <span className="inline-block rounded-full bg-teal-100 px-4 py-1 text-sm font-medium text-teal-800">
          Next-Gen Telehealth Platform
        </span>
        <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
          MediConnect
        </h1>
        <p className="mt-4 text-lg text-slate-600">
          A next-generation telehealth and specialist care booking platform
          connecting patients, doctors, and clinics seamlessly.
        </p>

        <div className="mt-10 grid gap-6 text-left sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Patient</h2>
            <p className="mt-2 text-sm text-slate-600">
              Browse specialists, book virtual or in-clinic consultations, and
              manage appointments securely.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Operator</h2>
            <p className="mt-2 text-sm text-slate-600">
              Doctors and clinics managing schedules, specialist availability,
              and telehealth consultations.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Admin</h2>
            <p className="mt-2 text-sm text-slate-600">
              Platform governance, operator verification, and system-wide
              monitoring.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
