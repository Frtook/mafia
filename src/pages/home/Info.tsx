export default function Info() {
  return (
    <div className="space-y-5 text-sm leading-relaxed sm:text-base text-ink-secondary">
      <section className="space-y-2">
        <h2 className="text-base font-bold text-ink-primary">أدوار اللعبة</h2>
        <ul className="space-y-2">
          <li className="p-3 border rounded-xl border-surface-border bg-surface-elevated/60">
            <strong className="text-rose-300">المافيا:</strong> دوره يختار
            شخصاً واحداً كل جولة لقتله.
          </li>
          <li className="p-3 border rounded-xl border-surface-border bg-surface-elevated/60">
            <strong className="text-main-100">الطبيب:</strong> دوره يختار
            شخصاً لعلاجه، وإذا استهدفته المافيا ينجو من الموت.
          </li>
          <li className="p-3 border rounded-xl border-surface-border bg-surface-elevated/60">
            <strong className="text-emerald-300">المحقق:</strong> دوره يفحص
            شخصاً واحداً في كل جولة لمعرفة هل هو المافيا أم لا.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-ink-primary">
          طريقة سير الجولة
        </h2>
        <ol className="pr-5 space-y-1.5 list-decimal">
          <li>يمر الهاتف على كل لاعب ليرى دوره سراً.</li>
          <li>
            في مرحلة الليل: تختار المافيا هدفها، ويختار الطبيب من يحميه، ويفحص
            المحقق شخصاً واحداً.
          </li>
          <li>
            في الصباح: تُعلن نتيجة الليل، ثم يناقش الجميع ويصوّتون سراً لطرد
            المشتبه به.
          </li>
        </ol>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-ink-primary">شروط الفوز</h2>
        <ul className="space-y-1.5">
          <li>
            <strong className="text-ink-primary">المافيا:</strong> البقاء حتى
            يتساوى مع آخر مواطن.
          </li>
          <li>
            <strong className="text-ink-primary">المواطنون:</strong> كشف
            المافيا وإخراجه بالتصويت.
          </li>
        </ul>
      </section>
    </div>
  );
}
