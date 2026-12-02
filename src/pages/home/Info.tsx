export default function Info() {
  return (
    <div className="space-y-5 text-sm leading-relaxed text-ink-secondary sm:text-base">
      <section className="space-y-2">
        <h2 className="text-base font-bold text-ink-primary">أدوار اللعبة</h2>
        <ul className="space-y-2">
          <li className="rounded-xl border border-surface-border bg-surface-elevated/60 p-3">
            <strong className="text-rose-300">المافيا:</strong> يختار لاعباً آخر
            كل ليلة للقضاء عليه.
          </li>
          <li className="rounded-xl border border-surface-border bg-surface-elevated/60 p-3">
            <strong className="text-main-100">الطبيب:</strong> يختار لاعباً واحداً
            كل ليلة لحمايته (ويمكنه حماية نفسه)؛ فإذا حاول المافيا قتل اللاعب
            المحميّ ينجو في تلك الليلة.
          </li>
          <li className="rounded-xl border border-surface-border bg-surface-elevated/60 p-3">
            <strong className="text-emerald-300">المحقق:</strong> يفحص لاعباً آخر
            في كل ليلة ليكتشف إن كان المافيا أم لا.
          </li>
          <li className="rounded-xl border border-surface-border bg-surface-elevated/60 p-3">
            <strong className="text-ink-primary">المواطن:</strong> يشارك في
            النقاش والتصويت لكشف المافيا.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-base font-bold text-ink-primary">
          طريقة سير الجولة
        </h2>
        <ol className="list-decimal space-y-1.5 pr-5">
          <li>يمر الهاتف على كل لاعب ليرى دوره سراً.</li>
          <li>
            في مرحلة الليل: يختار المافيا هدفه، ويختار الطبيب من يحميه، ويفحص
            المحقق لاعباً واحداً.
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
            <strong className="text-ink-primary">المافيا:</strong> يفوز إذا
            استمر في اللعب حتى يتبقى لاعبان فقط على قيد الحياة (المافيا ولاعب
            واحد آخر).
          </li>
          <li>
            <strong className="text-ink-primary">
              المواطنون (مع الطبيب والمحقق):
            </strong>{" "}
            يفوزون فور كشف المافيا وإخراجه من اللعبة بأكثرية الأصوات.
          </li>
        </ul>
      </section>
    </div>
  );
}
