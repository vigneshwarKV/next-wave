import styles from "./styles.module.css";

/**
 * SAMPLE custom-designed post ("layout": "full" in meta.json).
 * A .tsx post owns its whole design: any markup, a local CSS module,
 * local components and images. It can't import app internals (enforced by ESLint).
 */
export default function Post() {
  return (
    <article className={styles.page}>
      <header className={styles.hero}>
        <span className={styles.kicker}>~/nextwave/labz $ cat research.md</span>
        <h1 className={styles.title}>
          pgvector <em>vs.</em> a dedicated vector database
        </h1>
        <p className={styles.lede}>Sample Labz post. Replace with what you tried, what you measured and what surprised you.</p>
      </header>

      <section className={styles.grid}>
        {[
          ["Setup", "[What you compared and on what data]"],
          ["Method", "[How you measured: latency, recall, cost]"],
          ["Result", "[The headline number]"],
          ["Surprise", "[The thing you didn't expect]"],
        ].map(([k, v]) => (
          <div key={k} className={styles.cell}>
            <span className={styles.k}>{k}</span>
            <span className={styles.v}>{v}</span>
          </div>
        ))}
      </section>
    </article>
  );
}
