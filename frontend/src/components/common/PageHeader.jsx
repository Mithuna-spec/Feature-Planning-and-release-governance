export default function PageHeader({ title, subtitle, breadcrumb }) {
  return (
    <div className="mb-6 space-y-1 animate-fade-in">
      {breadcrumb && (
        <div className="flex items-center gap-1.5 text-[10px] sm:text-xs font-bold text-slate-400 select-none uppercase tracking-wider">
          <span>{breadcrumb}</span>
        </div>
      )}
      <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900 leading-tight">
        {title}
      </h1>
      {subtitle && (
        <p className="text-xs sm:text-sm font-medium text-slate-500 max-w-3xl leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
}
